import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useQueryClient } from '@tanstack/react-query';
import {
  FileText,
  CheckCircle2,
  IndianRupee,
  RefreshCw,
  Crown,
  Users,
  Sparkles,
  Scale,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import {
  useAdminCommissionStats,
  useAdminUsers,
  useAdminReports,
} from '../hooks/useWasteQueries';
import AnalyticsCharts from '../components/AnalyticsCharts';
import CleanupFunnel from '../components/CleanupFunnel';
import DataTable from '../components/DataTable';
import AIChatbot from '../components/AIChatbot';
import { AnimatedPage, MotionCard, AnimatedNumber } from '../components/MotionPrimitives';
import { DashboardSkeleton } from '../components/Skeletons';
import './Dashboard.css';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('commission');
  const isAdmin = user?.role === 'admin';

  const {
    data: stats,
    isLoading: statsLoading,
    isFetching: statsFetching,
    refetch: refetchStats,
  } = useAdminCommissionStats(isAdmin);
  const { data: users = [], isLoading: usersLoading, refetch: refetchUsers } = useAdminUsers(isAdmin);
  const {
    data: reports = [],
    isLoading: reportsLoading,
    refetch: refetchReports,
  } = useAdminReports(isAdmin);

  const cleaners = useMemo(() => users.filter((u) => u.role === 'cleaner'), [users]);

  const handleRefresh = () => {
    refetchStats();
    refetchUsers();
    refetchReports();
  };

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount || 0);

  const distribution = useMemo(() => {
    const txs = stats?.recentTransactions || [];
    let totalAdminCommission = 0;
    let totalCleanerCash = 0;
    let totalUserPoints = 0;
    let totalCleanerPoints = 0;

    txs.forEach((transaction) => {
      const paymentAmount = transaction.paymentAmount || 0;
      totalAdminCommission += (paymentAmount * 8) / 100;
      totalCleanerCash += (paymentAmount * 90) / 100;
      totalUserPoints += (paymentAmount * 1) / 100;
      totalCleanerPoints += (paymentAmount * 1) / 100;
    });

    return {
      totalAdminCommission,
      totalCleanerCash,
      totalUserPoints,
      totalCleanerPoints,
    };
  }, [stats]);

  const funnelStages = useMemo(() => {
    const total = reports.length;
    const pending = reports.filter((r) => r.status === 'pending' && r.verificationStatus !== 'rejected').length;
    const accepted = reports.filter((r) => r.status === 'accepted' || r.status === 'in-progress').length;
    const waiting = reports.filter((r) => r.status === 'waiting_verification').length;
    const completed = reports.filter((r) => r.status === 'completed').length;
    const rated = reports.filter((r) => (r.rating || 0) > 0).length;

    return [
      { key: 'reported', label: 'Reported', count: total, sublabel: '100% intake', tone: 'blue' },
      { key: 'pending', label: 'Available', count: pending, sublabel: 'Open queue', tone: 'sky' },
      { key: 'accepted', label: 'In Progress', count: accepted, sublabel: 'Cleaner assigned', tone: 'amber' },
      { key: 'verification', label: 'Awaiting Proof', count: waiting, sublabel: 'After photo', tone: 'violet' },
      { key: 'completed', label: 'Verified', count: completed, sublabel: 'Escrow settled', tone: 'emerald' },
      { key: 'settled', label: 'Rated Jobs', count: rated, sublabel: 'Quality scored', tone: 'teal' },
    ];
  }, [reports]);

  const wasteTypeCounts = useMemo(() => {
    const counts = { plastic: 0, organic: 0, electronic: 0, hazardous: 0, mixed: 0, other: 0 };
    if (stats?.reportsByType?.length) {
      stats.reportsByType.forEach((item) => {
        if (item?._id && Object.prototype.hasOwnProperty.call(counts, item._id)) {
          counts[item._id] = item.count || 0;
        }
      });
    } else {
      reports.forEach((r) => {
        if (r?.wasteType && Object.prototype.hasOwnProperty.call(counts, r.wasteType)) {
          counts[r.wasteType] += 1;
        }
      });
    }
    return counts;
  }, [stats, reports]);

  const completionPct = useMemo(() => {
    if (!reports.length) return 0;
    const done = reports.filter((r) => r.status === 'completed').length;
    return Math.round((done / reports.length) * 100);
  }, [reports]);

  const reportColumns = useMemo(
    () => [
      {
        accessorKey: 'wasteType',
        header: 'Type',
        cell: (info) => (
          <strong style={{ textTransform: 'capitalize' }}>{info.getValue() || 'mixed'}</strong>
        ),
      },
      {
        accessorKey: 'description',
        header: 'Description',
        cell: (info) => (
          <span title={info.getValue()}>
            {(info.getValue() || '').slice(0, 42)}
            {(info.getValue() || '').length > 42 ? '…' : ''}
          </span>
        ),
      },
      {
        id: 'reporter',
        accessorFn: (row) => row.user?.name || 'Unknown',
        header: 'Reporter',
      },
      {
        id: 'cleaner',
        accessorFn: (row) => row.acceptedBy?.name || 'Unassigned',
        header: 'Cleaner',
      },
      {
        accessorKey: 'paymentAmount',
        header: 'Amount',
        cell: (info) => <strong>{formatCurrency(info.getValue())}</strong>,
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: (info) => {
          const val = info.getValue();
          return <span className={`status-pill ${val}`}>{val}</span>;
        },
      },
      {
        id: 'createdAt',
        accessorFn: (row) => new Date(row.createdAt).toLocaleDateString('en-IN'),
        header: 'Date',
      },
    ],
    []
  );

  const userColumns = useMemo(
    () => [
      { accessorKey: 'name', header: 'Name', cell: (i) => <strong>{i.getValue()}</strong> },
      { accessorKey: 'email', header: 'Email' },
      {
        accessorKey: 'role',
        header: 'Role',
        cell: (i) => <span className="status-pill accepted" style={{ textTransform: 'capitalize' }}>{i.getValue()}</span>,
      },
      {
        accessorKey: 'walletBalance',
        header: 'Wallet',
        cell: (i) => formatCurrency(i.getValue()),
      },
      {
        accessorKey: 'points',
        header: 'Points',
        cell: (i) => `⭐ ${i.getValue() || 0}`,
      },
      {
        accessorKey: 'completedJobs',
        header: 'Jobs Done',
        cell: (i) => i.getValue() || 0,
      },
    ],
    []
  );

  const transactionColumns = useMemo(
    () => [
      {
        id: 'reporter',
        accessorFn: (row) => row.user?.name || 'Unknown',
        header: 'Reported By',
      },
      {
        id: 'cleaner',
        accessorFn: (row) => row.acceptedBy?.name || 'Unknown',
        header: 'Cleaned By',
      },
      {
        accessorKey: 'paymentAmount',
        header: 'Gross Amount',
        cell: (i) => <strong>{formatCurrency(i.getValue())}</strong>,
      },
      {
        id: 'adminFee',
        accessorFn: (row) => (row.paymentAmount || 0) * 0.08,
        header: 'Admin (8%)',
        cell: (i) => <span style={{ color: '#2563eb', fontWeight: 700 }}>{formatCurrency(i.getValue())}</span>,
      },
      {
        id: 'cleanerCash',
        accessorFn: (row) => (row.paymentAmount || 0) * 0.9,
        header: 'Cleaner (90%)',
        cell: (i) => <span style={{ color: '#059669', fontWeight: 700 }}>{formatCurrency(i.getValue())}</span>,
      },
      {
        id: 'completedAt',
        accessorFn: (row) =>
          row.completedAt ? new Date(row.completedAt).toLocaleDateString('en-IN') : '—',
        header: 'Settled On',
      },
    ],
    []
  );

  if (!isAdmin) {
    return (
      <div className="dashboard-container">
        <div className="message-banner error">
          Access denied. You don&apos;t have permission to view this page.
        </div>
      </div>
    );
  }

  const loading = statsLoading || usersLoading || reportsLoading;
  if (loading) {
    return <DashboardSkeleton />;
  }

  const ringRadius = 40;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (completionPct / 100) * ringCircumference;

  return (
    <AnimatedPage className="dashboard-container admin-dashboard">
      {/* Hero Banner */}
      <motion.div
        className="glass-hero-banner ring-1 ring-white/95 backdrop-blur-2xl shadow-glass"
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <div
          className="hero-bg-art"
          style={{ backgroundImage: 'url(/images/dashboard-header-skyline.jpg)' }}
          aria-hidden="true"
        />
        <div className="hero-left">
          <div className="hero-emblem">
            <Crown size={25} />
          </div>
          <div className="hero-title-wrap">
            <h1>Executive Cleanup Analytics &amp; Funnel</h1>
            <p>
              Welcome, {user?.name || 'Admin'} • Real-time MongoDB telemetry &amp; 8% commission ledger
            </p>
          </div>
        </div>

        <div className="hero-right">
          <motion.button
            type="button"
            onClick={handleRefresh}
            className="hero-action-pill"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.96 }}
          >
            <RefreshCw size={15} className={statsFetching ? 'spin' : ''} />
            <span>{statsFetching ? 'Syncing...' : 'Refresh Data'}</span>
          </motion.button>
          <button
            type="button"
            onClick={() => {
              queryClient.clear();
              logout();
              navigate('/', { replace: true });
            }}
            className="hero-action-pill"
          >
            Logout
          </button>
        </div>
      </motion.div>

      {/* 4 Top Colored Glass KPI Cards */}
      <div className="kpi-grid-4">
        <MotionCard className="kpi-glass-card tone-blue ring-1 ring-white/95 backdrop-blur-xl shadow-glass hover:shadow-glass-lg" delay={0.04} onClick={() => setActiveTab('reports')}>
          <div className="kpi-icon-orb">
            <FileText size={23} />
          </div>
          <div className="kpi-body">
            <span className="kpi-label">Total Reports</span>
            <p className="kpi-value">
              <AnimatedNumber value={reports.length} />
            </p>
            <span className="kpi-sub">Active platform submissions</span>
          </div>
        </MotionCard>

        <MotionCard className="kpi-glass-card tone-emerald ring-1 ring-white/95 backdrop-blur-xl shadow-glass hover:shadow-glass-lg" delay={0.08} onClick={() => setActiveTab('transactions')}>
          <div className="kpi-icon-orb">
            <CheckCircle2 size={23} />
          </div>
          <div className="kpi-body">
            <span className="kpi-label">Total Jobs Verified</span>
            <p className="kpi-value">
              <AnimatedNumber value={stats?.totalJobs || 0} />
            </p>
            <span className="kpi-sub">{completionPct}% cleanup completion</span>
          </div>
        </MotionCard>

        <MotionCard className="kpi-glass-card tone-violet ring-1 ring-white/95 backdrop-blur-xl shadow-glass hover:shadow-glass-lg" delay={0.12} onClick={() => setActiveTab('users')}>
          <div className="kpi-icon-orb">
            <Users size={23} />
          </div>
          <div className="kpi-body">
            <span className="kpi-label">Platform Users</span>
            <p className="kpi-value">
              <AnimatedNumber value={users.length} />
            </p>
            <span className="kpi-sub">{cleaners.length} registered cleaners</span>
          </div>
        </MotionCard>

        <MotionCard className="kpi-glass-card tone-amber ring-1 ring-white/95 backdrop-blur-xl shadow-glass hover:shadow-glass-lg" delay={0.16} onClick={() => setActiveTab('commission')}>
          <div className="kpi-icon-orb">
            <IndianRupee size={23} />
          </div>
          <div className="kpi-body">
            <span className="kpi-label">Total Commission Collected</span>
            <p className="kpi-value">
              ₹<AnimatedNumber value={distribution.totalAdminCommission} decimals={distribution.totalAdminCommission % 1 === 0 ? 0 : 2} />
            </p>
            <span className="kpi-sub">
              Processed: {formatCurrency(stats?.totalPayments || 0)}
            </span>
          </div>
        </MotionCard>
      </div>

      {/* Conversion Funnel */}
      <CleanupFunnel stages={funnelStages} />

      {/* Dual Category Utilization & Top Cleaners Overview */}
      <div className="dual-analytics-grid">
        <motion.div
          className="glass-subcard"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, delay: 0.12 }}
        >
          <div className="subcard-head">
            <div>
              <h3>
                <Scale size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                Waste Category Utilization
              </h3>
              <p>Live distribution across all 6 waste material categories</p>
            </div>
          </div>
          <div className="utilization-flex">
            <div className="radial-ring-box">
              <svg width="108" height="108" viewBox="0 0 108 108">
                <circle
                  cx="54"
                  cy="54"
                  r={ringRadius}
                  fill="none"
                  stroke="rgba(203, 213, 225, 0.5)"
                  strokeWidth="10"
                />
                <circle
                  cx="54"
                  cy="54"
                  r={ringRadius}
                  fill="none"
                  stroke="url(#cleanGrad)"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  transform="rotate(-90 54 54)"
                />
                <defs>
                  <linearGradient id="cleanGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#2563eb" />
                    <stop offset="100%" stopColor="#10b981" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="radial-ring-center">
                <strong>{completionPct}%</strong>
                <span>Verified</span>
              </div>
            </div>

            <div className="category-chips-grid">
              <div className="cat-glass-chip c-blue">
                <span>Plastic</span>
                <strong>{wasteTypeCounts.plastic}</strong>
              </div>
              <div className="cat-glass-chip c-emerald">
                <span>Organic</span>
                <strong>{wasteTypeCounts.organic}</strong>
              </div>
              <div className="cat-glass-chip c-violet">
                <span>Electronic</span>
                <strong>{wasteTypeCounts.electronic}</strong>
              </div>
              <div className="cat-glass-chip c-rose">
                <span>Hazardous</span>
                <strong>{wasteTypeCounts.hazardous}</strong>
              </div>
              <div className="cat-glass-chip c-amber">
                <span>Mixed</span>
                <strong>{wasteTypeCounts.mixed}</strong>
              </div>
              <div className="cat-glass-chip c-sky">
                <span>Other</span>
                <strong>{wasteTypeCounts.other}</strong>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          className="glass-subcard"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, delay: 0.18 }}
        >
          <div className="subcard-head">
            <div>
              <h3>
                <Sparkles size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                Financial &amp; Cleaner Snapshot
              </h3>
              <p>Instant commission split &amp; cleaner leaderboard summary</p>
            </div>
          </div>
          <div className="category-chips-grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
            <div className="cat-glass-chip c-emerald">
              <span>Cleaner Cash (90%)</span>
              <strong>{formatCurrency(distribution.totalCleanerCash)}</strong>
            </div>
            <div className="cat-glass-chip c-blue">
              <span>Admin Fee (8%)</span>
              <strong>{formatCurrency(distribution.totalAdminCommission)}</strong>
            </div>
            <div className="cat-glass-chip c-amber">
              <span>User Points (1%)</span>
              <strong>{Math.floor(distribution.totalUserPoints)} pts</strong>
            </div>
            <div className="cat-glass-chip c-violet">
              <span>Cleaner Points (1%)</span>
              <strong>{Math.floor(distribution.totalCleanerPoints)} pts</strong>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Navigation Tabs */}
      <div className="dashboard-tabs">
        <button
          type="button"
          className={activeTab === 'commission' ? 'tab-active' : 'tab'}
          onClick={() => setActiveTab('commission')}
        >
          📊 Analytics &amp; Graphs
        </button>
        <button
          type="button"
          className={activeTab === 'reports' ? 'tab-active' : 'tab'}
          onClick={() => setActiveTab('reports')}
        >
          📝 All Reports ({reports.length})
        </button>
        <button
          type="button"
          className={activeTab === 'transactions' ? 'tab-active' : 'tab'}
          onClick={() => setActiveTab('transactions')}
        >
          💳 Transactions ({stats?.recentTransactions?.length || 0})
        </button>
        <button
          type="button"
          className={activeTab === 'users' ? 'tab-active' : 'tab'}
          onClick={() => setActiveTab('users')}
        >
          👥 Users &amp; Cleaners ({users.length})
        </button>
        <button
          type="button"
          className={activeTab === 'monthly' ? 'tab-active' : 'tab'}
          onClick={() => setActiveTab('monthly')}
        >
          📅 Monthly Breakdown
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'commission' && (
        <AnalyticsCharts
          stats={{
            ...stats,
            totalAdminCommission: distribution.totalAdminCommission,
            totalCleanerCash: distribution.totalCleanerCash,
            totalUserPoints: distribution.totalUserPoints,
            totalCleanerPoints: distribution.totalCleanerPoints,
          }}
          monthlyStats={stats?.monthlyStats || []}
          recentTransactions={stats?.recentTransactions || []}
          reports={reports}
        />
      )}

      {activeTab === 'reports' && (
        <DataTable
          title="Waste Reports Matrix"
          subtitle="Searchable, sortable & paginated live waste reports stored in MongoDB"
          data={reports}
          columns={reportColumns}
          searchPlaceholder="Search waste reports..."
          filterAccessor="status"
          filterOptions={[
            { value: 'pending', label: 'Pending' },
            { value: 'accepted', label: 'Accepted' },
            { value: 'waiting_verification', label: 'Awaiting Verification' },
            { value: 'completed', label: 'Completed' },
          ]}
          emptyMessage="No waste reports yet."
        />
      )}

      {activeTab === 'transactions' && (
        <DataTable
          title="Verified Escrow Settlements"
          subtitle="Completed cleanup payouts reconciled with 8% admin commission"
          data={stats?.recentTransactions || []}
          columns={transactionColumns}
          searchPlaceholder="Search transactions..."
          emptyMessage="No completed transactions yet."
        />
      )}

      {activeTab === 'users' && (
        <DataTable
          title="Users & Cleaners Directory"
          subtitle="All platform accounts, wallet balances, and earned eco points"
          data={users}
          columns={userColumns}
          searchPlaceholder="Search users or cleaners..."
          filterAccessor="role"
          filterOptions={[
            { value: 'user', label: 'Reporters (User)' },
            { value: 'cleaner', label: 'Cleaners' },
            { value: 'admin', label: 'Admins' },
          ]}
          emptyMessage="No users registered."
        />
      )}

      {activeTab === 'monthly' && (
        <div className="section">
          {!stats?.monthlyStats || stats.monthlyStats.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📅</div>
              <h3>No monthly data yet</h3>
              <p>Monthly breakdowns appear once jobs are completed.</p>
            </div>
          ) : (
            <div className="jobs-grid">
              {stats.monthlyStats.map((month) => {
                const totalAdminCommission = (month.totalAmount * 8) / 100;
                const totalCleanerCash = (month.totalAmount * 90) / 100;
                return (
                  <MotionCard key={`${month._id.year}-${month._id.month}`} className="job-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h3 style={{ margin: 0, color: '#0f172a' }}>
                        {new Date(month._id.year, month._id.month - 1).toLocaleString('default', {
                          month: 'long',
                        })}{' '}
                        {month._id.year}
                      </h3>
                      <span className="status-pill completed">{month.totalJobs} Jobs</span>
                    </div>
                    <p><strong>Total Processed:</strong> {formatCurrency(month.totalAmount)}</p>
                    <p><strong>Admin Commission (8%):</strong> {formatCurrency(totalAdminCommission)}</p>
                    <p><strong>Cleaner Cash (90%):</strong> {formatCurrency(totalCleanerCash)}</p>
                  </MotionCard>
                );
              })}
            </div>
          )}
        </div>
      )}

      <AIChatbot stats={stats} users={users} cleaners={cleaners} reports={reports} />
    </AnimatedPage>
  );
};

export default AdminDashboard;
