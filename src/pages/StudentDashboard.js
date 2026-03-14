import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import { getMyRequests } from '../utils/api';
import toast from 'react-hot-toast';

const StatusBadge = ({ status }) => {
  const map = {
    PENDING: { cls: 'badge-pending', icon: '⏳', label: 'Pending' },
    APPROVED: { cls: 'badge-approved', icon: '✅', label: 'Approved' },
    REJECTED: { cls: 'badge-rejected', icon: '❌', label: 'Rejected' },
  };
  const s = map[status];
  return <span className={`badge ${s.cls}`}>{s.icon} {s.label}</span>;
};

const TypeBadge = ({ type }) => {
  const map = {
    Remote: 'badge-remote',
    'On-site': 'badge-onsite',
    Hybrid: 'badge-hybrid',
  };
  return <span className={`badge ${map[type] || ''}`}>{type}</span>;
};

export default function StudentDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const { data } = await getMyRequests();
      setRequests(data);
    } catch (err) {
      toast.error('Failed to load your applications');
    } finally {
      setLoading(false);
    }
  };

  const stats = {
    total: requests.length,
    pending: requests.filter(r => r.status === 'PENDING').length,
    approved: requests.filter(r => r.status === 'APPROVED').length,
    rejected: requests.filter(r => r.status === 'REJECTED').length,
  };

  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1>Welcome back, {user?.name?.split(' ')[0]}! 👋</h1>
          <p>Track and manage your internship applications</p>
        </div>

        <div className="stats-grid">
          {[
            { label: 'Total Applications', value: stats.total, icon: '📋' },
            { label: 'Pending Review', value: stats.pending, icon: '⏳' },
            { label: 'Approved', value: stats.approved, icon: '✅' },
            { label: 'Rejected', value: stats.rejected, icon: '❌' },
          ].map(s => (
            <div className="stat-card" key={s.label}>
              <div className="stat-card-icon">{s.icon}</div>
              <div className="stat-card-label">{s.label}</div>
              <div className="stat-card-value">{s.value}</div>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="card-header">
            <h3>Recent Applications</h3>
            <button className="btn btn-primary btn-sm" onClick={() => navigate('/student/apply')}>
              ➕ New Application
            </button>
          </div>
          <div className="card-body">
            {loading ? (
              <div className="loading"><div className="spinner"></div></div>
            ) : requests.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">📭</div>
                <h3>No applications yet</h3>
                <p>Submit your first internship application to get started</p>
                <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => navigate('/student/apply')}>
                  Apply Now
                </button>
              </div>
            ) : (
              <div className="request-list">
                {requests.map(req => (
                  <div className="request-card" key={req._id}>
                    <div className="request-card-header">
                      <div>
                        <div className="request-card-title">{req.role}</div>
                        <div className="request-card-company">🏢 {req.companyName}</div>
                      </div>
                      <StatusBadge status={req.status} />
                    </div>
                    <div className="request-card-meta">
                      <span className="request-meta-item"><TypeBadge type={req.internshipType} /></span>
                      <span className="request-meta-item">📅 {formatDate(req.startDate)} → {formatDate(req.endDate)}</span>
                      {req.stipend > 0 && <span className="request-meta-item">💰 ₹{req.stipend.toLocaleString()}/month</span>}
                      <span className="request-meta-item">🕐 Applied {formatDate(req.createdAt)}</span>
                    </div>
                    {req.status === 'REJECTED' && req.rejectionReason && (
                      <div className="rejection-box">
                        <p>❌ Rejection reason: {req.rejectionReason}</p>
                      </div>
                    )}
                    {req.status === 'APPROVED' && req.reviewedBy && (
                      <div style={{ marginTop: 12, padding: '12px 16px', background: '#ECFDF5', borderRadius: 10, border: '1px solid #A7F3D0' }}>
                        <p style={{ fontSize: 13, color: '#059669' }}>✅ Approved by {req.reviewedBy.name} on {formatDate(req.reviewedAt)}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
