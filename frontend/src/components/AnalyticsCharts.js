import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
  Filler,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import { motion } from 'framer-motion';
import {
  Sparkles,
  TrendingUp,
  PieChart,
  BarChart3,
  Activity,
  CheckCircle2,
  Coins,
  Award,
} from 'lucide-react';
import { AnimatedNumber } from './MotionPrimitives';
import './AnalyticsCharts.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
  Filler
);

const AnalyticsCharts = ({ stats, monthlyStats = [], recentTransactions = [], reports = [] }) => {
  const calculateDistribution = () => {
    let totalAdminCommission = 0;
    let totalCleanerCash = 0;
    let totalUserPoints = 0;
    let totalCleanerPoints = 0;
    let totalPayments = 0;

    if (recentTransactions && recentTransactions.length > 0) {
      recentTransactions.forEach((transaction) => {
        const paymentAmount = transaction.paymentAmount || 0;
        totalAdminCommission += (paymentAmount * 8) / 100;
        totalCleanerCash += (paymentAmount * 90) / 100;
        totalUserPoints += (paymentAmount * 1) / 100;
        totalCleanerPoints += (paymentAmount * 1) / 100;
        totalPayments += paymentAmount;
      });
    } else if (stats?.totalPayments) {
      totalPayments = stats.totalPayments;
      totalAdminCommission = (totalPayments * 8) / 100;
      totalCleanerCash = (totalPayments * 90) / 100;
      totalUserPoints = (totalPayments * 1) / 100;
      totalCleanerPoints = (totalPayments * 1) / 100;
    }

    return {
      totalAdminCommission,
      totalCleanerCash,
      totalUserPoints,
      totalCleanerPoints,
      totalPayments,
    };
  };

  const distribution = calculateDistribution();

  const getDailyTransactionData = () => {
    const last7Days = [];
    const dailyTotals = new Array(7).fill(0);
    const dailyCounts = new Array(7).fill(0);

    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      last7Days.push(
        date.toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })
      );
    }

    if (recentTransactions && recentTransactions.length > 0) {
      recentTransactions.forEach((transaction) => {
        if (!transaction.completedAt) return;
        const transactionDate = new Date(transaction.completedAt);
        const today = new Date();
        const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        const startOfTxn = new Date(
          transactionDate.getFullYear(),
          transactionDate.getMonth(),
          transactionDate.getDate()
        );
        const diffDays = Math.round((startOfToday - startOfTxn) / (1000 * 60 * 60 * 24));
        if (diffDays >= 0 && diffDays < 7) {
          const index = 6 - diffDays;
          dailyTotals[index] += transaction.paymentAmount || 0;
          dailyCounts[index] += 1;
        }
      });
    }

    return { labels: last7Days, totals: dailyTotals, counts: dailyCounts };
  };

  const dailyData = getDailyTransactionData();

  const wasteCounts = {
    plastic: 0,
    organic: 0,
    electronic: 0,
    hazardous: 0,
    mixed: 0,
    other: 0,
  };

  if (stats?.reportsByType && Array.isArray(stats.reportsByType) && stats.reportsByType.length > 0) {
    stats.reportsByType.forEach((item) => {
      if (item?._id && Object.prototype.hasOwnProperty.call(wasteCounts, item._id)) {
        wasteCounts[item._id] = item.count || 0;
      }
    });
  } else if (Array.isArray(reports) && reports.length > 0) {
    reports.forEach((r) => {
      if (r?.wasteType && Object.prototype.hasOwnProperty.call(wasteCounts, r.wasteType)) {
        wasteCounts[r.wasteType] += 1;
      }
    });
  }

  const severityCounts = { low: 0, medium: 0, high: 0, critical: 0 };
  (reports || []).forEach((r) => {
    if (r?.severity && Object.prototype.hasOwnProperty.call(severityCounts, r.severity)) {
      severityCounts[r.severity] += 1;
    }
  });

  const wasteTypeBarData = {
    labels: ['Plastic', 'Organic', 'Electronic', 'Hazardous', 'Mixed', 'Other'],
    datasets: [
      {
        label: 'Reports Count',
        data: [
          wasteCounts.plastic,
          wasteCounts.organic,
          wasteCounts.electronic,
          wasteCounts.hazardous,
          wasteCounts.mixed,
          wasteCounts.other,
        ],
        backgroundColor: [
          'rgba(45, 212, 191, 0.85)',
          'rgba(16, 185, 129, 0.88)',
          'rgba(163, 230, 53, 0.82)',
          'rgba(248, 113, 113, 0.82)',
          'rgba(251, 191, 36, 0.86)',
          'rgba(52, 211, 153, 0.85)',
        ],
        borderRadius: 10,
        borderSkipped: false,
      },
    ],
  };

  const severityBarData = {
    labels: ['Low', 'Medium', 'High', 'Critical'],
    datasets: [
      {
        label: 'Reports by Severity',
        data: [
          severityCounts.low,
          severityCounts.medium,
          severityCounts.high,
          severityCounts.critical,
        ],
        backgroundColor: [
          'rgba(34, 197, 94, 0.82)',
          'rgba(245, 158, 11, 0.82)',
          'rgba(249, 115, 22, 0.82)',
          'rgba(239, 68, 68, 0.82)',
        ],
        borderRadius: 10,
      },
    ],
  };

  const commissionDistributionData = {
    labels: ['Cleaner Cash (90%)', 'Admin Commission (8%)', 'User Points (1%)', 'Cleaner Points (1%)'],
    datasets: [
      {
        data: [
          distribution.totalCleanerCash,
          distribution.totalAdminCommission,
          distribution.totalUserPoints,
          distribution.totalCleanerPoints,
        ],
        backgroundColor: ['#10b981', '#d4af37', '#2dd4bf', '#a3e635'],
        borderColor: '#0c2219',
        borderWidth: 3,
      },
    ],
  };

  const dailyTransactionData = {
    labels: dailyData.labels,
    datasets: [
      {
        label: 'Transaction Volume (₹)',
        data: dailyData.totals,
        backgroundColor: 'rgba(52, 211, 153, 0.16)',
        borderColor: '#34d399',
        borderWidth: 3,
        tension: 0.4,
        fill: true,
        pointBackgroundColor: '#6ee7b7',
        pointBorderColor: '#052e16',
        pointBorderWidth: 2,
        pointRadius: 5,
      },
    ],
  };

  const dailyCountData = {
    labels: dailyData.labels,
    datasets: [
      {
        label: 'Completed Cleanups',
        data: dailyData.counts,
        backgroundColor: 'rgba(16, 185, 129, 0.16)',
        borderColor: '#10b981',
        borderWidth: 3,
        tension: 0.4,
        fill: true,
        pointBackgroundColor: '#10b981',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 5,
      },
    ],
  };

  const monthlyLabels =
    monthlyStats && monthlyStats.length > 0
      ? [...monthlyStats]
          .reverse()
          .map(
            (m) =>
              `${new Date(m._id.year, m._id.month - 1).toLocaleString('default', {
                month: 'short',
              })} ${m._id.year}`
          )
      : ['Current'];

  const commissionTrendData = {
    labels: monthlyLabels,
    datasets: [
      {
        label: 'Cleaner Cash (90%)',
        data:
          monthlyStats && monthlyStats.length > 0
            ? [...monthlyStats].reverse().map((m) => (m.totalAmount * 90) / 100)
            : [0],
        backgroundColor: 'rgba(16, 185, 129, 0.16)',
        borderColor: '#10b981',
        borderWidth: 3,
        tension: 0.35,
        fill: true,
      },
      {
        label: 'Admin Commission (8%)',
        data:
          monthlyStats && monthlyStats.length > 0
            ? [...monthlyStats].reverse().map((m) => (m.totalAmount * 8) / 100)
            : [0],
        backgroundColor: 'rgba(212, 175, 55, 0.18)',
        borderColor: '#fbbf24',
        borderWidth: 3,
        tension: 0.35,
        fill: true,
      },
    ],
  };

  const baseScaleOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: '#d1fae5',
          font: { size: 11, weight: '600' },
          usePointStyle: true,
          boxWidth: 9,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(6, 20, 15, 0.95)',
        titleColor: '#ecfdf5',
        bodyColor: '#a7f3d0',
        borderColor: 'rgba(110, 231, 183, 0.35)',
        borderWidth: 1,
        padding: 10,
        cornerRadius: 10,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: 'rgba(110, 231, 183, 0.12)' },
        ticks: { color: '#9ec8b5', font: { size: 11 } },
      },
      x: {
        grid: { display: false },
        ticks: { color: '#9ec8b5', font: { size: 11 } },
      },
    },
  };

  const countBarOptions = {
    ...baseScaleOptions,
    scales: {
      ...baseScaleOptions.scales,
      y: {
        ...baseScaleOptions.scales.y,
        suggestedMax: 5,
        ticks: { ...baseScaleOptions.scales.y.ticks, stepSize: 1 },
      },
    },
  };

  const currencyLineOptions = {
    ...baseScaleOptions,
    scales: {
      ...baseScaleOptions.scales,
      y: {
        ...baseScaleOptions.scales.y,
        suggestedMax: 500,
        ticks: {
          color: '#9ec8b5',
          callback: (val) => `₹${Number(val).toLocaleString('en-IN')}`,
        },
      },
    },
  };

  const horizontalBarOptions = {
    ...baseScaleOptions,
    indexAxis: 'y',
    scales: {
      x: {
        beginAtZero: true,
        suggestedMax: 5,
        grid: { color: 'rgba(110, 231, 183, 0.12)' },
        ticks: { color: '#9ec8b5', stepSize: 1 },
      },
      y: {
        grid: { display: false },
        ticks: { color: '#d1fae5', font: { weight: '600' } },
      },
    },
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '64%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#d1fae5',
          font: { size: 11, weight: '600' },
          usePointStyle: true,
          padding: 12,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.9)',
        padding: 10,
        cornerRadius: 10,
      },
    },
  };

  const totalWasteReports = Object.values(wasteCounts).reduce((a, b) => a + b, 0);
  const topWasteEntry = Object.entries(wasteCounts).sort((a, b) => b[1] - a[1])[0];
  const avgCommission = stats?.totalJobs > 0 ? distribution.totalAdminCommission / stats.totalJobs : 0;
  const dailyAvg = dailyData.totals.reduce((a, b) => a + b, 0) / 7;

  return (
    <div className="analytics-container">
      {/* AI Platform Insight Glass Strip */}
      <motion.div
        className="insight-glass-banner"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <div className="insight-glass-icon">
          <Sparkles size={24} />
        </div>
        <div className="insight-glass-body">
          <h4>Platform Telemetry Summary</h4>
          <p>
            {stats?.totalJobs > 0
              ? `Generated ₹${distribution.totalAdminCommission.toLocaleString('en-IN', {
                  maximumFractionDigits: 2,
                })} in platform commission from ${stats.totalJobs} verified cleanup(s). Average commission per job is ₹${avgCommission.toLocaleString(
                  'en-IN',
                  { maximumFractionDigits: 2 }
                )}.`
              : 'Platform is live and awaiting completed cleanups to populate revenue trends.'}
          </p>
        </div>
      </motion.div>

      {/* Primary Charts Grid */}
      <div className="charts-grid">
        <motion.div
          className="chart-glass-card"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.05 }}
          whileHover={{ y: -4 }}
        >
          <div className="chart-glass-header">
            <div className="chart-title-wrap">
              <span className="chart-pill-icon tone-blue">
                <BarChart3 size={16} />
              </span>
              <div>
                <h3>Waste Type Volume</h3>
                <p>Report counts grouped by material category</p>
              </div>
            </div>
            <span className="chart-badge-pill">{totalWasteReports} Total</span>
          </div>
          <div className="chart-canvas-box">
            <Bar data={wasteTypeBarData} options={countBarOptions} />
          </div>
        </motion.div>

        <motion.div
          className="chart-glass-card"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.1 }}
          whileHover={{ y: -4 }}
        >
          <div className="chart-glass-header">
            <div className="chart-title-wrap">
              <span className="chart-pill-icon tone-emerald">
                <PieChart size={16} />
              </span>
              <div>
                <h3>Payout &amp; Commission Split</h3>
                <p>90% Cleaner Cash • 8% Admin • 2% Eco Points</p>
              </div>
            </div>
            <span className="chart-badge-pill">
              ₹{distribution.totalPayments.toLocaleString('en-IN')}
            </span>
          </div>
          <div className="chart-canvas-box doughnut">
            {distribution.totalPayments > 0 ? (
              <Doughnut data={commissionDistributionData} options={doughnutOptions} />
            ) : (
              <div className="no-data-message">No completed payouts yet</div>
            )}
          </div>
        </motion.div>

        <motion.div
          className="chart-glass-card"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.15 }}
          whileHover={{ y: -4 }}
        >
          <div className="chart-glass-header">
            <div className="chart-title-wrap">
              <span className="chart-pill-icon tone-sky">
                <TrendingUp size={16} />
              </span>
              <div>
                <h3>7-Day Transaction Volume</h3>
                <p>Daily verified cleanup escrow settlements (₹)</p>
              </div>
            </div>
            <span className="chart-badge-pill">
              Avg ₹{dailyAvg.toLocaleString('en-IN', { maximumFractionDigits: 2 })}/day
            </span>
          </div>
          <div className="chart-canvas-box">
            <Line data={dailyTransactionData} options={currencyLineOptions} />
          </div>
        </motion.div>

        <motion.div
          className="chart-glass-card"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.2 }}
          whileHover={{ y: -4 }}
        >
          <div className="chart-glass-header">
            <div className="chart-title-wrap">
              <span className="chart-pill-icon tone-violet">
                <Activity size={16} />
              </span>
              <div>
                <h3>Daily Completed Cleanups</h3>
                <p>Number of verified jobs completed per day</p>
              </div>
            </div>
            <span className="chart-badge-pill">
              {dailyData.counts.reduce((a, b) => a + b, 0)} Jobs
            </span>
          </div>
          <div className="chart-canvas-box">
            <Line data={dailyCountData} options={countBarOptions} />
          </div>
        </motion.div>

        <motion.div
          className="chart-glass-card"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.25 }}
          whileHover={{ y: -4 }}
        >
          <div className="chart-glass-header">
            <div className="chart-title-wrap">
              <span className="chart-pill-icon tone-emerald">
                <Coins size={16} />
              </span>
              <div>
                <h3>Monthly Revenue &amp; Payouts</h3>
                <p>Cleaner earnings vs. platform commission over time</p>
              </div>
            </div>
          </div>
          <div className="chart-canvas-box">
            <Line data={commissionTrendData} options={currencyLineOptions} />
          </div>
        </motion.div>

        <motion.div
          className="chart-glass-card"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.3 }}
          whileHover={{ y: -4 }}
        >
          <div className="chart-glass-header">
            <div className="chart-title-wrap">
              <span className="chart-pill-icon tone-amber">
                <Award size={16} />
              </span>
              <div>
                <h3>Severity Distribution</h3>
                <p>Urgency profile across reported waste locations</p>
              </div>
            </div>
          </div>
          <div className="chart-canvas-box">
            <Bar data={severityBarData} options={horizontalBarOptions} />
          </div>
        </motion.div>
      </div>

      {/* Quick Insights Bottom Strip (inspired by reference image) */}
      <motion.div
        className="quick-insights-glass"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.25 }}
      >
        <div className="quick-insights-left">
          <div className="qi-header">
            <span className="qi-bulb">💡</span>
            <h3>Quick Analytics Insights</h3>
          </div>
          <ul className="qi-list">
            <li>
              <CheckCircle2 size={16} className="qi-check" />
              <span>
                Total Verified Cleanups: <strong><AnimatedNumber value={stats?.totalJobs || 0} /></strong> |
                Total Volume: <strong>₹<AnimatedNumber value={distribution.totalPayments} /></strong>
              </span>
            </li>
            <li>
              <CheckCircle2 size={16} className="qi-check" />
              <span>
                Top Waste Category:{' '}
                <strong style={{ textTransform: 'capitalize' }}>
                  {topWasteEntry && topWasteEntry[1] > 0
                    ? `${topWasteEntry[0]} (${topWasteEntry[1]} reports)`
                    : 'No reports yet'}
                </strong>
              </span>
            </li>
            <li>
              <CheckCircle2 size={16} className="qi-check" />
              <span>
                Total Eco Points Distributed:{' '}
                <strong>
                  <AnimatedNumber
                    value={Math.floor(distribution.totalUserPoints + distribution.totalCleanerPoints)}
                  />{' '}
                  pts
                </strong>{' '}
                (1 pt = ₹1 redeemable)
              </span>
            </li>
          </ul>
        </div>
        <div className="quick-insights-spark" aria-hidden="true">
          <div className="spark-bars">
            <span style={{ height: '32%' }} />
            <span style={{ height: '48%' }} />
            <span style={{ height: '42%' }} />
            <span style={{ height: '68%' }} />
            <span style={{ height: '78%' }} />
            <span style={{ height: '94%' }} />
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default AnalyticsCharts;
