import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '', email: '', password: '', role: 'STUDENT',
    department: '', rollNumber: ''
  });
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      let user;
      if (isLogin) {
        user = await login(form.email, form.password);
      } else {
        if (!form.name || !form.email || !form.password) {
          toast.error('Please fill all required fields');
          return;
        }
        user = await register(form);
      }
      toast.success(`Welcome, ${user.name}!`);
      navigate(user.role === 'STUDENT' ? '/student/dashboard' : '/coordinator/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-brand">
          <div className="auth-brand-icon">🎓</div>
          <div className="auth-brand-name">InternTrack</div>
        </div>
        <h1>Student Internship Approval System</h1>
        <p>A seamless platform for students to submit internship requests and coordinators to review and approve them efficiently.</p>
        <div className="auth-features">
          {['Submit internship applications with ease', 'Real-time status tracking', 'Instant coordinator approvals', 'Secure JWT authentication'].map(f => (
            <div className="auth-feature" key={f}>
              <div className="auth-feature-dot"></div>
              <span>{f}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-form-container">
          <h2>{isLogin ? 'Welcome back' : 'Create account'}</h2>
          <p>{isLogin ? 'Sign in to your account to continue' : 'Join to manage internship approvals'}</p>

          <form onSubmit={handleSubmit}>
            {!isLogin && (
              <>
                <div className="form-group">
                  <label className="form-label">I am a</label>
                  <div className="role-selector">
                    {[
                      { value: 'STUDENT', icon: '🧑‍🎓', name: 'Student', desc: 'Apply for internships' },
                      { value: 'COORDINATOR', icon: '👩‍💼', name: 'Coordinator', desc: 'Review applications' }
                    ].map(r => (
                      <div
                        key={r.value}
                        className={`role-option ${form.role === r.value ? 'selected' : ''}`}
                        onClick={() => setForm({ ...form, role: r.value })}
                      >
                        <div className="role-option-icon">{r.icon}</div>
                        <div className="role-option-name">{r.name}</div>
                        <div className="role-option-desc">{r.desc}</div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input className="form-input" name="name" placeholder="Enter your full name" value={form.name} onChange={handleChange} required />
                </div>
                {form.role === 'STUDENT' && (
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Department</label>
                      <input className="form-input" name="department" placeholder="e.g. CSE" value={form.department} onChange={handleChange} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Roll Number</label>
                      <input className="form-input" name="rollNumber" placeholder="e.g. 21CS001" value={form.rollNumber} onChange={handleChange} />
                    </div>
                  </div>
                )}
              </>
            )}

            <div className="form-group">
              <label className="form-label">Email Address *</label>
              <input className="form-input" name="email" type="email" placeholder="you@college.edu" value={form.email} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label className="form-label">Password *</label>
              <input className="form-input" name="password" type="password" placeholder="Enter your password" value={form.password} onChange={handleChange} required />
            </div>

            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? 'Please wait...' : isLogin ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <div className="auth-toggle">
            {isLogin ? "Don't have an account? " : 'Already have an account? '}
            <a onClick={() => setIsLogin(!isLogin)}>
              {isLogin ? 'Sign up' : 'Sign in'}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
