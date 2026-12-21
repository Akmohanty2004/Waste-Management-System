import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User,
  Phone,
  MapPin,
  Lock,
  Eye,
  EyeOff,
  Save,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Settings,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const AccountSettingsModal = ({ isOpen, onClose }) => {
  const { user, updateProfile, changePassword } = useAuth();
  const [tab, setTab] = useState('profile');
  const [name, setName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [address, setAddress] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (isOpen && user) {
      setName(user.name || '');
      setPhoneNumber(user.phoneNumber || '');
      setAddress(user.address || '');
      setFeedback(null);
      setCurrentPassword('');
      setNewPassword('');
    }
  }, [isOpen, user]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape' && !busy && onClose) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, busy, onClose]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    const res = await updateProfile({ name: name.trim(), phoneNumber: phoneNumber.trim(), address: address.trim() });
    setBusy(false);
    if (res?.success) {
      setFeedback({ type: 'success', text: res.message || 'Profile updated successfully!' });
    } else {
      setFeedback({ type: 'error', text: res?.message || 'Could not update profile.' });
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    const res = await changePassword(currentPassword, newPassword);
    setBusy(false);
    if (res?.success) {
      setFeedback({ type: 'success', text: res.message || 'Password updated!' });
      setCurrentPassword('');
      setNewPassword('');
    } else {
      setFeedback({ type: 'error', text: res?.message || 'Failed to change password.' });
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Account Settings"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => !busy && onClose?.()}
          className="fixed inset-0 z-[2400] flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 18, rotateX: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            style={{ transformPerspective: 1000 }}
            onClick={(e) => e.stopPropagation()}
            className="brushed-metal-surface relative w-full max-w-lg overflow-hidden rounded-3xl border border-emerald-300/30 p-6 shadow-metal-lg"
          >
            <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-emerald-400 to-transparent" />

            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-emerald-300/35 bg-gradient-to-br from-emerald-500 to-teal-700 text-emerald-950 shadow-metal-glow">
                  <Settings size={20} />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-emerald-50">Account &amp; Security</h3>
                  <p className="text-xs text-emerald-200/70">Manage your profile details and password</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => !busy && onClose?.()}
                aria-label="Close settings"
                className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-emerald-300/20 bg-emerald-950/75 text-emerald-200/80 hover:text-white"
              >
                <X size={16} />
              </button>
            </div>

            <div className="mb-4 grid grid-cols-2 gap-2 rounded-2xl border border-emerald-300/15 bg-[#05120d]/90 p-1 shadow-inner">
              <button
                type="button"
                onClick={() => {
                  setTab('profile');
                  setFeedback(null);
                }}
                className={`rounded-xl py-2 text-xs font-extrabold transition ${
                  tab === 'profile'
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-500 text-emerald-950 shadow-md'
                    : 'text-emerald-200/75 hover:text-white'
                }`}
              >
                Profile Info
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('security');
                  setFeedback(null);
                }}
                className={`rounded-xl py-2 text-xs font-extrabold transition ${
                  tab === 'security'
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-500 text-emerald-950 shadow-md'
                    : 'text-emerald-200/75 hover:text-white'
                }`}
              >
                Change Password
              </button>
            </div>

            {feedback && (
              <div
                className={`mb-4 flex items-center gap-2 rounded-2xl border px-3.5 py-2.5 text-xs font-bold ${
                  feedback.type === 'success'
                    ? 'border-emerald-400/40 bg-emerald-950/80 text-emerald-300'
                    : 'border-red-400/40 bg-red-950/80 text-red-300'
                }`}
              >
                {feedback.type === 'success' ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
                <span>{feedback.text}</span>
              </div>
            )}

            {tab === 'profile' ? (
              <form onSubmit={handleProfileSave} className="space-y-3.5">
                <div>
                  <label className="mb-1 block text-xs font-bold text-emerald-200/85">Full Name</label>
                  <div className="relative">
                    <User size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-400/70" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      className="w-full rounded-xl border border-emerald-300/20 bg-[#05120d]/90 py-2.5 pl-10 pr-3 text-sm font-semibold text-emerald-50 placeholder:text-emerald-200/35 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/25 shadow-inner"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-emerald-200/85">Phone Number</label>
                  <div className="relative">
                    <Phone size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-400/70" />
                    <input
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="10-digit phone"
                      className="w-full rounded-xl border border-emerald-300/20 bg-[#05120d]/90 py-2.5 pl-10 pr-3 text-sm font-semibold text-emerald-50 placeholder:text-emerald-200/35 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/25 shadow-inner"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-emerald-200/85">Address / City</label>
                  <div className="relative">
                    <MapPin size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-400/70" />
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Your city or neighborhood"
                      className="w-full rounded-xl border border-emerald-300/20 bg-[#05120d]/90 py-2.5 pl-10 pr-3 text-sm font-semibold text-emerald-50 placeholder:text-emerald-200/35 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/25 shadow-inner"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="tw-metal-btn w-full py-3"
                >
                  {busy ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                  <span>{busy ? 'Saving...' : 'Save Profile Changes'}</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handlePasswordSave} className="space-y-3.5">
                <div>
                  <label className="mb-1 block text-xs font-bold text-emerald-200/85">Current Password</label>
                  <div className="relative">
                    <Lock size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-400/70" />
                    <input
                      type={showCurrent ? 'text' : 'password'}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      required
                      placeholder="Enter current password"
                      className="w-full rounded-xl border border-emerald-300/20 bg-[#05120d]/90 py-2.5 pl-10 pr-11 text-sm font-semibold text-emerald-50 placeholder:text-emerald-200/35 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/25 shadow-inner"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrent((p) => !p)}
                      aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-lg text-emerald-300/75 hover:bg-emerald-500/15 hover:text-emerald-200"
                    >
                      {showCurrent ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-emerald-200/85">New Password</label>
                  <div className="relative">
                    <Lock size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-400/70" />
                    <input
                      type={showNew ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                      minLength={6}
                      placeholder="Minimum 6 characters"
                      className="w-full rounded-xl border border-emerald-300/20 bg-[#05120d]/90 py-2.5 pl-10 pr-11 text-sm font-semibold text-emerald-50 placeholder:text-emerald-200/35 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/25 shadow-inner"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNew((p) => !p)}
                      aria-label={showNew ? 'Hide new password' : 'Show new password'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-lg text-emerald-300/75 hover:bg-emerald-500/15 hover:text-emerald-200"
                    >
                      {showNew ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>
                <button type="submit" disabled={busy} className="tw-metal-btn w-full py-3">
                  {busy ? <Loader2 size={16} className="animate-spin" /> : <Lock size={16} />}
                  <span>{busy ? 'Updating...' : 'Update Password'}</span>
                </button>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AccountSettingsModal;
