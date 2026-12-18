import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useQueryClient } from '@tanstack/react-query';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  Sparkles,
  ShieldCheck,
  Recycle,
  ArrowRight,
  ArrowLeft,
  Radio,
  BarChart3,
  Award,
  Loader2,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { AuthSkeleton, SkeletonLine } from '../components/Skeletons';
import './Auth.css';

const ROLE_OPTIONS = [
  { id: 'user', label: 'Citizen', sub: 'Report Waste', icon: User, accent: 'from-blue-600 to-sky-500' },
  { id: 'cleaner', label: 'Cleaner', sub: 'Clean & Earn', icon: Sparkles, accent: 'from-emerald-600 to-teal-500' },
  { id: 'admin', label: 'Admin', sub: 'Analytics', icon: ShieldCheck, accent: 'from-amber-500 to-orange-500' },
];

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [role, setRole] = useState('user');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  if (authLoading) {
    return <AuthSkeleton />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    try {
      const result = await login(email, password, role);

      if (result.success) {
        queryClient.clear();
        const storedUser = result.user || JSON.parse(sessionStorage.getItem('user') || 'null');
        if (storedUser?.role === 'admin') {
          navigate('/admin', { replace: true });
        } else {
          navigate('/dashboard', { replace: true });
        }
      } else {
        setErrorMsg(result.message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-gradient-to-br from-sky-200 via-cyan-50 to-emerald-100 px-4 py-6 sm:px-6 sm:py-10 flex flex-col items-center justify-center">
      {/* Soft luminous background image + airy frost */}
      <div
        className="pointer-events-none fixed inset-0 bg-cover bg-center opacity-35 saturate-125"
        style={{ backgroundImage: 'url(/images/hero-eco-city.jpg)' }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed inset-0 bg-gradient-to-br from-sky-100/80 via-white/55 to-emerald-100/75 backdrop-blur-[3px]"
        aria-hidden="true"
      />

      {/* Ambient animated crystal orbs */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed -top-24 -left-24 h-80 w-80 rounded-full bg-sky-400/30 blur-3xl"
        animate={{ scale: [1, 1.12, 1], opacity: [0.45, 0.7, 0.45] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed -bottom-24 -right-16 h-80 w-80 rounded-full bg-emerald-400/30 blur-3xl"
        animate={{ scale: [1.08, 0.96, 1.08], opacity: [0.45, 0.65, 0.45] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Top Glass Utility Strip */}
      <motion.div
        className="relative z-10 mb-5 flex w-full max-w-5xl items-center justify-between gap-3"
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full border border-white/95 bg-white/85 px-4 py-2 text-xs font-bold text-slate-700 shadow-sm backdrop-blur-xl transition hover:-translate-y-0.5 hover:bg-white hover:text-sky-700"
        >
          <ArrowLeft size={14} />
          <span>Back to Home</span>
        </Link>

        <Link
          to="/register"
          className="inline-flex items-center gap-1.5 rounded-full border border-white/95 bg-white/85 px-4 py-2 text-xs font-bold text-sky-700 shadow-sm backdrop-blur-xl transition hover:-translate-y-0.5 hover:bg-white"
        >
          <span>New here? Sign Up</span>
          <ArrowRight size={13} />
        </Link>
      </motion.div>

      {/* Main Split Crystal-Glass Auth Container */}
      <motion.div
        className="relative z-10 w-full max-w-5xl overflow-hidden rounded-[32px] border border-white/95 bg-white/80 backdrop-blur-2xl shadow-glass-lg grid grid-cols-1 lg:grid-cols-12"
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Left Framed 3D Crystal Showcase */}
        <div className="hidden lg:flex lg:col-span-6 flex-col justify-between bg-gradient-to-br from-sky-50/95 via-cyan-50/85 to-emerald-50/95 p-7 border-r border-white/85">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-200/80 bg-white/90 px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-wider text-sky-700 shadow-sm">
              <Radio size={13} className="text-emerald-500 animate-pulse" />
              <span>EcoCycle Live Telemetry</span>
            </div>
            <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900">
              Smart Waste Cleanup &amp; <span className="text-sky-600">Instant Rewards</span>
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Pinpoint neighborhoods with live GPS tracking, verify Before/After cleanups, and inspect
              real-time analytics across 6 interactive charts.
            </p>
          </div>

          {/* Crisp Framed 3D Eco Artwork Window */}
          <div className="relative my-5 overflow-hidden rounded-3xl border-2 border-white bg-white shadow-glass">
            <motion.img
              src="/images/login-eco-visual.jpg"
              alt="Clean India Smart Recycling Ecosystem"
              className="h-60 w-full object-cover"
              animate={{ scale: [1, 1.03, 1] }}
              transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            />
            <motion.div
              className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-white/90 bg-white/90 px-3 py-1 text-[11px] font-extrabold text-slate-800 backdrop-blur-md shadow-md"
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
            >
              <Radio size={12} className="text-sky-600" />
              <span>Live Leaflet GPS Map</span>
            </motion.div>
          </div>

          {/* Bottom 3 Crisp Metric Pills */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl border border-white bg-white/85 p-3 shadow-sm">
              <div className="flex items-center gap-1.5 text-emerald-600 font-extrabold text-sm">
                <Award size={15} />
                <span>90%</span>
              </div>
              <p className="mt-0.5 text-[11px] font-semibold text-slate-600">Cleaner Cash</p>
            </div>
            <div className="rounded-2xl border border-white bg-white/85 p-3 shadow-sm">
              <div className="flex items-center gap-1.5 text-sky-600 font-extrabold text-sm">
                <Sparkles size={15} />
                <span>1 pt = ₹1</span>
              </div>
              <p className="mt-0.5 text-[11px] font-semibold text-slate-600">Eco Points</p>
            </div>
            <div className="rounded-2xl border border-white bg-white/85 p-3 shadow-sm">
              <div className="flex items-center gap-1.5 text-violet-600 font-extrabold text-sm">
                <BarChart3 size={15} />
                <span>6 Charts</span>
              </div>
              <p className="mt-0.5 text-[11px] font-semibold text-slate-600">Live Analytics</p>
            </div>
          </div>
        </div>

        {/* Right High-Contrast Crystal Form Card */}
        <div className="lg:col-span-6 bg-white/90 p-6 sm:p-9 flex flex-col justify-center">
          <div className="flex items-center justify-center gap-2.5 mb-3">
            <motion.div
              whileHover={{ rotate: 15, scale: 1.08 }}
              className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 via-sky-500 to-emerald-500 text-white shadow-lg shadow-sky-500/25"
            >
              <Recycle size={22} />
            </motion.div>
            <span className="text-lg font-extrabold tracking-tight text-slate-900">CLEAN INDIA</span>
          </div>

          <div className="text-center mb-6">
            <h3 className="text-2xl sm:text-[26px] font-extrabold tracking-tight text-slate-900">
              Welcome Back!
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Select your portal role and sign in securely with MongoDB JWT.
            </p>
          </div>

          <AnimatePresence mode="wait">
            {errorMsg && (
              <motion.div
                className="mb-4 rounded-2xl border border-red-200 bg-red-50/95 px-4 py-3 text-center text-xs font-bold text-red-700"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
              >
                {errorMsg}
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Role Segmented Selector */}
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-2">
                Login As
              </label>
              <div className="grid grid-cols-3 gap-2 rounded-2xl bg-slate-100/90 p-1.5 border border-slate-200/70">
                {ROLE_OPTIONS.map((item) => {
                  const Icon = item.icon;
                  const active = role === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setRole(item.id)}
                      className={`relative flex flex-col items-center justify-center rounded-xl py-2.5 px-2 text-center transition ${
                        active ? 'text-white' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="loginRoleHighlight"
                          transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                          className={`absolute inset-0 rounded-xl bg-gradient-to-br ${item.accent} shadow-md`}
                        />
                      )}
                      <span className="relative z-10 flex items-center gap-1.5 text-xs font-extrabold">
                        <Icon size={14} />
                        <span>{item.label}</span>
                      </span>
                      <small
                        className={`relative z-10 text-[10px] font-medium ${
                          active ? 'text-white/90' : 'text-slate-500'
                        }`}
                      >
                        {item.sub}
                      </small>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Email */}
            <div>
              <label htmlFor="login-email" className="block text-xs font-bold text-slate-700 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                  <Mail size={17} />
                </span>
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="auth-input-field w-full rounded-2xl border border-slate-200 bg-white pl-10 pr-4 py-3 text-sm font-semibold text-slate-900 shadow-sm placeholder:text-slate-400 placeholder:font-normal focus:border-sky-500 focus:outline-none focus:ring-4 focus:ring-sky-500/15 transition"
                />
              </div>
            </div>

            {/* Password with Clean Inline Eye Toggle */}
            <div>
              <label htmlFor="login-password" className="block text-xs font-bold text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                  <Lock size={17} />
                </span>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  className="auth-input-field w-full rounded-2xl border border-slate-200 bg-white pl-10 pr-12 py-3 text-sm font-semibold text-slate-900 shadow-sm placeholder:text-slate-400 placeholder:font-normal focus:border-sky-500 focus:outline-none focus:ring-4 focus:ring-sky-500/15 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  title={showPassword ? 'Hide password' : 'Show password'}
                  className="password-toggle-btn absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-xl text-slate-500 hover:bg-sky-50 hover:text-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-400/40 transition"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            {/* Remember + Tag */}
            <div className="flex items-center justify-between pt-0.5">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                />
                <span>Keep me signed in</span>
              </label>
              <span className="rounded-full bg-sky-50 px-2.5 py-1 text-[11px] font-bold text-sky-700 border border-sky-200/60">
                JWT Secured
              </span>
            </div>

            {/* Submit Button */}
            <motion.button
              type="submit"
              disabled={submitting}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.985 }}
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 via-sky-500 to-emerald-500 py-3.5 px-5 text-sm font-extrabold text-white shadow-lg shadow-sky-600/25 transition hover:shadow-xl disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  <span>Signing In &amp; Loading Workspace...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight size={17} />
                </>
              )}
            </motion.button>

            {/* Crystal-Glass Skeleton Shimmer Preview while Authenticating */}
            <AnimatePresence>
              {submitting && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden rounded-2xl border border-sky-200/80 bg-sky-50/75 p-3.5 space-y-2"
                >
                  <p className="text-[11px] font-extrabold text-sky-700">
                    Hydrating your Crystal Glass workspace...
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    <SkeletonLine className="h-8 rounded-xl" />
                    <SkeletonLine className="h-8 rounded-xl" />
                    <SkeletonLine className="h-8 rounded-xl" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </form>

          <p className="mt-6 text-center text-xs font-semibold text-slate-600">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="font-extrabold text-sky-600 hover:text-sky-700 hover:underline">
              Create Free Account
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
