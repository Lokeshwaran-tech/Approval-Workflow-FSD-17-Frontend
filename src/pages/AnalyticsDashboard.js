import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import { getAllRequests } from '../utils/api';
import toast from 'react-hot-toast';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from 'recharts';

const COLORS = ['#F59E0B', '#10B981', '#EF4444'];
const STATUS_COLORS = { 'PENDING': '#F59E0B', 'APPROVED': '#10B981', 'REJECTED': '#EF4444' };

export default function AnalyticsDashboard() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filters state
  const [filterDept, setFilterDept] = useState('ALL');
  const [filterType, setFilterType] = useState('ALL');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const { data } = await getAllRequests();
      setRequests(data);
    } catch (err) {
      toast.error('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  // Departments for filter dropdown
  const departments = useMemo(() => {
    const depts = new Set(requests.map(r => r.student?.department).filter(Boolean));
    return ['ALL', ...Array.from(depts)];
  }, [requests]);

  // Apply filters
  const filteredRequests = useMemo(() => {
    return requests.filter(req => {
      const matchDept = filterDept === 'ALL' || req.student?.department === filterDept;
      const matchType = filterType === 'ALL' || req.internshipType === filterType;
      
      let matchDate = true;
      if (dateRange.start) {
        matchDate = matchDate && new Date(req.createdAt) >= new Date(dateRange.start);
      }
      if (dateRange.end) {
        matchDate = matchDate && new Date(req.createdAt) <= new Date(dateRange.end);
      }
      
      return matchDept && matchType && matchDate;
    });
  }, [requests, filterDept, filterType, dateRange]);

  // Derived metrics
  const stats = useMemo(() => {
    const s = { total: filteredRequests.length, pending: 0, approved: 0, rejected: 0, totalStipend: 0 };
    filteredRequests.forEach(req => {
      if (req.status === 'PENDING') s.pending++;
      if (req.status === 'APPROVED') {
        s.approved++;
        s.totalStipend += (req.stipend || 0);
      }
      if (req.status === 'REJECTED') s.rejected++;
    });
    return s;
  }, [filteredRequests]);

  // Chart 1: Status Distribution Data
  const statusData = [
    { name: 'Pending', value: stats.pending, fill: STATUS_COLORS.PENDING },
    { name: 'Approved', value: stats.approved, fill: STATUS_COLORS.APPROVED },
    { name: 'Rejected', value: stats.rejected, fill: STATUS_COLORS.REJECTED }
  ].filter(d => d.value > 0);

  // Chart 2: Internship Type Distribution
  const typeData = useMemo(() => {
    const types = { 'Remote': 0, 'On-site': 0, 'Hybrid': 0 };
    filteredRequests.forEach(req => {
      if (types[req.internshipType] !== undefined) {
        types[req.internshipType]++;
      }
    });
    return Object.keys(types).map(k => ({ name: k, count: types[k] })).filter(d => d.count > 0);
  }, [filteredRequests]);

  // Chart 3: Department-wise Requests
  const deptData = useMemo(() => {
    const depts = {};
    filteredRequests.forEach(req => {
      const dept = req.student?.department || 'Unknown';
      if (!depts[dept]) depts[dept] = 0;
      depts[dept]++;
    });
    return Object.keys(depts).map(k => ({ name: k, count: depts[k] }));
  }, [filteredRequests]);

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1>Analytics Dashboard</h1>
          <p>Gain insights with advanced filters and metric visualizations</p>
        </div>

        {/* Filters Section */}
        <div className="card" style={{ marginBottom: 24 }}>
          <div className="card-header" style={{ padding: '16px 20px', borderBottom: '1px solid #E2E8F0' }}>
            <h3 style={{ margin: 0, fontSize: 16 }}>📊 Quick Filters</h3>
          </div>
          <div className="card-body" style={{ display: 'flex', gap: 16, flexWrap: 'wrap', padding: '16px 20px' }}>
            <div className="form-group" style={{ flex: '1 1 200px', margin: 0 }}>
              <label className="form-label">Department</label>
              <select className="form-select" value={filterDept} onChange={e => setFilterDept(e.target.value)}>
                {departments.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div className="form-group" style={{ flex: '1 1 200px', margin: 0 }}>
              <label className="form-label">Work Type</label>
              <select className="form-select" value={filterType} onChange={e => setFilterType(e.target.value)}>
                <option value="ALL">All Types</option>
                <option value="Remote">Remote</option>
                <option value="On-site">On-site</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>
            <div className="form-group" style={{ flex: '1 1 150px', margin: 0 }}>
              <label className="form-label">Date From</label>
              <input type="date" className="form-input" value={dateRange.start} onChange={e => setDateRange({...dateRange, start: e.target.value})} />
            </div>
            <div className="form-group" style={{ flex: '1 1 150px', margin: 0 }}>
              <label className="form-label">Date To</label>
              <input type="date" className="form-input" value={dateRange.end} onChange={e => setDateRange({...dateRange, end: e.target.value})} />
            </div>
            <div className="form-group" style={{ display: 'flex', alignItems: 'flex-end', margin: 0 }}>
              <button className="btn btn-outline" onClick={() => {
                setFilterDept('ALL'); setFilterType('ALL'); setDateRange({start: '', end: ''});
              }}>Reset</button>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="loading"><div className="spinner"></div></div>
        ) : (
          <>
            {/* Top Level Stats */}
            <div className="stats-grid" style={{ marginBottom: 24 }}>
              <div className="stat-card">
                <div className="stat-card-label">Total Selected</div>
                <div className="stat-card-value">{stats.total}</div>
              </div>
              <div className="stat-card">
                <div className="stat-card-label" style={{color: STATUS_COLORS.APPROVED}}>Total Approved</div>
                <div className="stat-card-value">{stats.approved}</div>
              </div>
              <div className="stat-card">
                <div className="stat-card-label" style={{color: STATUS_COLORS.REJECTED}}>Total Rejected</div>
                <div className="stat-card-value">{stats.rejected}</div>
              </div>
              <div className="stat-card">
                <div className="stat-card-label" style={{color: '#3B82F6'}}>Avg. Stipend (Approved)</div>
                <div className="stat-card-value">₹{stats.approved > 0 ? Math.round(stats.totalStipend / stats.approved).toLocaleString() : 0}</div>
              </div>
            </div>

            {/* Charts Section */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: 24 }}>
              
              {/* Status Distribution Pie Chart */}
              <div className="card">
                <div className="card-header">
                  <h3>Application Status Distribution</h3>
                </div>
                <div className="card-body" style={{ height: 300, padding: 0 }}>
                  {statusData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={statusData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value">
                          {statusData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value) => [`${value} Applications`, 'Count']} />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : <div style={{padding: 20, textAlign: 'center', color: '#64748B'}}>No data available</div>}
                </div>
              </div>

              {/* Work Type Bar Chart */}
              <div className="card">
                <div className="card-header">
                  <h3>Internship Mode Preferences</h3>
                </div>
                <div className="card-body" style={{ height: 300 }}>
                  {typeData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={typeData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} />
                        <YAxis axisLine={false} tickLine={false} allowDecimals={false} />
                        <Tooltip cursor={{fill: '#F1F5F9'}} />
                        <Bar dataKey="count" fill="#3B82F6" radius={[4, 4, 0, 0]} barSize={50} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : <div style={{padding: 20, textAlign: 'center', color: '#64748B'}}>No data available</div>}
                </div>
              </div>

              {/* Department Distribution Chart */}
              <div className="card" style={{ gridColumn: '1 / -1' }}>
                <div className="card-header">
                  <h3>Applications by Department</h3>
                </div>
                <div className="card-body" style={{ height: 350 }}>
                   {deptData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={deptData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#E2E8F0" />
                        <XAxis type="number" allowDecimals={false} axisLine={false} tickLine={false} />
                        <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} width={100} />
                        <Tooltip cursor={{fill: '#F1F5F9'}} />
                        <Bar dataKey="count" fill="#8B5CF6" radius={[0, 4, 4, 0]} barSize={20} />
                      </BarChart>
                    </ResponsiveContainer>
                   ) : <div style={{padding: 20, textAlign: 'center', color: '#64748B'}}>No data available</div>}
                </div>
              </div>

            </div>
          </>
        )}
      </main>
    </div>
  );
}
