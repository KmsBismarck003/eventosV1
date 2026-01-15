# 🎫 Sistema de Gestión de Eventos - Guía de Inicio Rápido

## ✅ ¿Qué se ha creado?

Se ha desarrollado un **sistema completo de gestión de eventos** similar al Foro Sol con las siguientes características:

### ✨ Funcionalidades Implementadas

#### 👤 Para Usuarios
- ✅ Registro e inicio de sesión con JWT
- ✅ Vista de eventos disponibles
- ✅ Compra de boletos con motor de pago simulado
- ✅ Generación de boletos digitales con código QR
- ✅ Sistema de puntos de fidelidad (Bronze, Plata, Oro, Platino)
- ✅ Medallas y logros por asistencia a eventos
- ✅ Historial de eventos asistidos
- ✅ Aplicación de códigos de descuento

#### 👨‍💼 Para Administradores
- ✅ Panel de administración completo
- ✅ Creación, edición y cancelación de eventos
- ✅ Gestión de zonas y precios
- ✅ Control de usuarios, roles y permisos
- ✅ Vista de disponibilidad de boletos
- ✅ Gestión de descuentos
- ✅ Reportes de ventas y recaudación
- ✅ Sistema de respaldos (manual y automático)
- ✅ Dashboard con estadísticas en tiempo real
- ✅ Gestión de publicidad e imágenes

### 🛠️ Tecnologías Utilizadas

**Backend (Python):**
- FastAPI - Framework web moderno y rápido
- SQLAlchemy - ORM para MySQL
- Motor/PyMongo - Driver asíncrono para MongoDB
- JWT - Autenticación segura
- Celery - Tareas asíncronas y programadas
- QRCode - Generación de códigos QR

**Frontend (React):**
- React 18 - Librería de UI
- Vite - Build tool ultrarrápido
- Tailwind CSS - Framework de estilos
- Zustand - Gestión de estado
- Axios - Cliente HTTP
- React Router - Navegación

**Bases de Datos:**
- MySQL 8.0 - Datos estructurados (usuarios, eventos, boletos)
- MongoDB 7.0 - Logs, métricas y publicidad
- Redis - Cache y cola de tareas

## 🚀 Instalación con Docker (RECOMENDADO)

### Paso 1: Prerequisitos
```bash
# Instalar Docker y Docker Compose
# Linux (Ubuntu/Debian):
sudo apt update
sudo apt install docker.io docker-compose

# Mac:
# Descargar Docker Desktop desde https://www.docker.com/products/docker-desktop

# Windows:
# Descargar Docker Desktop desde https://www.docker.com/products/docker-desktop
```

### Paso 2: Configurar el Proyecto
```bash
# Navegar al directorio del proyecto
cd evento-system

# Copiar el archivo de configuración
cp backend/.env.example backend/.env

# Editar el archivo .env si es necesario (opcional para desarrollo)
# Las configuraciones por defecto funcionan con Docker
```

### Paso 3: Levantar Todos los Servicios
```bash
# Construir y levantar todos los contenedores
docker-compose up -d

# Ver el estado de los servicios
docker-compose ps

# Ver los logs (opcional)
docker-compose logs -f
```

### Paso 4: Acceder al Sistema
- **Frontend (Aplicación web)**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **Documentación API**: http://localhost:8000/docs

### Credenciales Iniciales
```
Email: admin@eventos.com
Password: admin123
```

⚠️ **IMPORTANTE**: Cambia estas credenciales en producción.

## 📦 Instalación Manual (Sin Docker)

### Backend

```bash
# 1. Crear base de datos MySQL
mysql -u root -p
CREATE DATABASE eventos_db;
exit;

# 2. Ejecutar script de inicialización
mysql -u root -p eventos_db < scripts/init_db.sql

# 3. Instalar MongoDB
# Seguir instrucciones en: https://www.mongodb.com/docs/manual/installation/

# 4. Configurar Python
cd backend
python -m venv venv
source venv/bin/activate  # Linux/Mac
# o venv\Scripts\activate en Windows

# 5. Instalar dependencias
pip install -r requirements.txt

# 6. Configurar variables de entorno
cp .env.example .env
# Editar .env con tus configuraciones de MySQL y MongoDB

# 7. Iniciar servidor
uvicorn app.main:app --reload
```

