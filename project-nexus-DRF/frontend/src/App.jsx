import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getProfile } from './store/authSlice';
import { fetchWorkspaces } from './store/workspaceSlice';
import { fetchNotifications } from './store/notificationSlice';
import { useWebSocket } from './hooks/useWebSocket';

// Layout
import Layout from './components/layout/Layout';
import Loading from './components/common/Loading';

// Auth Pages
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';

// Main Pages
import Dashboard from './pages/Dashboard/Dashboard';
import Board from './pages/Board/Board';
import TaskList from './pages/Tasks/TaskList';
import WorkspaceList from './pages/Workspaces/WorkspaceList';
import ProjectList from './pages/Projects/ProjectList';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useSelector((state) => state.auth);
  
  if (loading) {
    return <Loading fullScreen text="Loading..." />;
  }
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

// Public Route Component (redirect if authenticated)
const PublicRoute = ({ children }) => {
  const { isAuthenticated } = useSelector((state) => state.auth);
  
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }
  
  return children;
};

function App() {
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  // Initialize WebSocket for notifications
  useWebSocket('/notifications/');

  useEffect(() => {
    // Check if user is authenticated on mount
    const token = localStorage.getItem('access_token');
    if (token) {
      dispatch(getProfile());
    }
  }, [dispatch]);

  useEffect(() => {
    // Fetch initial data when authenticated
    if (isAuthenticated && user) {
      dispatch(fetchWorkspaces());
      dispatch(fetchNotifications());
    }
  }, [isAuthenticated, user, dispatch]);

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />
        <Route
          path="/register"
          element={
            <PublicRoute>
              <Register />
            </PublicRoute>
          }
        />

        {/* Protected Routes */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="workspaces" element={<WorkspaceList />} />
          <Route path="projects" element={<ProjectList />} />
          <Route path="tasks" element={<TaskList />} />
          <Route path="board" element={<Board />} />
          
          {/* Add more routes as needed */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;