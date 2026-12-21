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
    accent: 'from-emerald-400 to-teal-600',
  },
  {
    id: 'cleaner',
    title: 'Clean Waste Areas',
    sub: 'Claim jobs & earn 90% cash',
    icon: Sparkles,
    accent: 'from-lime-300 to-emerald-600',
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
    <div className="relative min-h-screen w-full overflow-hidden bg-gradient-to-br from-[#040d09] via-[#091f16] to-[#05120d] px-4 py-6 sm:px-6 sm:py-8 flex flex-col items-center justify-center">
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

      {/* Top Navigation Pills */}
      <motion.div
        className="relative z-10 mb-4 flex w-full max-w-5xl items-center justify-between gap-3"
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
          to="/login"
          className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/35 bg-emerald-500/15 px-4 py-2 text-xs font-extrabold text-emerald-300 shadow-metal backdrop-blur-xl transition hover:-translate-y-0.5 hover:bg-emerald-500/25"
        >
          <span>Already Registered? Login</span>
          <ArrowRight size={13} />
        </Link>
      </motion.div>

      {/* Main Split Brushed-Metal 3D Card */}
      <motion.div
        className="brushed-metal-surface relative z-10 w-full max-w-5xl overflow-hidden rounded-[32px] border border-emerald-300/28 shadow-metal-lg grid grid-cols-1 lg:grid-cols-12"
        initial={{ opacity: 0, y: 22, scale: 0.97, rotateX: 5 }}
        animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
        transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformPerspective: 1100 }}
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-300/80 to-transparent" />

        {/* Left Visual Panel */}
        <div className="hidden lg:flex lg:col-span-5 flex-col justify-between p-7 border-r border-emerald-300/18 bg-gradient-to-br from-[#0e2a20]/85 to-[#06150f]/95">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-300/30 bg-[#05140e]/90 px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-wider text-emerald-300 shadow-inner">
              <Sparkles size={13} />
              <span>Join Clean India</span>
            </div>
            <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-emerald-50">
              Be Part of a <span className="text-emerald-400">Cleaner Tomorrow</span>
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
              Collaborate with neighborhood reporters and cleaners using live GPS tracking and
              escrow-protected payouts.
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
              <span>Real-Time Location Tracking</span>
            </motion.div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl border border-emerald-300/20 bg-[#05140e]/90 p-3 shadow-inner">
              <div className="flex items-center gap-1.5 text-emerald-300 font-extrabold text-xs">
                <ShieldCheck size={15} />
                <span>Escrow Protected</span>
              </div>
              <p className="mt-0.5 text-[11px] font-medium text-slate-400">Before/After photo check</p>
            </div>
            <div className="rounded-2xl border border-amber-300/20 bg-[#05140e]/90 p-3 shadow-inner">
              <div className="flex items-center gap-1.5 text-amber-300 font-extrabold text-xs">
                <Award size={15} />
                <span>Instant Wallet</span>
              </div>
              <p className="mt-0.5 text-[11px] font-medium text-slate-400">Redeem 1 pt = ₹1 cash</p>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center bg-[#091c15]/60">
          <div className="flex items-center justify-center gap-2.5 mb-2">
            <motion.div
              whileHover={{ rotate: 18, scale: 1.08 }}
              className="flex h-10 w-10 items-center justify-center rounded-2xl border border-emerald-200/50 bg-gradient-to-br from-emerald-300 via-emerald-500 to-emerald-700 text-emerald-950 shadow-metal-glow"
            >
              <Recycle size={20} />
            </motion.div>
            <span className="text-lg font-extrabold tracking-tight text-emerald-50">CLEAN INDIA</span>
          </div>

          <div className="text-center mb-5">
            <h3 className="text-2xl font-extrabold tracking-tight text-emerald-50">Create Account</h3>
            <p className="mt-1 text-xs sm:text-sm text-emerald-200/70">
              Join the brushed eco-metal portal in under a minute.
            </p>
          </div>

          <AnimatePresence mode="wait">
            {errorMsg && (
              <motion.div
                className="mb-4 rounded-2xl border border-red-400/40 bg-red-950/75 px-4 py-2.5 text-center text-xs font-bold text-red-200"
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
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-emerald-300/85 mb-1.5">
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
                          ? 'border-emerald-200/50 text-emerald-950 shadow-metal-glow'
                          : 'border-emerald-300/20 bg-[#05140e]/85 text-slate-200 hover:border-emerald-300/45'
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
                          active ? 'bg-emerald-950/15 text-emerald-950' : 'bg-emerald-500/15 text-emerald-300'
                        }`}
                      >
                        <Icon size={17} />
                      </span>
                      <div className="relative z-10">
                        <span className="block text-xs font-extrabold">{item.title}</span>
                        <small
                          className={`block text-[11px] font-semibold ${
                            active ? 'text-emerald-950/80' : 'text-slate-400'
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
                <label className="block text-xs font-bold text-emerald-200/85 mb-1">Full Name</label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-400/75">
                    <User size={16} />
                  </span>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Full Name"
                    required
                    className="auth-input-field w-full rounded-2xl border border-emerald-300/22 bg-[#05140e]/90 pl-10 pr-3 py-2.5 text-sm font-semibold text-emerald-50 placeholder:text-emerald-200/35 placeholder:font-normal focus:border-emerald-400 focus:outline-none focus:ring-4 focus:ring-emerald-400/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-emerald-200/85 mb-1">Email Address</label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-400/75">
                    <Mail size={16} />
                  </span>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    required
                    className="auth-input-field w-full rounded-2xl border border-emerald-300/22 bg-[#05140e]/90 pl-10 pr-3 py-2.5 text-sm font-semibold text-emerald-50 placeholder:text-emerald-200/35 placeholder:font-normal focus:border-emerald-400 focus:outline-none focus:ring-4 focus:ring-emerald-400/20"
                  />
                </div>
              </div>
            </div>

            {/* Password & Confirm Password */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-emerald-200/85 mb-1">Password</label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-400/75">
                    <Lock size={16} />
                  </span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Min 6 characters"
                    required
                    className="auth-input-field w-full rounded-2xl border border-emerald-300/22 bg-[#05140e]/90 pl-10 pr-11 py-2.5 text-sm font-semibold text-emerald-50 placeholder:text-emerald-200/35 placeholder:font-normal focus:border-emerald-400 focus:outline-none focus:ring-4 focus:ring-emerald-400/20"
                  />
                  <button
                    type="button"
                    className="password-toggle-btn absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-xl text-emerald-300/80 hover:bg-emerald-500/20 hover:text-emerald-100 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 transition"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-emerald-200/85 mb-1">
                  Confirm Password
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-400/75">
                    <Lock size={16} />
                  </span>
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Re-enter password"
                    required
                    className="auth-input-field w-full rounded-2xl border border-emerald-300/22 bg-[#05140e]/90 pl-10 pr-11 py-2.5 text-sm font-semibold text-emerald-50 placeholder:text-emerald-200/35 placeholder:font-normal focus:border-emerald-400 focus:outline-none focus:ring-4 focus:ring-emerald-400/20"
                  />
                  <button
                    type="button"
                    className="password-toggle-btn absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-xl text-emerald-300/80 hover:bg-emerald-500/20 hover:text-emerald-100 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 transition"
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
                <label className="block text-xs font-bold text-emerald-200/85 mb-1">Phone Number</label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-400/75">
                    <Phone size={16} />
                  </span>
                  <input
                    type="tel"
                    name="phoneNumber"
                    value={formData.phoneNumber}
                    onChange={handleChange}
                    placeholder="Optional contact"
                    className="auth-input-field w-full rounded-2xl border border-emerald-300/22 bg-[#05140e]/90 pl-10 pr-3 py-2.5 text-sm font-semibold text-emerald-50 placeholder:text-emerald-200/35 placeholder:font-normal focus:border-emerald-400 focus:outline-none focus:ring-4 focus:ring-emerald-400/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-emerald-200/85 mb-1">City / Address</label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-400/75">
                    <MapPin size={16} />
                  </span>
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="City or area"
                    className="auth-input-field w-full rounded-2xl border border-emerald-300/22 bg-[#05140e]/90 pl-10 pr-3 py-2.5 text-sm font-semibold text-emerald-50 placeholder:text-emerald-200/35 placeholder:font-normal focus:border-emerald-400 focus:outline-none focus:ring-4 focus:ring-emerald-400/20"
                  />
                </div>
              </div>
            </div>

            <motion.button
              type="submit"
              disabled={submitting}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.985 }}
              className="tw-metal-btn w-full py-3.5 text-sm font-extrabold disabled:opacity-70 disabled:cursor-not-allowed mt-1"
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
                  className="overflow-hidden rounded-2xl border border-emerald-400/25 bg-[#05140e]/90 p-3 space-y-2"
                >
                  <p className="text-[11px] font-extrabold text-emerald-300">
                    Provisioning wallet &amp; live telemetry skeleton...
                  </p>
                  <SkeletonLine className="h-6 rounded-xl" />
                </motion.div>
              )}
            </AnimatePresence>
          </form>

          <p className="mt-5 text-center text-xs font-semibold text-slate-300">
            Already have an account?{' '}
            <Link to="/login" className="font-extrabold text-emerald-300 hover:text-amber-300 hover:underline">
              Login Here
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default Register;
