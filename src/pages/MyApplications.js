import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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

export default function MyApplications() {
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');

  useEffect(() => { fetchRequests(); }, []);

  const fetchRequests = async () => {
    try {
      const { data } = await getMyRequests();
      setRequests(data);
    } catch (err) {
      toast.error('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  const filtered = filter === 'ALL' ? requests : requests.filter(r => r.status === filter);
  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1>My Applications</h1>
            <p>All your internship applications in one place</p>
          </div>
          <button className="btn btn-primary" onClick={() => navigate('/student/apply')}>➕ New Application</button>
        </div>

        <div className="filter-tabs">
          {['ALL', 'PENDING', 'APPROVED', 'REJECTED'].map(f => (
            <button key={f} className={`filter-tab ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
              {f === 'ALL' ? '📋 All' : f === 'PENDING' ? '⏳ Pending' : f === 'APPROVED' ? '✅ Approved' : '❌ Rejected'}
              <span style={{ marginLeft: 6, background: 'rgba(0,0,0,0.1)', borderRadius: 100, padding: '1px 8px', fontSize: 11 }}>
                {f === 'ALL' ? requests.length : requests.filter(r => r.status === f).length}
              </span>
            </button>
          ))}
        </div>

        {loading ? (
          <div className="loading"><div className="spinner"></div></div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📭</div>
            <h3>No {filter !== 'ALL' ? filter.toLowerCase() : ''} applications</h3>
            <p>Submit your first internship application to get started</p>
          </div>
        ) : (
          <div className="request-list">
            {filtered.map(req => (
              <div className="request-card" key={req._id}>
                <div className="request-card-header">
                  <div>
                    <div className="request-card-title">{req.role}</div>
                    <div className="request-card-company">🏢 {req.companyName}</div>
                  </div>
                  <StatusBadge status={req.status} />
                </div>
                <div className="request-card-meta">
                  <span className="request-meta-item">🌐 {req.internshipType}</span>
                  <span className="request-meta-item">📅 {formatDate(req.startDate)} → {formatDate(req.endDate)}</span>
                  {req.stipend > 0 && <span className="request-meta-item">💰 ₹{req.stipend.toLocaleString()}/month</span>}
                </div>
                {req.description && <p style={{ marginTop: 12, fontSize: 13, color: '#64748B' }}>{req.description}</p>}
                {req.status === 'REJECTED' && req.rejectionReason && (
                  <div className="rejection-box"><p>❌ {req.rejectionReason}</p></div>
                )}
                {req.status === 'APPROVED' && req.reviewedBy && (
                  <div style={{ marginTop: 12, padding: '12px 16px', background: '#ECFDF5', borderRadius: 10, border: '1px solid #A7F3D0' }}>
                    <p style={{ fontSize: 13, color: '#059669' }}>✅ Approved by {req.reviewedBy.name} on {formatDate(req.reviewedAt)}</p>
                  </div>
                )}
                {req.resumeUrl && (
                  <div style={{ marginTop: 12 }}>
                    <a href={req.resumeUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">
                      📄 View Resume
                    </a>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
