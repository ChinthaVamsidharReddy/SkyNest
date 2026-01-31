import React from 'react';
import { Link } from 'react-router-dom';

export default function RoleSelect() {
  return (
    <div className="max-w-md mx-auto py-12 text-center">
      <h1 className="text-2xl font-bold mb-2">Sign up as</h1>
      <p className="text-gray-600 mb-8">Choose how you want to use SkyNest.</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link to="/register?role=customer" className="card p-6 hover:border-primary-400 hover:shadow-md transition text-left">
          <h2 className="font-semibold text-lg mb-1">Customer</h2>
          <p className="text-sm text-gray-600">Search rooms & PGs, contact owners, leave ratings.</p>
        </Link>
        <Link to="/register?role=owner" className="card p-6 hover:border-primary-400 hover:shadow-md transition text-left">
          <h2 className="font-semibold text-lg mb-1">Owner</h2>
          <p className="text-sm text-gray-600">List your property, manage availability, see enquiries.</p>
        </Link>
      </div>
      <p className="mt-6 text-sm text-gray-500">
        <Link to="/login" className="underline">Already have an account? Login</Link>
      </p>
    </div>
  );
}
