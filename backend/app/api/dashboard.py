from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from datetime import datetime, timedelta
from typing import Optional

from app.database.mysql import get_db
from app.models.evento import Evento, EstadoEvento
from app.models.boleto import Boleto, Pago, EstadoPago
from app.models.usuario import Usuario
from app.api.auth import get_current_active_user
from decimal import Decimal

router = APIRouter()

@router.get("/estadisticas")
async def get_estadisticas_generales(
    current_user: Usuario = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Obtener estadísticas generales del sistema
    """
    # Total de eventos
    total_eventos = db.query(func.count(Evento.id)).scalar()
    eventos_activos = db.query(func.count(Evento.id)).filter(
        Evento.estado.in_([EstadoEvento.PREVENTA, EstadoEvento.EN_CURSO, EstadoEvento.PROXIMO])
    ).scalar()
    
    # Total de usuarios
    total_usuarios = db.query(func.count(Usuario.id)).scalar()
    usuarios_activos = db.query(func.count(Usuario.id)).filter(
        Usuario.activo == True
    ).scalar()
    
    # Total de boletos vendidos
    total_boletos = db.query(func.count(Boleto.id)).scalar()
    
    # Ingresos totales
    ingresos_totales = db.query(func.sum(Pago.monto)).filter(
        Pago.estado == EstadoPago.COMPLETADO
    ).scalar() or Decimal('0.00')
    
    # Ingresos del mes actual
    inicio_mes = datetime.now().replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    ingresos_mes = db.query(func.sum(Pago.monto)).filter(
        Pago.estado == EstadoPago.COMPLETADO,
        Pago.fecha_pago >= inicio_mes
    ).scalar() or Decimal('0.00')
    
    # Evento más popular
    evento_popular = db.query(
        Evento.nombre,
        func.count(Boleto.id).label('boletos')
    ).join(Boleto).group_by(Evento.id).order_by(desc('boletos')).first()
    
    return {
        "eventos": {
            "total": total_eventos,
            "activos": eventos_activos
        },
        "usuarios": {
            "total": total_usuarios,
            "activos": usuarios_activos
        },
        "boletos": {
            "total": total_boletos
        },
        "ingresos": {
            "total": float(ingresos_totales),
            "mes_actual": float(ingresos_mes)
        },
        "evento_popular": {
            "nombre": evento_popular[0] if evento_popular else None,
            "boletos_vendidos": evento_popular[1] if evento_popular else 0
        }
    }

@router.get("/ventas-por-dia")
async def get_ventas_por_dia(
    dias: int = Query(30, ge=1, le=365),
    current_user: Usuario = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Obtener ventas por día para gráficas
    """
    fecha_inicio = datetime.now() - timedelta(days=dias)
    
    ventas = db.query(
        func.date(Pago.fecha_pago).label('fecha'),
        func.count(Pago.id).label('cantidad'),
        func.sum(Pago.monto).label('total')
    ).filter(
        Pago.estado == EstadoPago.COMPLETADO,
        Pago.fecha_pago >= fecha_inicio
    ).group_by(func.date(Pago.fecha_pago)).order_by('fecha').all()
    
    return [
        {
            "fecha": v.fecha.strftime('%Y-%m-%d'),
            "cantidad": v.cantidad,
            "total": float(v.total)
        }
        for v in ventas
    ]

@router.get("/eventos-activos")
async def get_eventos_activos(
    current_user: Usuario = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Obtener lista de eventos activos con métricas
    """
    eventos = db.query(Evento).filter(
        Evento.estado.in_([EstadoEvento.PREVENTA, EstadoEvento.EN_CURSO, EstadoEvento.PROXIMO])
    ).order_by(Evento.fecha_inicio).all()
    
    resultado = []
    for evento in eventos:
        # Calcular métricas
        boletos_vendidos = sum(zona.capacidad - zona.disponibles for zona in evento.zonas)
        porcentaje_ocupacion = (boletos_vendidos / evento.capacidad_total * 100) if evento.capacidad_total > 0 else 0
        
        # Calcular ingresos
        ingresos = db.query(func.sum(Pago.monto)).join(Boleto).filter(
            Boleto.evento_id == evento.id,
            Pago.estado == EstadoPago.COMPLETADO
        ).scalar() or Decimal('0.00')
        
        resultado.append({
            "id": evento.id,
            "nombre": evento.nombre,
            "fecha_inicio": evento.fecha_inicio,
            "estado": evento.estado,
            "boletos_vendidos": boletos_vendidos,
            "capacidad_total": evento.capacidad_total,
            "porcentaje_ocupacion": round(porcentaje_ocupacion, 2),
            "ingresos": float(ingresos)
        })
    
    return resultado

@router.get("/ventas-por-evento/{evento_id}")
async def get_ventas_por_evento(
    evento_id: int,
    current_user: Usuario = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Obtener detalle de ventas de un evento específico
    """
    evento = db.query(Evento).filter(Evento.id == evento_id).first()
    
    if not evento:
        return {"error": "Evento no encontrado"}
    
    # Ventas por zona
    ventas_por_zona = []
    for zona in evento.zonas:
        boletos_vendidos = zona.capacidad - zona.disponibles
        ingresos = zona.precio_base * boletos_vendidos
        
        ventas_por_zona.append({
            "zona": zona.nombre,
            "capacidad": zona.capacidad,
            "vendidos": boletos_vendidos,
            "disponibles": zona.disponibles,
            "precio": float(zona.precio_base),
            "ingresos": float(ingresos),
            "porcentaje": round((boletos_vendidos / zona.capacidad * 100) if zona.capacidad > 0 else 0, 2)
        })
    
    # Total de ingresos
    ingresos_totales = sum(v["ingresos"] for v in ventas_por_zona)
    
    # Ventas por día
    ventas_diarias = db.query(
        func.date(Boleto.fecha_compra).label('fecha'),
        func.count(Boleto.id).label('cantidad')
    ).filter(
        Boleto.evento_id == evento_id
    ).group_by(func.date(Boleto.fecha_compra)).order_by('fecha').all()
    
    return {
        "evento": {
            "id": evento.id,
            "nombre": evento.nombre,
            "fecha_inicio": evento.fecha_inicio
        },
        "resumen": {
            "ingresos_totales": ingresos_totales,
            "boletos_vendidos": sum(v["vendidos"] for v in ventas_por_zona),
            "capacidad_total": evento.capacidad_total
        },
        "ventas_por_zona": ventas_por_zona,
        "ventas_diarias": [
            {
                "fecha": v.fecha.strftime('%Y-%m-%d'),
                "cantidad": v.cantidad
            }
            for v in ventas_diarias
        ]
    }

@router.get("/top-usuarios")
async def get_top_usuarios(
    limite: int = Query(10, ge=1, le=50),
    current_user: Usuario = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Obtener usuarios con más boletos comprados
    """
    top_usuarios = db.query(
        Usuario.nombre,
        Usuario.apellido,
        Usuario.email,
        Usuario.puntos_fidelidad,
        Usuario.nivel_membresia,
        func.count(Boleto.id).label('boletos')
    ).join(Boleto).group_by(Usuario.id).order_by(desc('boletos')).limit(limite).all()
    
    return [
        {
            "nombre": f"{u.nombre} {u.apellido}",
            "email": u.email,
            "puntos_fidelidad": u.puntos_fidelidad,
            "nivel_membresia": u.nivel_membresia,
            "boletos_comprados": u.boletos
        }
        for u in top_usuarios
    ]
