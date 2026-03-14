import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import AuthPage from './pages/AuthPage';
import StudentDashboard from './pages/StudentDashboard';
import ApplyPage from './pages/ApplyPage';
import MyApplications from './pages/MyApplications';
import CoordinatorDashboard from './pages/CoordinatorDashboard';
import AllRequests from './pages/AllRequests';
import AnalyticsDashboard from './pages/AnalyticsDashboard';
import './index.css';

function RootRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading" style={{ minHeight: '100vh' }}><div className="spinner"></div></div>;
  if (!user) return <AuthPage />;
  return <Navigate to={user.role === 'STUDENT' ? '/student/dashboard' : '/coordinator/dashboard'} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{ duration: 3000, style: { fontFamily: 'DM Sans, sans-serif', borderRadius: '10px' } }} />
        <Routes>
          <Route path="/" element={<RootRedirect />} />

          {/* Student Routes */}
          <Route path="/student/dashboard" element={
            <ProtectedRoute allowedRoles={['STUDENT']}><StudentDashboard /></ProtectedRoute>
          } />
          <Route path="/student/apply" element={
            <ProtectedRoute allowedRoles={['STUDENT']}><ApplyPage /></ProtectedRoute>
          } />
          <Route path="/student/applications" element={
            <ProtectedRoute allowedRoles={['STUDENT']}><MyApplications /></ProtectedRoute>
          } />

          {/* Coordinator Routes */}
          <Route path="/coordinator/dashboard" element={
            <ProtectedRoute allowedRoles={['COORDINATOR']}><CoordinatorDashboard /></ProtectedRoute>
          } />
          <Route path="/coordinator/requests" element={
            <ProtectedRoute allowedRoles={['COORDINATOR']}><AllRequests /></ProtectedRoute>
          } />
          <Route path="/coordinator/analytics" element={
            <ProtectedRoute allowedRoles={['COORDINATOR']}><AnalyticsDashboard /></ProtectedRoute>
          } />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