### Frontend

```bash
# 1. Instalar Node.js 20+
# Descargar desde: https://nodejs.org/

# 2. Instalar dependencias
cd frontend
npm install

# 3. Configurar variables de entorno
echo "VITE_API_URL=http://localhost:8000/api" > .env

# 4. Iniciar servidor de desarrollo
npm run dev
```

## 📊 Estructura de la Base de Datos

### MySQL - Tablas Principales
```
usuarios            -> Información de usuarios
roles               -> Roles del sistema
permisos            -> Permisos por módulo
usuarios_roles      -> Relación usuarios-roles
eventos             -> Eventos (conciertos, deportivos, etc.)
zonas               -> Zonas de cada evento (VIP, General, etc.)
boletos             -> Boletos comprados
pagos               -> Transacciones de pago
descuentos          -> Códigos de descuento
medallas            -> Logros del sistema
usuarios_medallas   -> Medallas obtenidas por usuarios
respaldos           -> Historial de respaldos
configuracion_respaldos -> Config de respaldos automáticos
```

### MongoDB - Colecciones
```
logs_actividad      -> Logs de acciones de usuarios
metricas_sistema    -> Métricas de rendimiento
publicidad          -> Banners y publicidad
notificaciones      -> Notificaciones del sistema
```

## 🎯 Flujos de Uso

### Flujo de Compra (Usuario)

