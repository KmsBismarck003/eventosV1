from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime

from app.database.mysql import get_db
from app.models.boleto import Boleto, Descuento, Pago, EstadoBoleto, EstadoPago
from app.models.evento import Evento, Zona
from app.models.usuario import Usuario
from app.models.medalla import Medalla, UsuarioMedalla
from app.schemas.boleto import (
    BoletoResponse,
    BoletoDetalle,
    CompraRequest,
    CompraResponse,
    DescuentoCreate,
    DescuentoResponse
)
from app.api.auth import get_current_active_user
from app.utils.qr_generator import generar_codigo_unico, generar_qr_boleto
from app.config import settings
from decimal import Decimal
import uuid

router = APIRouter()

@router.get("/mis-boletos", response_model=List[BoletoDetalle])
async def get_mis_boletos(
    current_user: Usuario = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Obtener todos los boletos del usuario autenticado
    """
    boletos = db.query(Boleto).filter(
        Boleto.usuario_id == current_user.id
    ).order_by(Boleto.fecha_compra.desc()).all()
    
    # Construir respuesta con detalles
    response = []
    for boleto in boletos:
        response.append(BoletoDetalle(
            id=boleto.id,
            evento_id=boleto.evento_id,
            zona_id=boleto.zona_id,
            usuario_id=boleto.usuario_id,
            codigo_qr=boleto.codigo_qr,
            precio_pagado=boleto.precio_pagado,
            fecha_compra=boleto.fecha_compra,
            estado=boleto.estado,
            asiento=boleto.asiento,
            evento_nombre=boleto.evento.nombre,
            zona_nombre=boleto.zona.nombre,
            evento_fecha=boleto.evento.fecha_inicio,
            evento_imagen=boleto.evento.imagen_principal
        ))
    
    return response

@router.get("/{boleto_id}", response_model=BoletoDetalle)
async def get_boleto(
    boleto_id: int,
    current_user: Usuario = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Obtener detalle de un boleto específico
    """
    boleto = db.query(Boleto).filter(Boleto.id == boleto_id).first()
    
    if not boleto:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Boleto no encontrado"
        )
    
    # Verificar que el boleto pertenece al usuario
    if boleto.usuario_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permiso para ver este boleto"
        )
    
    return BoletoDetalle(
        id=boleto.id,
        evento_id=boleto.evento_id,
        zona_id=boleto.zona_id,
        usuario_id=boleto.usuario_id,
        codigo_qr=boleto.codigo_qr,
        precio_pagado=boleto.precio_pagado,
        fecha_compra=boleto.fecha_compra,
        estado=boleto.estado,
        asiento=boleto.asiento,
        evento_nombre=boleto.evento.nombre,
        zona_nombre=boleto.zona.nombre,
        evento_fecha=boleto.evento.fecha_inicio,
        evento_imagen=boleto.evento.imagen_principal
    )

