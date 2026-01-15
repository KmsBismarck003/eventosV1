-- Crear base de datos
CREATE DATABASE IF NOT EXISTS eventos_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE eventos_db;

-- Crear tablas
-- Usuarios
CREATE TABLE IF NOT EXISTS usuarios (
    id INT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    telefono VARCHAR(20),
    fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP,
    activo BOOLEAN DEFAULT TRUE,
    puntos_fidelidad INT DEFAULT 0,
    nivel_membresia ENUM('bronze', 'plata', 'oro', 'platino') DEFAULT 'bronze',
    INDEX idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Roles
CREATE TABLE IF NOT EXISTS roles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(50) UNIQUE NOT NULL,
    descripcion TEXT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Permisos
CREATE TABLE IF NOT EXISTS permisos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(100) UNIQUE NOT NULL,
    descripcion TEXT,
    modulo VARCHAR(50)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Roles Permisos
CREATE TABLE IF NOT EXISTS roles_permisos (
    rol_id INT,
    permiso_id INT,
    PRIMARY KEY (rol_id, permiso_id),
    FOREIGN KEY (rol_id) REFERENCES roles(id) ON DELETE CASCADE,
    FOREIGN KEY (permiso_id) REFERENCES permisos(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Usuarios Roles
CREATE TABLE IF NOT EXISTS usuarios_roles (
    usuario_id INT,
    rol_id INT,
    PRIMARY KEY (usuario_id, rol_id),
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    FOREIGN KEY (rol_id) REFERENCES roles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Eventos
CREATE TABLE IF NOT EXISTS eventos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(200) NOT NULL,
    descripcion TEXT,
    tipo ENUM('concierto', 'deportivo', 'festival', 'otro') NOT NULL,
    fecha_inicio DATETIME NOT NULL,
    fecha_fin DATETIME,
    estado ENUM('preventa', 'en_curso', 'cancelado', 'finalizado', 'proximo') DEFAULT 'proximo',
    capacidad_total INT NOT NULL,
    imagen_principal VARCHAR(500),
    creado_por INT,
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (creado_por) REFERENCES usuarios(id) ON DELETE SET NULL,
    INDEX idx_fecha_inicio (fecha_inicio),
    INDEX idx_estado (estado)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Zonas
CREATE TABLE IF NOT EXISTS zonas (
    id INT PRIMARY KEY AUTO_INCREMENT,
    evento_id INT NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    capacidad INT NOT NULL,
    precio_base DECIMAL(10,2) NOT NULL,
    disponibles INT NOT NULL,
    FOREIGN KEY (evento_id) REFERENCES eventos(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Descuentos
CREATE TABLE IF NOT EXISTS descuentos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    codigo VARCHAR(50) UNIQUE NOT NULL,
    porcentaje DECIMAL(5,2),
    monto_fijo DECIMAL(10,2),
    fecha_inicio DATETIME,
    fecha_fin DATETIME,
    usos_maximos INT,
    usos_actuales INT DEFAULT 0,
    activo BOOLEAN DEFAULT TRUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Boletos
CREATE TABLE IF NOT EXISTS boletos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    evento_id INT NOT NULL,
    zona_id INT NOT NULL,
    usuario_id INT NOT NULL,
    codigo_qr VARCHAR(255) UNIQUE NOT NULL,
    precio_pagado DECIMAL(10,2) NOT NULL,
    descuento_id INT,
    fecha_compra DATETIME DEFAULT CURRENT_TIMESTAMP,
    estado ENUM('reservado', 'pagado', 'usado', 'cancelado') DEFAULT 'reservado',
    asiento VARCHAR(20),
    FOREIGN KEY (evento_id) REFERENCES eventos(id) ON DELETE CASCADE,
    FOREIGN KEY (zona_id) REFERENCES zonas(id) ON DELETE CASCADE,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    FOREIGN KEY (descuento_id) REFERENCES descuentos(id) ON DELETE SET NULL,
    INDEX idx_usuario (usuario_id),
    INDEX idx_evento (evento_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Pagos
CREATE TABLE IF NOT EXISTS pagos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    boleto_id INT NOT NULL,
    monto DECIMAL(10,2) NOT NULL,
    metodo ENUM('tarjeta', 'paypal', 'mercadopago', 'transferencia') NOT NULL,
    estado ENUM('pendiente', 'completado', 'fallido', 'reembolsado') DEFAULT 'pendiente',
    transaccion_id VARCHAR(255),
    fecha_pago DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (boleto_id) REFERENCES boletos(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Medallas
CREATE TABLE IF NOT EXISTS medallas (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    icono VARCHAR(500),
    requisito_eventos INT,
    requisito_tipo VARCHAR(50),
    requisito_puntos INT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Usuarios Medallas
CREATE TABLE IF NOT EXISTS usuarios_medallas (
    usuario_id INT,
    medalla_id INT,
    fecha_obtencion DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (usuario_id, medalla_id),
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    FOREIGN KEY (medalla_id) REFERENCES medallas(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Configuración Respaldos
CREATE TABLE IF NOT EXISTS configuracion_respaldos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    tipo ENUM('completo', 'incremental', 'especial') NOT NULL,
    periodicidad ENUM('manual', 'diario', 'semanal', 'mensual') DEFAULT 'manual',
    hora_ejecucion TIME,
    activo BOOLEAN DEFAULT TRUE,
    ultima_ejecucion DATETIME,
    proxima_ejecucion DATETIME
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Respaldos
CREATE TABLE IF NOT EXISTS respaldos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    tipo ENUM('completo', 'incremental', 'especial') NOT NULL,
    ruta_archivo VARCHAR(500) NOT NULL,
    tamanio BIGINT,
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    estado ENUM('exitoso', 'fallido', 'en_proceso') DEFAULT 'en_proceso',
    mensaje_error TEXT,
    tablas_incluidas TEXT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insertar datos iniciales
-- Roles
INSERT INTO roles (nombre, descripcion) VALUES
('Super Admin', 'Acceso completo al sistema'),
('Administrador', 'Gestión de eventos y usuarios'),
('Gestor de Boletos', 'Gestión de ventas y boletos'),
('Usuario', 'Usuario regular del sistema');

-- Permisos
INSERT INTO permisos (nombre, descripcion, modulo) VALUES
('ver_eventos', 'Ver lista de eventos', 'eventos'),
('crear_eventos', 'Crear nuevos eventos', 'eventos'),
('editar_eventos', 'Editar eventos existentes', 'eventos'),
('eliminar_eventos', 'Eliminar eventos', 'eventos'),
('ver_usuarios', 'Ver lista de usuarios', 'usuarios'),
('crear_usuarios', 'Crear nuevos usuarios', 'usuarios'),
('editar_usuarios', 'Editar usuarios existentes', 'usuarios'),
('eliminar_usuarios', 'Eliminar usuarios', 'usuarios'),
('ver_boletos', 'Ver boletos', 'boletos'),
('comprar_boletos', 'Comprar boletos', 'boletos'),
('gestionar_descuentos', 'Gestionar códigos de descuento', 'boletos'),
('ver_reportes', 'Ver reportes y estadísticas', 'reportes'),
('gestionar_respaldos', 'Gestionar respaldos del sistema', 'respaldos');

-- Asignar permisos a roles
-- Super Admin: todos los permisos
INSERT INTO roles_permisos (rol_id, permiso_id)
SELECT 1, id FROM permisos;

-- Administrador: gestión de eventos y usuarios
INSERT INTO roles_permisos (rol_id, permiso_id)
SELECT 2, id FROM permisos WHERE modulo IN ('eventos', 'usuarios', 'boletos', 'reportes');

-- Gestor de Boletos: gestión de boletos
INSERT INTO roles_permisos (rol_id, permiso_id)
SELECT 3, id FROM permisos WHERE modulo IN ('boletos', 'reportes');

-- Usuario: solo ver y comprar
INSERT INTO roles_permisos (rol_id, permiso_id)
SELECT 4, id FROM permisos WHERE nombre IN ('ver_eventos', 'comprar_boletos', 'ver_boletos');

-- Usuario administrador por defecto (password: admin123)
INSERT INTO usuarios (email, password_hash, nombre, apellido, telefono, puntos_fidelidad, nivel_membresia)
VALUES ('admin@eventos.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYIoJmIJBsG', 'Admin', 'Sistema', '1234567890', 0, 'bronze');

-- Asignar rol de Super Admin
INSERT INTO usuarios_roles (usuario_id, rol_id) VALUES (1, 1);

-- Medallas del sistema
INSERT INTO medallas (nombre, descripcion, icono, requisito_eventos, requisito_tipo, requisito_puntos) VALUES
('Primera Vez', 'Asististe a tu primer evento', '🎉', 1, NULL, NULL),
('Fan del Rock', 'Asististe a 5 conciertos', '🎸', 5, 'concierto', NULL),
('Aficionado Deportivo', 'Asististe a 3 eventos deportivos', '⚽', 3, 'deportivo', NULL),
('Festivalero', 'Asististe a 2 festivales', '🎪', 2, 'festival', NULL),
('VIP Bronze', 'Alcanzaste 100 puntos', '🥉', NULL, NULL, 100),
('VIP Plata', 'Alcanzaste 500 puntos', '🥈', NULL, NULL, 500),
('VIP Oro', 'Alcanzaste 1000 puntos', '🥇', NULL, NULL, 1000),
('Platino', 'Alcanzaste 2000 puntos', '💎', NULL, NULL, 2000);

-- Eventos de ejemplo
INSERT INTO eventos (nombre, descripcion, tipo, fecha_inicio, fecha_fin, estado, capacidad_total, imagen_principal, creado_por) VALUES
('Festival Corona Capital 2025', 'El festival de música más grande de México regresa con artistas internacionales', 'festival', '2025-03-15 16:00:00', '2025-03-17 23:00:00', 'preventa', 85000, '/uploads/corona-capital.jpg', 1),
('Gran Premio de México - Fórmula 1', 'La emoción de la F1 en el Autódromo Hermanos Rodríguez', 'deportivo', '2025-10-26 13:00:00', '2025-10-26 17:00:00', 'proximo', 135000, '/uploads/f1-mexico.jpg', 1),
('Coldplay - Music of the Spheres Tour', 'Coldplay llega a México con su espectacular tour mundial', 'concierto', '2025-04-20 20:00:00', '2025-04-20 23:30:00', 'proximo', 65000, '/uploads/coldplay.jpg', 1),
('WWE Monday Night Raw', 'La WWE llega con sus superestrellas en un evento imperdible', 'deportivo', '2025-02-10 19:00:00', '2025-02-10 22:30:00', 'preventa', 22000, '/uploads/wwe.jpg', 1);

-- Zonas para Corona Capital
INSERT INTO zonas (evento_id, nombre, capacidad, precio_base, disponibles) VALUES
(1, 'General', 50000, 2500.00, 50000),
(1, 'Preferente', 25000, 3500.00, 25000),
(1, 'VIP', 10000, 6500.00, 10000);

-- Zonas para F1
INSERT INTO zonas (evento_id, nombre, capacidad, precio_base, disponibles) VALUES
(2, 'Gradas General', 80000, 3500.00, 80000),
(2, 'Gradas Numeradas', 40000, 6000.00, 40000),
(2, 'Paddock Club', 15000, 25000.00, 15000);

-- Zonas para Coldplay
INSERT INTO zonas (evento_id, nombre, capacidad, precio_base, disponibles) VALUES
(3, 'General', 40000, 1800.00, 40000),
(3, 'Preferente', 20000, 2800.00, 20000),
(3, 'VIP', 5000, 5500.00, 5000);

-- Zonas para WWE
INSERT INTO zonas (evento_id, nombre, capacidad, precio_base, disponibles) VALUES
(4, 'General', 15000, 800.00, 15000),
(4, 'Ringside', 5000, 2500.00, 5000),
(4, 'VIP Meet & Greet', 2000, 6000.00, 2000);

-- Códigos de descuento
INSERT INTO descuentos (codigo, porcentaje, monto_fijo, fecha_inicio, fecha_fin, usos_maximos, activo) VALUES
('PRIMERAVEZ', 10.00, NULL, '2025-01-01 00:00:00', '2025-12-31 23:59:59', 1000, TRUE),
('ESTUDIANTE', 15.00, NULL, '2025-01-01 00:00:00', '2025-12-31 23:59:59', NULL, TRUE),
('VIPSALE', NULL, 500.00, '2025-01-15 00:00:00', '2025-02-28 23:59:59', 500, TRUE);

-- Configuración de respaldo automático
INSERT INTO configuracion_respaldos (tipo, periodicidad, hora_ejecucion, activo, proxima_ejecucion) VALUES
('completo', 'semanal', '02:00:00', TRUE, '2025-01-20 02:00:00'),
('incremental', 'diario', '03:00:00', TRUE, '2025-01-16 03:00:00');

COMMIT;
