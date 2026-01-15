# Sistema de Gestión de Eventos 🎫

Sistema completo para la gestión de eventos tipo Foro Sol, con venta de boletos, gestión de usuarios, roles y permisos, sistema de respaldos y más.

## 🚀 Características

### Para Usuarios
- ✅ Registro e inicio de sesión
- 🎟️ Compra de boletos con código QR
- 📱 Visualización de boletos digitales
- 🏆 Sistema de medallas y logros
- ⭐ Puntos de fidelidad
- 📊 Historial de eventos asistidos

### Para Administradores
- 📅 Gestión completa de eventos
- 👥 Administración de usuarios, roles y permisos
- 💳 Control de ventas y descuentos
- 💾 Sistema de respaldos (manual y automático)
- 📈 Dashboard con estadísticas en tiempo real
- 🖼️ Gestión de publicidad e imágenes

## 🛠️ Stack Tecnológico

### Backend
- **Framework**: FastAPI (Python 3.11)
- **Bases de Datos**: 
  - MySQL 8.0 (datos estructurados)
  - MongoDB 7.0 (logs y métricas)
- **Cache/Queue**: Redis
- **Autenticación**: JWT
- **Tareas Asíncronas**: Celery

### Frontend
- **Framework**: React 18 + Vite
- **Estilos**: Tailwind CSS
- **Estado**: Zustand
- **HTTP Client**: Axios
- **Routing**: React Router v6

## 📋 Requisitos Previos

- Docker y Docker Compose
- Node.js 20+ (si no usas Docker)
- Python 3.11+ (si no usas Docker)
- MySQL 8.0+ (si no usas Docker)
- MongoDB 7.0+ (si no usas Docker)

## 🚀 Instalación Rápida con Docker

1. **Clonar el repositorio**
```bash
git clone <repo-url>
cd evento-system
```

2. **Configurar variables de entorno**
```bash
cp backend/.env.example backend/.env
# Editar backend/.env con tus configuraciones
```

3. **Levantar todos los servicios**
```bash
docker-compose up -d
```

4. **Verificar que todo esté corriendo**
```bash
docker-compose ps
```

Los servicios estarán disponibles en:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs
- MySQL: localhost:3306
- MongoDB: localhost:27017
- Redis: localhost:6379

## 🔧 Instalación Manual

### Backend

1. **Crear entorno virtual**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Linux/Mac
# o
venv\Scripts\activate  # Windows
```

2. **Instalar dependencias**
```bash
pip install -r requirements.txt
```

3. **Configurar variables de entorno**
```bash
cp .env.example .env
# Editar .env con tus configuraciones
```

4. **Inicializar base de datos**
```bash
# Asegúrate de que MySQL y MongoDB estén corriendo
mysql -u root -p < ../scripts/init_db.sql
```

5. **Iniciar servidor**
```bash
uvicorn app.main:app --reload
```

### Frontend

1. **Instalar dependencias**
```bash
cd frontend
npm install
```

2. **Configurar variables de entorno**
```bash
# Crear archivo .env
echo "VITE_API_URL=http://localhost:8000/api" > .env
```

3. **Iniciar servidor de desarrollo**
```bash
npm run dev
```

## 📚 Estructura del Proyecto

```
evento-system/
├── backend/
│   ├── app/
│   │   ├── api/              # Endpoints de la API
│   │   ├── models/           # Modelos SQLAlchemy
│   │   ├── schemas/          # Schemas Pydantic
│   │   ├── services/         # Lógica de negocio
│   │   ├── database/         # Configuración de BD
│   │   ├── utils/            # Utilidades (JWT, QR, etc.)
│   │   ├── tasks/            # Tareas Celery
│   │   ├── config.py         # Configuración
│   │   └── main.py           # Entrada de la aplicación
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/       # Componentes React
│   │   │   ├── admin/       # Componentes admin
│   │   │   ├── public/      # Componentes públicos
│   │   │   └── common/      # Componentes compartidos
│   │   ├── pages/           # Páginas
│   │   ├── services/        # API calls
│   │   ├── context/         # Estado global (Zustand)
│   │   ├── styles/          # Estilos CSS
│   │   └── App.jsx
│   ├── package.json
│   └── Dockerfile
├── scripts/
│   └── init_db.sql          # Script de inicialización de BD
├── backups/                 # Carpeta de respaldos
├── uploads/                 # Archivos subidos
└── docker-compose.yml
```

## 🔐 Credenciales por Defecto

**Usuario Administrador:**
- Email: `admin@eventos.com`
- Password: `admin123`

⚠️ **IMPORTANTE**: Cambia estas credenciales en producción.

## 🎯 Uso del Sistema

### Para Usuarios

1. **Registro**: Accede a `/register` y crea tu cuenta
2. **Explorar Eventos**: Navega por la página principal
3. **Comprar Boletos**: 
   - Selecciona un evento
   - Elige zona y cantidad
   - Aplica código de descuento (opcional)
   - Procede al checkout
   - Paga (simulado)
4. **Ver Boletos**: Accede a "Mis Boletos" para ver tus tickets con código QR
5. **Perfil**: Ve tu historial, medallas y puntos de fidelidad

### Para Administradores

1. **Acceso Admin**: http://localhost:3000/admin
2. **Dashboard**: Vista general de estadísticas
3. **Gestión de Eventos**:
   - Crear, editar, cancelar eventos
   - Definir zonas y precios
   - Subir imágenes
4. **Gestión de Usuarios**:
   - Ver, crear, editar usuarios
   - Asignar roles y permisos
5. **Gestión de Boletos**:
   - Ver ventas
   - Crear descuentos
   - Generar reportes
6. **Respaldos**:
   - Crear respaldo manual
   - Configurar respaldos automáticos
   - Restaurar desde respaldo

## 🔄 Sistema de Respaldos

El sistema incluye tres tipos de respaldos:

1. **Completo**: Respalda toda la base de datos
2. **Incremental**: Solo cambios desde el último respaldo
3. **Especial**: Selección personalizada de tablas

### Respaldos Automáticos

Configurables desde el panel de administración:
- Diario, semanal o mensual
- Hora programada
- Notificaciones por email

### Respaldo Manual

Desde el panel admin > Respaldos:
1. Seleccionar tipo de respaldo
2. Elegir tablas (opcional)
3. Clic en "Crear Respaldo"

### Restauración

1. Ir a Respaldos
2. Seleccionar archivo de respaldo
3. Confirmar restauración
4. El sistema restaura automáticamente

## 💳 Sistema de Pagos Simulado

El sistema incluye un motor de pagos simulado para testing:

```javascript
// Tarjeta de prueba exitosa
Número: 4111 1111 1111 1111
Fecha: Cualquier fecha futura
CVV: 123

