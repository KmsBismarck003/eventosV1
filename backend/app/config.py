from pydantic_settings import BaseSettings
from typing import Optional
import os

class Settings(BaseSettings):
    # Aplicación
    APP_NAME: str = "Sistema de Gestión de Eventos"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = True
    SECRET_KEY: str = "tu-clave-secreta-super-segura-cambiar-en-produccion"
    
    # MySQL
    MYSQL_HOST: str = "localhost"
    MYSQL_PORT: int = 3306
    MYSQL_USER: str = "root"
    MYSQL_PASSWORD: str = "password"
    MYSQL_DATABASE: str = "eventos_db"
    
    # MongoDB
    MONGODB_URL: str = "mongodb://localhost:27017"
    MONGODB_DB_NAME: str = "eventos_logs"
    
    # JWT
    JWT_SECRET_KEY: str = "jwt-secret-key-cambiar-en-produccion"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    
    # CORS
    BACKEND_CORS_ORIGINS: list = ["http://localhost:3000", "http://localhost:5173"]
    
    # Redis para Celery
    REDIS_URL: str = "redis://localhost:6379/0"
    
    # Email (para notificaciones)
    SMTP_HOST: str = "smtp.gmail.com"
    SMTP_PORT: int = 587
    SMTP_USER: str = "tu-email@gmail.com"
    SMTP_PASSWORD: str = "tu-password"
    SMTP_FROM: str = "noreply@eventos.com"
    
    # Almacenamiento
    UPLOAD_DIR: str = "./uploads"
    BACKUP_DIR: str = "./backups"
    MAX_UPLOAD_SIZE: int = 10 * 1024 * 1024  # 10MB
    
    # Pasarela de pago (simulada)
    PAYMENT_GATEWAY_URL: str = "http://localhost:8000/api/payments/simulate"
    
    # Puntos de fidelidad
    PUNTOS_POR_COMPRA: int = 10
    PUNTOS_BONUS_VIP: int = 20
    PUNTOS_EVENTO_ESPECIAL: int = 50
    
    class Config:
        env_file = ".env"
        case_sensitive = True

settings = Settings()
