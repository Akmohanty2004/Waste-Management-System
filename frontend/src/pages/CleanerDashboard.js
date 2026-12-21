import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Doughnut, Bar } from 'react-chartjs-2';
import {
  Wallet,
  CheckCircle2,
  Star,
  Briefcase,
  RefreshCw,
  Sparkles,
  Loader2,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import {
  useWasteStats,
  useWasteReports,
  useActiveJobs,
  useWaitingVerification,
  useRejectedJobs,
  useCompletedJobs,
  useAcceptJobMutation,
  useCancelCleanerJobMutation,
  useUploadAfterPhotoMutation,
} from '../hooks/useWasteQueries';
import PointsRedeem from '../components/PointsRedeem';
import CleanupFunnel from '../components/CleanupFunnel';
import DataTable from '../components/DataTable';
import { AnimatedPage, MotionCard, AnimatedNumber } from '../components/MotionPrimitives';
import { DashboardSkeleton } from '../components/Skeletons';
import { CleanerLiveBroadcaster } from '../components/LiveCleanerTracker';
import EcoImpactCard from '../components/EcoImpactCard';
import './Dashboard.css';

const CleanerDashboard = () => {
  const { user, setUser, refreshUserData } = useAuth();
  const [selectedJob, setSelectedJob] = useState(null);
  const [afterImage, setAfterImage] = useState(null);
  const [afterImagePreview, setAfterImagePreview] = useState('');
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [busyJobId, setBusyJobId] = useState(null);
  const [busyAction, setBusyAction] = useState('');
  const [activeTab, setActiveTab] = useState('available');
  const [walletBalance, setWalletBalance] = useState(user?.walletBalance || 0);
  const [userPoints, setUserPoints] = useState(user?.points || 0);

  const isCleaner = user?.role === 'cleaner';
  const { data: stats, isLoading: statsLoading, isFetching, refetch: refetchStats } = useWasteStats(isCleaner);
  const { data: reportsData = [], isLoading: reportsLoading } = useWasteReports(isCleaner);
  const { data: activeJobs = [] } = useActiveJobs(isCleaner);
  const { data: waitingVerification = [] } = useWaitingVerification(isCleaner);
  const { data: rejectedJobs = [] } = useRejectedJobs(isCleaner);
  const { data: completedJobs = [] } = useCompletedJobs(isCleaner);

  const availableJobs = useMemo(
    () => reportsData.filter((job) => job.status === 'pending' && job.verificationStatus !== 'rejected'),
    [reportsData]
  );

  const acceptMutation = useAcceptJobMutation();
  const cancelJobMutation = useCancelCleanerJobMutation();
  const uploadAfterMutation = useUploadAfterPhotoMutation();

  useEffect(() => {
    if (stats?.userStats?.walletBalance !== undefined) {
      setWalletBalance(stats.userStats.walletBalance);
    } else if (user) {
      setWalletBalance(user.walletBalance || 0);
    }
    if (stats?.userStats?.points !== undefined) {
      setUserPoints(stats.userStats.points);
    } else if (user) {
      setUserPoints(user.points || 0);
    }
  }, [user, stats]);

  const showBanner = (text, type = 'success') => {
    setMessage(text);
    setMessageType(type);
    if (type === 'success') {
      setTimeout(() => setMessage(''), 3500);
    }
  };

  const getCleanerAmount = (paymentAmount) => (paymentAmount * 90) / 100;
  const getCleanerPoints = (paymentAmount) => Math.floor((paymentAmount * 1) / 100);

  const handleAcceptJob = async (jobId) => {
    setBusyJobId(jobId);
    setBusyAction('accept');
    try {
      const data = await acceptMutation.mutateAsync(jobId);
      if (data.success) {
        showBanner(data.message, 'success');
        await refreshUserData();
      }
    } catch (error) {
      showBanner(error.response?.data?.message || 'Failed to accept job', 'error');
    } finally {
      setBusyJobId(null);
      setBusyAction('');
    }
  };

  const handleCancelJob = async (jobId) => {
    if (!window.confirm('Are you sure you want to cancel this job? It will become available for other cleaners.')) {
      return;
    }
    setBusyJobId(jobId);
    setBusyAction('cancel');
    try {
      const data = await cancelJobMutation.mutateAsync(jobId);
      if (data.success) {
        showBanner(data.message, 'success');
      }
    } catch (error) {
      showBanner(error.response?.data?.message || 'Failed to cancel job', 'error');
    } finally {
      setBusyJobId(null);
      setBusyAction('');
    }
  };

  const handleUploadAfterPhoto = async (jobId) => {
    if (!afterImage || !afterImagePreview) {
      showBanner('Please upload an after-cleaning photo', 'error');
      return;
    }
    setBusyJobId(jobId);
    setBusyAction('upload');
    try {
      const data = await uploadAfterMutation.mutateAsync({
        jobId,
        afterImage: afterImagePreview,
      });
      if (data.success) {
        showBanner(data.message, 'success');
        setSelectedJob(null);
        setAfterImage(null);
        setAfterImagePreview('');
      }
    } catch (error) {
      showBanner(error.response?.data?.message || 'Failed to upload photo', 'error');
    } finally {
      setBusyJobId(null);
      setBusyAction('');
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        showBanner('Image size should be less than 5MB', 'error');
        return;
      }
      setAfterImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAfterImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount || 0);

  const renderStars = (ratingValue) =>
    [1, 2, 3, 4, 5].map((i) => (
      <span key={i} className={`star ${i <= ratingValue ? 'filled' : ''}`}>
        ★
      </span>
    ));

  const handlePointsRedeem = async (newBalance, newPoints) => {
    const updatedUser = { ...user, walletBalance: newBalance, points: newPoints };
    sessionStorage.setItem('user', JSON.stringify(updatedUser));
    if (setUser) setUser(updatedUser);
    setWalletBalance(newBalance);
    setUserPoints(newPoints);
    await refreshUserData();
  };

  const funnelStages = useMemo(
    () => [
      { key: 'reported', label: 'Available Market', count: availableJobs.length, sublabel: 'Ready to accept', tone: 'blue' },
      { key: 'accepted', label: 'Active Queue', count: activeJobs.length, sublabel: 'In cleaning', tone: 'amber' },
      { key: 'verification', label: 'Pending Review', count: waitingVerification.length, sublabel: 'After photo sent', tone: 'violet' },
      { key: 'completed', label: 'Completed', count: completedJobs.length, sublabel: '90% paid out', tone: 'emerald' },
      { key: 'settled', label: 'Avg Rating', count: Number((stats?.userStats?.rating || 0).toFixed(1)), sublabel: 'Star score', tone: 'teal' },
    ],
    [availableJobs.length, activeJobs.length, waitingVerification.length, completedJobs.length, stats]
  );

  const jobMixData = useMemo(
    () => ({
      labels: ['Available', 'Active', 'Awaiting Verify', 'Completed', 'Rejected'],
      datasets: [
        {
          data: [
            availableJobs.length,
            activeJobs.length,
            waitingVerification.length,
            completedJobs.length,
            rejectedJobs.length,
          ],
          backgroundColor: ['#2dd4bf', '#fbbf24', '#a3e635', '#10b981', '#ef4444'],
          borderColor: '#0c2219',
          borderWidth: 3,
        },
      ],
    }),
    [availableJobs.length, activeJobs.length, waitingVerification.length, completedJobs.length, rejectedJobs.length]
  );

  const payoutComparisonData = useMemo(() => {
    const potential = availableJobs.reduce((sum, j) => sum + getCleanerAmount(j.paymentAmount || 0), 0);
    const activeEscrow = activeJobs.reduce((sum, j) => sum + getCleanerAmount(j.paymentAmount || 0), 0);
    const waitingEscrow = waitingVerification.reduce(
      (sum, j) => sum + getCleanerAmount(j.paymentAmount || 0),
      0
    );
    const earned = stats?.userStats?.totalEarned || 0;
    return {
      labels: ['Available Pool', 'Active Jobs', 'Pending Approval', 'Earned Total'],
      datasets: [
        {
          label: 'Net Cleaner Payout (₹)',
          data: [potential, activeEscrow, waitingEscrow, earned],
          backgroundColor: ['#2dd4bf', '#fbbf24', '#a3e635', '#10b981'],
          borderRadius: 10,
        },
      ],
    };
  }, [availableJobs, activeJobs, waitingVerification, stats]);

  const completedColumns = useMemo(
    () => [
      {
        accessorKey: 'wasteType',
        header: 'Type',
        cell: (i) => <strong style={{ textTransform: 'capitalize' }}>{i.getValue()}</strong>,
      },
      {
        accessorKey: 'description',
        header: 'Description',
        cell: (i) => (i.getValue() || '').slice(0, 44),
      },
      {
        id: 'earned',
        accessorFn: (row) => getCleanerAmount(row.paymentAmount || 0),
        header: 'You Earned (90%)',
        cell: (i) => <strong style={{ color: '#059669' }}>{formatCurrency(i.getValue())}</strong>,
      },
      {
        id: 'pts',
        accessorFn: (row) => getCleanerPoints(row.paymentAmount || 0),
        header: 'Points',
        cell: (i) => `⭐ +${i.getValue()}`,
      },
      {
        accessorKey: 'rating',
        header: 'Rating',
        cell: (i) => (i.getValue() > 0 ? `${i.getValue()} ⭐` : 'Pending'),
      },
    ],
    []
  );

  const isBusy =
    acceptMutation.isPending || cancelJobMutation.isPending || uploadAfterMutation.isPending;

  if (statsLoading || reportsLoading) {
    return <DashboardSkeleton />;
  }

  return (
    <AnimatedPage className="dashboard-container cleaner-dashboard">
      {/* Hero Banner */}
      <motion.div
        className="glass-hero-banner"
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div
          className="hero-bg-art"
          style={{ backgroundImage: 'url(/images/dashboard-header-skyline.jpg)' }}
          aria-hidden="true"
        />
        <div className="hero-left">
          <div className="hero-emblem emerald">
            <Sparkles size={24} />
          </div>
          <div className="hero-title-wrap">
            <h1>Welcome back, {user?.name}!</h1>
            <p>Claim cleanup jobs, upload verified photo proof, and earn 90% cash payouts</p>
          </div>
        </div>
        <div className="hero-right">
          <button type="button" onClick={() => setActiveTab('available')} className="hero-action-pill primary">
            🔍 Find Jobs ({availableJobs.length})
          </button>
          <button type="button" onClick={() => refetchStats()} className="hero-action-pill">
            <RefreshCw size={15} className={isFetching ? 'spin' : ''} />
            <span>Refresh</span>
          </button>
        </div>
      </motion.div>

      {/* 4 KPI Cards */}
      <div className="kpi-grid-4">
        <MotionCard className="kpi-glass-card tone-emerald" delay={0.04}>
          <div className="kpi-icon-orb">
            <Wallet size={22} />
          </div>
          <div className="kpi-body">
            <span className="kpi-label">Wallet Balance</span>
            <p className="kpi-value">
              ₹<AnimatedNumber value={walletBalance} />
            </p>
            <span className="kpi-sub">Total earned: {formatCurrency(stats?.userStats?.totalEarned || 0)}</span>
          </div>
        </MotionCard>

        <MotionCard className="kpi-glass-card tone-blue" delay={0.08} onClick={() => setActiveTab('available')}>
          <div className="kpi-icon-orb">
            <Briefcase size={22} />
          </div>
          <div className="kpi-body">
            <span className="kpi-label">Available Jobs</span>
            <p className="kpi-value">
              <AnimatedNumber value={availableJobs.length} />
            </p>
            <span className="kpi-sub">{activeJobs.length} active in queue</span>
          </div>
        </MotionCard>

        <MotionCard className="kpi-glass-card tone-violet" delay={0.12} onClick={() => setActiveTab('completed')}>
          <div className="kpi-icon-orb">
            <CheckCircle2 size={22} />
          </div>
          <div className="kpi-body">
            <span className="kpi-label">Jobs Completed</span>
            <p className="kpi-value">
              <AnimatedNumber value={stats?.userStats?.completedJobs || 0} />
            </p>
            <span className="kpi-sub">Rating: {stats?.userStats?.rating?.toFixed(1) || 0} ⭐</span>
          </div>
        </MotionCard>

        <MotionCard className="kpi-glass-card tone-amber" delay={0.16}>
          <div className="kpi-icon-orb">
            <Star size={22} />
          </div>
          <div className="kpi-body">
            <span className="kpi-label">Eco Points</span>
            <p className="kpi-value">
              <AnimatedNumber value={userPoints || 0} />
            </p>
            <span className="kpi-sub">Redeem 1 pt = ₹1 wallet cash</span>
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
                <span className="wallet-label">Cleaner Wallet</span>
                <p className="wallet-amount">{formatCurrency(walletBalance)}</p>
                <p className="wallet-sub">
                  Total earned: {formatCurrency(stats?.userStats?.totalEarned || 0)}
                </p>
                {stats?.userStats?.totalRejected > 0 && (
                  <p className="wallet-warning">
                    ⚠️ {stats.userStats.totalRejected} job(s) were rejected
                  </p>
                )}
              </div>
            </div>
          </div>
        </motion.div>

        <PointsRedeem user={{ ...user, points: userPoints }} onRedeem={handlePointsRedeem} />
      </div>

      {/* Pipeline Funnel & Analytical Graphs */}
      <CleanupFunnel
        title="Cleaner Workflow Funnel"
        subtitle="Track opportunities from open reports through verified payouts"
        stages={funnelStages}
      />

      <EcoImpactCard
        completedCount={completedJobs.length}
        label="Your Field Hero Eco Impact"
      />

      <div className="dual-analytics-grid">
        <motion.div className="glass-subcard" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
          <div className="subcard-head">
            <div>
              <h3>Job Pipeline Breakdown</h3>
              <p>Distribution across available, active, waiting, and completed jobs</p>
            </div>
          </div>
          <div style={{ height: 220 }}>
            <Doughnut
              data={jobMixData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                cutout: '62%',
                plugins: { legend: { position: 'bottom', labels: { color: '#d1fae5', usePointStyle: true } } },
              }}
            />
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
              <h3>Earnings &amp; Pipeline Opportunity (₹)</h3>
              <p>Net 90% cleaner share across stages</p>
            </div>
          </div>
          <div style={{ height: 220 }}>
            <Bar
              data={payoutComparisonData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                  y: { beginAtZero: true, grid: { color: 'rgba(110,231,183,0.12)' }, ticks: { color: '#9ec8b5' } },
                  x: { grid: { display: false }, ticks: { color: '#9ec8b5' } },
                },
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

      {/* Live GPS Broadcaster for Active Cleanups */}
      <CleanerLiveBroadcaster activeJobsCount={activeJobs.length} />

      {/* Tabs */}
      <div className="dashboard-tabs">
        <button
          type="button"
          className={activeTab === 'available' ? 'tab-active' : 'tab'}
          onClick={() => setActiveTab('available')}
        >
          💰 Available ({availableJobs.length})
        </button>
        <button
          type="button"
          className={activeTab === 'active' ? 'tab-active' : 'tab'}
          onClick={() => setActiveTab('active')}
        >
          🔄 Active ({activeJobs.length})
        </button>
        <button
          type="button"
          className={activeTab === 'waiting' ? 'tab-active' : 'tab'}
          onClick={() => setActiveTab('waiting')}
        >
          ⏳ Pending Verification ({waitingVerification.length})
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
          className={activeTab === 'history' ? 'tab-active' : 'tab'}
          onClick={() => setActiveTab('history')}
        >
          📑 Earnings Matrix
        </button>
        <button
          type="button"
          className={activeTab === 'rejected' ? 'tab-active' : 'tab'}
          onClick={() => setActiveTab('rejected')}
        >
          ❌ Rejected ({rejectedJobs.length})
        </button>
      </div>

      {/* Available Jobs */}
      {activeTab === 'available' && (
        <div className="section">
          {availableJobs.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🧹</div>
              <h3>No available jobs</h3>
              <p>Check back later for new waste reports</p>
            </div>
          ) : (
            <div className="jobs-grid">
              {availableJobs.map((job) => (
                <MotionCard key={job._id} className="job-card">
                  <img src={job.imageUrl} alt="Waste" className="job-image" />
                  <div className="reward">{formatCurrency(getCleanerAmount(job.paymentAmount))}</div>
                  <p className="job-description">{job.description.substring(0, 100)}</p>
                  <div className="job-location">📍 {job.location?.address}</div>
                  <div className="job-meta">
                    <span>🗑️ {job.wasteType}</span>
                    <span>⚠️ {job.severity}</span>
                    <span>⭐ +{getCleanerPoints(job.paymentAmount)} points</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAcceptJob(job._id)}
                    className="btn-accept inline-flex items-center justify-center gap-2"
                    disabled={isBusy}
                  >
                    {busyJobId === job._id && busyAction === 'accept' ? (
                      <>
                        <Loader2 size={15} className="animate-spin" />
                        <span>Accepting Job...</span>
                      </>
                    ) : (
                      <span>Accept Job</span>
                    )}
                  </button>
                </MotionCard>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Active Jobs */}
      {activeTab === 'active' && (
        <div className="section">
          {activeJobs.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🔄</div>
              <h3>No active jobs</h3>
              <p>Accept a job to get started</p>
            </div>
          ) : (
            <div className="jobs-grid">
              {activeJobs.map((job) => (
                <MotionCard key={job._id} className="job-card active">
                  <img src={job.imageUrl} alt="Waste" className="job-image" />
                  <div className="reward">{formatCurrency(getCleanerAmount(job.paymentAmount))}</div>
                  <p className="job-description">{job.description.substring(0, 100)}</p>
                  <div className="job-location">📍 {job.location?.address}</div>
                  <div className="job-meta">
                    <span>Status: {job.status === 'accepted' ? 'Ready to clean' : 'In Progress'}</span>
                    <span>⭐ +{getCleanerPoints(job.paymentAmount)} points</span>
                  </div>
                  {selectedJob === job._id ? (
                    <div className="upload-form">
                      <input type="file" accept="image/*" onChange={handleImageChange} className="file-input" />
                      {afterImagePreview && <img src={afterImagePreview} alt="Preview" className="preview-image" />}
                      <div className="upload-buttons">
                        <button
                          type="button"
                          onClick={() => handleUploadAfterPhoto(job._id)}
                          className="btn-upload inline-flex items-center justify-center gap-2"
                          disabled={isBusy}
                        >
                          {busyJobId === job._id && busyAction === 'upload' ? (
                            <>
                              <Loader2 size={15} className="animate-spin" />
                              <span>Uploading Photo...</span>
                            </>
                          ) : (
                            <span>Submit for Verification</span>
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
                    <div className="active-buttons">
                      <button
                        type="button"
                        onClick={() => setSelectedJob(job._id)}
                        className="btn-upload-photo"
                        disabled={isBusy}
                      >
                        📸 Upload After-Cleaning Photo
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCancelJob(job._id)}
                        className="btn-cancel-job inline-flex items-center justify-center gap-2"
                        disabled={isBusy}
                      >
                        {busyJobId === job._id && busyAction === 'cancel' ? (
                          <>
                            <Loader2 size={15} className="animate-spin" />
                            <span>Cancelling...</span>
                          </>
                        ) : (
                          <span>Cancel Job</span>
                        )}
                      </button>
                    </div>
                  )}
                </MotionCard>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Waiting Verification */}
      {activeTab === 'waiting' && (
        <div className="section">
          {waitingVerification.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">⏳</div>
              <h3>No jobs waiting for verification</h3>
              <p>Submit after-cleaning photos for verification</p>
            </div>
          ) : (
            <div className="waiting-list">
              {waitingVerification.map((job) => (
                <MotionCard key={job._id} className="waiting-card">
                  <div className="comparison">
                    <div className="before">
                      <img src={job.imageUrl} alt="Before" />
                      <span>Before</span>
                    </div>
                    <div className="after">
                      <img src={job.afterImage} alt="After" />
                      <span>After</span>
                    </div>
                  </div>
                  <div className="waiting-info">
                    <p><strong>Location:</strong> {job.location?.address}</p>
                    <p><strong>Description:</strong> {job.description.substring(0, 100)}</p>
                    <p><strong>You Will Earn:</strong> {formatCurrency(getCleanerAmount(job.paymentAmount))}</p>
                    <p><strong>Points:</strong> ⭐ +{getCleanerPoints(job.paymentAmount)} points</p>
                    <p><strong>Status:</strong> <span className="status-pill waiting_verification">⏳ Awaiting Reporter Approval</span></p>
                  </div>
                </MotionCard>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Completed */}
      {activeTab === 'completed' && (
        <div className="section">
          {completedJobs.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">✅</div>
              <h3>No completed jobs yet</h3>
              <p>Jobs you complete will appear here</p>
            </div>
          ) : (
            <div className="completed-list">
              {completedJobs.map((job) => (
                <MotionCard key={job._id} className="completed-card">
                  <div className="completed-header">
                    <div className="completed-info">
                      <h4>Job Completed</h4>
                      <p>You Earned: {formatCurrency(getCleanerAmount(job.paymentAmount))}</p>
                      <p>Points Earned: ⭐ +{getCleanerPoints(job.paymentAmount)}</p>
                      <p>Completed: {new Date(job.completedAt || job.verifiedAt || job.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div>
                      {job.rating && job.rating > 0 ? (
                        <div>{renderStars(job.rating)}</div>
                      ) : (
                        <span className="not-rated">Pending reporter rating</span>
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

      {/* TanStack Table Matrix */}
      {activeTab === 'history' && (
        <DataTable
          title="Completed Cleanups & Payout Matrix"
          subtitle="Sortable & searchable record of all your completed cleanups"
          data={completedJobs}
          columns={completedColumns}
          searchPlaceholder="Search completed jobs..."
        />
      )}

      {/* Rejected */}
      {activeTab === 'rejected' && (
        <div className="section">
          {rejectedJobs.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">✓</div>
              <h3>No rejected jobs</h3>
              <p>All your submitted jobs have been approved!</p>
            </div>
          ) : (
            <div className="rejected-jobs-list">
              {rejectedJobs.map((job, index) => (
                <MotionCard key={job._id} className="rejected-job-card">
                  <div className="rejected-job-header">
                    <div className="rejected-job-info">
                      <h4>Job #{index + 1} - Rejected by Reporter</h4>
                      <p>Would Have Earned: {formatCurrency(getCleanerAmount(job.paymentAmount))}</p>
                      <p>Points: {getCleanerPoints(job.paymentAmount)} points</p>
                    </div>
                  </div>
                  <div className="rejected-images">
                    <div className="before-image">
                      <img src={job.imageUrl} alt="Before cleaning" />
                      <span>Before Cleaning</span>
                    </div>
                    {job.afterImage && (
                      <div className="after-image">
                        <img src={job.afterImage} alt="After cleaning" />
                        <span>After Cleaning</span>
                      </div>
                    )}
                  </div>
                  <div className="rejected-details">
                    <p><strong>Location:</strong> {job.location?.address}</p>
                    <p><strong>Reported by:</strong> {job.user?.name || 'Unknown'} ({job.user?.email})</p>
                  </div>
                  <div className="rejection-reason-box">
                    <strong>Rejection Reason:</strong> &quot;
                    {job.verificationComment || job.rejectionReason || 'No specific reason provided'}
                    &quot;
                  </div>
                  <button type="button" onClick={() => setActiveTab('available')} className="btn-find-jobs">
                    🔍 Find Other Jobs
                  </button>
                </MotionCard>
              ))}
            </div>
          )}
        </div>
      )}
    </AnimatedPage>
  );
};

export default CleanerDashboard;
