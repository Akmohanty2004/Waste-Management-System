import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useQueryClient } from '@tanstack/react-query';
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Phone,
  MapPin,
  Camera,
  Sparkles,
  Recycle,
  ArrowRight,
  ArrowLeft,
  Radio,
  Award,
  ShieldCheck,
  Loader2,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { AuthSkeleton, SkeletonLine } from '../components/Skeletons';
import './Auth.css';

const REGISTER_ROLES = [
  {
    id: 'user',
    title: 'Report Waste Areas',
    sub: 'Earn eco points & track cleanups',
    icon: Camera,
    accent: 'from-blue-600 to-sky-500',
  },
  {
    id: 'cleaner',
    title: 'Clean Waste Areas',
    sub: 'Claim jobs & earn 90% cash',
    icon: Sparkles,
    accent: 'from-emerald-600 to-teal-500',
  },
];

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'user',
    phoneNumber: '',
    address: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { register, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  if (authLoading) {
    return <AuthSkeleton />;
  }

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (formData.password !== formData.confirmPassword) {
      setErrorMsg('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      setErrorMsg('Password must be at least 6 characters');
      return;
    }

    setSubmitting(true);
    try {
      const result = await register(
        formData.name,
        formData.email,
        formData.password,
        formData.role,
        formData.phoneNumber,
        formData.address
      );

      if (result.success) {
        queryClient.clear();
        navigate('/dashboard', { replace: true });
      } else {
        setErrorMsg(result.message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-gradient-to-br from-sky-200 via-cyan-50 to-emerald-100 px-4 py-6 sm:px-6 sm:py-8 flex flex-col items-center justify-center">
      <div
        className="pointer-events-none fixed inset-0 bg-cover bg-center opacity-35 saturate-125"
        style={{ backgroundImage: 'url(/images/hero-eco-city.jpg)' }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed inset-0 bg-gradient-to-br from-sky-100/80 via-white/55 to-emerald-100/75 backdrop-blur-[3px]"
        aria-hidden="true"
      />

      {/* Top Glass Utility Strip */}
      <motion.div
        className="relative z-10 mb-4 flex w-full max-w-5xl items-center justify-between gap-3"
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
          to="/login"
          className="inline-flex items-center gap-1.5 rounded-full border border-white/95 bg-white/85 px-4 py-2 text-xs font-bold text-sky-700 shadow-sm backdrop-blur-xl transition hover:-translate-y-0.5 hover:bg-white"
        >
          <span>Already Registered? Login</span>
          <ArrowRight size={13} />
        </Link>
      </motion.div>

      {/* Main Split Crystal-Glass Card */}
      <motion.div
        className="relative z-10 w-full max-w-5xl overflow-hidden rounded-[32px] border border-white/95 bg-white/80 backdrop-blur-2xl shadow-glass-lg grid grid-cols-1 lg:grid-cols-12"
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Left Visual Panel */}
        <div className="hidden lg:flex lg:col-span-5 flex-col justify-between bg-gradient-to-br from-emerald-50/95 via-sky-50/85 to-cyan-50/95 p-7 border-r border-white/85">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200/80 bg-white/90 px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-wider text-emerald-700 shadow-sm">
              <Sparkles size={13} />
              <span>Join Clean India</span>
            </div>
            <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900">
              Be Part of a <span className="text-emerald-600">Cleaner Tomorrow</span>
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Collaborate with neighborhood reporters and cleaners using live GPS tracking and
              escrow-protected payouts.
            </p>
          </div>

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
              <Radio size={12} className="text-emerald-600" />
              <span>Real-Time Location Tracking</span>
            </motion.div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl border border-white bg-white/85 p-3 shadow-sm">
              <div className="flex items-center gap-1.5 text-sky-600 font-extrabold text-xs">
                <ShieldCheck size={15} />
                <span>Escrow Protected</span>
              </div>
              <p className="mt-0.5 text-[11px] font-medium text-slate-600">Before/After photo check</p>
            </div>
            <div className="rounded-2xl border border-white bg-white/85 p-3 shadow-sm">
              <div className="flex items-center gap-1.5 text-emerald-600 font-extrabold text-xs">
                <Award size={15} />
                <span>Instant Wallet</span>
              </div>
              <p className="mt-0.5 text-[11px] font-medium text-slate-600">Redeem 1 pt = ₹1 cash</p>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 bg-white/90 p-6 sm:p-8 flex flex-col justify-center">
          <div className="flex items-center justify-center gap-2.5 mb-2">
            <motion.div
              whileHover={{ rotate: 15, scale: 1.08 }}
              className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 via-sky-500 to-emerald-500 text-white shadow-md shadow-sky-500/25"
            >
              <Recycle size={20} />
            </motion.div>
            <span className="text-lg font-extrabold tracking-tight text-slate-900">CLEAN INDIA</span>
          </div>

          <div className="text-center mb-5">
            <h3 className="text-2xl font-extrabold tracking-tight text-slate-900">Create Account</h3>
            <p className="mt-1 text-xs sm:text-sm text-slate-500">
              Join the crystal-glass eco portal in under a minute.
            </p>
          </div>

          <AnimatePresence mode="wait">
            {errorMsg && (
              <motion.div
                className="mb-4 rounded-2xl border border-red-200 bg-red-50/95 px-4 py-2.5 text-center text-xs font-bold text-red-700"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
              >
                {errorMsg}
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {/* Role Choice Cards */}
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-1.5">
                I want to
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {REGISTER_ROLES.map((item) => {
                  const Icon = item.icon;
                  const active = formData.role === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setFormData((prev) => ({ ...prev, role: item.id }))}
                      className={`relative overflow-hidden flex items-center gap-3 rounded-2xl border p-3 text-left transition ${
                        active
                          ? 'border-transparent text-white shadow-md'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-sky-300'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="registerRoleHighlight"
                          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                          className={`absolute inset-0 bg-gradient-to-br ${item.accent}`}
                        />
                      )}
                      <span
                        className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                          active ? 'bg-white/20 text-white' : 'bg-sky-50 text-sky-600'
                        }`}
                      >
                        <Icon size={17} />
                      </span>
                      <div className="relative z-10">
                        <span className="block text-xs font-extrabold">{item.title}</span>
                        <small
                          className={`block text-[11px] ${
                            active ? 'text-white/90' : 'text-slate-500'
                          }`}
                        >
                          {item.sub}
                        </small>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                    <User size={16} />
                  </span>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Full Name"
                    required
                    className="auth-input-field w-full rounded-2xl border border-slate-200 bg-white pl-10 pr-3 py-2.5 text-sm font-semibold text-slate-900 placeholder:text-slate-400 placeholder:font-normal focus:border-sky-500 focus:outline-none focus:ring-4 focus:ring-sky-500/15"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                    <Mail size={16} />
                  </span>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    required
                    className="auth-input-field w-full rounded-2xl border border-slate-200 bg-white pl-10 pr-3 py-2.5 text-sm font-semibold text-slate-900 placeholder:text-slate-400 placeholder:font-normal focus:border-sky-500 focus:outline-none focus:ring-4 focus:ring-sky-500/15"
                  />
                </div>
              </div>
            </div>

            {/* Password & Confirm Password with Aligned Inline Eye Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                    <Lock size={16} />
                  </span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Min 6 characters"
                    required
                    className="auth-input-field w-full rounded-2xl border border-slate-200 bg-white pl-10 pr-11 py-2.5 text-sm font-semibold text-slate-900 placeholder:text-slate-400 placeholder:font-normal focus:border-sky-500 focus:outline-none focus:ring-4 focus:ring-sky-500/15"
                  />
                  <button
                    type="button"
                    className="password-toggle-btn absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-xl text-slate-500 hover:bg-sky-50 hover:text-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-400/40 transition"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Confirm Password
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                    <Lock size={16} />
                  </span>
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Re-enter password"
                    required
                    className="auth-input-field w-full rounded-2xl border border-slate-200 bg-white pl-10 pr-11 py-2.5 text-sm font-semibold text-slate-900 placeholder:text-slate-400 placeholder:font-normal focus:border-sky-500 focus:outline-none focus:ring-4 focus:ring-sky-500/15"
                  />
                  <button
                    type="button"
                    className="password-toggle-btn absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-xl text-slate-500 hover:bg-sky-50 hover:text-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-400/40 transition"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={
                      showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                    }
                    title={showConfirmPassword ? 'Hide password' : 'Show password'}
                  >
                    {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                    <Phone size={16} />
                  </span>
                  <input
                    type="tel"
                    name="phoneNumber"
                    value={formData.phoneNumber}
                    onChange={handleChange}
                    placeholder="Optional contact"
                    className="auth-input-field w-full rounded-2xl border border-slate-200 bg-white pl-10 pr-3 py-2.5 text-sm font-semibold text-slate-900 placeholder:text-slate-400 placeholder:font-normal focus:border-sky-500 focus:outline-none focus:ring-4 focus:ring-sky-500/15"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">City / Address</label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                    <MapPin size={16} />
                  </span>
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="City or area"
                    className="auth-input-field w-full rounded-2xl border border-slate-200 bg-white pl-10 pr-3 py-2.5 text-sm font-semibold text-slate-900 placeholder:text-slate-400 placeholder:font-normal focus:border-sky-500 focus:outline-none focus:ring-4 focus:ring-sky-500/15"
                  />
                </div>
              </div>
            </div>

            <motion.button
              type="submit"
              disabled={submitting}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.985 }}
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 via-sky-500 to-emerald-500 py-3.5 px-5 text-sm font-extrabold text-white shadow-lg shadow-sky-600/25 transition hover:shadow-xl disabled:opacity-70 disabled:cursor-not-allowed mt-1"
            >
              {submitting ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  <span>Creating Account &amp; Dashboard...</span>
                </>
              ) : (
                <>
                  <span>Register Now</span>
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
                  className="overflow-hidden rounded-2xl border border-emerald-200/80 bg-emerald-50/75 p-3 space-y-2"
                >
                  <p className="text-[11px] font-extrabold text-emerald-700">
                    Provisioning wallet &amp; live telemetry skeleton...
                  </p>
                  <SkeletonLine className="h-6 rounded-xl" />
                </motion.div>
              )}
            </AnimatePresence>
          </form>

          <p className="mt-5 text-center text-xs font-semibold text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="font-extrabold text-sky-600 hover:text-sky-700 hover:underline">
              Login Here
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default Register;
