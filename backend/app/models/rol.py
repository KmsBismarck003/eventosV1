from sqlalchemy import Column, Integer, String, ForeignKey, Table, Text
from sqlalchemy.orm import relationship
from app.database.mysql import Base

# Tabla de asociación muchos a muchos: roles_permisos
roles_permisos = Table(
    'roles_permisos',
    Base.metadata,
    Column('rol_id', Integer, ForeignKey('roles.id'), primary_key=True),
    Column('permiso_id', Integer, ForeignKey('permisos.id'), primary_key=True)
)

class Rol(Base):
    __tablename__ = "roles"
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    nombre = Column(String(50), unique=True, nullable=False)
    descripcion = Column(Text)
    
    # Relaciones
    permisos = relationship("Permiso", secondary=roles_permisos, back_populates="roles")
    usuarios = relationship("UsuarioRol", back_populates="rol")
    
    def __repr__(self):
        return f"<Rol {self.nombre}>"

class Permiso(Base):
    __tablename__ = "permisos"
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    nombre = Column(String(100), unique=True, nullable=False)
    descripcion = Column(Text)
    modulo = Column(String(50))  # 'eventos', 'usuarios', 'boletos', 'respaldos', etc.
    
    # Relaciones
    roles = relationship("Rol", secondary=roles_permisos, back_populates="permisos")
    
    def __repr__(self):
        return f"<Permiso {self.nombre}>"

class UsuarioRol(Base):
    __tablename__ = "usuarios_roles"
    
    usuario_id = Column(Integer, ForeignKey('usuarios.id'), primary_key=True)
    rol_id = Column(Integer, ForeignKey('roles.id'), primary_key=True)
    
    # Relaciones
    usuario = relationship("Usuario", back_populates="roles")
    rol = relationship("Rol", back_populates="usuarios")
