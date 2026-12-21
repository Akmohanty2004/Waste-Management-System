import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { BellRing, MapPin, Coins, ArrowRight, X, Loader2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useWasteReports } from '../hooks/useWasteQueries';

const CleanerNewReportPopup = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isCleaner = user?.role === 'cleaner';
  const { data: reports = [] } = useWasteReports(isCleaner);

  const seenIdsRef = useRef(null);
  const [alertReport, setAlertReport] = useState(null);
  const [newCount, setNewCount] = useState(0);
  const [navigating, setNavigating] = useState(false);

  useEffect(() => {
    if (!isCleaner) {
      seenIdsRef.current = null;
      setAlertReport(null);
      return;
    }

    const pendingReports = (reports || []).filter((r) => r.status === 'pending');

    if (seenIdsRef.current === null) {
      seenIdsRef.current = new Set(pendingReports.map((r) => r._id));
      return;
    }

    const incoming = pendingReports.filter((r) => !seenIdsRef.current.has(r._id));
    if (incoming.length > 0) {
      incoming.forEach((r) => seenIdsRef.current.add(r._id));
      setAlertReport(incoming[0]);
      setNewCount((prev) => prev + incoming.length);
    }
  }, [reports, isCleaner]);

  if (!isCleaner) return null;

  const handleViewJob = () => {
    setNavigating(true);
    setAlertReport(null);
    setNewCount(0);
    navigate('/reports');
    setTimeout(() => setNavigating(false), 300);
  };

  return (
    <div className="pointer-events-none fixed top-4 inset-x-0 z-[1200] flex justify-center px-4">
      <AnimatePresence>
        {alertReport && (
          <motion.div
            key={alertReport._id}
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: -32, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -24, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="pointer-events-auto w-full max-w-2xl overflow-hidden rounded-3xl border border-emerald-300/40 bg-[#0b231a]/95 p-4 backdrop-blur-2xl shadow-metal-lg ring-2 ring-emerald-400/35"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-sky-500 text-white shadow-md">
                  <BellRing size={20} className="animate-bounce" />
                  <span className="absolute -top-1 -right-1 flex h-4 w-4">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex h-4 w-4 items-center justify-center rounded-full bg-emerald-600 text-[9px] font-extrabold text-white">
                      {newCount}
                    </span>
                  </span>
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-emerald-300 border border-emerald-400/40">
                      New Waste Report Alert
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-300 border border-amber-400/40">
                      <Coins size={11} />₹{alertReport.paymentAmount || 0} Reward
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-bold text-emerald-50 truncate">
                    {alertReport.wasteType ? `${alertReport.wasteType.toUpperCase()} waste: ` : ''}
                    {alertReport.description}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 text-xs font-medium text-emerald-200/75 truncate">
                    <MapPin size={12} className="shrink-0 text-emerald-400" />
                    <span className="truncate">
                      {alertReport.location?.address ||
                        (alertReport.location?.lat != null
                          ? `${Number(alertReport.location.lat).toFixed(4)}, ${Number(
                              alertReport.location.lng
                            ).toFixed(4)}`
                          : 'New cleanup location')}
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                <button
                  type="button"
                  onClick={handleViewJob}
                  disabled={navigating}
                  className="inline-flex items-center gap-1.5 rounded-2xl border border-emerald-200/50 bg-gradient-to-r from-emerald-400 to-emerald-600 px-4 py-2 text-xs font-extrabold text-emerald-950 shadow-md hover:-translate-y-0.5 transition disabled:opacity-70"
                >
                  {navigating ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      <span>Opening...</span>
                    </>
                  ) : (
                    <>
                      <span>View &amp; Accept</span>
                      <ArrowRight size={14} />
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAlertReport(null);
                    setNewCount(0);
                  }}
                  aria-label="Dismiss notification"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-emerald-300/25 bg-[#05140e] text-emerald-200/80 hover:bg-emerald-900/60 hover:text-white transition"
                >
                  <X size={15} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CleanerNewReportPopup;
