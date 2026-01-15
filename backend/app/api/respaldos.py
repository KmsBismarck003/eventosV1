from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List, Optional
from pydantic import BaseModel
from datetime import datetime
import subprocess
import os
import json

from app.database.mysql import get_db
from app.models.respaldo import Respaldo, ConfiguracionRespaldo, TipoRespaldo, EstadoRespaldo
from app.models.usuario import Usuario
from app.api.auth import get_current_active_user
from app.config import settings

router = APIRouter()

class RespaldoCreate(BaseModel):
    tipo: TipoRespaldo
    tablas: Optional[List[str]] = None

class ConfiguracionCreate(BaseModel):
    tipo: TipoRespaldo
    periodicidad: str
    hora_ejecucion: Optional[str] = None

@router.get("/", response_model=List[dict])
async def get_respaldos(
    current_user: Usuario = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Listar todos los respaldos
    """
    respaldos = db.query(Respaldo).order_by(Respaldo.fecha_creacion.desc()).all()
    
    return [
        {
            "id": r.id,
            "tipo": r.tipo,
            "ruta_archivo": r.ruta_archivo,
            "tamanio": r.tamanio,
            "fecha_creacion": r.fecha_creacion,
            "estado": r.estado,
            "mensaje_error": r.mensaje_error,
            "tablas_incluidas": json.loads(r.tablas_incluidas) if r.tablas_incluidas else []
        }
        for r in respaldos
    ]

@router.post("/crear")
async def crear_respaldo(
    respaldo_data: RespaldoCreate,
    background_tasks: BackgroundTasks,
    current_user: Usuario = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Crear un respaldo de la base de datos
    """
    # Crear registro de respaldo
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    nombre_archivo = f"backup_{respaldo_data.tipo.value}_{timestamp}.sql"
    ruta_completa = os.path.join(settings.BACKUP_DIR, nombre_archivo)
    
    respaldo = Respaldo(
        tipo=respaldo_data.tipo,
        ruta_archivo=ruta_completa,
        estado=EstadoRespaldo.EN_PROCESO,
        tablas_incluidas=json.dumps(respaldo_data.tablas) if respaldo_data.tablas else None
    )
    
    db.add(respaldo)
    db.commit()
    db.refresh(respaldo)
    
    # Ejecutar respaldo en background
    background_tasks.add_task(
        ejecutar_respaldo,
        respaldo.id,
        respaldo_data.tipo,
        ruta_completa,
        respaldo_data.tablas
    )
    
    return {
        "message": "Respaldo iniciado",
        "respaldo_id": respaldo.id,
        "estado": "en_proceso"
    }

async def ejecutar_respaldo(
    respaldo_id: int,
    tipo: TipoRespaldo,
    ruta_archivo: str,
    tablas: Optional[List[str]] = None
):
    """
    Ejecuta el respaldo de la base de datos
    """
    from app.database.mysql import SessionLocal
    db = SessionLocal()
    
    try:
        # Asegurar que el directorio existe
        os.makedirs(settings.BACKUP_DIR, exist_ok=True)
        
        # Construir comando mysqldump
        cmd = [
            "mysqldump",
            "-h", settings.MYSQL_HOST,
            "-P", str(settings.MYSQL_PORT),
            "-u", settings.MYSQL_USER,
            f"-p{settings.MYSQL_PASSWORD}",
        ]
        
        if tablas:
            cmd.extend([settings.MYSQL_DATABASE] + tablas)
        else:
            cmd.append(settings.MYSQL_DATABASE)
        
        # Ejecutar respaldo
        with open(ruta_archivo, 'w') as f:
            result = subprocess.run(
                cmd,
                stdout=f,
                stderr=subprocess.PIPE,
                text=True
            )
        
        if result.returncode == 0:
            # Obtener tamaño del archivo
            tamanio = os.path.getsize(ruta_archivo)
            
            # Comprimir
            subprocess.run(["gzip", ruta_archivo])
            ruta_comprimida = ruta_archivo + ".gz"
            tamanio_comprimido = os.path.getsize(ruta_comprimida)
            
            # Actualizar registro
            respaldo = db.query(Respaldo).filter(Respaldo.id == respaldo_id).first()
            respaldo.estado = EstadoRespaldo.EXITOSO
            respaldo.ruta_archivo = ruta_comprimida
            respaldo.tamanio = tamanio_comprimido
            db.commit()
        else:
            # Error en el respaldo
            respaldo = db.query(Respaldo).filter(Respaldo.id == respaldo_id).first()
            respaldo.estado = EstadoRespaldo.FALLIDO
            respaldo.mensaje_error = result.stderr
            db.commit()
    
    except Exception as e:
        # Manejar errores
        respaldo = db.query(Respaldo).filter(Respaldo.id == respaldo_id).first()
        respaldo.estado = EstadoRespaldo.FALLIDO
        respaldo.mensaje_error = str(e)
        db.commit()
    
    finally:
        db.close()

@router.post("/{respaldo_id}/restaurar")
async def restaurar_respaldo(
    respaldo_id: int,
    current_user: Usuario = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Restaurar desde un respaldo
    """
    respaldo = db.query(Respaldo).filter(Respaldo.id == respaldo_id).first()
    
    if not respaldo:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Respaldo no encontrado"
        )
    
    if respaldo.estado != EstadoRespaldo.EXITOSO:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Solo se pueden restaurar respaldos exitosos"
        )
    
    try:
        # Descomprimir si está comprimido
        ruta_archivo = respaldo.ruta_archivo
        if ruta_archivo.endswith('.gz'):
            subprocess.run(["gunzip", "-k", ruta_archivo])
            ruta_archivo = ruta_archivo[:-3]
        
        # Ejecutar restauración
        cmd = [
            "mysql",
            "-h", settings.MYSQL_HOST,
            "-P", str(settings.MYSQL_PORT),
            "-u", settings.MYSQL_USER,
            f"-p{settings.MYSQL_PASSWORD}",
            settings.MYSQL_DATABASE
        ]
        
        with open(ruta_archivo, 'r') as f:
            result = subprocess.run(
                cmd,
                stdin=f,
                stderr=subprocess.PIPE,
                text=True
            )
        
        if result.returncode == 0:
            return {
                "message": "Respaldo restaurado exitosamente",
                "respaldo_id": respaldo_id
            }
        else:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Error al restaurar: {result.stderr}"
            )
    
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error al restaurar respaldo: {str(e)}"
        )

@router.get("/configuracion")
async def get_configuracion(
    current_user: Usuario = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Obtener configuración de respaldos automáticos
    """
    configs = db.query(ConfiguracionRespaldo).all()
    
    return [
        {
            "id": c.id,
            "tipo": c.tipo,
            "periodicidad": c.periodicidad,
            "hora_ejecucion": str(c.hora_ejecucion) if c.hora_ejecucion else None,
            "activo": c.activo,
            "ultima_ejecucion": c.ultima_ejecucion,
            "proxima_ejecucion": c.proxima_ejecucion
        }
        for c in configs
    ]

@router.post("/configuracion")
async def crear_configuracion(
    config_data: ConfiguracionCreate,
    current_user: Usuario = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Crear configuración de respaldo automático
    """
    from datetime import time
    
    hora = None
    if config_data.hora_ejecucion:
        h, m = map(int, config_data.hora_ejecucion.split(':'))
        hora = time(hour=h, minute=m)
    
    config = ConfiguracionRespaldo(
        tipo=config_data.tipo,
        periodicidad=config_data.periodicidad,
        hora_ejecucion=hora
    )
    
    db.add(config)
    db.commit()
    db.refresh(config)
    
    return {
        "message": "Configuración creada",
        "config_id": config.id
    }

@router.put("/configuracion/{config_id}")
async def actualizar_configuracion(
    config_id: int,
    activo: bool,
    current_user: Usuario = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Activar/desactivar configuración de respaldo
    """
    config = db.query(ConfiguracionRespaldo).filter(
        ConfiguracionRespaldo.id == config_id
    ).first()
    
    if not config:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Configuración no encontrada"
        )
    
    config.activo = activo
    db.commit()
    
    return {
        "message": "Configuración actualizada",
        "activo": config.activo
    }

@router.delete("/{respaldo_id}")
async def eliminar_respaldo(
    respaldo_id: int,
    current_user: Usuario = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Eliminar un respaldo
    """
    respaldo = db.query(Respaldo).filter(Respaldo.id == respaldo_id).first()
    
    if not respaldo:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Respaldo no encontrado"
        )
    
    # Eliminar archivo físico
    try:
        if os.path.exists(respaldo.ruta_archivo):
            os.remove(respaldo.ruta_archivo)
    except Exception as e:
        print(f"Error al eliminar archivo: {e}")
    
    # Eliminar registro
    db.delete(respaldo)
    db.commit()
    
    return {"message": "Respaldo eliminado"}
