from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database.mysql import Base

class Medalla(Base):
    __tablename__ = "medallas"
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    nombre = Column(String(100), nullable=False)
    descripcion = Column(Text)
    icono = Column(String(500))  # URL del icono
    requisito_eventos = Column(Integer)  # Número de eventos necesarios
    requisito_tipo = Column(String(50))  # Tipo de evento específico
    requisito_puntos = Column(Integer)  # Puntos necesarios
    
    # Relaciones
    usuarios = relationship("UsuarioMedalla", back_populates="medalla")
    
    def __repr__(self):
        return f"<Medalla {self.nombre}>"

class UsuarioMedalla(Base):
    __tablename__ = "usuarios_medallas"
    
    usuario_id = Column(Integer, ForeignKey('usuarios.id'), primary_key=True)
    medalla_id = Column(Integer, ForeignKey('medallas.id'), primary_key=True)
    fecha_obtencion = Column(DateTime, default=datetime.utcnow)
    
    # Relaciones
    usuario = relationship("Usuario", back_populates="medallas")
    medalla = relationship("Medalla", back_populates="usuarios")
    
    def __repr__(self):
        return f"<UsuarioMedalla usuario_id={self.usuario_id} medalla_id={self.medalla_id}>"
