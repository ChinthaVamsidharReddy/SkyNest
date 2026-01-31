import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './common/AuthContext';

import Layout from './common/Layout';

import Register from './auth/Register';
import Login from './auth/Login';
import RoleSelect from './auth/RoleSelect';

import OwnerDashboard from './owner/OwnerDashboard';
import AddListing from './owner/AddListing';
import EditListing from './owner/EditListing';

import SearchListings from './customer/SearchListings';
import ListingDetail from './customer/ListingDetail';

import Home from './common/Home';
import { useAuth } from './common/AuthContext';

function ProtectedOwner({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="p-8 text-center">Loading...</div>;
  if (!user || user.role !== 'owner') return <Navigate to="/login" replace />;
  return children;
}

function ProtectedCustomer({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="p-8 text-center">Loading...</div>;
  if (!user || user.role !== 'customer') return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="role" element={<RoleSelect />} />
          <Route path="owner" element={<ProtectedOwner><OwnerDashboard /></ProtectedOwner>} />
          <Route path="owner/listings/new" element={<ProtectedOwner><AddListing /></ProtectedOwner>} />
          <Route path="owner/listings/:id/edit" element={<ProtectedOwner><EditListing /></ProtectedOwner>} />
          <Route path="search" element={<SearchListings />} />
          <Route path="listings/:id" element={<ListingDetail />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
