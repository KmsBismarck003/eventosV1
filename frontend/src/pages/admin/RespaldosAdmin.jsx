import { useState, useEffect } from 'react';
import { respaldosAPI } from '../../services/api';
import { Database, Download, RefreshCw, Clock, CheckCircle, XCircle } from 'lucide-react';
import { toast } from 'react-toastify';

const RespaldosAdmin = () => {
  const [respaldos, setRespaldos] = useState([]);
  const [configuraciones, setConfiguraciones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creandoRespaldo, setCreandoRespaldo] = useState(false);
  const [modalCrear, setModalCrear] = useState(false);

  const [formRespaldo, setFormRespaldo] = useState({
    tipo: 'completo',
  });

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      setLoading(true);
      const [respaldosRes, configRes] = await Promise.all([
        respaldosAPI.getAll(),
        respaldosAPI.getConfiguracion(),
      ]);

      setRespaldos(respaldosRes.data);
      setConfiguraciones(configRes.data);
    } catch (error) {
      toast.error('Error al cargar respaldos');
    } finally {
      setLoading(false);
    }
  };

  const crearRespaldo = async () => {
    try {
      setCreandoRespaldo(true);
      await respaldosAPI.crear(formRespaldo);
      toast.success('Respaldo iniciado. Este proceso puede tardar unos minutos.');
      setModalCrear(false);
      
      // Recargar después de unos segundos
      setTimeout(() => {
        cargarDatos();
      }, 3000);
    } catch (error) {
      toast.error('Error al crear respaldo');
    } finally {
      setCreandoRespaldo(false);
    }
  };

  const restaurarRespaldo = async (id) => {
    if (!window.confirm('¿Estás seguro de restaurar este respaldo? Esto sobrescribirá los datos actuales.')) {
      return;
    }

    try {
      await respaldosAPI.restaurar(id);
      toast.success('Respaldo restaurado exitosamente');
    } catch (error) {
      toast.error('Error al restaurar respaldo');
    }
  };

  const formatearTamanio = (bytes) => {
    if (!bytes) return 'N/A';
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(2)} MB`;
  };

  const getEstadoIcon = (estado) => {
    switch (estado) {
      case 'exitoso':
        return <CheckCircle className="text-green-600" size={20} />;
      case 'fallido':
        return <XCircle className="text-red-600" size={20} />;
      case 'en_proceso':
        return <RefreshCw className="text-blue-600 animate-spin" size={20} />;
      default:
        return null;
    }
  };

  if (loading) {
    return <div className="text-center py-12">Cargando...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Database size={24} />
            Sistema de Respaldos
          </h2>
          <p className="text-gray-600">Gestiona los respaldos de la base de datos</p>
        </div>
        <button
          onClick={() => setModalCrear(true)}
          className="btn btn-primary"
        >
          + Crear Respaldo
        </button>
      </div>

      {/* Configuración Automática */}
      <div className="card mb-6">
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <Clock size={20} />
          Respaldos Automáticos
        </h3>

        {configuraciones.length === 0 ? (
          <p className="text-gray-600">No hay configuraciones de respaldo automático</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {configuraciones.map((config) => (
              <div
                key={config.id}
                className="p-4 bg-gray-50 rounded-lg border border-gray-200"
              >
                <div className="flex justify-between items-start mb-2">
                  <span className="badge badge-info capitalize">{config.tipo}</span>
                  <span
                    className={`badge ${
                      config.activo ? 'badge-success' : 'badge-secondary'
                    }`}
                  >
                    {config.activo ? 'Activo' : 'Inactivo'}
                  </span>
                </div>
                <p className="text-sm text-gray-600 capitalize">
                  Periodicidad: {config.periodicidad}
                </p>
                {config.hora_ejecucion && (
                  <p className="text-sm text-gray-600">
                    Hora: {config.hora_ejecucion}
                  </p>
                )}
                {config.proxima_ejecucion && (
                  <p className="text-sm text-gray-600 mt-2">
                    Próxima ejecución:{' '}
                    {new Date(config.proxima_ejecucion).toLocaleString('es-MX')}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Historial de Respaldos */}
      <div className="card">
        <h3 className="text-lg font-bold mb-4">Historial de Respaldos</h3>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Estado
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Tipo
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Fecha
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Tamaño
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Archivo
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {respaldos.map((respaldo) => (
                <tr key={respaldo.id}>
                  <td className="px-6 py-4">{getEstadoIcon(respaldo.estado)}</td>
                  <td className="px-6 py-4">
                    <span className="badge badge-info capitalize">{respaldo.tipo}</span>
                  </td>
                  <td className="px-6 py-4 text-sm">
                    {new Date(respaldo.fecha_creacion).toLocaleString('es-MX')}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    {formatearTamanio(respaldo.tamanio)}
                  </td>
                  <td className="px-6 py-4 text-sm font-mono text-gray-600">
                    {respaldo.ruta_archivo.split('/').pop()}
                  </td>
                  <td className="px-6 py-4">
                    {respaldo.estado === 'exitoso' && (
                      <button
                        onClick={() => restaurarRespaldo(respaldo.id)}
                        className="btn btn-secondary btn-sm flex items-center gap-1"
                      >
                        <RefreshCw size={14} />
                        Restaurar
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {respaldos.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No hay respaldos registrados
            </div>
          )}
        </div>
      </div>

      {/* Modal Crear Respaldo */}
      {modalCrear && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-2xl font-bold mb-4">Crear Nuevo Respaldo</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Tipo de Respaldo
                </label>
                <select
                  className="input"
                  value={formRespaldo.tipo}
                  onChange={(e) =>
                    setFormRespaldo({ ...formRespaldo, tipo: e.target.value })
                  }
                >
                  <option value="completo">Completo</option>
                  <option value="incremental">Incremental</option>
                  <option value="especial">Especial</option>
                </select>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-900">
                  <strong>Tipos de respaldo:</strong>
                </p>
                <ul className="text-xs text-blue-800 mt-2 space-y-1">
                  <li>• <strong>Completo:</strong> Respalda toda la base de datos</li>
                  <li>• <strong>Incremental:</strong> Solo cambios recientes</li>
                  <li>• <strong>Especial:</strong> Tablas específicas</li>
                </ul>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t">
                <button
                  onClick={() => setModalCrear(false)}
                  className="btn btn-secondary"
                  disabled={creandoRespaldo}
                >
                  Cancelar
                </button>
                <button
                  onClick={crearRespaldo}
                  className="btn btn-primary"
                  disabled={creandoRespaldo}
                >
                  {creandoRespaldo ? 'Creando...' : 'Crear Respaldo'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RespaldosAdmin;
