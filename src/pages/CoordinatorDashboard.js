import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import { getStats, getAllRequests, reviewRequest } from '../utils/api';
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

function RejectModal({ request, onClose, onConfirm }) {
  const [reason, setReason] = useState('');
  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <h3>Reject Application</h3>
          <button style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer' }} onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <p style={{ fontSize: 14, color: '#64748B', marginBottom: 16 }}>
            Rejecting <strong>{request.role}</strong> at <strong>{request.companyName}</strong> by <strong>{request.student?.name}</strong>
          </p>
          <div className="form-group">
            <label className="form-label">Reason for Rejection *</label>
            <textarea className="form-textarea" placeholder="Provide a clear reason..." value={reason} onChange={e => setReason(e.target.value)} />
          </div>
        </div>
        <div className="modal-actions">
          <button className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-danger" onClick={() => { if (!reason.trim()) { toast.error('Please provide a rejection reason'); return; } onConfirm(reason); }} >
            Confirm Rejection
          </button>
        </div>
      </div>
    </div>
  );
}

export default function CoordinatorDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0, rejected: 0 });
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [processing, setProcessing] = useState('');

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [statsRes, reqRes] = await Promise.all([getStats(), getAllRequests('PENDING')]);
      setStats(statsRes.data);
      setRequests(reqRes.data);
    } catch (err) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (req) => {
    setProcessing(req._id);
    try {
      await reviewRequest(req._id, { status: 'APPROVED' });
      toast.success(`✅ Approved ${req.student?.name}'s application!`);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to approve');
    } finally {
      setProcessing('');
    }
  };

  const handleReject = async (reason) => {
    setProcessing(rejectTarget._id);
    try {
      await reviewRequest(rejectTarget._id, { status: 'REJECTED', rejectionReason: reason });
      toast.success('Application rejected');
      setRejectTarget(null);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reject');
    } finally {
      setProcessing('');
    }
  };

  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1>Coordinator Dashboard</h1>
          <p>Welcome back, {user?.name} — review pending internship applications</p>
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
            <h3>⏳ Pending Approvals</h3>
            <button className="btn btn-outline btn-sm" onClick={() => navigate('/coordinator/requests')}>
              View All →
            </button>
          </div>
          <div className="card-body">
            {loading ? (
              <div className="loading"><div className="spinner"></div></div>
            ) : requests.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">🎉</div>
                <h3>All caught up!</h3>
                <p>No pending applications to review</p>
              </div>
            ) : (
              <div className="request-list">
                {requests.map(req => (
                  <div className="request-card" key={req._id}>
                    <div className="request-card-header">
                      <div>
                        <div className="request-card-title">{req.role} at {req.companyName}</div>
                        <div className="request-card-company">
                          🧑‍🎓 {req.student?.name}
                          {req.student?.rollNumber && ` · ${req.student.rollNumber}`}
                          {req.student?.department && ` · ${req.student.department}`}
                        </div>
                      </div>
                      <StatusBadge status={req.status} />
                    </div>
                    <div className="request-card-meta">
                      <span className="request-meta-item">🌐 {req.internshipType}</span>
                      <span className="request-meta-item">📅 {formatDate(req.startDate)} → {formatDate(req.endDate)}</span>
                      {req.stipend > 0 && <span className="request-meta-item">💰 ₹{req.stipend.toLocaleString()}/month</span>}
                      <span className="request-meta-item">🕐 {formatDate(req.createdAt)}</span>
                    </div>
                    {req.description && <p style={{ marginTop: 10, fontSize: 13, color: '#64748B' }}>{req.description}</p>}
                    {req.resumeUrl && (
                      <a href={req.resumeUrl} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 10, fontSize: 13, color: '#2563EB' }}>
                        📄 View Resume ↗
                      </a>
                    )}
                    <div className="request-card-actions">
                      <button
                        className="btn btn-success btn-sm"
                        onClick={() => handleApprove(req)}
                        disabled={processing === req._id}
                      >
                        ✅ Approve
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => setRejectTarget(req)}
                        disabled={processing === req._id}
                      >
                        ❌ Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {rejectTarget && (
        <RejectModal
          request={rejectTarget}
          onClose={() => setRejectTarget(null)}
          onConfirm={handleReject}
        />
      )}
    </div>
  );
}
