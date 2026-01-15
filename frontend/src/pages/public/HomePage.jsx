import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { eventosAPI } from '../../services/api';
import { Calendar, MapPin, Users, Search } from 'lucide-react';
import { toast } from 'react-toastify';

const HomePage = () => {
  const [eventos, setEventos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtros, setFiltros] = useState({
    tipo: '',
    search: '',
  });

  useEffect(() => {
    cargarEventos();
  }, [filtros]);

  const cargarEventos = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filtros.tipo) params.tipo = filtros.tipo;
      if (filtros.search) params.search = filtros.search;

      const response = await eventosAPI.getAll(params);
      setEventos(response.data);
    } catch (error) {
      toast.error('Error al cargar eventos');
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
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getEstadoBadge = (estado) => {
    const badges = {
      preventa: 'badge badge-info',
      en_curso: 'badge badge-success',
      proximo: 'badge badge-warning',
      cancelado: 'badge badge-danger',
      finalizado: 'badge badge-secondary',
    };
    return badges[estado] || 'badge';
  };

  const getEstadoTexto = (estado) => {
    const textos = {
      preventa: 'Preventa',
      en_curso: 'En Curso',
      proximo: 'Próximo',
      cancelado: 'Cancelado',
      finalizado: 'Finalizado',
    };
    return textos[estado] || estado;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-800 text-white py-16">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Descubre los Mejores Eventos
          </h1>
          <p className="text-xl mb-8">
            Conciertos, eventos deportivos, festivales y más
          </p>

          {/* Buscador */}
          <div className="max-w-2xl">
            <div className="flex gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-3 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Buscar eventos..."
                  className="w-full pl-10 pr-4 py-3 rounded-lg text-gray-900"
                  value={filtros.search}
                  onChange={(e) =>
                    setFiltros({ ...filtros, search: e.target.value })
                  }
                />
              </div>
              <select
                className="px-4 py-3 rounded-lg text-gray-900"
                value={filtros.tipo}
                onChange={(e) => setFiltros({ ...filtros, tipo: e.target.value })}
              >
                <option value="">Todos los tipos</option>
                <option value="concierto">Conciertos</option>
                <option value="deportivo">Deportivos</option>
                <option value="festival">Festivales</option>
                <option value="otro">Otros</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Lista de Eventos */}
      <div className="container mx-auto px-4 py-12">
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            <p className="mt-4 text-gray-600">Cargando eventos...</p>
          </div>
        ) : eventos.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600 text-lg">
              No se encontraron eventos. ¡Vuelve pronto!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {eventos.map((evento) => (
              <Link
                key={evento.id}
                to={`/evento/${evento.id}`}
                className="card hover:shadow-xl transition-shadow duration-300"
              >
                {/* Imagen */}
                <div className="relative h-48 bg-gray-200 rounded-t-lg overflow-hidden">
                  {evento.imagen_principal ? (
                    <img
                      src={evento.imagen_principal}
                      alt={evento.nombre}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <Calendar size={48} className="text-gray-400" />
                    </div>
                  )}
                  <div className="absolute top-2 right-2">
                    <span className={getEstadoBadge(evento.estado)}>
                      {getEstadoTexto(evento.estado)}
                    </span>
                  </div>
                </div>

                {/* Contenido */}
                <div className="p-4">
                  <h3 className="text-xl font-bold mb-2 text-gray-900">
                    {evento.nombre}
                  </h3>

                  <div className="space-y-2 text-gray-600">
                    <div className="flex items-center gap-2">
                      <Calendar size={16} />
                      <span className="text-sm">
                        {formatearFecha(evento.fecha_inicio)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <MapPin size={16} />
                      <span className="text-sm capitalize">{evento.tipo}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Users size={16} />
                      <span className="text-sm">
                        {evento.porcentaje_ocupacion.toFixed(0)}% ocupado
                      </span>
                    </div>
                  </div>

                  {/* Barra de progreso */}
                  <div className="mt-4">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-primary-600 h-2 rounded-full transition-all"
                        style={{ width: `${evento.porcentaje_ocupacion}%` }}
                      ></div>
                    </div>
                  </div>

                  <button className="w-full mt-4 btn btn-primary">
                    Ver Detalles
                  </button>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default HomePage;
