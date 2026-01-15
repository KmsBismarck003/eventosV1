import { useState, useEffect } from 'react';
import { eventosAPI } from '../../services/api';
import { Plus, Edit2, Trash2, Eye, Calendar } from 'lucide-react';
import { toast } from 'react-toastify';

const EventosAdmin = () => {
  const [eventos, setEventos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalCrear, setModalCrear] = useState(false);
  const [eventoSeleccionado, setEventoSeleccionado] = useState(null);

  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    tipo: 'concierto',
    fecha_inicio: '',
    fecha_fin: '',
    capacidad_total: '',
    imagen_principal: '',
    zonas: [
      { nombre: 'General', capacidad: '', precio_base: '' }
    ]
  });

  useEffect(() => {
    cargarEventos();
  }, []);

  const cargarEventos = async () => {
    try {
      setLoading(true);
      const response = await eventosAPI.getAll({ limit: 100 });
      setEventos(response.data);
    } catch (error) {
      toast.error('Error al cargar eventos');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      // Calcular capacidad total
      const capacidadTotal = formData.zonas.reduce(
        (sum, zona) => sum + parseInt(zona.capacidad || 0), 
        0
      );

      const dataToSend = {
        ...formData,
        capacidad_total: capacidadTotal,
        zonas: formData.zonas.map(z => ({
          ...z,
          capacidad: parseInt(z.capacidad),
          precio_base: parseFloat(z.precio_base)
        }))
      };

      if (eventoSeleccionado) {
        await eventosAPI.update(eventoSeleccionado.id, dataToSend);
        toast.success('Evento actualizado');
      } else {
        await eventosAPI.create(dataToSend);
        toast.success('Evento creado');
      }

      setModalCrear(false);
      resetForm();
      cargarEventos();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Error al guardar evento');
    }
  };

  const handleEliminar = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar este evento?')) return;

    try {
      await eventosAPI.delete(id);
      toast.success('Evento eliminado');
      cargarEventos();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Error al eliminar');
    }
  };

  const agregarZona = () => {
    setFormData({
      ...formData,
      zonas: [...formData.zonas, { nombre: '', capacidad: '', precio_base: '' }]
    });
  };

  const eliminarZona = (index) => {
    const nuevasZonas = formData.zonas.filter((_, i) => i !== index);
    setFormData({ ...formData, zonas: nuevasZonas });
  };

  const actualizarZona = (index, campo, valor) => {
    const nuevasZonas = [...formData.zonas];
    nuevasZonas[index][campo] = valor;
    setFormData({ ...formData, zonas: nuevasZonas });
  };

  const resetForm = () => {
    setFormData({
      nombre: '',
      descripcion: '',
      tipo: 'concierto',
      fecha_inicio: '',
      fecha_fin: '',
      capacidad_total: '',
      imagen_principal: '',
      zonas: [{ nombre: 'General', capacidad: '', precio_base: '' }]
    });
    setEventoSeleccionado(null);
  };

  const abrirEditar = (evento) => {
    setEventoSeleccionado(evento);
    setFormData({
      nombre: evento.nombre,
      descripcion: evento.descripcion || '',
      tipo: evento.tipo,
      fecha_inicio: new Date(evento.fecha_inicio).toISOString().slice(0, 16),
      fecha_fin: evento.fecha_fin ? new Date(evento.fecha_fin).toISOString().slice(0, 16) : '',
      capacidad_total: evento.capacidad_total,
      imagen_principal: evento.imagen_principal || '',
      zonas: evento.zonas || [{ nombre: 'General', capacidad: '', precio_base: '' }]
    });
    setModalCrear(true);
  };

  const formatearPrecio = (precio) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
    }).format(precio);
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

  if (loading) {
    return <div className="text-center py-12">Cargando...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold">Gestión de Eventos</h2>
          <p className="text-gray-600">Administra todos los eventos del recinto</p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setModalCrear(true);
          }}
          className="btn btn-primary flex items-center gap-2"
        >
          <Plus size={20} />
          Crear Evento
        </button>
      </div>

      {/* Tabla de Eventos */}
      <div className="card overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Evento
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Tipo
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Fecha
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Estado
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Ocupación
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {eventos.map((evento) => (
              <tr key={evento.id}>
                <td className="px-6 py-4">
                  <div className="font-medium text-gray-900">{evento.nombre}</div>
                </td>
                <td className="px-6 py-4 capitalize">{evento.tipo}</td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  {new Date(evento.fecha_inicio).toLocaleDateString('es-MX')}
                </td>
                <td className="px-6 py-4">
                  <span className={`${getEstadoBadge(evento.estado)} capitalize`}>
                    {evento.estado}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-primary-600 h-2 rounded-full"
                        style={{ width: `${evento.porcentaje_ocupacion}%` }}
                      ></div>
                    </div>
                    <span className="text-sm">{evento.porcentaje_ocupacion.toFixed(0)}%</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex gap-2">
                    <button
                      onClick={() => abrirEditar(evento)}
                      className="text-blue-600 hover:text-blue-700"
                      title="Editar"
                    >
                      <Edit2 size={18} />
                    </button>
                    <button
                      onClick={() => handleEliminar(evento.id)}
                      className="text-red-600 hover:text-red-700"
                      title="Eliminar"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal Crear/Editar */}
      {modalCrear && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h3 className="text-2xl font-bold mb-4">
                {eventoSeleccionado ? 'Editar Evento' : 'Crear Nuevo Evento'}
              </h3>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-sm font-medium mb-1">Nombre del Evento</label>
                    <input
                      type="text"
                      className="input"
                      value={formData.nombre}
                      onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                      required
                    />
                  </div>

                  <div className="col-span-2">
                    <label className="block text-sm font-medium mb-1">Descripción</label>
                    <textarea
                      className="input"
                      rows="3"
                      value={formData.descripcion}
                      onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                    ></textarea>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Tipo de Evento</label>
                    <select
                      className="input"
                      value={formData.tipo}
                      onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
                      required
                    >
                      <option value="concierto">Concierto</option>
                      <option value="deportivo">Deportivo</option>
                      <option value="festival">Festival</option>
                      <option value="otro">Otro</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">URL Imagen</label>
                    <input
                      type="text"
                      className="input"
                      value={formData.imagen_principal}
                      onChange={(e) => setFormData({ ...formData, imagen_principal: e.target.value })}
                      placeholder="https://..."
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Fecha y Hora de Inicio</label>
                    <input
                      type="datetime-local"
                      className="input"
                      value={formData.fecha_inicio}
                      onChange={(e) => setFormData({ ...formData, fecha_inicio: e.target.value })}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Fecha y Hora de Fin</label>
                    <input
                      type="datetime-local"
                      className="input"
                      value={formData.fecha_fin}
                      onChange={(e) => setFormData({ ...formData, fecha_fin: e.target.value })}
                    />
                  </div>
                </div>

                {/* Zonas */}
                <div className="border-t pt-4">
                  <div className="flex justify-between items-center mb-3">
                    <h4 className="font-semibold">Zonas del Evento</h4>
                    <button
                      type="button"
                      onClick={agregarZona}
                      className="btn btn-secondary btn-sm"
                    >
                      + Agregar Zona
                    </button>
                  </div>

                  {formData.zonas.map((zona, index) => (
                    <div key={index} className="grid grid-cols-4 gap-3 mb-3 p-3 bg-gray-50 rounded">
                      <input
                        type="text"
                        className="input"
                        placeholder="Nombre (ej: VIP)"
                        value={zona.nombre}
                        onChange={(e) => actualizarZona(index, 'nombre', e.target.value)}
                        required
                      />
                      <input
                        type="number"
                        className="input"
                        placeholder="Capacidad"
                        value={zona.capacidad}
                        onChange={(e) => actualizarZona(index, 'capacidad', e.target.value)}
                        required
                      />
                      <input
                        type="number"
                        className="input"
                        placeholder="Precio"
                        step="0.01"
                        value={zona.precio_base}
                        onChange={(e) => actualizarZona(index, 'precio_base', e.target.value)}
                        required
                      />
                      {formData.zonas.length > 1 && (
                        <button
                          type="button"
                          onClick={() => eliminarZona(index)}
                          className="btn btn-danger"
                        >
                          Eliminar
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t">
                  <button
                    type="button"
                    onClick={() => {
                      setModalCrear(false);
                      resetForm();
                    }}
                    className="btn btn-secondary"
                  >
                    Cancelar
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {eventoSeleccionado ? 'Actualizar' : 'Crear'} Evento
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EventosAdmin;
