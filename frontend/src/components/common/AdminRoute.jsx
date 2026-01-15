import { Navigate } from 'react-router-dom';
import useAuthStore from '../../context/authStore';

const AdminRoute = ({ children }) => {
  const { isAuthenticated, user } = useAuthStore();

  // Verificar si el usuario está autenticado
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Verificar si el usuario tiene rol de administrador
  // Nota: Esto requiere que el backend devuelva los roles del usuario
  const isAdmin = user?.roles?.some(role => 
    ['Super Admin', 'Administrador'].includes(role)
  );

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default AdminRoute;
