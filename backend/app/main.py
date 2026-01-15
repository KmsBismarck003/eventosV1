from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.config import settings
from app.database.mysql import engine, Base
from app.database.mongodb import MongoDB
import os

# Crear tablas en la base de datos
Base.metadata.create_all(bind=engine)

# Crear instancia de FastAPI
app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="Sistema de gestión de eventos para recintos tipo Foro Sol"
)

# Configurar CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Crear directorios necesarios
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
os.makedirs(settings.BACKUP_DIR, exist_ok=True)

# Montar archivos estáticos
app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")

# Eventos de inicio y cierre
@app.on_event("startup")
async def startup_event():
    """Conectar a MongoDB al iniciar"""
    MongoDB.connect()
    print("🚀 Aplicación iniciada")
    print(f"📊 Base de datos MySQL: {settings.MYSQL_DATABASE}")
    print(f"🍃 Base de datos MongoDB: {settings.MONGODB_DB_NAME}")

@app.on_event("shutdown")
async def shutdown_event():
    """Cerrar conexión a MongoDB al finalizar"""
    MongoDB.close()
    print("👋 Aplicación detenida")

# Importar routers
from app.api import auth, eventos, boletos, usuarios, dashboard, pagos, respaldos

# Registrar routers
app.include_router(auth.router, prefix="/api/auth", tags=["Autenticación"])
app.include_router(usuarios.router, prefix="/api/usuarios", tags=["Usuarios"])
app.include_router(eventos.router, prefix="/api/eventos", tags=["Eventos"])
app.include_router(boletos.router, prefix="/api/boletos", tags=["Boletos"])
app.include_router(pagos.router, prefix="/api/pagos", tags=["Pagos"])
app.include_router(dashboard.router, prefix="/api/dashboard", tags=["Dashboard"])
app.include_router(respaldos.router, prefix="/api/respaldos", tags=["Respaldos"])

# Ruta raíz
@app.get("/")
async def root():
    return {
        "message": "Sistema de Gestión de Eventos API",
        "version": settings.APP_VERSION,
        "docs": "/docs"
    }

# Ruta de salud
@app.get("/health")
async def health():
    return {"status": "ok"}
