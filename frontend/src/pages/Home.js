import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Recycle,
  LogIn,
  UserPlus,
  Camera,
  ShieldCheck,
  Sparkles,
  Award,
  BarChart3,
  MapPin,
  ArrowRight,
  CheckCircle2,
  LayoutDashboard,
  Radio,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { MotionCard, AnimatedNumber } from '../components/MotionPrimitives';
import './Home.css';

const Home = () => {
  const { user, logout, clearJustLoggedOut } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    clearJustLoggedOut();
  }, [clearJustLoggedOut]);

  const handleDashboardClick = () => {
    if (user?.role === 'admin') {
      navigate('/admin');
    } else {
      navigate('/dashboard');
    }
  };

  const steps = [
    {
      num: '01',
      icon: Camera,
      tone: 'blue',
      title: 'Report & Escrow',
      desc: 'Snap a waste photo, pinpoint with live GPS or coordinates, and fund a reward (₹10–₹10,000).',
    },
    {
      num: '02',
      icon: Sparkles,
      tone: 'amber',
      title: 'Cleaner Accepts Job',
      desc: 'Nearby cleaners track locations in real time and accept cleanup jobs with one tap.',
    },
    {
      num: '03',
      icon: ShieldCheck,
      tone: 'violet',
      title: 'Photo Verification',
      desc: 'Cleaners upload after-cleaning proof so reporters compare Before vs. After before payout.',
    },
    {
      num: '04',
      icon: Award,
      tone: 'emerald',
      title: 'Instant Split & Points',
      desc: '90% goes to the cleaner, 8% platform fee, plus 1% eco points each (1 pt = ₹1).',
    },
  ];

  const roles = [
    {
      badge: 'For Citizens',
      title: 'Waste Reporters',
      tone: 'blue',
      points: [
        'Report waste spots with live GPS tracking & photo proof',
        'Full escrow refund protection if rejected or cancelled',
        'Earn 1% eco reward points on every verified cleanup',
      ],
      cta: 'Login as Reporter',
    },
    {
      badge: 'For Field Heroes',
      title: 'Verified Cleaners',
      tone: 'emerald',
      points: [
        'Track nearby jobs on interactive live map with distance',
        'Receive 90% direct wallet payout upon approval',
        'Build 5-star ratings and redeem points for cash',
      ],
      cta: 'Login as Cleaner',
    },
    {
      badge: 'For Governance',
      title: 'City Administrators',
      tone: 'violet',
      points: [
        '6-stage cleanup conversion funnel & radial metrics',
        'Interactive multi-chart analytics & AI Assistant',
        'Searchable TanStack data matrices for users & payouts',
      ],
      cta: 'Admin Portal',
    },
  ];

  return (
    <div className="home-page">
      <div
        className="home-full-bg"
        style={{ backgroundImage: 'url(/images/hero-eco-city.jpg)' }}
        aria-hidden="true"
      />
      <div className="home-bg-scrim" aria-hidden="true" />

      {/* Top Frosted Glass Navbar */}
      <motion.header
        className="home-navbar ring-1 ring-white/90 backdrop-blur-2xl shadow-glass"
        initial={{ opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <div className="home-nav-inner">
          <Link to="/" className="home-brand">
            <motion.div
              className="home-brand-orb"
              whileHover={{ rotate: 15, scale: 1.08 }}
            >
              <Recycle size={22} />
            </motion.div>
            <div>
              <span className="home-brand-title">CLEAN INDIA</span>
              <span className="home-brand-sub">Smart Eco Waste Portal</span>
            </div>
          </Link>

          <nav className="home-nav-links" aria-label="Landing sections">
            <a href="#how-it-works">How It Works</a>
            <a href="#roles">Roles</a>
            <a href="#analytics-preview">Analytics</a>
          </nav>

          <div className="home-nav-actions">
            {user ? (
              <>
                <motion.button
                  type="button"
                  onClick={handleDashboardClick}
                  className="home-btn primary"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                >
                  <LayoutDashboard size={16} />
                  <span>Open Dashboard</span>
                </motion.button>
                <button
                  type="button"
                  onClick={() => logout()}
                  className="home-btn ghost"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="home-btn ghost">
                  <LogIn size={16} />
                  <span>Login</span>
                </Link>
                <Link to="/register" className="home-btn primary">
                  <UserPlus size={16} />
                  <span>Sign Up</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </motion.header>

      {/* Hero Section */}
      <section className="home-hero">
        <div className="home-hero-grid">
          <motion.div
            className="home-hero-copy glass-hero-card ring-1 ring-white/95 backdrop-blur-2xl shadow-glass-lg"
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="home-eyebrow shadow-sm ring-1 ring-sky-300/60">
              🌱 Civic Eco Tech • Live GPS Tracking • Escrow Verified
            </span>
            <h1>
              Keep Every Neighborhood <span>Spotless &amp; Rewarding</span>
            </h1>
            <p className="home-hero-desc">
              Clean India connects citizens, local cleaners, and city administrators on one
              crystal-glass platform. Pinpoint waste with live location tracking, verify
              before-and-after cleanups, and unlock transparent rewards.
            </p>

            <div className="home-hero-ctas">
              {user ? (
                <motion.button
                  type="button"
                  onClick={handleDashboardClick}
                  className="home-cta-lg primary"
                  whileHover={{ y: -3, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <span>Go to My Dashboard</span>
                  <ArrowRight size={18} />
                </motion.button>
              ) : (
                <>
                  <motion.div whileHover={{ y: -3, scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <Link to="/login" className="home-cta-lg primary">
                      <LogIn size={18} />
                      <span>Login to Portal</span>
                    </Link>
                  </motion.div>
                  <motion.div whileHover={{ y: -3, scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <Link to="/register" className="home-cta-lg secondary">
                      <UserPlus size={18} />
                      <span>Create Account</span>
                    </Link>
                  </motion.div>
                </>
              )}
            </div>

            <div className="home-metrics-strip">
              <div className="home-metric-pill tone-emerald">
                <strong><AnimatedNumber value={90} suffix="%" /></strong>
                <span>Cleaner Cash Payout</span>
              </div>
              <div className="home-metric-pill tone-blue">
                <strong><AnimatedNumber value={100} suffix="%" /></strong>
                <span>Photo Proof Verified</span>
              </div>
              <div className="home-metric-pill tone-amber">
                <strong>1 pt = ₹1</strong>
                <span>Redeemable Points</span>
              </div>
            </div>
          </motion.div>

          <motion.div
            className="home-hero-visual"
            initial={{ opacity: 0, scale: 0.93, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.12 }}
          >
            <div className="home-showcase-card ring-1 ring-white/95 backdrop-blur-2xl shadow-glass-lg">
              <div className="home-showcase-art-wrap">
                <motion.img
                  src="/images/login-eco-visual.jpg"
                  alt="Clean India Smart Recycling Ecosystem"
                  className="home-showcase-photo"
                  animate={{ scale: [1, 1.03, 1] }}
                  transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
                />
                <motion.div
                  className="home-float-badge top-left"
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <Radio size={14} />
                  <span>Live GPS Tracking</span>
                </motion.div>
                <motion.div
                  className="home-float-badge bottom-right"
                  animate={{ y: [0, 6, 0] }}
                  transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <BarChart3 size={14} />
                  <span>6-Chart Analytics</span>
                </motion.div>
              </div>
              <div className="home-showcase-footer">
                <div className="home-showcase-chips">
                  <span className="home-floating-chip">
                    <MapPin size={14} />
                    Interactive Map
                  </span>
                  <span className="home-floating-chip">
                    <ShieldCheck size={14} />
                    MongoDB Atlas Sync
                  </span>
                </div>
                <h3>Crystal-Glass City Cleanliness</h3>
                <p>Real-time telemetry, escrow payouts, and multi-role verification.</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="home-section">
        <div className="home-section-head">
          <span className="section-tag">Workflow Pipeline</span>
          <h2>How Clean India Works</h2>
          <p>Four transparent steps from reporting waste to verified payout</p>
        </div>

        <div className="home-steps-grid">
          {steps.map((step, i) => {
            const Icon = step.icon;
            return (
              <MotionCard key={step.num} className={`home-step-card tone-${step.tone} ring-1 ring-white/90 backdrop-blur-xl shadow-glass hover:shadow-glass-lg transition-shadow`} delay={i * 0.08}>
                <div className="home-step-top">
                  <span className={`home-step-icon tone-${step.tone}`}>
                    <Icon size={22} />
                  </span>
                  <span className="home-step-num">{step.num}</span>
                </div>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </MotionCard>
            );
          })}
        </div>
      </section>

      {/* Roles Showcase */}
      <section id="roles" className="home-section">
        <div className="home-section-head">
          <span className="section-tag">Multi-Role Platform</span>
          <h2>Tailored Dashboards for Every Participant</h2>
          <p>Choose your role on login or sign up in seconds</p>
        </div>

        <div className="home-roles-grid">
          {roles.map((r, i) => (
            <MotionCard key={r.title} className={`home-role-card tone-${r.tone} ring-1 ring-white/90 backdrop-blur-xl shadow-glass hover:shadow-glass-lg transition-shadow`} delay={i * 0.08}>
              <span className="home-role-badge">{r.badge}</span>
              <h3>{r.title}</h3>
              <ul>
                {r.points.map((pt) => (
                  <li key={pt}>
                    <CheckCircle2 size={15} className="role-check" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
              <Link
                to={user ? (user.role === 'admin' ? '/admin' : '/dashboard') : '/login'}
                className="home-role-link"
              >
                <span>{user ? 'Open Portal' : r.cta}</span>
                <ArrowRight size={15} />
              </Link>
            </MotionCard>
          ))}
        </div>
      </section>

      {/* Analytics Preview Callout */}
      <section id="analytics-preview" className="home-section">
        <MotionCard className="home-banner-cta ring-1 ring-white/95 backdrop-blur-2xl shadow-glass-lg" hoverLift={-3}>
          <div className="home-banner-cta-copy">
            <span className="section-tag">Ready to Start?</span>
            <h2>Experience Real-Time Cleanup Analytics</h2>
            <p>
              Log in to explore interactive Chart.js visualizations, TanStack data tables,
              live GPS location tracking, and Before/After verification queues.
            </p>
          </div>
          <div className="home-banner-cta-btns">
            <Link to="/login" className="home-cta-lg primary">
              <LogIn size={18} />
              <span>Login Now</span>
            </Link>
            <Link to="/register" className="home-cta-lg secondary">
              <UserPlus size={18} />
              <span>Sign Up Free</span>
            </Link>
          </div>
        </MotionCard>
      </section>

      <footer className="home-footer">
        <p>© {new Date().getFullYear()} Clean India Waste Management System • Smart Eco Telemetry</p>
      </footer>
    </div>
  );
};

export default Home;
