import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { getAllRequests, reviewRequest } from '../utils/api';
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
            Rejecting <strong>{request.role}</strong> at <strong>{request.companyName}</strong>
          </p>
          <div className="form-group">
            <label className="form-label">Reason for Rejection *</label>
            <textarea className="form-textarea" placeholder="Provide a clear reason for rejection..." value={reason} onChange={e => setReason(e.target.value)} />
          </div>
        </div>
        <div className="modal-actions">
          <button className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-danger" onClick={() => { if (!reason.trim()) { toast.error('Please provide a rejection reason'); return; } onConfirm(reason); }}>
            Confirm Rejection
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AllRequests() {
  const location = useLocation();
  const queryStatus = new URLSearchParams(location.search).get('status');
  const [filter, setFilter] = useState(queryStatus || 'ALL');
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [processing, setProcessing] = useState('');

  useEffect(() => { fetchRequests(); }, [filter]);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const { data } = await getAllRequests(filter !== 'ALL' ? filter : '');
      setRequests(data);
    } catch (err) {
      toast.error('Failed to load requests');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (req) => {
    setProcessing(req._id);
    try {
      await reviewRequest(req._id, { status: 'APPROVED' });
      toast.success('Application approved!');
      fetchRequests();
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
      fetchRequests();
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
          <h1>All Internship Requests</h1>
          <p>Review and manage student internship applications</p>
        </div>

        <div className="filter-tabs">
          {['ALL', 'PENDING', 'APPROVED', 'REJECTED'].map(f => (
            <button key={f} className={`filter-tab ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
              {f === 'ALL' ? '📋 All' : f === 'PENDING' ? '⏳ Pending' : f === 'APPROVED' ? '✅ Approved' : '❌ Rejected'}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="loading"><div className="spinner"></div></div>
        ) : requests.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📭</div>
            <h3>No {filter !== 'ALL' ? filter.toLowerCase() : ''} requests</h3>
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
                  <span className="request-meta-item">📧 {req.student?.email}</span>
                </div>
                {req.description && <p style={{ marginTop: 10, fontSize: 13, color: '#64748B' }}>{req.description}</p>}
                {req.status === 'REJECTED' && req.rejectionReason && (
                  <div className="rejection-box"><p>❌ {req.rejectionReason}</p></div>
                )}
                {req.status === 'APPROVED' && req.reviewedBy && (
                  <div style={{ marginTop: 12, padding: '12px 16px', background: '#ECFDF5', borderRadius: 10, border: '1px solid #A7F3D0' }}>
                    <p style={{ fontSize: 13, color: '#059669' }}>✅ Approved by {req.reviewedBy.name}</p>
                  </div>
                )}
                {req.status === 'PENDING' && (
                  <div className="request-card-actions">
                    <button className="btn btn-success btn-sm" onClick={() => handleApprove(req)} disabled={processing === req._id}>
                      ✅ Approve
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => setRejectTarget(req)} disabled={processing === req._id}>
                      ❌ Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>

      {rejectTarget && (
        <RejectModal request={rejectTarget} onClose={() => setRejectTarget(null)} onConfirm={handleReject} />
      )}
    </div>
  );
}
