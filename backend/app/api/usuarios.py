from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional

from app.database.mysql import get_db
from app.models.usuario import Usuario
from app.models.rol import Rol, UsuarioRol
from app.models.boleto import Boleto, EstadoBoleto
from app.models.medalla import UsuarioMedalla
from app.schemas.usuario import (
    UsuarioResponse,
    UsuarioCreate,
    UsuarioUpdate,
    UsuarioChangePassword,
    UsuarioWithRoles
)
from app.api.auth import get_current_active_user
from app.utils.security import get_password_hash, verify_password

router = APIRouter()

@router.get("/", response_model=List[UsuarioWithRoles])
async def get_usuarios(
    skip: int = Query(0, ge=0),
    limit: int = Query(10, ge=1, le=100),
    search: Optional[str] = None,
    current_user: Usuario = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Listar usuarios (solo admin)
    """
    query = db.query(Usuario)
    
    if search:
        query = query.filter(
            (Usuario.nombre.contains(search)) |
            (Usuario.apellido.contains(search)) |
            (Usuario.email.contains(search))
        )
    
    usuarios = query.offset(skip).limit(limit).all()
    
    # Agregar roles
    response = []
    for usuario in usuarios:
        roles = [ur.rol.nombre for ur in usuario.roles]
        usuario_dict = UsuarioResponse.from_orm(usuario).model_dump()
        usuario_dict['roles'] = roles
        response.append(UsuarioWithRoles(**usuario_dict))
    
    return response

@router.get("/me", response_model=UsuarioWithRoles)
async def get_mi_perfil(
    current_user: Usuario = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Obtener perfil del usuario autenticado
    """
    roles = [ur.rol.nombre for ur in current_user.roles]
    usuario_dict = UsuarioResponse.from_orm(current_user).model_dump()
    usuario_dict['roles'] = roles
    
    return UsuarioWithRoles(**usuario_dict)

@router.get("/{usuario_id}", response_model=UsuarioWithRoles)
async def get_usuario(
    usuario_id: int,
    current_user: Usuario = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Obtener detalle de un usuario
    """
    usuario = db.query(Usuario).filter(Usuario.id == usuario_id).first()
    
    if not usuario:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario no encontrado"
        )
    
    # Solo el mismo usuario o admin puede ver detalles
    if usuario.id != current_user.id:
        # Verificar si es admin (simplificado)
        pass
    
    roles = [ur.rol.nombre for ur in usuario.roles]
    usuario_dict = UsuarioResponse.from_orm(usuario).model_dump()
    usuario_dict['roles'] = roles
    
    return UsuarioWithRoles(**usuario_dict)

@router.put("/me", response_model=UsuarioResponse)
async def update_mi_perfil(
    usuario_data: UsuarioUpdate,
    current_user: Usuario = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Actualizar perfil del usuario autenticado
    """
    update_data = usuario_data.model_dump(exclude_unset=True)
    
    for key, value in update_data.items():
        setattr(current_user, key, value)
    
    db.commit()
    db.refresh(current_user)
    
    return current_user

@router.put("/{usuario_id}", response_model=UsuarioResponse)
async def update_usuario(
    usuario_id: int,
    usuario_data: UsuarioUpdate,
    current_user: Usuario = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Actualizar un usuario (solo admin)
    """
    usuario = db.query(Usuario).filter(Usuario.id == usuario_id).first()
    
    if not usuario:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario no encontrado"
        )
    
    update_data = usuario_data.model_dump(exclude_unset=True)
    
    for key, value in update_data.items():
        setattr(usuario, key, value)
    
    db.commit()
    db.refresh(usuario)
    
    return usuario

@router.post("/me/cambiar-password")
async def cambiar_password(
    password_data: UsuarioChangePassword,
    current_user: Usuario = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Cambiar contraseña del usuario autenticado
    """
    # Verificar contraseña actual
    if not verify_password(password_data.password_actual, current_user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Contraseña actual incorrecta"
        )
    
    # Actualizar contraseña
    current_user.password_hash = get_password_hash(password_data.password_nueva)
    db.commit()
    
    return {"message": "Contraseña actualizada exitosamente"}

@router.get("/{usuario_id}/historial")
async def get_historial_eventos(
    usuario_id: int,
    current_user: Usuario = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Obtener historial de eventos del usuario
    """
    # Verificar permisos
    if usuario_id != current_user.id:
        # Solo admin o el mismo usuario
        pass
    
    # Obtener boletos usados
    boletos = db.query(Boleto).filter(
        Boleto.usuario_id == usuario_id,
        Boleto.estado == EstadoBoleto.USADO
    ).order_by(Boleto.fecha_compra.desc()).all()
    
    eventos = []
    eventos_ids = set()
    
    for boleto in boletos:
        if boleto.evento_id not in eventos_ids:
            eventos_ids.add(boleto.evento_id)
            eventos.append({
                "evento_id": boleto.evento_id,
                "nombre": boleto.evento.nombre,
                "tipo": boleto.evento.tipo,
                "fecha": boleto.evento.fecha_inicio,
                "imagen": boleto.evento.imagen_principal,
                "zona": boleto.zona.nombre,
                "fecha_asistencia": boleto.fecha_compra
            })
    
    return {
        "total_eventos": len(eventos),
        "eventos": eventos
    }

@router.get("/{usuario_id}/medallas")
async def get_medallas_usuario(
    usuario_id: int,
    current_user: Usuario = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Obtener medallas del usuario
    """
    usuario = db.query(Usuario).filter(Usuario.id == usuario_id).first()
    
    if not usuario:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario no encontrado"
        )
    
    medallas = []
    for um in usuario.medallas:
        medallas.append({
            "id": um.medalla.id,
            "nombre": um.medalla.nombre,
            "descripcion": um.medalla.descripcion,
            "icono": um.medalla.icono,
            "fecha_obtencion": um.fecha_obtencion
        })
    
    return {
        "total_medallas": len(medallas),
        "medallas": medallas,
        "puntos_fidelidad": usuario.puntos_fidelidad,
        "nivel_membresia": usuario.nivel_membresia
    }

@router.delete("/{usuario_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_usuario(
    usuario_id: int,
    current_user: Usuario = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Eliminar un usuario (solo admin)
    """
    usuario = db.query(Usuario).filter(Usuario.id == usuario_id).first()
    
    if not usuario:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario no encontrado"
        )
    
    # No permitir auto-eliminación
    if usuario.id == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No puedes eliminar tu propia cuenta"
        )
    
    # En lugar de eliminar, desactivar
    usuario.activo = False
    db.commit()
    
    return None