1. **Navegar a la página principal** (http://localhost:3000)
2. **Seleccionar un evento** de la lista
3. **Elegir zona y cantidad** de boletos
4. **Aplicar código de descuento** (opcional)
   - Códigos disponibles: `PRIMERAVEZ`, `ESTUDIANTE`, `VIPSALE`
5. **Hacer clic en "Comprar"**
6. **Iniciar sesión o registrarse** (si no estás logueado)
7. **Proceder al checkout**
8. **Ingresar datos de pago** (simulado):
   ```
   Tarjeta exitosa: 4111 1111 1111 1111
   Tarjeta fallida: 4000 0000 0000 0002
   Fecha: Cualquier fecha futura
   CVV: 123
   ```
9. **Recibir boleto digital** con código QR
10. **Ver en "Mis Boletos"**

### Gestión de Eventos (Admin)

1. **Acceder al panel admin** (http://localhost:3000/admin)
2. **Ir a "Eventos"**
3. **Crear Nuevo Evento**:
   - Nombre del evento
   - Descripción
   - Tipo (Concierto, Deportivo, Festival, Otro)
   - Fecha y hora de inicio/fin
   - Capacidad total
   - Subir imagen
4. **Definir Zonas**:
   - Nombre (ej: VIP, General, Preferente)
   - Capacidad
   - Precio
5. **Guardar evento**
6. **Monitorear ventas** en el dashboard

### Sistema de Respaldos

#### Crear Respaldo Manual
1. **Admin Panel** > **Respaldos**
2. **Clic en "Crear Respaldo"**
3. **Seleccionar tipo**:
   - Completo: Toda la BD
   - Incremental: Solo cambios
   - Especial: Tablas específicas
4. **Confirmar**
5. **Esperar notificación**

#### Configurar Respaldos Automáticos
1. **Admin Panel** > **Respaldos** > **Configuración**
2. **Seleccionar periodicidad**:
   - Diario
   - Semanal
   - Mensual
3. **Definir hora de ejecución**
4. **Activar**

#### Restaurar Respaldo
1. **Admin Panel** > **Respaldos**
2. **Seleccionar archivo de respaldo**
3. **Clic en "Restaurar"**
4. **Confirmar acción**
5. **Sistema restaura automáticamente**

## 🏆 Sistema de Gamificación

### Puntos de Fidelidad
- **Por compra**: +10 puntos base
- **Zona VIP**: +20 puntos adicionales
- **Eventos especiales**: +50 puntos

### Niveles de Membresía
```
Bronze:   0-99 puntos
Plata:    100-499 puntos
Oro:      500-999 puntos
Platino:  1000+ puntos
```

### Medallas Disponibles
- 🎉 **Primera Vez**: Primer evento
- 🎸 **Fan del Rock**: 5 conciertos
- ⚽ **Aficionado Deportivo**: 3 eventos deportivos
- 🎪 **Festivalero**: 2 festivales
- 🥉 **VIP Bronze**: 100 puntos
- 🥈 **VIP Plata**: 500 puntos
- 🥇 **VIP Oro**: 1000 puntos
- 💎 **Platino**: 2000 puntos

## 🔧 Comandos Útiles

### Docker

```bash
# Ver logs de un servicio específico
docker-compose logs -f backend
docker-compose logs -f frontend

# Reiniciar un servicio
docker-compose restart backend

# Detener todos los servicios
docker-compose down

# Detener y eliminar volúmenes (CUIDADO: borra la BD)
docker-compose down -v

# Reconstruir servicios
docker-compose up -d --build

# Acceder a un contenedor
docker-compose exec backend bash
docker-compose exec mysql mysql -u root -p
```

### Base de Datos

```bash
# Backup manual de MySQL
docker-compose exec mysql mysqldump -u root -p eventos_db > backup.sql

# Restaurar MySQL
docker-compose exec -T mysql mysql -u root -p eventos_db < backup.sql

# Acceder a MongoDB
docker-compose exec mongodb mongosh
```

## 📱 APIs Principales

### Autenticación
```bash
# Registrar usuario
POST /api/auth/register
{
  "email": "user@example.com",
  "password": "password123",
  "nombre": "Juan",
  "apellido": "Pérez",
  "telefono": "1234567890"
}

# Login
POST /api/auth/login
{
  "email": "user@example.com",
  "password": "password123"
}
```

### Eventos
```bash
# Listar eventos
GET /api/eventos?skip=0&limit=10

# Detalle de evento
GET /api/eventos/1

# Crear evento (requiere auth de admin)
POST /api/eventos
{
  "nombre": "Concierto de Rock",
  "descripcion": "Gran concierto",
  "tipo": "concierto",
  "fecha_inicio": "2025-06-15T20:00:00",
  "capacidad_total": 5000,
  "zonas": [
    {
      "nombre": "General",
      "capacidad": 3000,
      "precio_base": 500
    }
  ]
}
```

### Comprar Boletos
```bash
POST /api/boletos/comprar
{
  "evento_id": 1,
  "zona_id": 1,
  "cantidad": 2,
  "codigo_descuento": "PRIMERAVEZ",
  "metodo_pago": "tarjeta",
  "numero_tarjeta": "4111111111111111"
}
```

## 🐛 Solución de Problemas

### Error: "Cannot connect to MySQL"
```bash
# Verificar que MySQL esté corriendo
docker-compose ps mysql

# Ver logs de MySQL
docker-compose logs mysql

# Esperar a que MySQL inicie completamente (puede tardar 30-60 segundos)
```

### Error: "MongoDB connection failed"
```bash
# Reiniciar MongoDB
docker-compose restart mongodb

# Verificar logs
docker-compose logs mongodb
```

### Frontend no carga
```bash
# Verificar que el backend esté corriendo
curl http://localhost:8000/health

# Limpiar cache de npm
cd frontend
rm -rf node_modules package-lock.json
npm install
```

### Puerto ya en uso
```bash
# Cambiar puerto en docker-compose.yml
# Por ejemplo, cambiar 3000:3000 a 3001:3000

# O detener el proceso que usa el puerto
lsof -ti:3000 | xargs kill -9  # Linux/Mac
```

## 📞 Contacto y Soporte

Para dudas o problemas:
1. Revisa la documentación en `/docs`
2. Consulta los logs: `docker-compose logs`
3. Abre un issue en el repositorio

## 🎉 ¡Listo!

El sistema está completamente funcional y listo para usar. Puedes:

1. ✅ **Probar como usuario**: Registrarte, explorar eventos y comprar boletos
2. ✅ **Probar como admin**: Gestionar eventos, usuarios y ver estadísticas
3. ✅ **Personalizar**: Modificar estilos, agregar funcionalidades
4. ✅ **Desplegar**: Llevar a producción cuando estés listo

---

**Nota**: Este es un sistema de desarrollo/testing. Para producción:
- Cambiar todas las claves secretas
- Configurar HTTPS
- Usar base de datos en servidores dedicados
- Implementar rate limiting
- Configurar backups automáticos externos
- Usar pasarela de pago real (Stripe, PayPal, Mercado Pago)
