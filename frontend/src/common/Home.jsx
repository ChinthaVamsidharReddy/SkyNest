import React from 'react';
import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="text-center py-12 md:py-20">
      <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">Find your next room or PG</h1>
      <p className="text-gray-600 mb-8 max-w-xl mx-auto">
        SkyNest helps you discover rooms, PGs, and houses. Browse listings, contact owners directly—no payments or bookings on the platform.
      </p>
      <div className="flex flex-wrap justify-center gap-4">
        <Link to="/search" className="btn-primary px-6 py-3 text-base">Search listings</Link>
        <Link to="/role" className="border border-primary-500 text-primary-600 hover:bg-primary-50 px-6 py-3 rounded-lg text-base">List your property</Link>
      </div>
      <p className="mt-8 text-sm text-gray-500">
        <Link to="/login" className="underline">Login</Link> or continue as guest when searching.
      </p>
    </div>
  );
}
