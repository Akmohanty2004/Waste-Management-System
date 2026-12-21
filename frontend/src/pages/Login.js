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
  { id: 'user', label: 'Citizen', sub: 'Report Waste', icon: User, accent: 'from-emerald-400 to-teal-600 text-emerald-950' },
  { id: 'cleaner', label: 'Cleaner', sub: 'Clean & Earn', icon: Sparkles, accent: 'from-lime-300 to-emerald-600 text-emerald-950' },
  { id: 'admin', label: 'Admin', sub: 'Command', icon: ShieldCheck, accent: 'from-amber-300 to-amber-600 text-amber-950' },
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
    <div className="relative min-h-screen w-full overflow-hidden bg-gradient-to-br from-[#040d09] via-[#091f16] to-[#05120d] px-4 py-6 sm:px-6 sm:py-10 flex flex-col items-center justify-center">
      {/* Color-graded 3D city background */}
      <div
        className="pointer-events-none fixed inset-0 bg-cover bg-center opacity-25"
        style={{
          backgroundImage: 'url(/images/hero-eco-city.jpg)',
          filter: 'hue-rotate(-38deg) saturate(1.2) contrast(1.15) brightness(0.55)',
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed inset-0 bg-gradient-to-br from-[#040f0b]/85 via-[#071c14]/70 to-[#040d0a]/90"
        aria-hidden="true"
      />

      {/* Ambient animated metallic emerald lights */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed -top-24 -left-24 h-80 w-80 rounded-full bg-emerald-500/20 blur-3xl"
        animate={{ scale: [1, 1.14, 1], opacity: [0.4, 0.7, 0.4] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed -bottom-24 -right-16 h-80 w-80 rounded-full bg-amber-400/12 blur-3xl"
        animate={{ scale: [1.08, 0.94, 1.08], opacity: [0.35, 0.6, 0.35] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Top Navigation Pills */}
      <motion.div
        className="relative z-10 mb-5 flex w-full max-w-5xl items-center justify-between gap-3"
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full border border-emerald-300/25 bg-[#0a2118]/90 px-4 py-2 text-xs font-bold text-emerald-100 shadow-metal backdrop-blur-xl transition hover:-translate-y-0.5 hover:border-emerald-300/50 hover:text-white"
        >
          <ArrowLeft size={14} />
          <span>Back to Home</span>
        </Link>

        <Link
          to="/register"
          className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/35 bg-emerald-500/15 px-4 py-2 text-xs font-extrabold text-emerald-300 shadow-metal backdrop-blur-xl transition hover:-translate-y-0.5 hover:bg-emerald-500/25"
        >
          <span>New here? Sign Up</span>
          <ArrowRight size={13} />
        </Link>
      </motion.div>

      {/* Main Split Brushed-Metal 3D Container */}
      <motion.div
        className="brushed-metal-surface relative z-10 w-full max-w-5xl overflow-hidden rounded-[32px] border border-emerald-300/28 shadow-metal-lg grid grid-cols-1 lg:grid-cols-12"
        initial={{ opacity: 0, y: 22, scale: 0.97, rotateX: 5 }}
        animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
        transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformPerspective: 1100 }}
      >
        {/* Top metallic chrome strip */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-300/80 to-transparent" />

        {/* Left 3D Sculpture Panel */}
        <div className="hidden lg:flex lg:col-span-6 flex-col justify-between p-7 border-r border-emerald-300/18 bg-gradient-to-br from-[#0e2a20]/85 to-[#06150f]/95">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-300/30 bg-[#05140e]/90 px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-wider text-emerald-300 shadow-inner">
              <Radio size={13} className="text-emerald-400 animate-pulse" />
              <span>EcoCycle Metal Telemetry</span>
            </div>
            <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-emerald-50">
              Smart Waste Cleanup &amp; <span className="text-emerald-400">Instant Rewards</span>
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
              Pinpoint neighborhoods with live GPS tracking, verify Before/After cleanups, and
              command analytics across 6 interactive charts.
            </p>
          </div>

          <div className="relative my-5 overflow-hidden rounded-3xl border border-emerald-300/28 bg-[#05120d] shadow-metal">
            <motion.img
              src="/images/login-eco-visual.jpg"
              alt="Clean India Smart Recycling Ecosystem"
              className="h-60 w-full object-cover"
              style={{ filter: 'hue-rotate(-36deg) saturate(1.2) contrast(1.12) brightness(0.92)' }}
              animate={{ scale: [1, 1.04, 1] }}
              transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            />
            <motion.div
              className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-300/40 bg-[#061912]/90 px-3 py-1 text-[11px] font-extrabold text-emerald-200 backdrop-blur-md shadow-md"
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
            >
              <Radio size={12} className="text-emerald-400" />
              <span>Live Leaflet GPS Map</span>
            </motion.div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl border border-emerald-300/20 bg-[#05140e]/90 p-3 shadow-inner">
              <div className="flex items-center gap-1.5 text-emerald-300 font-extrabold text-sm">
                <Award size={15} />
                <span>90%</span>
              </div>
              <p className="mt-0.5 text-[11px] font-semibold text-slate-400">Cleaner Cash</p>
            </div>
            <div className="rounded-2xl border border-amber-300/20 bg-[#05140e]/90 p-3 shadow-inner">
              <div className="flex items-center gap-1.5 text-amber-300 font-extrabold text-sm">
                <Sparkles size={15} />
                <span>1 pt = ₹1</span>
              </div>
              <p className="mt-0.5 text-[11px] font-semibold text-slate-400">Eco Points</p>
            </div>
            <div className="rounded-2xl border border-teal-300/20 bg-[#05140e]/90 p-3 shadow-inner">
              <div className="flex items-center gap-1.5 text-teal-300 font-extrabold text-sm">
                <BarChart3 size={15} />
                <span>6 Charts</span>
              </div>
              <p className="mt-0.5 text-[11px] font-semibold text-slate-400">Live Analytics</p>
            </div>
          </div>
        </div>

        {/* Right Brushed-Metal Form Panel */}
        <div className="lg:col-span-6 p-6 sm:p-9 flex flex-col justify-center bg-[#091c15]/60">
          <div className="flex items-center justify-center gap-2.5 mb-3">
            <motion.div
              whileHover={{ rotate: 18, scale: 1.08 }}
              className="flex h-11 w-11 items-center justify-center rounded-2xl border border-emerald-200/50 bg-gradient-to-br from-emerald-300 via-emerald-500 to-emerald-700 text-emerald-950 shadow-metal-glow"
            >
              <Recycle size={22} />
            </motion.div>
            <span className="text-lg font-extrabold tracking-tight text-emerald-50">CLEAN INDIA</span>
          </div>

          <div className="text-center mb-6">
            <h3 className="text-2xl sm:text-[26px] font-extrabold tracking-tight text-emerald-50">
              Welcome Back!
            </h3>
            <p className="mt-1 text-sm text-emerald-200/70">
              Select your portal role and sign in securely with JWT.
            </p>
          </div>

          <AnimatePresence mode="wait">
            {errorMsg && (
              <motion.div
                className="mb-4 rounded-2xl border border-red-400/40 bg-red-950/75 px-4 py-3 text-center text-xs font-bold text-red-200"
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
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-emerald-300/85 mb-2">
                Login As
              </label>
              <div className="grid grid-cols-3 gap-2 rounded-2xl border border-emerald-300/18 bg-[#05140e]/90 p-1.5 shadow-inner">
                {ROLE_OPTIONS.map((item) => {
                  const Icon = item.icon;
                  const active = role === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setRole(item.id)}
                      className={`relative flex flex-col items-center justify-center rounded-xl py-2.5 px-2 text-center transition ${
                        active ? 'font-extrabold' : 'text-slate-300 hover:text-emerald-100'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="loginRoleHighlight"
                          transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                          className={`absolute inset-0 rounded-xl bg-gradient-to-br ${item.accent} shadow-md`}
                        />
                      )}
                      <span
                        className={`relative z-10 flex items-center gap-1.5 text-xs font-extrabold ${
                          active ? 'text-emerald-950' : ''
                        }`}
                      >
                        <Icon size={14} />
                        <span>{item.label}</span>
                      </span>
                      <small
                        className={`relative z-10 text-[10px] font-semibold ${
                          active ? 'text-emerald-950/85' : 'text-slate-400'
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
              <label htmlFor="login-email" className="block text-xs font-bold text-emerald-200/85 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-400/75">
                  <Mail size={17} />
                </span>
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="auth-input-field w-full rounded-2xl border border-emerald-300/22 bg-[#05140e]/90 pl-10 pr-4 py-3 text-sm font-semibold text-emerald-50 shadow-inner placeholder:text-emerald-200/35 placeholder:font-normal focus:border-emerald-400 focus:outline-none focus:ring-4 focus:ring-emerald-400/20 transition"
                />
              </div>
            </div>

            {/* Password with Aligned Eye Toggle */}
            <div>
              <label htmlFor="login-password" className="block text-xs font-bold text-emerald-200/85 mb-1.5">
                Password
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-400/75">
                  <Lock size={17} />
                </span>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  className="auth-input-field w-full rounded-2xl border border-emerald-300/22 bg-[#05140e]/90 pl-10 pr-12 py-3 text-sm font-semibold text-emerald-50 shadow-inner placeholder:text-emerald-200/35 placeholder:font-normal focus:border-emerald-400 focus:outline-none focus:ring-4 focus:ring-emerald-400/20 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  title={showPassword ? 'Hide password' : 'Show password'}
                  className="password-toggle-btn absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-xl text-emerald-300/80 hover:bg-emerald-500/20 hover:text-emerald-100 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 transition"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            {/* Remember + Tag */}
            <div className="flex items-center justify-between pt-0.5">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-emerald-400/40 bg-[#05140e] text-emerald-500 accent-emerald-500 focus:ring-emerald-500"
                />
                <span>Keep tab session active</span>
              </label>
              <span className="rounded-full border border-emerald-300/30 bg-emerald-500/12 px-2.5 py-1 text-[11px] font-bold text-emerald-300">
                Tab-Isolated JWT
              </span>
            </div>

            {/* Submit Button */}
            <motion.button
              type="submit"
              disabled={submitting}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.985 }}
              className="tw-metal-btn w-full py-3.5 text-sm font-extrabold disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  <span>Signing In &amp; Loading Command Center...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight size={17} />
                </>
              )}
            </motion.button>

            <AnimatePresence>
              {submitting && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden rounded-2xl border border-emerald-400/25 bg-[#05140e]/90 p-3.5 space-y-2"
                >
                  <p className="text-[11px] font-extrabold text-emerald-300">
                    Hydrating your 3D Eco-Metal workspace...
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

          <p className="mt-6 text-center text-xs font-semibold text-slate-300">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="font-extrabold text-emerald-300 hover:text-amber-300 hover:underline">
              Create Free Account
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
