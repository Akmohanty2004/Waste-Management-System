import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useQueryClient } from '@tanstack/react-query';
import {
  LayoutDashboard,
  Camera,
  ClipboardList,
  ShieldCheck,
  Sparkles,
  LogOut,
  Star,
  Menu,
  X,
  Recycle,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    setMobileOpen(false);
    queryClient.clear();
    logout();
    navigate('/', { replace: true });
  };

  if (!user) return null;

  const navItems =
    user.role === 'admin'
      ? [
          { path: '/admin', label: 'Dashboard', icon: LayoutDashboard },
          { path: '/reports', label: 'All Cleanups', icon: ClipboardList },
        ]
      : user.role === 'user'
      ? [
          { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { path: '/report', label: 'Report Waste', icon: Camera },
          { path: '/reports', label: 'My Reports', icon: ClipboardList },
        ]
      : [
          { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { path: '/reports', label: 'Clean Jobs', icon: Recycle },
        ];

  const renderLinks = () => (
    <div className="sidebar-nav-list">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = location.pathname === item.path;
        return (
          <Link
            key={item.path}
            to={item.path}
            onClick={() => setMobileOpen(false)}
            className={`sidebar-nav-item ${isActive ? 'active' : ''}`}
          >
            {isActive && (
              <motion.span
                layoutId="sidebarActivePill"
                className="sidebar-active-pill"
                transition={{ type: 'spring', stiffness: 360, damping: 30 }}
              />
            )}
            <Icon size={18} className="sidebar-nav-icon" />
            <span className="sidebar-nav-label">{item.label}</span>
          </Link>
        );
      })}
    </div>
  );

  return (
    <>
      {/* Desktop Frosted Glass Sidebar */}
      <motion.aside
        className="glass-sidebar ring-1 ring-white/95 backdrop-blur-2xl shadow-glass"
        initial={{ opacity: 0, x: -24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="sidebar-top">
          <Link
            to={user.role === 'admin' ? '/admin' : '/dashboard'}
            className="sidebar-brand"
          >
            <motion.div
              className="brand-orb"
              whileHover={{ rotate: 12, scale: 1.06 }}
              transition={{ type: 'spring', stiffness: 300 }}
            >
              <Recycle size={22} />
            </motion.div>
            <div className="brand-text">
              <span className="brand-name">Clean India</span>
              <span className="brand-sub">Eco Waste Portal</span>
            </div>
          </Link>

          <div className="sidebar-user-chip">
            <div className="sidebar-avatar">
              {user.role === 'admin' ? <ShieldCheck size={17} /> : <Sparkles size={17} />}
            </div>
            <div className="sidebar-user-meta">
              <span className="sidebar-user-name">{user.name || 'User'}</span>
              <span className="sidebar-user-role">{user.role}</span>
            </div>
            <div className="sidebar-points-pill" title="Reward Points">
              <Star size={12} fill="currentColor" />
              <span>{user.points || 0}</span>
            </div>
          </div>

          {renderLinks()}
        </div>

        <div className="sidebar-bottom">
          <motion.div
            className="sidebar-eco-showcase"
            whileHover={{ y: -4, scale: 1.02 }}
            transition={{ duration: 0.25 }}
          >
            <img
              src="/images/eco-globe-badge.jpg"
              alt="Clean India Eco Mission"
              className="sidebar-eco-img"
            />
            <div className="sidebar-eco-caption">
              <strong>Smart Cleanliness</strong>
              <span>Verified Eco Telemetry</span>
            </div>
          </motion.div>

          <motion.button
            type="button"
            onClick={handleLogout}
            className="sidebar-logout-btn"
            whileHover={{ x: 3 }}
            whileTap={{ scale: 0.97 }}
          >
            <LogOut size={17} />
            <span>Logout</span>
          </motion.button>
        </div>
      </motion.aside>

      {/* Mobile / Tablet Sticky Glass Header */}
      <header className="mobile-glass-topbar ring-1 ring-white/95 backdrop-blur-2xl shadow-glass">
        <Link
          to={user.role === 'admin' ? '/admin' : '/dashboard'}
          className="sidebar-brand"
        >
          <div className="brand-orb small">
            <Recycle size={18} />
          </div>
          <div className="brand-text">
            <span className="brand-name">Clean India</span>
          </div>
        </Link>

        <div className="mobile-topbar-actions">
          <div className="sidebar-points-pill">
            <Star size={12} fill="currentColor" />
            <span>{user.points || 0}</span>
          </div>
          <button
            type="button"
            className="mobile-menu-toggle"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="mobile-glass-drawer"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22 }}
          >
            {renderLinks()}
            <button
              type="button"
              onClick={handleLogout}
              className="sidebar-logout-btn"
            >
              <LogOut size={17} />
              <span>Logout</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
