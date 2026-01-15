import { useState, useEffect } from 'react';
import { usuariosAPI } from '../../services/api';
import { Users, Search, Award } from 'lucide-react';
import { toast } from 'react-toastify';

const UsuariosAdmin = () => {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busqueda, setBusqueda] = useState('');

  useEffect(() => {
    cargarUsuarios();
  }, [busqueda]);

  const cargarUsuarios = async () => {
    try {
      setLoading(true);
      const response = await usuariosAPI.getAll({ search: busqueda });
      setUsuarios(response.data);
    } catch (error) {
      toast.error('Error al cargar usuarios');
    } finally {
      setLoading(false);
    }
  };

  const getNivelColor = (nivel) => {
    const colores = {
      bronze: 'bg-orange-100 text-orange-800',
      plata: 'bg-gray-200 text-gray-800',
      oro: 'bg-yellow-100 text-yellow-800',
      platino: 'bg-purple-100 text-purple-800',
    };
    return colores[nivel] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return <div className="text-center py-12">Cargando...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Users size={24} />
            Gestión de Usuarios
          </h2>
          <p className="text-gray-600">Administra los usuarios registrados</p>
        </div>
      </div>

      {/* Buscador */}
      <div className="card mb-6">
        <div className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 text-gray-400" size={20} />
            <input
              type="text"
              className="input pl-10"
              placeholder="Buscar por nombre, apellido o email..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Tabla de Usuarios */}
      <div className="card overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Usuario
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Email
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Roles
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Nivel
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Puntos
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Registro
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Estado
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {usuarios.map((usuario) => (
              <tr key={usuario.id}>
                <td className="px-6 py-4">
                  <div className="font-medium text-gray-900">
                    {usuario.nombre} {usuario.apellido}
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  {usuario.email}
                </td>
                <td className="px-6 py-4">
                  <div className="flex gap-1">
                    {usuario.roles.map((rol, idx) => (
                      <span key={idx} className="badge badge-info text-xs">
                        {rol}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`badge ${getNivelColor(
                      usuario.nivel_membresia
                    )} capitalize`}
                  >
                    {usuario.nivel_membresia}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-1">
                    <Award size={16} className="text-yellow-600" />
                    <span className="font-semibold">{usuario.puntos_fidelidad}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  {new Date(usuario.fecha_registro).toLocaleDateString('es-MX')}
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`badge ${
                      usuario.activo ? 'badge-success' : 'badge-danger'
                    }`}
                  >
                    {usuario.activo ? 'Activo' : 'Inactivo'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {usuarios.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No se encontraron usuarios
          </div>
        )}
      </div>
    </div>
  );
};

export default UsuariosAdmin;
