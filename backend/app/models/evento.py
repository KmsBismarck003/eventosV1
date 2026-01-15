from sqlalchemy import Column, Integer, String, DateTime, Enum, Text, ForeignKey, DECIMAL
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database.mysql import Base
import enum

class TipoEvento(str, enum.Enum):
    CONCIERTO = "concierto"
    DEPORTIVO = "deportivo"
    FESTIVAL = "festival"
    OTRO = "otro"

class EstadoEvento(str, enum.Enum):
    PREVENTA = "preventa"
    EN_CURSO = "en_curso"
    CANCELADO = "cancelado"
    FINALIZADO = "finalizado"
    PROXIMO = "proximo"

class Evento(Base):
    __tablename__ = "eventos"
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    nombre = Column(String(200), nullable=False)
    descripcion = Column(Text)
    tipo = Column(Enum(TipoEvento), nullable=False)
    fecha_inicio = Column(DateTime, nullable=False)
    fecha_fin = Column(DateTime)
    estado = Column(Enum(EstadoEvento), default=EstadoEvento.PROXIMO)
    capacidad_total = Column(Integer, nullable=False)
    imagen_principal = Column(String(500))
    creado_por = Column(Integer, ForeignKey('usuarios.id'))
    fecha_creacion = Column(DateTime, default=datetime.utcnow)
    
    # Relaciones
    zonas = relationship("Zona", back_populates="evento", cascade="all, delete-orphan")
    boletos = relationship("Boleto", back_populates="evento")
    
    def __repr__(self):
        return f"<Evento {self.nombre}>"
    
    @property
    def boletos_vendidos(self):
        """Calcula el total de boletos vendidos"""
        return sum(zona.capacidad - zona.disponibles for zona in self.zonas)
    
    @property
    def porcentaje_ocupacion(self):
        """Calcula el porcentaje de ocupación"""
        if self.capacidad_total == 0:
            return 0
        return (self.boletos_vendidos / self.capacidad_total) * 100

class Zona(Base):
    __tablename__ = "zonas"
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    evento_id = Column(Integer, ForeignKey('eventos.id'), nullable=False)
    nombre = Column(String(100), nullable=False)  # 'VIP', 'Preferente', 'General'
    capacidad = Column(Integer, nullable=False)
    precio_base = Column(DECIMAL(10, 2), nullable=False)
    disponibles = Column(Integer, nullable=False)
    
    # Relaciones
    evento = relationship("Evento", back_populates="zonas")
    boletos = relationship("Boleto", back_populates="zona")
    
    def __repr__(self):
        return f"<Zona {self.nombre} - Evento {self.evento_id}>"
