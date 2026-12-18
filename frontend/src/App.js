import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MotionConfig } from 'framer-motion';
import { AuthProvider } from './contexts/AuthContext';
import { GoogleMapsProvider } from './contexts/GoogleMapsContext';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import ReportWaste from './pages/ReportWasteMap';
import ReportsList from './pages/ReportsListMap';
import PrivateRoute from './components/PrivateRoute';
import Navbar from './components/Navbar';
import CleanerNewReportPopup from './components/CleanerNewReportPopup';
import './App.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 15000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

const PortalLayout = ({ children }) => (
  <div className="portal-shell">
    <Navbar />
    <CleanerNewReportPopup />
    <main className="portal-main">{children}</main>
  </div>
);

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion="user">
        <AuthProvider>
          <GoogleMapsProvider>
            <Router>
              <div className="App">
                <div className="ambient-backdrop" aria-hidden="true">
                  <div
                    className="ambient-backdrop-image"
                    style={{ backgroundImage: 'url(/images/clean-city-banner.jpg)' }}
                  />
                  <div className="ambient-orb orb-1" />
                  <div className="ambient-orb orb-2" />
                  <div className="ambient-orb orb-3" />
                </div>

                <Routes>
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />

                  <Route
                    path="/dashboard"
                    element={
                      <PrivateRoute>
                        <PortalLayout>
                          <Dashboard />
                        </PortalLayout>
                      </PrivateRoute>
                    }
                  />
                  <Route
                    path="/admin"
                    element={
                      <PrivateRoute>
                        <PortalLayout>
                          <AdminDashboard />
                        </PortalLayout>
                      </PrivateRoute>
                    }
                  />
                  <Route
                    path="/report"
                    element={
                      <PrivateRoute>
                        <PortalLayout>
                          <ReportWaste />
                        </PortalLayout>
                      </PrivateRoute>
                    }
                  />
                  <Route
                    path="/reports"
                    element={
                      <PrivateRoute>
                        <PortalLayout>
                          <ReportsList />
                        </PortalLayout>
                      </PrivateRoute>
                    }
                  />

                  <Route path="/" element={<Home />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </div>
            </Router>
          </GoogleMapsProvider>
        </AuthProvider>
      </MotionConfig>
    </QueryClientProvider>
  );
}

export default App;
