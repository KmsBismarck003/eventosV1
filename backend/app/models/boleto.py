from sqlalchemy import Column, Integer, String, DateTime, Enum, ForeignKey, DECIMAL, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database.mysql import Base
import enum

class EstadoBoleto(str, enum.Enum):
    RESERVADO = "reservado"
    PAGADO = "pagado"
    USADO = "usado"
    CANCELADO = "cancelado"

class Boleto(Base):
    __tablename__ = "boletos"
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    evento_id = Column(Integer, ForeignKey('eventos.id'), nullable=False)
    zona_id = Column(Integer, ForeignKey('zonas.id'), nullable=False)
    usuario_id = Column(Integer, ForeignKey('usuarios.id'), nullable=False)
    codigo_qr = Column(String(255), unique=True, nullable=False)
    precio_pagado = Column(DECIMAL(10, 2), nullable=False)
    descuento_id = Column(Integer, ForeignKey('descuentos.id'))
    fecha_compra = Column(DateTime, default=datetime.utcnow)
    estado = Column(Enum(EstadoBoleto), default=EstadoBoleto.RESERVADO)
    asiento = Column(String(20))  # Opcional
    
    # Relaciones
    evento = relationship("Evento", back_populates="boletos")
    zona = relationship("Zona", back_populates="boletos")
    usuario = relationship("Usuario", back_populates="boletos")
    descuento = relationship("Descuento")
    pagos = relationship("Pago", back_populates="boleto")
    
    def __repr__(self):
        return f"<Boleto {self.codigo_qr}>"

class Descuento(Base):
    __tablename__ = "descuentos"
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    codigo = Column(String(50), unique=True, nullable=False)
    porcentaje = Column(DECIMAL(5, 2))
    monto_fijo = Column(DECIMAL(10, 2))
    fecha_inicio = Column(DateTime)
    fecha_fin = Column(DateTime)
    usos_maximos = Column(Integer)
    usos_actuales = Column(Integer, default=0)
    activo = Column(Boolean, default=True)
    
    def __repr__(self):
        return f"<Descuento {self.codigo}>"
    
    def es_valido(self):
        """Verifica si el descuento es válido"""
        ahora = datetime.utcnow()
        if not self.activo:
            return False
        if self.fecha_inicio and ahora < self.fecha_inicio:
            return False
        if self.fecha_fin and ahora > self.fecha_fin:
            return False
        if self.usos_maximos and self.usos_actuales >= self.usos_maximos:
            return False
        return True
    
    def calcular_descuento(self, monto_base):
        """Calcula el monto del descuento"""
        if self.porcentaje:
            return monto_base * (self.porcentaje / 100)
        elif self.monto_fijo:
            return min(self.monto_fijo, monto_base)
        return 0

class MetodoPago(str, enum.Enum):
    TARJETA = "tarjeta"
    PAYPAL = "paypal"
    MERCADOPAGO = "mercadopago"
    TRANSFERENCIA = "transferencia"

class EstadoPago(str, enum.Enum):
    PENDIENTE = "pendiente"
    COMPLETADO = "completado"
    FALLIDO = "fallido"
    REEMBOLSADO = "reembolsado"

class Pago(Base):
    __tablename__ = "pagos"
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    boleto_id = Column(Integer, ForeignKey('boletos.id'), nullable=False)
    monto = Column(DECIMAL(10, 2), nullable=False)
    metodo = Column(Enum(MetodoPago), nullable=False)
    estado = Column(Enum(EstadoPago), default=EstadoPago.PENDIENTE)
    transaccion_id = Column(String(255))  # ID del gateway de pago
    fecha_pago = Column(DateTime, default=datetime.utcnow)
    
    # Relaciones
    boleto = relationship("Boleto", back_populates="pagos")
    
    def __repr__(self):
        return f"<Pago {self.transaccion_id}>"
