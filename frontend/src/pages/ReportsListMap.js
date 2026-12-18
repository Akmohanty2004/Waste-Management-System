import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { GoogleMapsProvider } from '../contexts/GoogleMapsContext';
import {
  useWasteReports,
  useActiveJobs,
  useAcceptJobMutation,
} from '../hooks/useWasteQueries';
import { Loader2, RefreshCw } from 'lucide-react';
import Map from '../components/Map';
import DataTable from '../components/DataTable';
import { AnimatedPage, MotionCard } from '../components/MotionPrimitives';
import { ReportsListSkeleton } from '../components/Skeletons';
import { LiveCleanerTrackerMap, CleanerLiveBroadcaster } from '../components/LiveCleanerTracker';
import './ReportsList.css';

const ReportsListContent = () => {
  const [activeTab, setActiveTab] = useState('available');
  const [selectedReport, setSelectedReport] = useState(null);
  const [viewMode, setViewMode] = useState('list');
  const [actionLoading, setActionLoading] = useState(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  const isCleaner = user?.role === 'cleaner';
  const { data: reports = [], isLoading, error, refetch } = useWasteReports(!!user);
  const { data: activeJobs = [] } = useActiveJobs(isCleaner);
  const acceptMutation = useAcceptJobMutation();

  const handleAcceptJob = async (reportId) => {
    setActionLoading(reportId);
    try {
      const data = await acceptMutation.mutateAsync(reportId);
      if (data.success) {
        alert(data.message);
      }
    } catch (err) {
      alert('Error: ' + (err.response?.data?.message || 'Failed to accept job'));
    } finally {
      setActionLoading(null);
    }
  };

  const handleCompleteJob = () => {
    navigate('/dashboard');
  };

  const tableColumns = useMemo(
    () => [
      {
        accessorKey: 'wasteType',
        header: 'Type',
        cell: (i) => <strong style={{ textTransform: 'capitalize' }}>{i.getValue()}</strong>,
      },
      {
        accessorKey: 'description',
        header: 'Description',
        cell: (i) => (i.getValue() || '').slice(0, 50),
      },
      {
        id: 'location',
        accessorFn: (row) => row.location?.address || 'Coordinates',
        header: 'Location',
      },
      {
        accessorKey: 'severity',
        header: 'Severity',
        cell: (i) => <span className={`severity-${i.getValue()}`}>{i.getValue()}</span>,
      },
      {
        accessorKey: 'paymentAmount',
        header: 'Reward',
        cell: (i) => <strong>₹{i.getValue()}</strong>,
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: (i) => <span className={`status-pill ${i.getValue()}`}>{i.getValue()}</span>,
      },
    ],
    []
  );

  const currentData = activeTab === 'available' ? reports : activeJobs;

  if (isLoading) return <ReportsListSkeleton />;

  if (error) {
    return (
      <div className="error-container">
        <h3>Error loading reports</h3>
        <p>{error.response?.data?.message || 'Failed to fetch reports'}</p>
        <button type="button" onClick={() => refetch()}>Try Again</button>
      </div>
    );
  }

  return (
    <AnimatedPage className="reports-container">
      <div className="reports-header glass-panel">
        <div>
          <h2>{user?.role === 'user' ? 'My Waste Reports' : 'Waste Cleaning Jobs'}</h2>
          <p className="reports-subtitle">
            Switch seamlessly between Card List, Interactive Map, and TanStack Matrix views
          </p>
        </div>

        <div className="reports-header-actions">
          {isCleaner && (
            <div className="wallet-badge">💰 Wallet: ₹{user?.walletBalance || 0}</div>
          )}
          <div className="view-toggle">
            <button
              type="button"
              className={viewMode === 'list' ? 'active' : ''}
              onClick={() => setViewMode('list')}
            >
              📋 Cards ({currentData.length})
            </button>
            <button
              type="button"
              className={viewMode === 'table' ? 'active' : ''}
              onClick={() => setViewMode('table')}
            >
              📑 Matrix
            </button>
            <button
              type="button"
              className={viewMode === 'map' ? 'active' : ''}
              onClick={() => setViewMode('map')}
            >
              🗺️ Map ({currentData.length})
            </button>
          </div>
        </div>
      </div>

      {isCleaner && (
        <div className="mb-4">
          <CleanerLiveBroadcaster activeJobsCount={activeJobs.length} />
        </div>
      )}

      {isCleaner && (
        <div className="tabs">
          <button
            type="button"
            className={activeTab === 'available' ? 'tab-active' : 'tab'}
            onClick={() => setActiveTab('available')}
          >
            Available Jobs ({reports.filter((r) => r.status === 'pending').length})
          </button>
          <button
            type="button"
            className={activeTab === 'active' ? 'tab-active' : 'tab'}
            onClick={() => setActiveTab('active')}
          >
            My Active Jobs ({activeJobs.length})
          </button>
        </div>
      )}

      {viewMode === 'table' && (
        <DataTable
          title={user?.role === 'user' ? 'My Reports Matrix' : 'Cleaning Jobs Matrix'}
          subtitle="Sortable & searchable live waste reports"
          data={currentData}
          columns={tableColumns}
          searchPlaceholder="Filter by type, location, or description..."
        />
      )}

      {viewMode === 'map' && (
        <div className="map-view glass-panel" style={{ padding: '1rem' }}>
          {currentData.length === 0 ? (
            <div className="no-reports">
              <h3>No locations to display</h3>
              <p>Reports with coordinates will appear on the map.</p>
            </div>
          ) : (
            <>
              <Map
                reports={currentData}
                onMarkerClick={(report) => setSelectedReport(report)}
                selectedReport={selectedReport}
              />
              {selectedReport && (
                <div className="selected-report-details">
                  <h3>Selected Report</h3>
                  <p><strong>Description:</strong> {selectedReport.description}</p>
                  <p><strong>Reward:</strong> ₹{selectedReport.paymentAmount}</p>
                  <p><strong>Status:</strong> {selectedReport.status}</p>
                  {isCleaner && selectedReport.status === 'pending' && (
                    <button
                      type="button"
                      onClick={() => handleAcceptJob(selectedReport._id)}
                      className="btn-accept inline-flex items-center justify-center gap-2"
                      disabled={actionLoading === selectedReport._id}
                    >
                      {actionLoading === selectedReport._id ? (
                        <>
                          <Loader2 size={15} className="animate-spin" />
                          <span>Accepting...</span>
                        </>
                      ) : (
                        <span>Accept Job</span>
                      )}
                    </button>
                  )}
                  {isCleaner &&
                    (selectedReport.status === 'accepted' || selectedReport.status === 'in-progress') && (
                      <button type="button" onClick={handleCompleteJob} className="btn-complete">
                        Upload After-Photo on Dashboard
                      </button>
                    )}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {viewMode === 'list' && (
        <>
          {currentData.length === 0 ? (
            <div className="no-reports">
              <div className="no-reports-icon">🗑️</div>
              <h3>No jobs found</h3>
              <p>
                {user?.role === 'user'
                  ? 'Start by reporting a waste area!'
                  : 'No pending waste reports available. Check back later.'}
              </p>
              {isCleaner && (
                <button type="button" onClick={() => refetch()} className="refresh-btn inline-flex items-center gap-2">
                  <RefreshCw size={15} />
                  <span>Refresh Jobs</span>
                </button>
              )}
            </div>
          ) : (
            <div className="reports-grid">
              {currentData.map((report) => (
                <MotionCard key={report._id} className={`report-card status-${report.status}`}>
                  <div className="report-image-container">
                    <img src={report.imageUrl} alt="Waste area" className="report-image" />
                    <div className="report-badges">
                      <span className={`status-${report.status}`}>
                        {report.status === 'pending'
                          ? '💰 Available'
                          : report.status === 'accepted'
                          ? '✓ Accepted'
                          : report.status === 'in-progress'
                          ? '🔄 In Progress'
                          : report.status === 'completed'
                          ? '✅ Completed'
                          : report.status}
                      </span>
                    </div>
                  </div>

                  <div className="report-content">
                    <div className="payment-amount">
                      💰 Reward: <strong>₹{report.paymentAmount}</strong>
                    </div>

                    <p className="report-description">{report.description}</p>

                    <div className="report-details">
                      <div className="detail-item">
                        <span className="detail-label">📍 Location:</span>
                        <span className="detail-value">
                          {report.location?.address ||
                            (report.location?.lat != null
                              ? `${report.location.lat.toFixed(4)}, ${report.location.lng.toFixed(4)}`
                              : 'Location pending')}
                        </span>
                      </div>

                      <div className="detail-item">
                        <span className="detail-label">🗑️ Type:</span>
                        <span className="detail-value" style={{ textTransform: 'capitalize' }}>
                          {report.wasteType}
                        </span>
                      </div>

                      <div className="detail-item">
                        <span className="detail-label">⚠️ Severity:</span>
                        <span className={`severity-${report.severity}`}>{report.severity}</span>
                      </div>

                      <div className="detail-item">
                        <span className="detail-label">👤 Reported by:</span>
                        <span className="detail-value">{report.user?.name || 'Unknown'}</span>
                      </div>
                    </div>

                    {isCleaner && activeTab === 'available' && report.status === 'pending' && (
                      <button
                        type="button"
                        onClick={() => handleAcceptJob(report._id)}
                        className="btn-accept inline-flex items-center justify-center gap-2"
                        disabled={actionLoading === report._id}
                      >
                        {actionLoading === report._id ? (
                          <>
                            <Loader2 size={15} className="animate-spin" />
                            <span>Accepting Job...</span>
                          </>
                        ) : (
                          <span>Accept Job (₹{report.paymentAmount})</span>
                        )}
                      </button>
                    )}

                    {!isCleaner &&
                      report.acceptedBy &&
                      ['accepted', 'in-progress', 'waiting_verification'].includes(report.status) && (
                        <LiveCleanerTrackerMap report={report} onManualRefresh={refetch} />
                      )}

                    {isCleaner &&
                      activeTab === 'active' &&
                      (report.status === 'accepted' || report.status === 'in-progress') && (
                        <button type="button" onClick={handleCompleteJob} className="btn-complete">
                          📸 Upload After-Photo (Earn ₹
                          {report.cleanerAmount ?? Math.round(report.paymentAmount * 0.9)})
                        </button>
                      )}
                  </div>
                </MotionCard>
              ))}
            </div>
          )}
        </>
      )}
    </AnimatedPage>
  );
};

const ReportsList = () => (
  <GoogleMapsProvider>
    <ReportsListContent />
  </GoogleMapsProvider>
);

export default ReportsList;
