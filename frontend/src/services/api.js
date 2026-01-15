import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

// Crear instancia de axios
const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar token a las peticiones
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para manejar errores de respuesta
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Si el error es 401 y no hemos intentado refrescar el token
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refresh_token');
        if (!refreshToken) {
          throw new Error('No refresh token');
        }

        // Intentar refrescar el token
        const response = await axios.post(`${API_URL}/auth/refresh`, null, {
          headers: {
            Authorization: `Bearer ${refreshToken}`,
          },
        });

        const { access_token, refresh_token } = response.data;

        // Guardar nuevos tokens
        localStorage.setItem('access_token', access_token);
        localStorage.setItem('refresh_token', refresh_token);

        // Reintentar la petición original
        originalRequest.headers.Authorization = `Bearer ${access_token}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        // Si falla el refresco, limpiar tokens y redirigir al login
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// API de autenticación
export const authAPI = {
  login: (credentials) => apiClient.post('/auth/login', credentials),
  register: (userData) => apiClient.post('/auth/register', userData),
  getMe: () => apiClient.get('/auth/me'),
  refresh: () => apiClient.post('/auth/refresh'),
};

// API de eventos
export const eventosAPI = {
  getAll: (params) => apiClient.get('/eventos', { params }),
  getById: (id) => apiClient.get(`/eventos/${id}`),
  create: (data) => apiClient.post('/eventos', data),
  update: (id, data) => apiClient.put(`/eventos/${id}`, data),
  delete: (id) => apiClient.delete(`/eventos/${id}`),
  getEstadisticas: (id) => apiClient.get(`/eventos/${id}/estadisticas`),
};

// API de boletos
export const boletosAPI = {
  getMisBoletos: () => apiClient.get('/boletos/mis-boletos'),
  getById: (id) => apiClient.get(`/boletos/${id}`),
  comprar: (data) => apiClient.post('/boletos/comprar', data),
  getDescuentos: () => apiClient.get('/boletos/descuentos'),
  createDescuento: (data) => apiClient.post('/boletos/descuentos', data),
  validarDescuento: (codigo, monto) => 
    apiClient.get(`/boletos/descuentos/validar/${codigo}`, { params: { monto } }),
};

// API de usuarios
export const usuariosAPI = {
  getAll: (params) => apiClient.get('/usuarios', { params }),
  getById: (id) => apiClient.get(`/usuarios/${id}`),
  create: (data) => apiClient.post('/usuarios', data),
  update: (id, data) => {
    if (id === 'me') {
      return apiClient.put('/usuarios/me', data);
    }
    return apiClient.put(`/usuarios/${id}`, data);
  },
  delete: (id) => apiClient.delete(`/usuarios/${id}`),
  getMedallas: (id) => apiClient.get(`/usuarios/${id}/medallas`),
  getHistorial: (id) => apiClient.get(`/usuarios/${id}/historial`),
  cambiarPassword: (data) => apiClient.post('/usuarios/me/cambiar-password', data),
};

// API de dashboard
export const dashboardAPI = {
  getEstadisticas: () => apiClient.get('/dashboard/estadisticas'),
  getVentasPorDia: (params) => apiClient.get('/dashboard/ventas-por-dia', { params }),
  getEventosActivos: () => apiClient.get('/dashboard/eventos-activos'),
};

// API de pagos
export const pagosAPI = {
  simular: (data) => apiClient.post('/pagos/simulate', data),
};

// API de respaldos
export const respaldosAPI = {
  getAll: () => apiClient.get('/respaldos'),
  crear: (data) => apiClient.post('/respaldos/crear', data),
  restaurar: (id) => apiClient.post(`/respaldos/${id}/restaurar`),
  getConfiguracion: () => apiClient.get('/respaldos/configuracion'),
  updateConfiguracion: (id, data) => apiClient.put(`/respaldos/configuracion/${id}`, data),
};

export default apiClient;
