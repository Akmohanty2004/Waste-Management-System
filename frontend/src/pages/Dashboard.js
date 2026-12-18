import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { DashboardSkeleton } from '../components/Skeletons';
import ReporterDashboard from './ReporterDashboard';
import CleanerDashboard from './CleanerDashboard';

const Dashboard = () => {
  const { user } = useAuth();

  if (!user) {
    return <DashboardSkeleton />;
  }

  return user.role === 'user' ? <ReporterDashboard /> : <CleanerDashboard />;
};

export default Dashboard;
