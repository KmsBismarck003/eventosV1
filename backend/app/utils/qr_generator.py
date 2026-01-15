import qrcode
from io import BytesIO
import base64
import uuid
from datetime import datetime

def generar_codigo_unico() -> str:
    """Genera un código único para el boleto"""
    timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
    unique_id = str(uuid.uuid4())[:8]
    return f"TKT-{timestamp}-{unique_id}".upper()

def generar_qr_code(data: str, size: int = 300) -> str:
    """
    Genera un código QR y lo retorna como string base64
    
    Args:
        data: Información a codificar en el QR
        size: Tamaño del QR en píxeles
    
    Returns:
        String base64 del código QR
    """
    # Crear instancia de QR
    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_H,
        box_size=10,
        border=4,
    )
    
    # Agregar datos
    qr.add_data(data)
    qr.make(fit=True)
    
    # Crear imagen
    img = qr.make_image(fill_color="black", back_color="white")
    
    # Convertir a base64
    buffered = BytesIO()
    img.save(buffered, format="PNG")
    img_str = base64.b64encode(buffered.getvalue()).decode()
    
    return f"data:image/png;base64,{img_str}"

def generar_qr_boleto(boleto_id: int, evento_id: int, usuario_id: int, codigo: str) -> str:
    """
    Genera un QR específico para un boleto
    
    Args:
        boleto_id: ID del boleto
        evento_id: ID del evento
        usuario_id: ID del usuario
        codigo: Código único del boleto
    
    Returns:
        String base64 del código QR
    """
    # Información a codificar (en formato JSON-like)
    qr_data = f"BOLETO:{boleto_id}|EVENTO:{evento_id}|USUARIO:{usuario_id}|CODIGO:{codigo}"
    
    return generar_qr_code(qr_data)

def validar_qr_boleto(qr_data: str) -> dict:
    """
    Valida y extrae información de un código QR de boleto
    
    Args:
        qr_data: Datos decodificados del QR
    
    Returns:
        Diccionario con la información del boleto
    """
    try:
        parts = qr_data.split("|")
        info = {}
        
        for part in parts:
            key, value = part.split(":")
            info[key.lower()] = value
        
        return {
            "boleto_id": int(info.get("boleto", 0)),
            "evento_id": int(info.get("evento", 0)),
            "usuario_id": int(info.get("usuario", 0)),
            "codigo": info.get("codigo", "")
        }
    except Exception as e:
        return None
