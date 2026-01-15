from pydantic import BaseModel, EmailStr, validator
from typing import Optional, List
from datetime import datetime
from app.models.usuario import NivelMembresia

# Schema base
class UsuarioBase(BaseModel):
    email: EmailStr
    nombre: str
    apellido: str
    telefono: Optional[str] = None

# Schema para crear usuario
class UsuarioCreate(UsuarioBase):
    password: str
    
    @validator('password')
    def validate_password(cls, v):
        if len(v) < 8:
            raise ValueError('La contraseña debe tener al menos 8 caracteres')
        return v

# Schema para actualizar usuario
class UsuarioUpdate(BaseModel):
    nombre: Optional[str] = None
    apellido: Optional[str] = None
    telefono: Optional[str] = None
    activo: Optional[bool] = None

# Schema para cambiar contraseña
class UsuarioChangePassword(BaseModel):
    password_actual: str
    password_nueva: str
    
    @validator('password_nueva')
    def validate_password(cls, v):
        if len(v) < 8:
            raise ValueError('La contraseña debe tener al menos 8 caracteres')
        return v

# Schema de respuesta
class UsuarioResponse(UsuarioBase):
    id: int
    fecha_registro: datetime
    activo: bool
    puntos_fidelidad: int
    nivel_membresia: NivelMembresia
    
    class Config:
        from_attributes = True

# Schema con roles
class UsuarioWithRoles(UsuarioResponse):
    roles: List[str] = []

# Schema para login
class UsuarioLogin(BaseModel):
    email: EmailStr
    password: str

# Schema de token
class Token(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"

class TokenData(BaseModel):
    user_id: Optional[int] = None
    email: Optional[str] = None
