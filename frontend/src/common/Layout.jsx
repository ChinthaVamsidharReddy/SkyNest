import React from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/" className="text-xl font-semibold text-primary-600">SkyNest</Link>
          <nav className="flex items-center gap-4">
            <Link to="/search" className="text-gray-600 hover:text-primary-600">Search</Link>
            {user?.role === 'owner' && (
              <>
                <Link to="/owner" className="text-gray-600 hover:text-primary-600">Dashboard</Link>
                <Link to="/owner/listings/new" className="btn-primary text-sm py-1.5 px-3">Add listing</Link>
              </>
            )}
            {user ? (
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500">{user.name || user.email || user.phone}</span>
                <button type="button" onClick={handleLogout} className="text-sm text-gray-500 hover:text-gray-700">Logout</button>
              </div>
            ) : (
              <>
                <Link to="/login" className="text-gray-600 hover:text-primary-600">Login</Link>
                <Link to="/role" className="btn-primary text-sm py-1.5 px-3">Sign up</Link>
              </>
            )}
          </nav>
        </div>
      </header>
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6">
        <Outlet />
      </main>
      <footer className="border-t border-gray-200 py-4 text-center text-sm text-gray-500">
        SkyNest – Discovery only. No payments or bookings. Contact owners offline.
      </footer>
    </div>
  );
}
