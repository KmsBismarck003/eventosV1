import { useState, useEffect } from 'react';
import { dashboardAPI } from '../../services/api';
import { TrendingUp, Users, Ticket, DollarSign, Calendar } from 'lucide-react';
import { toast } from 'react-toastify';

const Dashboard = () => {
  const [estadisticas, setEstadisticas] = useState(null);
  const [eventosActivos, setEventosActivos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      setLoading(true);
      const [statsRes, eventosRes] = await Promise.all([
        dashboardAPI.getEstadisticas(),
        dashboardAPI.getEventosActivos(),
      ]);

      setEstadisticas(statsRes.data);
      setEventosActivos(eventosRes.data);
    } catch (error) {
      toast.error('Error al cargar estadísticas');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const formatearPrecio = (precio) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
    }).format(precio);
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        <p className="mt-4 text-gray-600">Cargando estadísticas...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Eventos */}
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Eventos</p>
              <p className="text-3xl font-bold text-gray-900">
                {estadisticas?.eventos.total || 0}
              </p>
              <p className="text-sm text-green-600 mt-1">
                {estadisticas?.eventos.activos || 0} activos
              </p>
            </div>
            <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center">
              <Calendar className="text-blue-600" size={24} />
            </div>
          </div>
        </div>

        {/* Total Usuarios */}
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Usuarios</p>
              <p className="text-3xl font-bold text-gray-900">
                {estadisticas?.usuarios.total || 0}
              </p>
              <p className="text-sm text-green-600 mt-1">
                {estadisticas?.usuarios.activos || 0} activos
              </p>
            </div>
            <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center">
              <Users className="text-green-600" size={24} />
            </div>
          </div>
        </div>

        {/* Total Boletos */}
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Boletos Vendidos</p>
              <p className="text-3xl font-bold text-gray-900">
                {estadisticas?.boletos.total || 0}
              </p>
            </div>
            <div className="h-12 w-12 bg-purple-100 rounded-full flex items-center justify-center">
              <Ticket className="text-purple-600" size={24} />
            </div>
          </div>
        </div>

        {/* Ingresos */}
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Ingresos Totales</p>
              <p className="text-3xl font-bold text-gray-900">
                {formatearPrecio(estadisticas?.ingresos.total || 0)}
              </p>
              <p className="text-sm text-green-600 mt-1">
                {formatearPrecio(estadisticas?.ingresos.mes_actual || 0)} este mes
              </p>
            </div>
            <div className="h-12 w-12 bg-yellow-100 rounded-full flex items-center justify-center">
              <DollarSign className="text-yellow-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Evento Más Popular */}
      {estadisticas?.evento_popular?.nombre && (
        <div className="card">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full flex items-center justify-center">
              <TrendingUp className="text-white" size={32} />
            </div>
            <div>
              <p className="text-sm text-gray-600">Evento Más Popular</p>
              <p className="text-2xl font-bold text-gray-900">
                {estadisticas.evento_popular.nombre}
              </p>
              <p className="text-sm text-gray-600">
                {estadisticas.evento_popular.boletos_vendidos} boletos vendidos
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Eventos Activos */}
      <div className="card">
        <h2 className="text-xl font-bold mb-4">Eventos Activos</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Evento
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Fecha
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Estado
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ocupación
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ingresos
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {eventosActivos.map((evento) => (
                <tr key={evento.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {evento.nombre}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-500">
                      {new Date(evento.fecha_inicio).toLocaleDateString('es-MX')}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="badge badge-info capitalize">
                      {evento.estado}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-full bg-gray-200 rounded-full h-2 mr-2">
                        <div
                          className="bg-primary-600 h-2 rounded-full"
                          style={{ width: `${evento.porcentaje_ocupacion}%` }}
                        ></div>
                      </div>
                      <span className="text-sm text-gray-600">
                        {evento.porcentaje_ocupacion}%
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatearPrecio(evento.ingresos)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {eventosActivos.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No hay eventos activos
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
