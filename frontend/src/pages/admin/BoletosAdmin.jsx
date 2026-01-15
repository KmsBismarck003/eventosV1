import { useState, useEffect } from 'react';
import { dashboardAPI, boletosAPI } from '../../services/api';
import { Ticket, TrendingUp, DollarSign, Users, Tag } from 'lucide-react';
import { toast } from 'react-toastify';

const BoletosAdmin = () => {
  const [estadisticas, setEstadisticas] = useState(null);
  const [descuentos, setDescuentos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalDescuento, setModalDescuento] = useState(false);

  const [formDescuento, setFormDescuento] = useState({
    codigo: '',
    porcentaje: '',
    monto_fijo: '',
    fecha_inicio: '',
    fecha_fin: '',
    usos_maximos: '',
  });

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      setLoading(true);
      const [statsRes, descuentosRes] = await Promise.all([
        dashboardAPI.getEstadisticas(),
        boletosAPI.getDescuentos(),
      ]);

      setEstadisticas(statsRes.data);
      setDescuentos(descuentosRes.data);
    } catch (error) {
      toast.error('Error al cargar datos');
    } finally {
      setLoading(false);
    }
  };

  const handleCrearDescuento = async (e) => {
    e.preventDefault();

    try {
      const data = {
        ...formDescuento,
        porcentaje: formDescuento.porcentaje ? parseFloat(formDescuento.porcentaje) : null,
        monto_fijo: formDescuento.monto_fijo ? parseFloat(formDescuento.monto_fijo) : null,
        usos_maximos: formDescuento.usos_maximos ? parseInt(formDescuento.usos_maximos) : null,
      };

      await boletosAPI.createDescuento(data);
      toast.success('Código de descuento creado');
      setModalDescuento(false);
      setFormDescuento({
        codigo: '',
        porcentaje: '',
        monto_fijo: '',
        fecha_inicio: '',
        fecha_fin: '',
        usos_maximos: '',
      });
      cargarDatos();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Error al crear descuento');
    }
  };

  const formatearPrecio = (precio) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
    }).format(precio);
  };

  if (loading) {
    return <div className="text-center py-12">Cargando...</div>;
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Gestión de Boletos y Ventas</h2>

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Boletos Vendidos</p>
              <p className="text-3xl font-bold">{estadisticas?.boletos.total || 0}</p>
            </div>
            <Ticket className="text-primary-600" size={40} />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Ingresos Totales</p>
              <p className="text-2xl font-bold">
                {formatearPrecio(estadisticas?.ingresos.total || 0)}
              </p>
            </div>
            <DollarSign className="text-green-600" size={40} />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Este Mes</p>
              <p className="text-2xl font-bold">
                {formatearPrecio(estadisticas?.ingresos.mes_actual || 0)}
              </p>
            </div>
            <TrendingUp className="text-blue-600" size={40} />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Eventos Activos</p>
              <p className="text-3xl font-bold">{estadisticas?.eventos.activos || 0}</p>
            </div>
            <Users className="text-purple-600" size={40} />
          </div>
        </div>
      </div>

      {/* Códigos de Descuento */}
      <div className="card">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <Tag size={20} />
            Códigos de Descuento
          </h3>
          <button
            onClick={() => setModalDescuento(true)}
            className="btn btn-primary"
          >
            + Crear Código
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Código
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Descuento
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Usos
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Vigencia
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Estado
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {descuentos.map((desc) => (
                <tr key={desc.id}>
                  <td className="px-6 py-4 font-mono font-semibold">{desc.codigo}</td>
                  <td className="px-6 py-4">
                    {desc.porcentaje
                      ? `${desc.porcentaje}%`
                      : formatearPrecio(desc.monto_fijo)}
                  </td>
                  <td className="px-6 py-4">
                    {desc.usos_actuales} / {desc.usos_maximos || '∞'}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    {desc.fecha_inicio && new Date(desc.fecha_inicio).toLocaleDateString()} -{' '}
                    {desc.fecha_fin && new Date(desc.fecha_fin).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`badge ${
                        desc.activo ? 'badge-success' : 'badge-danger'
                      }`}
                    >
                      {desc.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Crear Descuento */}
      {modalDescuento && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-2xl font-bold mb-4">Crear Código de Descuento</h3>

            <form onSubmit={handleCrearDescuento} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Código</label>
                <input
                  type="text"
                  className="input"
                  placeholder="VERANO2025"
                  value={formDescuento.codigo}
                  onChange={(e) =>
                    setFormDescuento({ ...formDescuento, codigo: e.target.value.toUpperCase() })
                  }
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Porcentaje (%)
                  </label>
                  <input
                    type="number"
                    className="input"
                    placeholder="10"
                    step="0.01"
                    value={formDescuento.porcentaje}
                    onChange={(e) =>
                      setFormDescuento({ ...formDescuento, porcentaje: e.target.value, monto_fijo: '' })
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Monto Fijo ($)
                  </label>
                  <input
                    type="number"
                    className="input"
                    placeholder="500"
                    step="0.01"
                    value={formDescuento.monto_fijo}
                    onChange={(e) =>
                      setFormDescuento({ ...formDescuento, monto_fijo: e.target.value, porcentaje: '' })
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Fecha Inicio</label>
                  <input
                    type="datetime-local"
                    className="input"
                    value={formDescuento.fecha_inicio}
                    onChange={(e) =>
                      setFormDescuento({ ...formDescuento, fecha_inicio: e.target.value })
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Fecha Fin</label>
                  <input
                    type="datetime-local"
                    className="input"
                    value={formDescuento.fecha_fin}
                    onChange={(e) =>
                      setFormDescuento({ ...formDescuento, fecha_fin: e.target.value })
                    }
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Usos Máximos (opcional)
                </label>
                <input
                  type="number"
                  className="input"
                  placeholder="100"
                  value={formDescuento.usos_maximos}
                  onChange={(e) =>
                    setFormDescuento({ ...formDescuento, usos_maximos: e.target.value })
                  }
                />
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setModalDescuento(false)}
                  className="btn btn-secondary"
                >
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  Crear Código
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default BoletosAdmin;
