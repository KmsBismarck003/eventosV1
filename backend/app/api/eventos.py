from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc, asc
from typing import List, Optional
from datetime import datetime

from app.database.mysql import get_db
from app.models.evento import Evento, Zona, EstadoEvento, TipoEvento
from app.models.usuario import Usuario
from app.schemas.evento import (
    EventoCreate,
    EventoUpdate,
    EventoResponse,
    EventoListResponse,
    ZonaCreate,
    ZonaUpdate,
    ZonaResponse,
    EventoEstadisticas
)
from app.api.auth import get_current_active_user
from decimal import Decimal

router = APIRouter()

@router.get("/", response_model=List[EventoListResponse])
async def get_eventos(
    skip: int = Query(0, ge=0),
    limit: int = Query(10, ge=1, le=100),
    tipo: Optional[TipoEvento] = None,
    estado: Optional[EstadoEvento] = None,
    search: Optional[str] = None,
    sort_by: str = Query("fecha_inicio", regex="^(fecha_inicio|nombre|fecha_creacion)$"),
    sort_order: str = Query("asc", regex="^(asc|desc)$"),
    db: Session = Depends(get_db)
):
    """
    Obtener lista de eventos con filtros y paginación
    """
    query = db.query(Evento)
    
    # Filtros
    if tipo:
        query = query.filter(Evento.tipo == tipo)
    
    if estado:
        query = query.filter(Evento.estado == estado)
    else:
        # Por defecto no mostrar eventos cancelados o finalizados
        query = query.filter(Evento.estado.in_(['preventa', 'en_curso', 'proximo']))
    
    if search:
        query = query.filter(
            (Evento.nombre.contains(search)) |
            (Evento.descripcion.contains(search))
        )
    
    # Ordenamiento
    order_column = getattr(Evento, sort_by)
    if sort_order == "desc":
        query = query.order_by(desc(order_column))
    else:
        query = query.order_by(asc(order_column))
    
    # Paginación
    eventos = query.offset(skip).limit(limit).all()
    
    # Construir respuesta con cálculos
    response = []
    for evento in eventos:
        response.append(EventoListResponse(
            id=evento.id,
            nombre=evento.nombre,
            tipo=evento.tipo,
            fecha_inicio=evento.fecha_inicio,
            estado=evento.estado,
            imagen_principal=evento.imagen_principal,
            boletos_vendidos=evento.boletos_vendidos,
            porcentaje_ocupacion=evento.porcentaje_ocupacion
        ))
    
    return response

@router.get("/{evento_id}", response_model=EventoResponse)
async def get_evento(
    evento_id: int,
    db: Session = Depends(get_db)
):
    """
    Obtener detalle de un evento específico
    """
    evento = db.query(Evento).filter(Evento.id == evento_id).first()
    
    if not evento:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Evento no encontrado"
        )
    
    return evento

@router.post("/", response_model=EventoResponse, status_code=status.HTTP_201_CREATED)
async def create_evento(
    evento_data: EventoCreate,
    current_user: Usuario = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Crear un nuevo evento (requiere autenticación de admin)
    """
    # Crear evento
    nuevo_evento = Evento(
        nombre=evento_data.nombre,
        descripcion=evento_data.descripcion,
        tipo=evento_data.tipo,
        fecha_inicio=evento_data.fecha_inicio,
        fecha_fin=evento_data.fecha_fin,
        capacidad_total=evento_data.capacidad_total,
        imagen_principal=evento_data.imagen_principal,
        creado_por=current_user.id
    )
    
    db.add(nuevo_evento)
    db.flush()  # Para obtener el ID
    
    # Crear zonas
    for zona_data in evento_data.zonas:
        nueva_zona = Zona(
            evento_id=nuevo_evento.id,
            nombre=zona_data.nombre,
            capacidad=zona_data.capacidad,
            precio_base=zona_data.precio_base,
            disponibles=zona_data.capacidad  # Inicialmente todos disponibles
        )
        db.add(nueva_zona)
    
    db.commit()
    db.refresh(nuevo_evento)
    
    return nuevo_evento

@router.put("/{evento_id}", response_model=EventoResponse)
async def update_evento(
    evento_id: int,
    evento_data: EventoUpdate,
    current_user: Usuario = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Actualizar un evento existente
    """
    evento = db.query(Evento).filter(Evento.id == evento_id).first()
    
    if not evento:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Evento no encontrado"
        )
    
    # Actualizar campos
    update_data = evento_data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(evento, key, value)
    
    db.commit()
    db.refresh(evento)
    
    return evento

@router.delete("/{evento_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_evento(
    evento_id: int,
    current_user: Usuario = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Eliminar un evento
    """
    evento = db.query(Evento).filter(Evento.id == evento_id).first()
    
    if not evento:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Evento no encontrado"
        )
    
    # Verificar que no tenga boletos vendidos
    if evento.boletos_vendidos > 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No se puede eliminar un evento con boletos vendidos. Cancélalo en su lugar."
        )
    
    db.delete(evento)
    db.commit()
    
    return None

@router.get("/{evento_id}/estadisticas", response_model=EventoEstadisticas)
async def get_estadisticas_evento(
    evento_id: int,
    current_user: Usuario = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Obtener estadísticas detalladas de un evento
    """
    evento = db.query(Evento).filter(Evento.id == evento_id).first()
    
    if not evento:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Evento no encontrado"
        )
    
    # Calcular ingresos por zona
    ingresos_por_zona = {}
    ingresos_totales = Decimal('0.00')
    
    for zona in evento.zonas:
        boletos_vendidos_zona = zona.capacidad - zona.disponibles
        ingresos_zona = zona.precio_base * boletos_vendidos_zona
        ingresos_por_zona[zona.nombre] = {
            "boletos_vendidos": boletos_vendidos_zona,
            "ingresos": float(ingresos_zona)
        }
        ingresos_totales += ingresos_zona
    
    return EventoEstadisticas(
        evento_id=evento.id,
        nombre_evento=evento.nombre,
        boletos_vendidos=evento.boletos_vendidos,
        capacidad_total=evento.capacidad_total,
        porcentaje_ocupacion=evento.porcentaje_ocupacion,
        ingresos_totales=ingresos_totales,
        ingresos_por_zona=ingresos_por_zona
    )

# Endpoints para gestión de zonas
@router.post("/{evento_id}/zonas", response_model=ZonaResponse)
async def create_zona(
    evento_id: int,
    zona_data: ZonaCreate,
    current_user: Usuario = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Agregar una nueva zona a un evento
    """
    evento = db.query(Evento).filter(Evento.id == evento_id).first()
    
    if not evento:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Evento no encontrado"
        )
    
    nueva_zona = Zona(
        evento_id=evento_id,
        nombre=zona_data.nombre,
        capacidad=zona_data.capacidad,
        precio_base=zona_data.precio_base,
        disponibles=zona_data.capacidad
    )
    
    db.add(nueva_zona)
    
    # Actualizar capacidad total del evento
    evento.capacidad_total += zona_data.capacidad
    
    db.commit()
    db.refresh(nueva_zona)
    
    return nueva_zona

@router.put("/zonas/{zona_id}", response_model=ZonaResponse)
async def update_zona(
    zona_id: int,
    zona_data: ZonaUpdate,
    current_user: Usuario = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Actualizar una zona
    """
    zona = db.query(Zona).filter(Zona.id == zona_id).first()
    
    if not zona:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Zona no encontrada"
        )
    
    # Actualizar campos
    update_data = zona_data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(zona, key, value)
    
    db.commit()
    db.refresh(zona)
    
    return zona
