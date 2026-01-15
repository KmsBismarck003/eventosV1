from motor.motor_asyncio import AsyncIOMotorClient
from pymongo import MongoClient
from app.config import settings

class MongoDB:
    client: AsyncIOMotorClient = None
    
    @classmethod
    def connect(cls):
        cls.client = AsyncIOMotorClient(settings.MONGODB_URL)
        
    @classmethod
    def close(cls):
        cls.client.close()
        
    @classmethod
    def get_database(cls):
        return cls.client[settings.MONGODB_DB_NAME]

# Cliente síncrono para tareas específicas
def get_sync_mongo_client():
    return MongoClient(settings.MONGODB_URL)

# Funciones helper para colecciones
async def get_logs_collection():
    db = MongoDB.get_database()
    return db.logs_actividad

async def get_metricas_collection():
    db = MongoDB.get_database()
    return db.metricas_sistema

async def get_publicidad_collection():
    db = MongoDB.get_database()
    return db.publicidad

async def get_notificaciones_collection():
    db = MongoDB.get_database()
    return db.notificaciones
