import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Requires any logged-in user with the given role
export function RequireRole({ role, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) {
    return <Navigate to={user.role === 'owner' ? '/owner' : '/worker'} replace />;
  }
  return children;
}

// Additionally requires a verified owner PIN session
export function RequireOwnerPin({ children }) {
  const { user, pinVerified } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'owner') return <Navigate to="/worker" replace />;
  if (!pinVerified) return <Navigate to="/owner/pin" replace />;
  return children;
}
