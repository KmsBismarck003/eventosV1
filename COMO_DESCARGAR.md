# 📥 Cómo Descargar y Usar el Proyecto

## Opción 1: Archivo Comprimido (Recomendado)

1. **Descargar** el archivo `evento-system.tar.gz`
2. **Extraer** en tu computadora:
   ```bash
   tar -xzf evento-system.tar.gz
   cd evento-system
   ```

## Opción 2: Clonar Carpeta

Si puedes ver la carpeta `evento-system`, simplemente cópiala completa a tu computadora.

## 🚀 Pasos Después de Descargar

### Paso 1: Verificar Prerequisitos
```bash
# Verificar Docker
docker --version
docker-compose --version

# O si usas instalación manual:
python --version  # Debe ser 3.11+
node --version    # Debe ser 20+
```

### Paso 2: Configurar Entorno
```bash
cd evento-system
cp backend/.env.example backend/.env
```

### Paso 3: Levantar con Docker
```bash
docker-compose up -d
```

### Paso 4: Acceder al Sistema
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs

### Credenciales de Prueba
```
Email: admin@eventos.com
Password: admin123
```

## 📂 Estructura de Archivos

```
evento-system/
├── backend/          # API en Python/FastAPI
├── frontend/         # Aplicación React
├── scripts/          # Script SQL de inicialización
├── docker-compose.yml
├── README.md         # Documentación completa
├── INICIO_RAPIDO.md  # Guía de inicio
└── ARCHIVOS_GENERADOS.md  # Lista de archivos
```

## 🐛 Solución de Problemas

### Error: Puerto en uso
```bash
# Cambiar puertos en docker-compose.yml
# De "3000:3000" a "3001:3000"
```

### Error: Base de datos no conecta
```bash
# Esperar 30-60 segundos para que MySQL inicie
# Ver logs:
docker-compose logs mysql
```

### Reiniciar todo
```bash
docker-compose down
docker-compose up -d --build
```

## 📚 Documentación

Lee los siguientes archivos en orden:
1. **README.md** - Visión general
2. **INICIO_RAPIDO.md** - Instalación paso a paso
3. **ARCHIVOS_GENERADOS.md** - Qué se generó

## 🎯 Próximos Pasos

1. Explorar la aplicación
2. Revisar la API en `/docs`
3. Modificar y personalizar
4. Completar páginas placeholder si lo deseas

¡Todo está listo para funcionar! 🎉
