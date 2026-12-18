import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Doughnut, Bar } from 'react-chartjs-2';
import {
  Camera,
  CheckCircle2,
  XCircle,
  Star,
  Wallet,
  RefreshCw,
  FileText,
  Sparkles,
  Loader2,
  Radio,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import {
  useWasteStats,
  usePendingVerification,
  useWasteReports,
  useRejectedJobs,
  useCompletedJobs,
  useAddMoneyMutation,
  useCancelReportMutation,
  useVerifyJobMutation,
  useCancelRejectionMutation,
  useRateJobMutation,
} from '../hooks/useWasteQueries';
import PointsRedeem from '../components/PointsRedeem';
import CleanupFunnel from '../components/CleanupFunnel';
import DataTable from '../components/DataTable';
import { AnimatedPage, MotionCard, AnimatedNumber, GlassModal } from '../components/MotionPrimitives';
import { DashboardSkeleton } from '../components/Skeletons';
import { LiveCleanerTrackerMap } from '../components/LiveCleanerTracker';
import './Dashboard.css';

const ReporterDashboard = () => {
  const { user, setUser, refreshUserData } = useAuth();
  const navigate = useNavigate();

  const [showAddMoney, setShowAddMoney] = useState(false);
  const [addAmount, setAddAmount] = useState('');
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [selectedJob, setSelectedJob] = useState(null);
  const [verificationComment, setVerificationComment] = useState('');
  const [activeTab, setActiveTab] = useState('pending');
  const [walletBalance, setWalletBalance] = useState(user?.walletBalance || 0);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [selectedCompletedJob, setSelectedCompletedJob] = useState(null);
  const [rating, setRating] = useState(0);
  const [ratingComment, setRatingComment] = useState('');
  const [hoverRating, setHoverRating] = useState(0);
  const [busyActionId, setBusyActionId] = useState(null);
  const [busyType, setBusyType] = useState('');

  const isReporter = user?.role === 'user';
  const { data: stats, isLoading: statsLoading, isFetching, refetch: refetchStats } = useWasteStats(isReporter);
  const { data: pendingVerification = [] } = usePendingVerification(isReporter);
  const { data: recentReports = [], isLoading: reportsLoading, refetch: refetchReports } = useWasteReports(isReporter);
  const { data: rejectedJobs = [] } = useRejectedJobs(isReporter);
  const { data: completedJobs = [] } = useCompletedJobs(isReporter);

  const addMoneyMutation = useAddMoneyMutation();
  const cancelReportMutation = useCancelReportMutation();
  const verifyJobMutation = useVerifyJobMutation();
  const cancelRejectionMutation = useCancelRejectionMutation();
  const rateJobMutation = useRateJobMutation();

  useEffect(() => {
    if (stats?.userStats?.walletBalance !== undefined) {
      setWalletBalance(stats.userStats.walletBalance);
    } else if (user) {
      setWalletBalance(user.walletBalance || 0);
    }
  }, [user, stats]);

  const showBanner = (text, type = 'success') => {
    setMessage(text);
    setMessageType(type);
    if (type === 'success') {
      setTimeout(() => setMessage(''), 3500);
    }
  };

  const handleAddMoney = async () => {
    if (!addAmount || Number(addAmount) <= 0) {
      showBanner('Please enter a valid amount', 'error');
      return;
    }

    try {
      const data = await addMoneyMutation.mutateAsync(Number(addAmount));
      if (data.success) {
        const updatedUser = { ...user, walletBalance: data.walletBalance };
        sessionStorage.setItem('user', JSON.stringify(updatedUser));
        if (setUser) setUser(updatedUser);
        setWalletBalance(data.walletBalance);
        showBanner(`✅ ${formatCurrency(addAmount)} added successfully!`, 'success');
        setAddAmount('');
        setShowAddMoney(false);
        await refreshUserData();
      }
    } catch (error) {
      showBanner(error.response?.data?.message || 'Failed to add money', 'error');
    }
  };

  const handleCancelReport = async (reportId) => {
    if (!window.confirm('Are you sure you want to cancel this report? The money will be refunded to your wallet.')) {
      return;
    }
    setBusyActionId(reportId);
    setBusyType('cancel');
    try {
      const data = await cancelReportMutation.mutateAsync(reportId);
      if (data.success) {
        const updatedUser = { ...user, walletBalance: data.walletBalance };
        sessionStorage.setItem('user', JSON.stringify(updatedUser));
        if (setUser) setUser(updatedUser);
        setWalletBalance(data.walletBalance);
        showBanner(data.message, 'success');
        await refreshUserData();
      }
    } catch (error) {
      showBanner(error.response?.data?.message || 'Failed to cancel report', 'error');
    } finally {
      setBusyActionId(null);
      setBusyType('');
    }
  };

  const handleVerify = async (jobId, approved) => {
    setBusyActionId(jobId);
    setBusyType(approved ? 'approve' : 'reject');
    try {
      const data = await verifyJobMutation.mutateAsync({
        jobId,
        approved,
        comment: verificationComment,
      });
      if (data.success) {
        showBanner(data.message, 'success');
        setSelectedJob(null);
        setVerificationComment('');
        await refreshUserData();
        setActiveTab(approved ? 'completed' : 'rejected');
      }
    } catch (error) {
      showBanner(error.response?.data?.message || 'Verification failed', 'error');
    } finally {
      setBusyActionId(null);
      setBusyType('');
    }
  };

  const handleCancelRejection = async (reportId) => {
    if (!window.confirm('Are you sure you want to cancel this rejection? This will release the payment to the cleaner.')) {
      return;
    }
    setBusyActionId(reportId);
    setBusyType('cancel-rejection');
    try {
      const data = await cancelRejectionMutation.mutateAsync(reportId);
      if (data.success) {
        showBanner(data.message, 'success');
        await refreshUserData();
        setActiveTab('completed');
      }
    } catch (error) {
      showBanner(error.response?.data?.message || 'Failed to cancel rejection', 'error');
    } finally {
      setBusyActionId(null);
      setBusyType('');
    }
  };

  const handleSubmitRating = async () => {
    if (rating === 0) {
      showBanner('Please select a rating', 'error');
      return;
    }
    setBusyType('rate');
    try {
      const data = await rateJobMutation.mutateAsync({
        jobId: selectedCompletedJob._id,
        rating,
        comment: ratingComment,
      });
      if (data.success) {
        showBanner(data.message, 'success');
        setShowRatingModal(false);
        setRating(0);
        setRatingComment('');
      }
    } catch (error) {
      showBanner(error.response?.data?.message || 'Failed to submit rating', 'error');
    } finally {
      setBusyType('');
    }
  };

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount || 0);

  const renderStars = (ratingValue, interactive = false, onClick = null, onHover = null) =>
    [1, 2, 3, 4, 5].map((i) => (
      <span
        key={i}
        className={`star ${i <= (interactive ? hoverRating || ratingValue : ratingValue) ? 'filled' : ''}`}
        onClick={interactive ? () => onClick(i) : undefined}
        onMouseEnter={interactive ? () => onHover(i) : undefined}
        onMouseLeave={interactive ? () => onHover(0) : undefined}
        style={{ cursor: interactive ? 'pointer' : 'default' }}
      >
        ★
      </span>
    ));

  const getStatusBadge = (status) => {
    const badges = {
      pending: { class: 'pending', text: 'Pending', icon: '⏳' },
      accepted: { class: 'accepted', text: 'Accepted', icon: '✓' },
      'in-progress': { class: 'accepted', text: 'In Progress', icon: '🔄' },
      waiting_verification: { class: 'waiting_verification', text: 'Awaiting Verification', icon: '📸' },
      completed: { class: 'completed', text: 'Completed', icon: '✅' },
      rejected: { class: 'rejected', text: 'Rejected', icon: '❌' },
    };
    return badges[status] || badges.pending;
  };

  const funnelStages = useMemo(() => {
    const pendingCount = recentReports.filter((r) => r.status === 'pending').length;
    const acceptedCount = recentReports.filter((r) => r.status === 'accepted' || r.status === 'in-progress').length;
    return [
      { key: 'reported', label: 'Submitted', count: recentReports.length, sublabel: 'Your reports', tone: 'blue' },
      { key: 'pending', label: 'Queued', count: pendingCount, sublabel: 'Seeking cleaner', tone: 'sky' },
      { key: 'accepted', label: 'In Progress', count: acceptedCount, sublabel: 'Being cleaned', tone: 'amber' },
      { key: 'verification', label: 'Review Needed', count: pendingVerification.length, sublabel: 'Verify proof', tone: 'violet' },
      { key: 'completed', label: 'Approved', count: completedJobs.length, sublabel: 'Paid & earned pts', tone: 'emerald' },
    ];
  }, [recentReports, pendingVerification.length, completedJobs.length]);

  const statusChartData = useMemo(() => {
    const pending = recentReports.filter((r) => r.status === 'pending').length;
    const active = recentReports.filter((r) => r.status === 'accepted' || r.status === 'in-progress').length;
    return {
      labels: ['Pending', 'In Progress', 'Awaiting Verify', 'Completed', 'Rejected'],
      datasets: [
        {
          data: [pending, active, pendingVerification.length, completedJobs.length, rejectedJobs.length],
          backgroundColor: ['#f59e0b', '#3b82f6', '#8b5cf6', '#10b981', '#ef4444'],
          borderColor: '#ffffff',
          borderWidth: 3,
        },
      ],
    };
  }, [recentReports, pendingVerification.length, completedJobs.length, rejectedJobs.length]);

  const spendByTypeData = useMemo(() => {
    const totals = { plastic: 0, organic: 0, electronic: 0, hazardous: 0, mixed: 0, other: 0 };
    recentReports.forEach((r) => {
      if (r?.wasteType && Object.prototype.hasOwnProperty.call(totals, r.wasteType)) {
        totals[r.wasteType] += r.paymentAmount || 0;
      }
    });
    return {
      labels: ['Plastic', 'Organic', 'Electronic', 'Hazardous', 'Mixed', 'Other'],
      datasets: [
        {
          label: 'Reward Spend (₹)',
          data: Object.values(totals),
          backgroundColor: ['#3b82f6', '#10b981', '#8b5cf6', '#ef4444', '#f59e0b', '#0ea5e9'],
          borderRadius: 10,
        },
      ],
    };
  }, [recentReports]);

  const reportTableColumns = useMemo(
    () => [
      {
        accessorKey: 'wasteType',
        header: 'Type',
        cell: (i) => <strong style={{ textTransform: 'capitalize' }}>{i.getValue()}</strong>,
      },
      {
        accessorKey: 'description',
        header: 'Description',
        cell: (i) => (i.getValue() || '').slice(0, 48),
      },
      {
        accessorKey: 'paymentAmount',
        header: 'Reward',
        cell: (i) => <strong>{formatCurrency(i.getValue())}</strong>,
      },
      {
        id: 'cleaner',
        accessorFn: (row) => row.acceptedBy?.name || 'Waiting',
        header: 'Cleaner',
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: (i) => <span className={`status-pill ${i.getValue()}`}>{i.getValue()}</span>,
      },
      {
        id: 'createdAt',
        accessorFn: (row) => new Date(row.createdAt).toLocaleDateString('en-IN'),
        header: 'Date',
      },
    ],
    []
  );

  const isBusy =
    addMoneyMutation.isPending ||
    cancelReportMutation.isPending ||
    verifyJobMutation.isPending ||
    cancelRejectionMutation.isPending ||
    rateJobMutation.isPending;

  if (statsLoading || reportsLoading) {
    return <DashboardSkeleton />;
  }

  return (
    <AnimatedPage className="dashboard-container reporter-dashboard">
      {/* Hero Banner */}
      <motion.div
        className="glass-hero-banner ring-1 ring-white/95 backdrop-blur-2xl shadow-glass"
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div
          className="hero-bg-art"
          style={{ backgroundImage: 'url(/images/dashboard-header-skyline.jpg)' }}
          aria-hidden="true"
        />
        <div className="hero-left">
          <div className="hero-emblem blue">
            <Sparkles size={24} />
          </div>
          <div className="hero-title-wrap">
            <h1>Welcome back, {user?.name}!</h1>
            <p>Track waste reports, verify cleanups, and manage your eco wallet</p>
          </div>
        </div>
        <div className="hero-right">
          <motion.button
            type="button"
            onClick={() => navigate('/report')}
            className="hero-action-pill primary"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.97 }}
          >
            <Camera size={16} />
            <span>Report New Waste</span>
          </motion.button>
          <button type="button" onClick={() => refetchStats()} className="hero-action-pill">
            <RefreshCw size={15} className={isFetching ? 'spin' : ''} />
            <span>Refresh</span>
          </button>
        </div>
      </motion.div>

      {/* 4 KPI Glass Cards */}
      <div className="kpi-grid-4">
        <MotionCard className="kpi-glass-card tone-emerald ring-1 ring-white/95 backdrop-blur-xl shadow-glass hover:shadow-glass-lg" delay={0.04}>
          <div className="kpi-icon-orb">
            <Wallet size={22} />
          </div>
          <div className="kpi-body">
            <span className="kpi-label">Wallet Balance</span>
            <p className="kpi-value">
              ₹<AnimatedNumber value={walletBalance} />
            </p>
            <span className="kpi-sub">Total spent: {formatCurrency(stats?.userStats?.totalSpent || 0)}</span>
          </div>
        </MotionCard>

        <MotionCard className="kpi-glass-card tone-blue ring-1 ring-white/95 backdrop-blur-xl shadow-glass hover:shadow-glass-lg" delay={0.08} onClick={() => setActiveTab('reports')}>
          <div className="kpi-icon-orb">
            <FileText size={22} />
          </div>
          <div className="kpi-body">
            <span className="kpi-label">Total Reports</span>
            <p className="kpi-value">
              <AnimatedNumber value={stats?.userStats?.totalReports || 0} />
            </p>
            <span className="kpi-sub">{pendingVerification.length} awaiting your verification</span>
          </div>
        </MotionCard>

        <MotionCard className="kpi-glass-card tone-violet ring-1 ring-white/95 backdrop-blur-xl shadow-glass hover:shadow-glass-lg" delay={0.12} onClick={() => setActiveTab('completed')}>
          <div className="kpi-icon-orb">
            <CheckCircle2 size={22} />
          </div>
          <div className="kpi-body">
            <span className="kpi-label">Verified Cleanups</span>
            <p className="kpi-value">
              <AnimatedNumber value={stats?.userStats?.totalVerified || 0} />
            </p>
            <span className="kpi-sub">{rejectedJobs.length} rejected</span>
          </div>
        </MotionCard>

        <MotionCard className="kpi-glass-card tone-amber ring-1 ring-white/95 backdrop-blur-xl shadow-glass hover:shadow-glass-lg" delay={0.16}>
          <div className="kpi-icon-orb">
            <Star size={22} />
          </div>
          <div className="kpi-body">
            <span className="kpi-label">Eco Reward Points</span>
            <p className="kpi-value">
              <AnimatedNumber value={stats?.userStats?.points ?? user?.points ?? 0} />
            </p>
            <span className="kpi-sub">Redeem 1 pt = ₹1 anytime</span>
          </div>
        </MotionCard>
      </div>

      {/* Wallet + Points Redeem Split */}
      <div className="wallet-points-grid">
        <motion.div
          className="wallet-glass-card"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="wallet-top-row">
            <div className="wallet-title-group">
              <div className="wallet-orb">
                <Wallet size={24} />
              </div>
              <div>
                <span className="wallet-label">Escrow Wallet</span>
                <p className="wallet-amount">{formatCurrency(walletBalance)}</p>
                <p className="wallet-sub">Funds are held safely until you verify the cleanup</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowAddMoney(!showAddMoney)}
              className="add-money-btn"
            >
              {showAddMoney ? 'Cancel' : '+ Add Money'}
            </button>
          </div>

          <AnimatePresence>
            {showAddMoney && (
              <motion.div
                className="add-money-form"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
              >
                <input
                  type="number"
                  placeholder="Enter amount in ₹"
                  value={addAmount}
                  onChange={(e) => setAddAmount(e.target.value)}
                  min="10"
                  step="10"
                  autoFocus
                />
                <button type="button" onClick={handleAddMoney} disabled={addMoneyMutation.isPending} className="inline-flex items-center justify-center gap-2">
                  {addMoneyMutation.isPending ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      <span>Adding Funds...</span>
                    </>
                  ) : (
                    <span>Add to Wallet</span>
                  )}
                </button>
                <small>Minimum: ₹10 | Maximum: ₹100,000</small>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <PointsRedeem
          user={{ ...user, points: stats?.userStats?.points ?? user?.points ?? 0 }}
          onRedeem={async (newBalance, newPoints) => {
            const updatedUser = { ...user, walletBalance: newBalance, points: newPoints };
            sessionStorage.setItem('user', JSON.stringify(updatedUser));
            if (setUser) setUser(updatedUser);
            setWalletBalance(newBalance);
            await refreshUserData();
          }}
        />
      </div>

      {/* Funnel & Visual Graphs */}
      <CleanupFunnel
        title="Your Cleanup Progression Funnel"
        subtitle="Real-time status of all waste reports you have created"
        stages={funnelStages}
      />

      <div className="dual-analytics-grid">
        <motion.div
          className="glass-subcard"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="subcard-head">
            <div>
              <h3>Report Status Distribution</h3>
              <p>Breakdown of your active &amp; settled reports</p>
            </div>
          </div>
          <div style={{ height: 220 }}>
            {recentReports.length > 0 ? (
              <Doughnut
                data={statusChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  cutout: '62%',
                  plugins: { legend: { position: 'bottom', labels: { usePointStyle: true } } },
                }}
              />
            ) : (
              <div className="no-data-message">Submit your first report to see status analytics</div>
            )}
          </div>
        </motion.div>

        <motion.div
          className="glass-subcard"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
        >
          <div className="subcard-head">
            <div>
              <h3>Reward Spend by Waste Type</h3>
              <p>Total ₹ funded across waste categories</p>
            </div>
          </div>
          <div style={{ height: 220 }}>
            <Bar
              data={spendByTypeData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: { y: { beginAtZero: true } },
              }}
            />
          </div>
        </motion.div>
      </div>

      <AnimatePresence>
        {message && (
          <motion.div
            className={`message-banner ${messageType}`}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            {message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Live Cleaner Tracking Alert for Reporters */}
      {recentReports.some((r) => r.acceptedBy && ['accepted', 'in-progress', 'waiting_verification'].includes(r.status)) && (
        <div className="rounded-2xl border border-sky-200/80 bg-white/85 px-4 py-3 backdrop-blur-xl shadow-sm flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm font-bold text-slate-800">
            <Radio size={17} className="text-sky-600 animate-pulse" />
            <span>A cleaner is assigned to your waste report — track their live GPS location!</span>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('reports')}
            className="rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-3.5 py-1.5 text-xs font-extrabold text-white shadow-sm hover:brightness-105 transition"
          >
            Open Live Cleaner Tracker
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="dashboard-tabs">
        <button
          type="button"
          className={activeTab === 'pending' ? 'tab-active' : 'tab'}
          onClick={() => setActiveTab('pending')}
        >
          ⏳ Pending Verification ({pendingVerification.length})
        </button>
        <button
          type="button"
          className={activeTab === 'reports' ? 'tab-active' : 'tab'}
          onClick={() => setActiveTab('reports')}
        >
          📋 My Reports ({recentReports.length})
        </button>
        <button
          type="button"
          className={activeTab === 'table' ? 'tab-active' : 'tab'}
          onClick={() => setActiveTab('table')}
        >
          📑 Reports Matrix
        </button>
        <button
          type="button"
          className={activeTab === 'completed' ? 'tab-active' : 'tab'}
          onClick={() => setActiveTab('completed')}
        >
          ✅ Completed ({completedJobs.length})
        </button>
        <button
          type="button"
          className={activeTab === 'rejected' ? 'tab-active' : 'tab'}
          onClick={() => setActiveTab('rejected')}
        >
          ❌ Rejected ({rejectedJobs.length})
        </button>
      </div>

      {/* Pending Verification */}
      {activeTab === 'pending' && (
        <div className="section">
          {pendingVerification.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">✅</div>
              <h3>No pending verification</h3>
              <p>When cleaners submit after-cleaning photos, they&apos;ll appear here for your review.</p>
            </div>
          ) : (
            <div className="verification-grid">
              {pendingVerification.map((job) => (
                <MotionCard key={job._id} className="verification-card">
                  <div className="comparison-images">
                    <div className="before-image">
                      <img src={job.imageUrl} alt="Before cleaning" />
                      <span>Before</span>
                    </div>
                    <div className="after-image">
                      <img src={job.afterImage} alt="After cleaning" />
                      <span>After</span>
                    </div>
                  </div>
                  <div className="job-details">
                    <p><strong>Location:</strong> {job.location?.address}</p>
                    <p><strong>Description:</strong> {job.description}</p>
                    <p><strong>Reward:</strong> {formatCurrency(job.paymentAmount)}</p>
                    <p><strong>Cleaned by:</strong> {job.acceptedBy?.name} ({job.acceptedBy?.email})</p>
                  </div>
                  {selectedJob === job._id ? (
                    <div className="verification-form">
                      <textarea
                        placeholder="Add a comment (optional)"
                        value={verificationComment}
                        onChange={(e) => setVerificationComment(e.target.value)}
                        rows="3"
                      />
                      <div className="verification-buttons">
                        <button
                          type="button"
                          onClick={() => handleVerify(job._id, true)}
                          className="btn-approve inline-flex items-center justify-center gap-1.5"
                          disabled={isBusy}
                        >
                          {busyActionId === job._id && busyType === 'approve' ? (
                            <>
                              <Loader2 size={14} className="animate-spin" />
                              <span>Approving...</span>
                            </>
                          ) : (
                            <span>✅ Approve &amp; Release Payment</span>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleVerify(job._id, false)}
                          className="btn-reject inline-flex items-center justify-center gap-1.5"
                          disabled={isBusy}
                        >
                          {busyActionId === job._id && busyType === 'reject' ? (
                            <>
                              <Loader2 size={14} className="animate-spin" />
                              <span>Refunding...</span>
                            </>
                          ) : (
                            <span>❌ Reject &amp; Refund</span>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedJob(null)}
                          className="btn-cancel"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setSelectedJob(job._id)}
                      className="btn-verify"
                    >
                      Verify Cleaning
                    </button>
                  )}
                </MotionCard>
              ))}
            </div>
          )}
        </div>
      )}

      {/* My Reports Cards */}
      {activeTab === 'reports' && (
        <div className="section">
          {recentReports.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📸</div>
              <h3>No reports yet</h3>
              <p>Click &quot;Report New Waste&quot; to get started</p>
              <button type="button" onClick={() => navigate('/report')} className="btn-primary">
                Report Now
              </button>
            </div>
          ) : (
            <div className="reports-list">
              {recentReports.map((report) => {
                const status = getStatusBadge(report.status);
                const canCancel = report.status === 'pending' && !report.acceptedBy;
                return (
                  <MotionCard key={report._id} className={`report-card ${report.status}`}>
                    <img src={report.imageUrl} alt="Waste" className="report-thumb" />
                    <div className="report-header">
                      <span className={`status-badge ${status.class}`}>
                        {status.icon} {status.text}
                      </span>
                      <div className="reward">{formatCurrency(report.paymentAmount)}</div>
                    </div>
                    <p className="report-location">📍 {report.location?.address}</p>
                    <p className="report-desc">{report.description.substring(0, 110)}</p>
                    <div className="report-meta">
                      <span>🗑️ {report.wasteType}</span>
                      <span>⚠️ {report.severity}</span>
                      <span>📅 {new Date(report.createdAt).toLocaleDateString()}</span>
                    </div>

                    {canCancel && (
                      <button
                        type="button"
                        onClick={() => handleCancelReport(report._id)}
                        className="btn-cancel-report inline-flex items-center justify-center gap-1.5"
                        disabled={isBusy}
                      >
                        {busyActionId === report._id && busyType === 'cancel' ? (
                          <>
                            <Loader2 size={14} className="animate-spin" />
                            <span>Cancelling &amp; Refunding...</span>
                          </>
                        ) : (
                          <span>❌ Cancel Report &amp; Get Refund</span>
                        )}
                      </button>
                    )}

                    {report.verificationStatus === 'rejected' && report.verificationComment && (
                      <div className="rejection-reason">
                        <strong>Rejection reason:</strong> {report.verificationComment}
                      </div>
                    )}

                    {report.acceptedBy && (report.status === 'accepted' || report.status === 'in-progress') && (
                      <>
                        <div className="accepted-info">
                          <strong>Accepted by:</strong> {report.acceptedBy.name}
                        </div>
                        <LiveCleanerTrackerMap report={report} onManualRefresh={refetchReports} />
                      </>
                    )}

                    {report.status === 'waiting_verification' && (
                      <>
                        {report.acceptedBy && (
                          <LiveCleanerTrackerMap report={report} onManualRefresh={refetchReports} />
                        )}
                        <div className="waiting-info">
                          <strong>⏳ Waiting for your verification</strong>{' '}
                          <button
                            type="button"
                            onClick={() => {
                              setActiveTab('pending');
                              setSelectedJob(report._id);
                            }}
                            className="btn-verify-small"
                          >
                            Verify Now
                          </button>
                        </div>
                      </>
                    )}

                    {report.status === 'completed' && (
                      <div className="completed-info">
                        <strong>✅ Completed by:</strong> {report.acceptedBy?.name}
                        {report.rating && report.rating > 0 ? (
                          <div>{renderStars(report.rating)}</div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedCompletedJob(report);
                              setShowRatingModal(true);
                            }}
                            className="btn-rate-small"
                            style={{ marginLeft: 8 }}
                          >
                            Rate Cleaner
                          </button>
                        )}
                      </div>
                    )}
                  </MotionCard>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TanStack Table Matrix View */}
      {activeTab === 'table' && (
        <DataTable
          title="My Waste Reports Matrix"
          subtitle="Search, sort & filter all reports you created"
          data={recentReports}
          columns={reportTableColumns}
          searchPlaceholder="Search your reports..."
          filterAccessor="status"
          filterOptions={[
            { value: 'pending', label: 'Pending' },
            { value: 'accepted', label: 'Accepted' },
            { value: 'waiting_verification', label: 'Awaiting Verification' },
            { value: 'completed', label: 'Completed' },
          ]}
        />
      )}

      {/* Completed */}
      {activeTab === 'completed' && (
        <div className="section">
          {completedJobs.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">✅</div>
              <h3>No completed jobs yet</h3>
              <p>Jobs you approve will appear here</p>
            </div>
          ) : (
            <div className="completed-list">
              {completedJobs.map((job) => (
                <MotionCard key={job._id} className="completed-card">
                  <div className="completed-header">
                    <div className="completed-info">
                      <h4>Job Completed</h4>
                      <p>Reward: {formatCurrency(job.paymentAmount)}</p>
                      <p>Cleaned by: {job.acceptedBy?.name}</p>
                      <p>Completed: {new Date(job.completedAt || job.verifiedAt).toLocaleDateString()}</p>
                    </div>
                    <div>
                      {job.rating && job.rating > 0 ? (
                        <div>
                          <div>{renderStars(job.rating)}</div>
                          {job.ratingComment && <p>&quot;{job.ratingComment}&quot;</p>}
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCompletedJob(job);
                            setShowRatingModal(true);
                          }}
                          className="btn-rate"
                        >
                          Rate Cleaner
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="completed-details">
                    <p><strong>Location:</strong> {job.location?.address}</p>
                    <p><strong>Description:</strong> {job.description.substring(0, 100)}</p>
                    {job.afterImage && (
                      <div className="after-image-small">
                        <img src={job.afterImage} alt="After cleaning" />
                      </div>
                    )}
                  </div>
                </MotionCard>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Rejected */}
      {activeTab === 'rejected' && (
        <div className="section">
          {rejectedJobs.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <XCircle size={36} color="#10b981" />
              </div>
              <h3>No rejected jobs</h3>
              <p>All your jobs have been approved!</p>
            </div>
          ) : (
            <div className="rejected-list">
              {rejectedJobs.map((job) => (
                <MotionCard key={job._id} className="rejected-card">
                  <div className="rejected-header">
                    <div className="rejected-info">
                      <h4>Job Rejected</h4>
                      <p>Reward: {formatCurrency(job.paymentAmount)}</p>
                      <p>Cleaner would receive: {formatCurrency(job.paymentAmount * 0.9)}</p>
                    </div>
                  </div>
                  <div className="comparison-images">
                    <div className="before-image">
                      <img src={job.imageUrl} alt="Before" />
                      <span>Before</span>
                    </div>
                    {job.afterImage && (
                      <div className="after-image">
                        <img src={job.afterImage} alt="After" />
                        <span>After</span>
                      </div>
                    )}
                  </div>
                  <div className="rejected-details">
                    <p><strong>Location:</strong> {job.location?.address}</p>
                    <p><strong>Reason:</strong> {job.verificationComment || job.rejectionReason || 'Not specified'}</p>
                    <p><strong>Cleaned by:</strong> {job.acceptedBy?.name || 'Unknown'}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCancelRejection(job._id)}
                    className="btn-cancel-rejection inline-flex items-center justify-center gap-1.5"
                    disabled={isBusy}
                  >
                    {busyActionId === job._id && busyType === 'cancel-rejection' ? (
                      <>
                        <Loader2 size={14} className="animate-spin" />
                        <span>Releasing Payment...</span>
                      </>
                    ) : (
                      <span>↺ Cancel Rejection &amp; Release Payment</span>
                    )}
                  </button>
                </MotionCard>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Rating Modal */}
      <GlassModal isOpen={showRatingModal && !!selectedCompletedJob} onClose={() => setShowRatingModal(false)}>
        <h3>Rate the Cleaner</h3>
        <p>
          How would you rate <strong>{selectedCompletedJob?.acceptedBy?.name}</strong> for this job?
        </p>
        <div className="rating-input">{renderStars(rating, true, setRating, setHoverRating)}</div>
        <textarea
          placeholder="Leave a comment about the cleaner's work (optional)"
          value={ratingComment}
          onChange={(e) => setRatingComment(e.target.value)}
          rows="3"
        />
        <div className="modal-buttons">
          <button type="button" onClick={handleSubmitRating} className="btn-primary inline-flex items-center justify-center gap-2" disabled={isBusy}>
            {busyType === 'rate' ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                <span>Submitting Rating...</span>
              </>
            ) : (
              <span>Submit Rating</span>
            )}
          </button>
          <button type="button" onClick={() => setShowRatingModal(false)} className="btn-secondary">
            Cancel
          </button>
        </div>
      </GlassModal>
    </AnimatedPage>
  );
};

export default ReporterDashboard;
