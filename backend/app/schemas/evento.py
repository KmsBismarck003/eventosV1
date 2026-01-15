from pydantic import BaseModel, validator
from typing import Optional, List
from datetime import datetime
from decimal import Decimal
from app.models.evento import TipoEvento, EstadoEvento

# Schema de Zona
class ZonaBase(BaseModel):
    nombre: str
    capacidad: int
    precio_base: Decimal
    
    @validator('capacidad')
    def validate_capacidad(cls, v):
        if v <= 0:
            raise ValueError('La capacidad debe ser mayor a 0')
        return v
    
    @validator('precio_base')
    def validate_precio(cls, v):
        if v < 0:
            raise ValueError('El precio no puede ser negativo')
        return v

class ZonaCreate(ZonaBase):
    pass

class ZonaUpdate(BaseModel):
    nombre: Optional[str] = None
    capacidad: Optional[int] = None
    precio_base: Optional[Decimal] = None
    disponibles: Optional[int] = None

class ZonaResponse(ZonaBase):
    id: int
    evento_id: int
    disponibles: int
    
    class Config:
        from_attributes = True

# Schema de Evento
class EventoBase(BaseModel):
    nombre: str
    descripcion: Optional[str] = None
    tipo: TipoEvento
    fecha_inicio: datetime
    fecha_fin: Optional[datetime] = None
    capacidad_total: int
    imagen_principal: Optional[str] = None
    
    @validator('capacidad_total')
    def validate_capacidad(cls, v):
        if v <= 0:
            raise ValueError('La capacidad debe ser mayor a 0')
        return v

class EventoCreate(EventoBase):
    zonas: List[ZonaCreate] = []

class EventoUpdate(BaseModel):
    nombre: Optional[str] = None
    descripcion: Optional[str] = None
    tipo: Optional[TipoEvento] = None
    fecha_inicio: Optional[datetime] = None
    fecha_fin: Optional[datetime] = None
    estado: Optional[EstadoEvento] = None
    capacidad_total: Optional[int] = None
    imagen_principal: Optional[str] = None

class EventoResponse(EventoBase):
    id: int
    estado: EstadoEvento
    creado_por: Optional[int]
    fecha_creacion: datetime
    zonas: List[ZonaResponse] = []
    
    class Config:
        from_attributes = True

class EventoListResponse(BaseModel):
    id: int
    nombre: str
    tipo: TipoEvento
    fecha_inicio: datetime
    estado: EstadoEvento
    imagen_principal: Optional[str]
    boletos_vendidos: int
    porcentaje_ocupacion: float
    
    class Config:
        from_attributes = True

# Schema para estadísticas de evento
class EventoEstadisticas(BaseModel):
    evento_id: int
    nombre_evento: str
    boletos_vendidos: int
    capacidad_total: int
    porcentaje_ocupacion: float
    ingresos_totales: Decimal
    ingresos_por_zona: dict
