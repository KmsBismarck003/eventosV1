from sqlalchemy import Column, Integer, String, Boolean, DateTime, Enum, Text
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database.mysql import Base
import enum

class NivelMembresia(str, enum.Enum):
    BRONZE = "bronze"
    PLATA = "plata"
    ORO = "oro"
    PLATINO = "platino"

class Usuario(Base):
    __tablename__ = "usuarios"
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    nombre = Column(String(100), nullable=False)
    apellido = Column(String(100), nullable=False)
    telefono = Column(String(20))
    fecha_registro = Column(DateTime, default=datetime.utcnow)
    activo = Column(Boolean, default=True)
    puntos_fidelidad = Column(Integer, default=0)
    nivel_membresia = Column(Enum(NivelMembresia), default=NivelMembresia.BRONZE)
    
    # Relaciones
    roles = relationship("UsuarioRol", back_populates="usuario")
    boletos = relationship("Boleto", back_populates="usuario")
    medallas = relationship("UsuarioMedalla", back_populates="usuario")
    
    def __repr__(self):
        return f"<Usuario {self.email}>"
    
    def actualizar_nivel_membresia(self):
        """Actualiza el nivel de membresía según los puntos"""
        if self.puntos_fidelidad >= 1000:
            self.nivel_membresia = NivelMembresia.PLATINO
        elif self.puntos_fidelidad >= 500:
            self.nivel_membresia = NivelMembresia.ORO
        elif self.puntos_fidelidad >= 100:
            self.nivel_membresia = NivelMembresia.PLATA
        else:
            self.nivel_membresia = NivelMembresia.BRONZE