// Tarjeta de prueba fallida
Número: 4000 0000 0000 0002
```

## 🏆 Sistema de Medallas

Los usuarios ganan medallas automáticamente:
- **Primera Vez**: Primer evento
- **Fan del Rock**: 5 conciertos
- **Aficionado Deportivo**: 3 eventos deportivos
- **VIP Bronze/Plata/Oro/Platino**: Por puntos acumulados

## 📊 API Endpoints Principales

### Autenticación
- `POST /api/auth/register` - Registrar usuario
- `POST /api/auth/login` - Iniciar sesión
- `GET /api/auth/me` - Obtener usuario actual
- `POST /api/auth/refresh` - Refrescar token

### Eventos
- `GET /api/eventos` - Listar eventos
- `GET /api/eventos/{id}` - Detalle de evento
- `POST /api/eventos` - Crear evento (Admin)
- `PUT /api/eventos/{id}` - Actualizar evento (Admin)
- `DELETE /api/eventos/{id}` - Eliminar evento (Admin)

### Boletos
- `GET /api/boletos/mis-boletos` - Mis boletos
- `POST /api/boletos/comprar` - Comprar boleto

### Dashboard (Admin)
- `GET /api/dashboard/estadisticas` - Estadísticas generales
- `GET /api/dashboard/ventas-por-dia` - Ventas por día

Documentación completa de la API: http://localhost:8000/docs

## 🧪 Testing

```bash
# Backend
cd backend
pytest

# Frontend
cd frontend
npm test
```

## 📝 Códigos de Descuento de Ejemplo

- `PRIMERAVEZ` - 10% de descuento (primeros 1000 usos)
- `ESTUDIANTE` - 15% de descuento
- `VIPSALE` - $500 de descuento fijo

## 🚨 Solución de Problemas

### Error de conexión a MySQL
```bash
# Verificar que MySQL esté corriendo
docker-compose ps mysql
# Ver logs
docker-compose logs mysql
```

### Error de conexión a MongoDB
```bash
# Verificar MongoDB
docker-compose ps mongodb
# Ver logs
docker-compose logs mongodb
```

### Frontend no conecta con Backend
```bash
# Verificar CORS en backend/.env
BACKEND_CORS_ORIGINS=["http://localhost:3000"]

# Verificar URL en frontend/.env
VITE_API_URL=http://localhost:8000/api
```

## 📦 Comandos Docker Útiles

```bash
# Detener todos los servicios
docker-compose down

# Ver logs de un servicio específico
docker-compose logs -f backend

# Reconstruir servicios
docker-compose up -d --build

# Acceder a un contenedor
docker-compose exec backend bash
```

## 🔒 Seguridad

- Cambiar `SECRET_KEY` y `JWT_SECRET_KEY` en producción
- Usar HTTPS en producción
- Configurar firewall para bases de datos
- Implementar rate limiting
- Validar todos los inputs del usuario

## 📄 Licencia

Este proyecto está bajo la Licencia MIT.

## 👥 Contribuciones

Las contribuciones son bienvenidas. Por favor:
1. Fork el proyecto
2. Crea tu feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push al branch (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📞 Soporte

Para soporte, abre un issue en el repositorio o contacta a: eventos@support.com
