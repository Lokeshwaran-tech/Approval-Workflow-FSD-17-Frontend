import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { createRequest } from '../utils/api';
import toast from 'react-hot-toast';

export default function ApplyPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    companyName: '',
    role: '',
    internshipType: 'Remote',
    startDate: '',
    endDate: '',
    stipend: '',
    description: '',
    resumeUrl: '',
  });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.companyName || !form.role || !form.startDate || !form.endDate) {
      toast.error('Please fill all required fields');
      return;
    }
    if (new Date(form.endDate) <= new Date(form.startDate)) {
      toast.error('End date must be after start date');
      return;
    }
    setLoading(true);
    try {
      await createRequest(form);
      toast.success('Application submitted successfully!');
      navigate('/student/applications');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit application');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1>New Internship Application</h1>
          <p>Fill in the details of your internship offer</p>
        </div>

        <div className="card" style={{ maxWidth: 700 }}>
          <div className="card-header">
            <h3>Application Details</h3>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Company Name *</label>
                  <input className="form-input" name="companyName" placeholder="e.g. Google India" value={form.companyName} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Internship Role *</label>
                  <input className="form-input" name="role" placeholder="e.g. Software Engineer Intern" value={form.role} onChange={handleChange} required />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Internship Type *</label>
                  <select className="form-select" name="internshipType" value={form.internshipType} onChange={handleChange}>
                    <option>Remote</option>
                    <option>On-site</option>
                    <option>Hybrid</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Stipend (₹/month)</label>
                  <input className="form-input" name="stipend" type="number" placeholder="0 if unpaid" value={form.stipend} onChange={handleChange} min="0" />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Start Date *</label>
                  <input className="form-input" name="startDate" type="date" value={form.startDate} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label className="form-label">End Date *</label>
                  <input className="form-input" name="endDate" type="date" value={form.endDate} onChange={handleChange} required />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Resume URL</label>
                <input className="form-input" name="resumeUrl" type="url" placeholder="https://drive.google.com/..." value={form.resumeUrl} onChange={handleChange} />
              </div>

              <div className="form-group">
                <label className="form-label">Description / Additional Details</label>
                <textarea className="form-textarea" name="description" placeholder="Describe the internship role, responsibilities, technologies used..." value={form.description} onChange={handleChange} />
              </div>

              <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                <button type="button" className="btn btn-outline" onClick={() => navigate(-1)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={loading} style={{ flex: 1 }}>
                  {loading ? 'Submitting...' : '🚀 Submit Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
