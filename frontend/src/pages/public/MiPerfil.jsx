import { useState, useEffect } from 'react';
import { usuariosAPI } from '../../services/api';
import { User, Award, Calendar, Trophy, Edit2, Lock } from 'lucide-react';
import { toast } from 'react-toastify';
import useAuthStore from '../../context/authStore';

const MiPerfil = () => {
  const { user, loadUser } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [medallas, setMedallas] = useState([]);
  const [historial, setHistorial] = useState([]);
  const [editando, setEditando] = useState(false);
  const [cambiandoPassword, setCambiandoPassword] = useState(false);

  const [formData, setFormData] = useState({
    nombre: '',
    apellido: '',
    telefono: '',
  });

  const [passwordData, setPasswordData] = useState({
    password_actual: '',
    password_nueva: '',
    confirmar_password: '',
  });

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      setLoading(true);
      const [medallasRes, historialRes] = await Promise.all([
        usuariosAPI.getMedallas(user.id),
        usuariosAPI.getHistorial(user.id),
      ]);

      setMedallas(medallasRes.data.medallas || []);
      setHistorial(historialRes.data.eventos || []);

      setFormData({
        nombre: user.nombre,
        apellido: user.apellido,
        telefono: user.telefono || '',
      });
    } catch (error) {
      toast.error('Error al cargar información del perfil');
    } finally {
      setLoading(false);
    }
  };

  const handleEditarPerfil = async () => {
    try {
      await usuariosAPI.update('me', formData);
      toast.success('Perfil actualizado exitosamente');
      setEditando(false);
      loadUser(); // Recargar información del usuario
    } catch (error) {
      toast.error('Error al actualizar perfil');
    }
  };

  const handleCambiarPassword = async () => {
    if (passwordData.password_nueva !== passwordData.confirmar_password) {
      toast.error('Las contraseñas no coinciden');
      return;
    }

    if (passwordData.password_nueva.length < 8) {
      toast.error('La contraseña debe tener al menos 8 caracteres');
      return;
    }

    try {
      await usuariosAPI.cambiarPassword({
        password_actual: passwordData.password_actual,
        password_nueva: passwordData.password_nueva,
      });
      toast.success('Contraseña actualizada exitosamente');
      setCambiandoPassword(false);
      setPasswordData({
        password_actual: '',
        password_nueva: '',
        confirmar_password: '',
      });
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Error al cambiar contraseña');
    }
  };

  const getNivelColor = (nivel) => {
    const colores = {
      bronze: 'bg-orange-100 text-orange-800',
      plata: 'bg-gray-100 text-gray-800',
      oro: 'bg-yellow-100 text-yellow-800',
      platino: 'bg-purple-100 text-purple-800',
    };
    return colores[nivel] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          <p className="mt-4 text-gray-600">Cargando perfil...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8">Mi Perfil</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Información Personal */}
        <div className="lg:col-span-2 space-y-6">
          {/* Datos del Usuario */}
          <div className="card">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <User size={20} />
                Información Personal
              </h2>
              {!editando && (
                <button
                  onClick={() => setEditando(true)}
                  className="btn btn-secondary flex items-center gap-2"
                >
                  <Edit2 size={16} />
                  Editar
                </button>
              )}
            </div>

            {editando ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Nombre</label>
                    <input
                      type="text"
                      className="input"
                      value={formData.nombre}
                      onChange={(e) =>
                        setFormData({ ...formData, nombre: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Apellido</label>
                    <input
                      type="text"
                      className="input"
                      value={formData.apellido}
                      onChange={(e) =>
                        setFormData({ ...formData, apellido: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Teléfono</label>
                  <input
                    type="tel"
                    className="input"
                    value={formData.telefono}
                    onChange={(e) =>
                      setFormData({ ...formData, telefono: e.target.value })
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Email</label>
                  <input
                    type="email"
                    className="input"
                    value={user.email}
                    disabled
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    El email no se puede modificar
                  </p>
                </div>

                <div className="flex gap-2">
                  <button onClick={handleEditarPerfil} className="btn btn-primary">
                    Guardar Cambios
                  </button>
                  <button
                    onClick={() => {
                      setEditando(false);
                      setFormData({
                        nombre: user.nombre,
                        apellido: user.apellido,
                        telefono: user.telefono || '',
                      });
                    }}
                    className="btn btn-secondary"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600">Nombre Completo</p>
                  <p className="font-semibold">
                    {user.nombre} {user.apellido}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Email</p>
                  <p className="font-semibold">{user.email}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Teléfono</p>
                  <p className="font-semibold">{user.telefono || 'No especificado'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Miembro desde</p>
                  <p className="font-semibold">
                    {new Date(user.fecha_registro).toLocaleDateString('es-MX')}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Cambiar Contraseña */}
          <div className="card">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Lock size={20} />
                Seguridad
              </h2>
              {!cambiandoPassword && (
                <button
                  onClick={() => setCambiandoPassword(true)}
                  className="btn btn-secondary"
                >
                  Cambiar Contraseña
                </button>
              )}
            </div>

            {cambiandoPassword ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Contraseña Actual
                  </label>
                  <input
                    type="password"
                    className="input"
                    value={passwordData.password_actual}
                    onChange={(e) =>
                      setPasswordData({
                        ...passwordData,
                        password_actual: e.target.value,
                      })
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Nueva Contraseña
                  </label>
                  <input
                    type="password"
                    className="input"
                    value={passwordData.password_nueva}
                    onChange={(e) =>
                      setPasswordData({
                        ...passwordData,
                        password_nueva: e.target.value,
                      })
                    }
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Mínimo 8 caracteres
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Confirmar Nueva Contraseña
                  </label>
                  <input
                    type="password"
                    className="input"
                    value={passwordData.confirmar_password}
                    onChange={(e) =>
                      setPasswordData({
                        ...passwordData,
                        confirmar_password: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={handleCambiarPassword}
                    className="btn btn-primary"
                  >
                    Actualizar Contraseña
                  </button>
                  <button
                    onClick={() => {
                      setCambiandoPassword(false);
                      setPasswordData({
                        password_actual: '',
                        password_nueva: '',
                        confirmar_password: '',
                      });
                    }}
                    className="btn btn-secondary"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-gray-600">
                Mantén tu cuenta segura actualizando tu contraseña regularmente
              </p>
            )}
          </div>

          {/* Historial de Eventos */}
          <div className="card">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Calendar size={20} />
              Historial de Eventos ({historial.length})
            </h2>

            {historial.length === 0 ? (
              <p className="text-gray-600 text-center py-8">
                Aún no has asistido a ningún evento
              </p>
            ) : (
              <div className="space-y-3">
                {historial.map((evento) => (
                  <div
                    key={evento.evento_id}
                    className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex-1">
                      <h3 className="font-semibold">{evento.nombre}</h3>
                      <p className="text-sm text-gray-600">
                        {new Date(evento.fecha).toLocaleDateString('es-MX')} • Zona:{' '}
                        {evento.zona}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar - Estadísticas y Medallas */}
        <div className="space-y-6">
          {/* Puntos y Nivel */}
          <div className="card">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Trophy size={20} />
              Tu Nivel
            </h2>

            <div className="text-center">
              <div className="inline-block mb-4">
                <div
                  className={`px-6 py-3 rounded-lg ${getNivelColor(
                    user.nivel_membresia
                  )}`}
                >
                  <p className="text-2xl font-bold capitalize">
                    {user.nivel_membresia}
                  </p>
                </div>
              </div>

              <div className="mb-4">
                <p className="text-3xl font-bold text-primary-600">
                  {user.puntos_fidelidad}
                </p>
                <p className="text-sm text-gray-600">Puntos Acumulados</p>
              </div>

              <div className="space-y-2 text-sm text-left">
                <div className="flex justify-between">
                  <span>Bronze</span>
                  <span className="text-gray-600">0-99 pts</span>
                </div>
                <div className="flex justify-between">
                  <span>Plata</span>
                  <span className="text-gray-600">100-499 pts</span>
                </div>
                <div className="flex justify-between">
                  <span>Oro</span>
                  <span className="text-gray-600">500-999 pts</span>
                </div>
                <div className="flex justify-between">
                  <span>Platino</span>
                  <span className="text-gray-600">1000+ pts</span>
                </div>
              </div>
            </div>
          </div>

          {/* Medallas */}
          <div className="card">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Award size={20} />
              Mis Medallas ({medallas.length})
            </h2>

            {medallas.length === 0 ? (
              <p className="text-gray-600 text-center py-4">
                Asiste a eventos para ganar medallas
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {medallas.map((medalla) => (
                  <div
                    key={medalla.id}
                    className="p-3 bg-gray-50 rounded-lg text-center"
                  >
                    <div className="text-3xl mb-2">{medalla.icono}</div>
                    <p className="text-sm font-semibold">{medalla.nombre}</p>
                    <p className="text-xs text-gray-600 mt-1">
                      {new Date(medalla.fecha_obtencion).toLocaleDateString(
                        'es-MX'
                      )}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MiPerfil;
