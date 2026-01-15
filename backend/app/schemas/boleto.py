from pydantic import BaseModel, validator
from typing import Optional
from datetime import datetime
from decimal import Decimal
from app.models.boleto import EstadoBoleto, MetodoPago, EstadoPago

# Schema de Descuento
class DescuentoBase(BaseModel):
    codigo: str
    porcentaje: Optional[Decimal] = None
    monto_fijo: Optional[Decimal] = None
    fecha_inicio: Optional[datetime] = None
    fecha_fin: Optional[datetime] = None
    usos_maximos: Optional[int] = None

class DescuentoCreate(DescuentoBase):
    pass

class DescuentoResponse(DescuentoBase):
    id: int
    usos_actuales: int
    activo: bool
    
    class Config:
        from_attributes = True

# Schema de Boleto
class BoletoBase(BaseModel):
    evento_id: int
    zona_id: int
    asiento: Optional[str] = None

class BoletoCreate(BoletoBase):
    cantidad: int = 1
    codigo_descuento: Optional[str] = None
    
    @validator('cantidad')
    def validate_cantidad(cls, v):
        if v <= 0 or v > 10:
            raise ValueError('La cantidad debe estar entre 1 y 10')
        return v

class BoletoResponse(BoletoBase):
    id: int
    usuario_id: int
    codigo_qr: str
    precio_pagado: Decimal
    fecha_compra: datetime
    estado: EstadoBoleto
    
    class Config:
        from_attributes = True

class BoletoDetalle(BoletoResponse):
    evento_nombre: str
    zona_nombre: str
    evento_fecha: datetime
    evento_imagen: Optional[str]

# Schema de Pago
class PagoBase(BaseModel):
    metodo: MetodoPago

class PagoCreate(PagoBase):
    boleto_ids: list[int]
    # Datos de tarjeta simulados
    numero_tarjeta: Optional[str] = None
    nombre_titular: Optional[str] = None
    fecha_expiracion: Optional[str] = None
    cvv: Optional[str] = None

class PagoResponse(BaseModel):
    id: int
    boleto_id: int
    monto: Decimal
    metodo: MetodoPago
    estado: EstadoPago
    transaccion_id: Optional[str]
    fecha_pago: datetime
    
    class Config:
        from_attributes = True

# Schema para el proceso de compra completo
class CompraRequest(BaseModel):
    evento_id: int
    zona_id: int
    cantidad: int = 1
    codigo_descuento: Optional[str] = None
    metodo_pago: MetodoPago
    # Datos de tarjeta simulados
    numero_tarjeta: Optional[str] = None
    nombre_titular: Optional[str] = None
    fecha_expiracion: Optional[str] = None
    cvv: Optional[str] = None

class CompraResponse(BaseModel):
    boletos: list[BoletoResponse]
    pago: PagoResponse
    mensaje: str
    puntos_ganados: int
