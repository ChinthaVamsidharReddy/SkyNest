import React, { useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../common/AuthContext';
import { api } from '../common/api';

export default function Register() {
  const [searchParams] = useSearchParams();
  const role = searchParams.get('role') || 'customer';
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email && !phone) {
      setError('Enter email or phone');
      return;
    }
    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      await api('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ email: email || undefined, phone: phone || undefined, password, role, name: name || undefined }),
      });
      const { user, token } = await api('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: email || undefined, phone: phone || undefined, password }),
      });
      await login(token, user);
      if (user.role === 'owner') navigate('/owner');
      else navigate('/search');
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-sm mx-auto py-8">
      <h1 className="text-2xl font-bold mb-1">Sign up as {role === 'owner' ? 'Owner' : 'Customer'}</h1>
      <p className="text-gray-600 text-sm mb-6">Register with email or phone.</p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Name (optional)</label>
          <input type="text" className="input-field" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <input type="email" className="input-field" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Or phone</label>
          <input type="tel" className="input-field" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="10-digit mobile" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Password (min 6)</label>
          <input type="password" className="input-field" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
        </div>
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <button type="submit" className="btn-primary w-full py-2" disabled={loading}>{loading ? 'Signing up...' : 'Sign up'}</button>
      </form>
      <p className="mt-4 text-sm text-gray-500">
        <Link to="/login" className="text-primary-600 underline">Already have an account? Login</Link>
      </p>
    </div>
  );
}
