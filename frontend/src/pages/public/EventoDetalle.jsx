import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { eventosAPI } from '../../services/api';
import { Calendar, MapPin, Users, Clock, DollarSign } from 'lucide-react';
import { toast } from 'react-toastify';
import useAuthStore from '../../context/authStore';

const EventoDetalle = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const [evento, setEvento] = useState(null);
  const [loading, setLoading] = useState(true);
  const [zonaSeleccionada, setZonaSeleccionada] = useState(null);
  const [cantidad, setCantidad] = useState(1);

  useEffect(() => {
    cargarEvento();
  }, [id]);

  const cargarEvento = async () => {
    try {
      setLoading(true);
      const response = await eventosAPI.getById(id);
      setEvento(response.data);
      if (response.data.zonas.length > 0) {
        setZonaSeleccionada(response.data.zonas[0].id);
      }
    } catch (error) {
      toast.error('Error al cargar evento');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const formatearFecha = (fecha) => {
    return new Date(fecha).toLocaleDateString('es-MX', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatearHora = (fecha) => {
    return new Date(fecha).toLocaleTimeString('es-MX', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatearPrecio = (precio) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
    }).format(precio);
  };

  const handleComprar = () => {
    if (!isAuthenticated) {
      toast.info('Debes iniciar sesión para comprar boletos');
      navigate('/login', { state: { from: `/evento/${id}` } });
      return;
    }

    const zona = evento.zonas.find((z) => z.id === zonaSeleccionada);
    navigate('/checkout', {
      state: {
        evento,
        zona,
        cantidad,
      },
    });
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          <p className="mt-4 text-gray-600">Cargando evento...</p>
        </div>
      </div>
    );
  }

  if (!evento) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="text-center">
          <p className="text-gray-600">Evento no encontrado</p>
        </div>
      </div>
    );
  }

  const zonaActual = evento.zonas.find((z) => z.id === zonaSeleccionada);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Banner del Evento */}
      <div
        className="h-96 bg-cover bg-center relative"
        style={{
          backgroundImage: evento.imagen_principal
            ? `url(${evento.imagen_principal})`
            : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        }}
      >
        <div className="absolute inset-0 bg-black bg-opacity-50"></div>
        <div className="container mx-auto px-4 h-full flex items-end relative z-10">
          <div className="text-white pb-8">
            <h1 className="text-4xl md:text-5xl font-bold mb-2">
              {evento.nombre}
            </h1>
            <p className="text-xl capitalize">{evento.tipo}</p>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Información del Evento */}
          <div className="lg:col-span-2 space-y-6">
            {/* Detalles */}
            <div className="card">
              <h2 className="text-2xl font-bold mb-4">Detalles del Evento</h2>

              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Calendar className="text-primary-600 mt-1" size={20} />
                  <div>
                    <p className="font-semibold">Fecha</p>
                    <p className="text-gray-600">
                      {formatearFecha(evento.fecha_inicio)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="text-primary-600 mt-1" size={20} />
                  <div>
                    <p className="font-semibold">Hora</p>
                    <p className="text-gray-600">
                      {formatearHora(evento.fecha_inicio)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="text-primary-600 mt-1" size={20} />
                  <div>
                    <p className="font-semibold">Ubicación</p>
                    <p className="text-gray-600">Recinto de Eventos</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Users className="text-primary-600 mt-1" size={20} />
                  <div>
                    <p className="font-semibold">Capacidad</p>
                    <p className="text-gray-600">
                      {evento.capacidad_total.toLocaleString()} personas
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Descripción */}
            {evento.descripcion && (
              <div className="card">
                <h2 className="text-2xl font-bold mb-4">Descripción</h2>
                <p className="text-gray-600 leading-relaxed">
                  {evento.descripcion}
                </p>
              </div>
            )}
          </div>

          {/* Sidebar - Compra de Boletos */}
          <div className="lg:col-span-1">
            <div className="card sticky top-4">
              <h2 className="text-2xl font-bold mb-4">Comprar Boletos</h2>

              {/* Selección de Zona */}
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">
                  Selecciona una zona
                </label>
                <select
                  className="input"
                  value={zonaSeleccionada}
                  onChange={(e) => setZonaSeleccionada(Number(e.target.value))}
                >
                  {evento.zonas.map((zona) => (
                    <option key={zona.id} value={zona.id}>
                      {zona.nombre} - {formatearPrecio(zona.precio_base)}
                    </option>
                  ))}
                </select>
              </div>

              {/* Información de la Zona */}
              {zonaActual && (
                <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-semibold">Precio:</span>
                    <span className="text-2xl font-bold text-primary-600">
                      {formatearPrecio(zonaActual.precio_base)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Disponibles:</span>
                    <span className="text-sm font-semibold">
                      {zonaActual.disponibles} boletos
                    </span>
                  </div>
                </div>
              )}

              {/* Cantidad */}
              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">
                  Cantidad
                </label>
                <input
                  type="number"
                  min="1"
                  max={zonaActual?.disponibles || 10}
                  className="input"
                  value={cantidad}
                  onChange={(e) => setCantidad(Number(e.target.value))}
                />
              </div>

              {/* Total */}
              <div className="mb-6 p-4 bg-primary-50 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold">Total:</span>
                  <span className="text-2xl font-bold text-primary-600">
                    {formatearPrecio(
                      (zonaActual?.precio_base || 0) * cantidad
                    )}
                  </span>
                </div>
              </div>

              {/* Botón de Compra */}
              <button
                onClick={handleComprar}
                disabled={
                  !zonaActual || zonaActual.disponibles === 0 || cantidad < 1
                }
                className="w-full btn btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {zonaActual?.disponibles === 0
                  ? 'Agotado'
                  : isAuthenticated
                  ? 'Comprar Ahora'
                  : 'Iniciar Sesión para Comprar'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventoDetalle;
