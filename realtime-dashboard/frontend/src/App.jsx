import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth }      from './hooks/useAuth';
import Layout           from './components/layout/Layout';
import Dashboard        from './pages/Dashboard';
import Chat             from './pages/Chat';
import Notifications    from './pages/Notifications';
import Analytics        from './pages/Analytics';
import Trading          from './pages/Trading';
import Settings         from './pages/Settings';
import Login            from './pages/Login';
import LoadingSpinner   from './components/ui/LoadingSpinner';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <LoadingSpinner size="lg" label="Loading Nexus..." />
    </div>
  );
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={
        <ProtectedRoute><Layout /></ProtectedRoute>
      }>
        <Route index              element={<Dashboard />}     />
        <Route path="trading"     element={<Trading />}       />
        <Route path="chat"        element={<Chat />}          />
        <Route path="notifications" element={<Notifications />} />
        <Route path="analytics"   element={<Analytics />}    />
        <Route path="settings"    element={<Settings />}      />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}