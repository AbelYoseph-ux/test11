import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { RequireRole, RequireOwnerPin } from './components/RouteGuards';

import Login from './pages/Login';
import OwnerPinGate from './pages/OwnerPinGate';
import WorkerPortal from './pages/WorkerPortal';
import OwnerLayout from './components/OwnerLayout';
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import Workers from './pages/Workers';
import Settings from './pages/Settings';

export default function App() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route
        path="/login"
        element={!user ? <Login /> : <Navigate to={user.role === 'owner' ? '/owner/pin' : '/worker'} replace />}
      />

      <Route
        path="/worker"
        element={
          <RequireRole role="worker">
            <WorkerPortal />
          </RequireRole>
        }
      />

      <Route
        path="/owner/pin"
        element={
          <RequireRole role="owner">
            <OwnerPinGate />
          </RequireRole>
        }
      />

      <Route
        path="/owner"
        element={
          <RequireOwnerPin>
            <OwnerLayout />
          </RequireOwnerPin>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="inventory" element={<Inventory />} />
        <Route path="workers" element={<Workers />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      <Route
        path="/"
        element={
          <Navigate
            to={user ? (user.role === 'owner' ? '/owner/pin' : '/worker') : '/login'}
            replace
          />
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
