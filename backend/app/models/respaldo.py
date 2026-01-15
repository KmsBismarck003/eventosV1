from sqlalchemy import Column, Integer, String, DateTime, Enum, Text, BigInteger, Boolean, Time
from datetime import datetime
from app.database.mysql import Base
import enum

class TipoRespaldo(str, enum.Enum):
    COMPLETO = "completo"
    INCREMENTAL = "incremental"
    ESPECIAL = "especial"

class PeriodicidadRespaldo(str, enum.Enum):
    MANUAL = "manual"
    DIARIO = "diario"
    SEMANAL = "semanal"
    MENSUAL = "mensual"

class EstadoRespaldo(str, enum.Enum):
    EXITOSO = "exitoso"
    FALLIDO = "fallido"
    EN_PROCESO = "en_proceso"

class ConfiguracionRespaldo(Base):
    __tablename__ = "configuracion_respaldos"
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    tipo = Column(Enum(TipoRespaldo), nullable=False)
    periodicidad = Column(Enum(PeriodicidadRespaldo), default=PeriodicidadRespaldo.MANUAL)
    hora_ejecucion = Column(Time)
    activo = Column(Boolean, default=True)
    ultima_ejecucion = Column(DateTime)
    proxima_ejecucion = Column(DateTime)
    
    def __repr__(self):
        return f"<ConfiguracionRespaldo {self.tipo} - {self.periodicidad}>"

class Respaldo(Base):
    __tablename__ = "respaldos"
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    tipo = Column(Enum(TipoRespaldo), nullable=False)
    ruta_archivo = Column(String(500), nullable=False)
    tamanio = Column(BigInteger)  # En bytes
    fecha_creacion = Column(DateTime, default=datetime.utcnow)
    estado = Column(Enum(EstadoRespaldo), default=EstadoRespaldo.EN_PROCESO)
    mensaje_error = Column(Text)
    tablas_incluidas = Column(Text)  # JSON con lista de tablas
    
    def __repr__(self):
        return f"<Respaldo {self.ruta_archivo}>"