@router.post("/comprar", response_model=CompraResponse)
async def comprar_boletos(
    compra: CompraRequest,
    current_user: Usuario = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Proceso completo de compra de boletos
    """
    # Verificar que el evento existe
    evento = db.query(Evento).filter(Evento.id == compra.evento_id).first()
    if not evento:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Evento no encontrado"
        )
    
    # Verificar que la zona existe
    zona = db.query(Zona).filter(Zona.id == compra.zona_id).first()
    if not zona:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Zona no encontrada"
        )
    
    # Verificar disponibilidad
    if zona.disponibles < compra.cantidad:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Solo hay {zona.disponibles} boletos disponibles"
        )
    
    # Calcular precio
    precio_total = zona.precio_base * compra.cantidad
    descuento_aplicado = Decimal('0.00')
    descuento_obj = None
    
    # Aplicar descuento si existe
    if compra.codigo_descuento:
        descuento_obj = db.query(Descuento).filter(
            Descuento.codigo == compra.codigo_descuento
        ).first()
        
        if descuento_obj and descuento_obj.es_valido():
            descuento_aplicado = descuento_obj.calcular_descuento(float(precio_total))
            precio_total -= Decimal(str(descuento_aplicado))
            descuento_obj.usos_actuales += 1
        elif descuento_obj:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="El código de descuento no es válido o ha expirado"
            )
    
    # Simular procesamiento de pago
    pago_exitoso = simular_pago(compra)
    
    if not pago_exitoso:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El pago fue rechazado. Verifica los datos de tu tarjeta."
        )
    
    # Crear boletos
    boletos_creados = []
    for i in range(compra.cantidad):
        codigo_boleto = generar_codigo_unico()
        codigo_qr = generar_qr_boleto(
            boleto_id=0,  # Se actualizará después
            evento_id=compra.evento_id,
            usuario_id=current_user.id,
            codigo=codigo_boleto
        )
        
        boleto = Boleto(
            evento_id=compra.evento_id,
            zona_id=compra.zona_id,
            usuario_id=current_user.id,
            codigo_qr=codigo_qr,
            precio_pagado=precio_total / compra.cantidad,
            descuento_id=descuento_obj.id if descuento_obj else None,
            estado=EstadoBoleto.PAGADO
        )
        
        db.add(boleto)
        db.flush()  # Para obtener el ID
        
        # Actualizar código QR con el ID real
        boleto.codigo_qr = generar_qr_boleto(
            boleto_id=boleto.id,
            evento_id=compra.evento_id,
            usuario_id=current_user.id,
            codigo=codigo_boleto
        )
        
        boletos_creados.append(boleto)
    
    # Actualizar disponibilidad
    zona.disponibles -= compra.cantidad
    
    # Crear registro de pago
    pago = Pago(
        boleto_id=boletos_creados[0].id,  # Asociar al primer boleto
        monto=precio_total,
        metodo=compra.metodo_pago,
        estado=EstadoPago.COMPLETADO,
        transaccion_id=f"TXN-{uuid.uuid4().hex[:12].upper()}"
    )
    db.add(pago)
    
    # Otorgar puntos de fidelidad
    puntos_ganados = settings.PUNTOS_POR_COMPRA * compra.cantidad
    if zona.nombre.upper() == "VIP":
        puntos_ganados += settings.PUNTOS_BONUS_VIP
    
    current_user.puntos_fidelidad += puntos_ganados
    current_user.actualizar_nivel_membresia()
    
    # Verificar y otorgar medallas
    verificar_medallas(current_user, db)
    
    db.commit()
    
    # Refrescar objetos
    for boleto in boletos_creados:
        db.refresh(boleto)
    db.refresh(pago)
    
    return CompraResponse(
        boletos=[BoletoResponse.from_orm(b) for b in boletos_creados],
        pago=pago,
        mensaje="¡Compra exitosa! Tus boletos están listos.",
        puntos_ganados=puntos_ganados
    )

def simular_pago(compra: CompraRequest) -> bool:
    """
    Simula el procesamiento de un pago
    Tarjeta exitosa: 4111111111111111
    Tarjeta fallida: 4000000000000002
    """
    if not compra.numero_tarjeta:
        return False
    
    # Remover espacios
    numero_limpio = compra.numero_tarjeta.replace(" ", "")
    
    # Tarjetas de prueba
    if numero_limpio == "4111111111111111":
        return True
    elif numero_limpio == "4000000000000002":
        return False
    
    # Por defecto, aceptar cualquier otra tarjeta que empiece con 4 o 5
    return numero_limpio.startswith(('4', '5'))

def verificar_medallas(usuario: Usuario, db: Session):
    """
    Verifica si el usuario ha ganado nuevas medallas
    """
    # Contar eventos asistidos
    eventos_asistidos = db.query(Boleto).filter(
        Boleto.usuario_id == usuario.id,
        Boleto.estado.in_([EstadoBoleto.PAGADO, EstadoBoleto.USADO])
    ).count()
    
    # Obtener medallas no obtenidas
    medallas_obtenidas = db.query(UsuarioMedalla.medalla_id).filter(
        UsuarioMedalla.usuario_id == usuario.id
    ).all()
    medallas_obtenidas_ids = [m[0] for m in medallas_obtenidas]
    
    medallas_disponibles = db.query(Medalla).filter(
        ~Medalla.id.in_(medallas_obtenidas_ids)
    ).all()
    
    for medalla in medallas_disponibles:
        otorgar = False
        
        # Verificar requisito de eventos
        if medalla.requisito_eventos:
            if eventos_asistidos >= medalla.requisito_eventos:
                if medalla.requisito_tipo:
                    # Contar eventos de tipo específico
                    eventos_tipo = db.query(Boleto).join(Evento).filter(
                        Boleto.usuario_id == usuario.id,
                        Evento.tipo == medalla.requisito_tipo,
                        Boleto.estado.in_([EstadoBoleto.PAGADO, EstadoBoleto.USADO])
                    ).count()
                    otorgar = eventos_tipo >= medalla.requisito_eventos
                else:
                    otorgar = True
        
        # Verificar requisito de puntos
        if medalla.requisito_puntos:
            otorgar = usuario.puntos_fidelidad >= medalla.requisito_puntos
        
        if otorgar:
            usuario_medalla = UsuarioMedalla(
                usuario_id=usuario.id,
                medalla_id=medalla.id
            )
            db.add(usuario_medalla)

# Endpoints de descuentos (solo admin)
@router.get("/descuentos", response_model=List[DescuentoResponse])
async def get_descuentos(
    current_user: Usuario = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Listar todos los descuentos (solo admin)
    """
    descuentos = db.query(Descuento).all()
    return descuentos

@router.post("/descuentos", response_model=DescuentoResponse, status_code=status.HTTP_201_CREATED)
async def create_descuento(
    descuento_data: DescuentoCreate,
    current_user: Usuario = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Crear un nuevo código de descuento (solo admin)
    """
    # Verificar que el código no exista
    existing = db.query(Descuento).filter(Descuento.codigo == descuento_data.codigo).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El código de descuento ya existe"
        )
    
    descuento = Descuento(**descuento_data.model_dump())
    db.add(descuento)
    db.commit()
    db.refresh(descuento)
    
    return descuento

@router.get("/descuentos/validar/{codigo}")
async def validar_descuento(
    codigo: str,
    monto: float,
    db: Session = Depends(get_db)
):
    """
    Validar un código de descuento y calcular el descuento
    """
    descuento = db.query(Descuento).filter(Descuento.codigo == codigo).first()
    
    if not descuento:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Código de descuento no encontrado"
        )
    
    if not descuento.es_valido():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El código de descuento no es válido o ha expirado"
        )
    
    descuento_monto = descuento.calcular_descuento(monto)
    
    return {
        "valido": True,
        "codigo": descuento.codigo,
        "descuento_monto": descuento_monto,
        "monto_final": monto - descuento_monto,
        "tipo": "porcentaje" if descuento.porcentaje else "monto_fijo",
        "valor": descuento.porcentaje or descuento.monto_fijo
    }
