import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Layouts
import PublicLayout from './components/public/PublicLayout';
import AdminLayout from './components/admin/AdminLayout';

// Páginas Públicas
import HomePage from './pages/public/HomePage';
import EventoDetalle from './pages/public/EventoDetalle';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';
import MiPerfil from './pages/public/MiPerfil';
import MisBoletos from './pages/public/MisBoletos';
import Checkout from './pages/public/Checkout';

// Páginas Admin
import Dashboard from './pages/admin/Dashboard';
import EventosAdmin from './pages/admin/EventosAdmin';
import BoletosAdmin from './pages/admin/BoletosAdmin';
import UsuariosAdmin from './pages/admin/UsuariosAdmin';
import RespaldosAdmin from './pages/admin/RespaldosAdmin';

// Componentes
import ProtectedRoute from './components/common/ProtectedRoute';
import AdminRoute from './components/common/AdminRoute';

import useAuthStore from './context/authStore';
import { useEffect } from 'react';

function App() {
  const { loadUser } = useAuthStore();

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  return (
    <Router>
      <div className="App">
        <Routes>
          {/* Rutas Públicas */}
          <Route path="/" element={<PublicLayout />}>
            <Route index element={<HomePage />} />
            <Route path="evento/:id" element={<EventoDetalle />} />
            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />
            
            {/* Rutas protegidas para usuarios autenticados */}
            <Route
              path="perfil"
              element={
                <ProtectedRoute>
                  <MiPerfil />
                </ProtectedRoute>
              }
            />
            <Route
              path="mis-boletos"
              element={
                <ProtectedRoute>
                  <MisBoletos />
                </ProtectedRoute>
              }
            />
            <Route
              path="checkout"
              element={
                <ProtectedRoute>
                  <Checkout />
                </ProtectedRoute>
              }
            />
          </Route>

          {/* Rutas de Administración */}
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminLayout />
              </AdminRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="eventos" element={<EventosAdmin />} />
            <Route path="boletos" element={<BoletosAdmin />} />
            <Route path="usuarios" element={<UsuariosAdmin />} />
            <Route path="respaldos" element={<RespaldosAdmin />} />
          </Route>

          {/* Ruta 404 */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
        />
      </div>
    </Router>
  );
}

export default App;
