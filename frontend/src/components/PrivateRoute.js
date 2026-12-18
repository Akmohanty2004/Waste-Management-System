import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { DashboardSkeleton } from './Skeletons';

const PrivateRoute = ({ children }) => {
  const { user, loading, justLoggedOut } = useAuth();

  if (loading) {
    return <DashboardSkeleton showSidebar />;
  }

  if (!user) {
    return <Navigate to={justLoggedOut ? '/' : '/login'} replace />;
  }

  if (user.role === 'admin') {
    return children;
  }

  if (window.location.pathname === '/admin' && user.role !== 'admin') {
    return <Navigate to="/dashboard" />;
  }

  return children;
};

export default PrivateRoute;
