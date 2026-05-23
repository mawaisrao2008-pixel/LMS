import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = await login(form.email, form.password);
      const role = data.user.role;
      if (role === 'student') navigate('/student/my-courses');
      else if (role === 'instructor') navigate('/instructor/manage-courses');
      else navigate('/admin/users');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="container page-shell" style={{ maxWidth: 560 }}>
      <div className="card p-4 p-md-5 fade-up">
        <div className="badge-soft text-bg-dark mb-3">Welcome back</div>
        <h2 className="section-title mb-2">Login</h2>
        <p className="section-subtitle mb-4">Use your account to access your dashboard.</p>
        {error && <div className="alert alert-danger">{error}</div>}
        <form onSubmit={handleSubmit}>
          <input className="form-control mb-3" type="email" placeholder="Email" value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input className="form-control mb-3" type="password" placeholder="Password" value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <button className="btn btn-primary w-100">Login</button>
          <p className="mt-3 mb-0 text-center">No account? <Link to="/register">Register here</Link></p>
        </form>

        <div className="mt-4 p-3 rounded-4 bg-light">
          
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
