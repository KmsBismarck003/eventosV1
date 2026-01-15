import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { boletosAPI } from '../../services/api';
import { CreditCard, Tag, ShoppingCart, Lock } from 'lucide-react';
import { toast } from 'react-toastify';
import useAuthStore from '../../context/authStore';

const Checkout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { evento, zona, cantidad } = location.state || {};

  const [codigoDescuento, setCodigoDescuento] = useState('');
  const [descuentoAplicado, setDescuentoAplicado] = useState(null);
  const [validandoDescuento, setValidandoDescuento] = useState(false);
  const [procesandoPago, setProcesandoPago] = useState(false);

  const [pagoData, setPagoData] = useState({
    numero_tarjeta: '',
    nombre_titular: '',
    fecha_expiracion: '',
    cvv: '',
  });

  useEffect(() => {
    if (!evento || !zona) {
      toast.error('Información de compra no disponible');
      navigate('/');
    }
  }, [evento, zona, navigate]);

  if (!evento || !zona) {
    return null;
  }

  const subtotal = zona.precio_base * cantidad;
  const descuento = descuentoAplicado?.descuento_monto || 0;
  const total = subtotal - descuento;

  const formatearPrecio = (precio) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
    }).format(precio);
  };

  const handleInputChange = (e) => {
    let value = e.target.value;
    const name = e.target.name;

    if (name === 'numero_tarjeta') {
      value = value.replace(/\s/g, '').replace(/(\d{4})/g, '$1 ').trim();
      if (value.length > 19) return;
    }

    if (name === 'fecha_expiracion') {
      value = value.replace(/\D/g, '');
      if (value.length >= 2) {
        value = value.slice(0, 2) + '/' + value.slice(2, 4);
      }
      if (value.length > 5) return;
    }

    if (name === 'cvv') {
      value = value.replace(/\D/g, '');
      if (value.length > 4) return;
    }

    setPagoData({ ...pagoData, [name]: value });
  };

  const validarDescuento = async () => {
    if (!codigoDescuento.trim()) {
      toast.error('Ingresa un código de descuento');
      return;
    }

    try {
      setValidandoDescuento(true);
      // Simulación de validación ya que el endpoint no está implementado
      const descuentos = {
        'PRIMERAVEZ': { porcentaje: 10, tipo: 'porcentaje' },
        'ESTUDIANTE': { porcentaje: 15, tipo: 'porcentaje' },
        'VIPSALE': { monto: 500, tipo: 'monto_fijo' }
      };

      const desc = descuentos[codigoDescuento];
      if (desc) {
        const descuentoMonto = desc.tipo === 'porcentaje' 
          ? subtotal * (desc.porcentaje / 100)
          : desc.monto;
        
        setDescuentoAplicado({
          valido: true,
          codigo: codigoDescuento,
          descuento_monto: descuentoMonto,
          ...desc
        });
        toast.success('¡Descuento aplicado!');
      } else {
        toast.error('Código de descuento inválido');
      }
    } catch (error) {
      toast.error('Error al validar descuento');
    } finally {
      setValidandoDescuento(false);
    }
  };

  const quitarDescuento = () => {
    setDescuentoAplicado(null);
    setCodigoDescuento('');
    toast.info('Descuento removido');
  };

  const validarFormulario = () => {
    if (!pagoData.numero_tarjeta || pagoData.numero_tarjeta.replace(/\s/g, '').length < 15) {
      toast.error('Número de tarjeta inválido');
      return false;
    }
    if (!pagoData.nombre_titular.trim()) {
      toast.error('Ingresa el nombre del titular');
      return false;
    }
    if (!pagoData.fecha_expiracion || pagoData.fecha_expiracion.length !== 5) {
      toast.error('Fecha de expiración inválida (MM/AA)');
      return false;
    }
    if (!pagoData.cvv || pagoData.cvv.length < 3) {
      toast.error('CVV inválido');
      return false;
    }
    return true;
  };

  const procesarCompra = async () => {
    if (!validarFormulario()) return;

    try {
      setProcesandoPago(true);

      const compraData = {
        evento_id: evento.id,
        zona_id: zona.id,
        cantidad: cantidad,
        codigo_descuento: descuentoAplicado ? codigoDescuento : null,
        metodo_pago: 'tarjeta',
        numero_tarjeta: pagoData.numero_tarjeta.replace(/\s/g, ''),
        nombre_titular: pagoData.nombre_titular,
        fecha_expiracion: pagoData.fecha_expiracion,
        cvv: pagoData.cvv,
      };

      const response = await boletosAPI.comprar(compraData);

      toast.success(response.data.mensaje);
      toast.info(`¡Ganaste ${response.data.puntos_ganados} puntos!`);

      setTimeout(() => {
        navigate('/mis-boletos');
      }, 2000);
    } catch (error) {
      toast.error(
        error.response?.data?.detail || 'Error al procesar la compra'
      );
    } finally {
      setProcesandoPago(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Finalizar Compra</h1>
            <p className="text-gray-600">
              Completa tu información de pago para obtener tus boletos
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="card">
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <ShoppingCart size={20} />
                  Información del Comprador
                </h2>
                <div className="space-y-2 text-sm">
                  <p><strong>Nombre:</strong> {user?.nombre} {user?.apellido}</p>
                  <p><strong>Email:</strong> {user?.email}</p>
                </div>
              </div>

              <div className="card">
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <Tag size={20} />
                  Código de Descuento
                </h2>

                {!descuentoAplicado ? (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      className="input flex-1"
                      placeholder="Ingresa tu código"
                      value={codigoDescuento}
                      onChange={(e) => setCodigoDescuento(e.target.value.toUpperCase())}
                    />
                    <button
                      onClick={validarDescuento}
                      disabled={validandoDescuento}
                      className="btn btn-secondary whitespace-nowrap"
                    >
                      {validandoDescuento ? 'Validando...' : 'Aplicar'}
                    </button>
                  </div>
                ) : (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="font-semibold text-green-900">¡Descuento Aplicado!</p>
                        <p className="text-sm text-green-700">
                          Código: {codigoDescuento} (-{formatearPrecio(descuentoAplicado.descuento_monto)})
                        </p>
                      </div>
                      <button onClick={quitarDescuento} className="text-red-600 hover:text-red-700">
                        Quitar
                      </button>
                    </div>
                  </div>
                )}

                <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-900 font-medium mb-1">💡 Códigos disponibles:</p>
                  <ul className="text-xs text-blue-800 space-y-1">
                    <li>• PRIMERAVEZ - 10% de descuento</li>
                    <li>• ESTUDIANTE - 15% de descuento</li>
                    <li>• VIPSALE - $500 de descuento</li>
                  </ul>
                </div>
              </div>

              <div className="card">
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <CreditCard size={20} />
                  Información de Pago
                </h2>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Número de Tarjeta</label>
                    <input
                      type="text"
                      name="numero_tarjeta"
                      className="input"
                      placeholder="1234 5678 9012 3456"
                      value={pagoData.numero_tarjeta}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Nombre del Titular</label>
                    <input
                      type="text"
                      name="nombre_titular"
                      className="input"
                      placeholder="Como aparece en la tarjeta"
                      value={pagoData.nombre_titular}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Fecha de Expiración</label>
                      <input
                        type="text"
                        name="fecha_expiracion"
                        className="input"
                        placeholder="MM/AA"
                        value={pagoData.fecha_expiracion}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">CVV</label>
                      <input
                        type="text"
                        name="cvv"
                        className="input"
                        placeholder="123"
                        value={pagoData.cvv}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <p className="text-xs text-gray-700 font-medium mb-2">🧪 Tarjetas de Prueba:</p>
                  <div className="text-xs text-gray-600 space-y-1">
                    <p>• Exitosa: 4111 1111 1111 1111</p>
                    <p>• Rechazada: 4000 0000 0000 0002</p>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2 text-sm text-gray-600">
                  <Lock size={16} />
                  <span>Pago seguro y encriptado (Simulado)</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-1">
              <div className="card sticky top-4">
                <h2 className="text-xl font-bold mb-4">Resumen del Pedido</h2>

                <div className="mb-4 pb-4 border-b">
                  <h3 className="font-semibold mb-2">{evento.nombre}</h3>
                  <p className="text-sm text-gray-600">
                    {new Date(evento.fecha_inicio).toLocaleDateString('es-MX', {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">Zona: {zona.nombre}</p>
                  <p className="text-sm text-gray-600">Cantidad: {cantidad}</p>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span>Subtotal</span>
                    <span>{formatearPrecio(subtotal)}</span>
                  </div>

                  {descuentoAplicado && (
                    <div className="flex justify-between text-sm text-green-600">
                      <span>Descuento</span>
                      <span>-{formatearPrecio(descuento)}</span>
                    </div>
                  )}

                  <div className="border-t pt-2 flex justify-between font-bold text-lg">
                    <span>Total</span>
                    <span className="text-primary-600">{formatearPrecio(total)}</span>
                  </div>
                </div>

                <button
                  onClick={procesarCompra}
                  disabled={procesandoPago}
                  className="w-full btn btn-primary disabled:opacity-50"
                >
                  {procesandoPago ? 'Procesando...' : `Pagar ${formatearPrecio(total)}`}
                </button>

                <p className="text-xs text-gray-500 text-center mt-3">
                  Al completar la compra, aceptas los términos y condiciones
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
