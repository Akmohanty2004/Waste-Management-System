import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LogOut, ShieldAlert, X, Loader2 } from 'lucide-react';

const LogoutConfirmModal = ({ isOpen, user, onCancel, onConfirm, confirming = false }) => {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKey = (event) => {
      if (event.key === 'Escape' && !confirming && onCancel) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, confirming, onCancel]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="logout-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => !confirming && onCancel?.()}
          className="fixed inset-0 z-[2500] flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.88, y: 20, rotateX: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 14 }}
            transition={{ type: 'spring', stiffness: 360, damping: 26 }}
            style={{ transformPerspective: 1000 }}
            onClick={(e) => e.stopPropagation()}
            className="brushed-metal-surface relative w-full max-w-md overflow-hidden rounded-3xl border border-emerald-300/30 p-6 shadow-metal-lg"
          >
            {/* Top specular brushed bar */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-red-400/80 to-transparent" />

            <button
              type="button"
              onClick={() => !confirming && onCancel?.()}
              aria-label="Close logout dialog"
              className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-xl border border-emerald-300/20 bg-emerald-950/70 text-emerald-200/80 transition hover:border-emerald-300/45 hover:text-white"
            >
              <X size={16} />
            </button>

            <div className="flex flex-col items-center text-center">
              <motion.div
                initial={{ rotate: -10, scale: 0.9 }}
                animate={{ rotate: 0, scale: 1 }}
                transition={{ duration: 0.35 }}
                className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-red-400/40 bg-gradient-to-br from-red-500/25 via-red-700/30 to-rose-950/70 text-red-300 shadow-[0_12px_28px_rgba(239,68,68,0.28),inset_0_1px_0_rgba(255,255,255,0.25)]"
              >
                <ShieldAlert size={30} />
              </motion.div>

              <span className="mb-2 inline-flex items-center rounded-full border border-red-400/30 bg-red-950/60 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-widest text-red-300">
                Session Exit Confirmation
              </span>

              <h3 id="logout-modal-title" className="text-xl font-extrabold text-emerald-50">
                Confirm Logout
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                Are you sure you want to end your session in{' '}
                <strong className="text-emerald-300">Clean India</strong>? Your unsaved form inputs
                on this tab will be cleared.
              </p>

              {user && (
                <div className="mt-4 flex w-full items-center justify-between rounded-2xl border border-emerald-300/20 bg-[#05120d]/85 px-4 py-3 text-left shadow-inner">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-emerald-50">
                      {user.name || 'Signed-in User'}
                    </p>
                    <p className="truncate text-xs text-emerald-200/70">{user.email}</p>
                  </div>
                  <span className="ml-3 shrink-0 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-emerald-300">
                    {user.role}
                  </span>
                </div>
              )}

              <div className="mt-6 grid w-full grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => !confirming && onCancel?.()}
                  disabled={confirming}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl border border-emerald-300/25 bg-emerald-950/75 px-4 py-3 text-sm font-bold text-emerald-100 shadow-inner transition hover:border-emerald-300/50 hover:bg-emerald-900/70 disabled:opacity-55"
                >
                  Cancel
                </button>

                <motion.button
                  type="button"
                  onClick={onConfirm}
                  disabled={confirming}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl border border-red-300/40 bg-gradient-to-r from-red-600 via-red-500 to-rose-600 px-4 py-3 text-sm font-extrabold text-white shadow-[0_12px_24px_rgba(220,38,38,0.38),inset_0_1px_0_rgba(255,255,255,0.32)] transition hover:brightness-110 disabled:opacity-65"
                >
                  {confirming ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>Logging out...</span>
                    </>
                  ) : (
                    <>
                      <LogOut size={16} />
                      <span>Yes, Logout</span>
                    </>
                  )}
                </motion.button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default LogoutConfirmModal;
