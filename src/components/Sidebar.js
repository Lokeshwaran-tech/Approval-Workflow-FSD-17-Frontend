import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const studentLinks = [
  { icon: '📊', label: 'Dashboard', path: '/student/dashboard' },
  { icon: '➕', label: 'New Application', path: '/student/apply' },
  { icon: '📋', label: 'My Applications', path: '/student/applications' },
];

const coordinatorLinks = [
  { icon: '📊', label: 'Dashboard', path: '/coordinator/dashboard' },
  { icon: '📋', label: 'All Requests', path: '/coordinator/requests' },
  { icon: '📈', label: 'Analytics', path: '/coordinator/analytics' },
  { icon: '✅', label: 'Approved', path: '/coordinator/requests?status=APPROVED' },
  { icon: '❌', label: 'Rejected', path: '/coordinator/requests?status=REJECTED' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const links = user?.role === 'STUDENT' ? studentLinks : coordinatorLinks;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => {
    const basePath = path.split('?')[0];
    return location.pathname === basePath;
  };

  return (
    <div className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand-icon">🎓</div>
        <div className="sidebar-brand-name">InternTrack</div>
      </div>

      <nav className="sidebar-nav">
        {links.map(link => (
          <button
            key={link.path}
            className={`sidebar-nav-item ${isActive(link.path) ? 'active' : ''}`}
            onClick={() => navigate(link.path)}
          >
            <span>{link.icon}</span>
            <span>{link.label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-user">
        <div className="sidebar-user-name">{user?.name}</div>
        <div className="sidebar-user-role">{user?.role === 'STUDENT' ? `🧑‍🎓 ${user?.department || 'Student'}` : '👩‍💼 Coordinator'}</div>
        {user?.rollNumber && <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 2 }}>{user.rollNumber}</div>}
        <button className="sidebar-logout" onClick={handleLogout}>
          <span>🚪</span> Sign out
        </button>
      </div>
    </div>
  );
}
