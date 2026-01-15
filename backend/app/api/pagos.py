from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel
from typing import Optional
import uuid
import random

router = APIRouter()

class PagoSimulado(BaseModel):
    numero_tarjeta: str
    nombre_titular: str
    fecha_expiracion: str
    cvv: str
    monto: float

class PagoResponse(BaseModel):
    exitoso: bool
    transaccion_id: Optional[str] = None
    mensaje: str
    codigo_autorizacion: Optional[str] = None

@router.post("/simulate", response_model=PagoResponse)
async def simular_pago(pago: PagoSimulado):
    """
    Simula el procesamiento de un pago
    
    Tarjetas de prueba:
    - 4111 1111 1111 1111: Pago exitoso
    - 4000 0000 0000 0002: Pago rechazado (fondos insuficientes)
    - 4000 0000 0000 0069: Pago rechazado (tarjeta expirada)
    - 4000 0000 0000 0127: Pago rechazado (CVV inválido)
    """
    
    # Limpiar número de tarjeta
    numero_limpio = pago.numero_tarjeta.replace(" ", "").replace("-", "")
    
    # Validar formato básico
    if not numero_limpio.isdigit() or len(numero_limpio) not in [15, 16]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Número de tarjeta inválido"
        )
    
    if len(pago.cvv) not in [3, 4]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="CVV inválido"
        )
    
    # Simular procesamiento (delay artificial podría agregarse aquí)
    
    # Tarjetas de prueba específicas
    if numero_limpio == "4111111111111111":
        return PagoResponse(
            exitoso=True,
            transaccion_id=f"TXN-{uuid.uuid4().hex[:12].upper()}",
            mensaje="Pago procesado exitosamente",
            codigo_autorizacion=f"AUTH-{random.randint(100000, 999999)}"
        )
    
    elif numero_limpio == "4000000000000002":
        return PagoResponse(
            exitoso=False,
            mensaje="Fondos insuficientes. Por favor, intenta con otra tarjeta."
        )
    
    elif numero_limpio == "4000000000000069":
        return PagoResponse(
            exitoso=False,
            mensaje="Tarjeta expirada. Por favor, verifica la fecha de expiración."
        )
    
    elif numero_limpio == "4000000000000127":
        return PagoResponse(
            exitoso=False,
            mensaje="CVV inválido. Por favor, verifica el código de seguridad."
        )
    
    # Tarjetas que empiezan con 4 o 5 (Visa/Mastercard) - Aceptar por defecto
    elif numero_limpio.startswith(('4', '5')):
        # Simular 95% de éxito para tarjetas válidas
        if random.random() < 0.95:
            return PagoResponse(
                exitoso=True,
                transaccion_id=f"TXN-{uuid.uuid4().hex[:12].upper()}",
                mensaje="Pago procesado exitosamente",
                codigo_autorizacion=f"AUTH-{random.randint(100000, 999999)}"
            )
        else:
            return PagoResponse(
                exitoso=False,
                mensaje="El banco rechazó la transacción. Por favor, contacta a tu banco."
            )
    
    # Otras tarjetas - Rechazar
    else:
        return PagoResponse(
            exitoso=False,
            mensaje="Tipo de tarjeta no aceptado. Solo aceptamos Visa y Mastercard."
        )

@router.get("/tarjetas-prueba")
async def get_tarjetas_prueba():
    """
    Devuelve lista de tarjetas de prueba para testing
    """
    return {
        "tarjetas_exitosas": [
            {
                "numero": "4111 1111 1111 1111",
                "tipo": "Visa",
                "descripcion": "Pago exitoso"
            }
        ],
        "tarjetas_rechazadas": [
            {
                "numero": "4000 0000 0000 0002",
                "tipo": "Visa",
                "razon": "Fondos insuficientes"
            },
            {
                "numero": "4000 0000 0000 0069",
                "tipo": "Visa",
                "razon": "Tarjeta expirada"
            },
            {
                "numero": "4000 0000 0000 0127",
                "tipo": "Visa",
                "razon": "CVV inválido"
            }
        ],
        "instrucciones": {
            "fecha_expiracion": "Cualquier fecha futura (MM/YY)",
            "cvv": "Cualquier código de 3 dígitos (excepto para la tarjeta 4000 0000 0000 0127)",
            "nombre": "Cualquier nombre"
        }
    }
