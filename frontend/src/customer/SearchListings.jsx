import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api, photoUrl } from '../common/api';
import ListingCard from './ListingCard';

export default function SearchListings() {
  const [listings, setListings] = useState([]);
  const [cities, setCities] = useState([]);
  const [areas, setAreas] = useState([]);
  const [filters, setFilters] = useState({
    city: '',
    area: '',
    property_type: '',
    gender_preference: '',
    min_rent: '',
    max_rent: '',
  });
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    api('/api/listings/cities').then((data) => setCities(data.cities || []));
  }, []);

  useEffect(() => {
    if (!filters.city) {
      setAreas([]);
      return;
    }
    api(`/api/listings/areas?city=${encodeURIComponent(filters.city)}`).then((data) => setAreas(data.areas || []));
  }, [filters.city]);

  const search = (e) => {
    e?.preventDefault();
    setLoading(true);
    setSearched(true);
    const q = new URLSearchParams();
    if (filters.city) q.set('city', filters.city);
    if (filters.area) q.set('area', filters.area);
    if (filters.property_type) q.set('property_type', filters.property_type);
    if (filters.gender_preference) q.set('gender_preference', filters.gender_preference);
    if (filters.min_rent) q.set('min_rent', filters.min_rent);
    if (filters.max_rent) q.set('max_rent', filters.max_rent);
    api(`/api/listings/search?${q}`)
      .then((data) => setListings(data.listings || []))
      .catch(() => setListings([]))
      .finally(() => setLoading(false));
  };

  return (
    <div className="py-6">
      <h1 className="text-2xl font-bold mb-4">Search listings</h1>
      <form onSubmit={search} className="card p-4 mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
            <select className="input-field" value={filters.city} onChange={(e) => setFilters({ ...filters, city: e.target.value, area: '' })}>
              <option value="">All</option>
              {cities.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Area</label>
            <select className="input-field" value={filters.area} onChange={(e) => setFilters({ ...filters, area: e.target.value })}>
              <option value="">All</option>
              {areas.map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Property type</label>
            <select className="input-field" value={filters.property_type} onChange={(e) => setFilters({ ...filters, property_type: e.target.value })}>
              <option value="">All</option>
              <option value="PG">PG</option>
              <option value="Room">Room</option>
              <option value="House">House</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Gender (PG)</label>
            <select className="input-field" value={filters.gender_preference} onChange={(e) => setFilters({ ...filters, gender_preference: e.target.value })}>
              <option value="">Any</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Min rent (₹)</label>
            <input type="number" className="input-field" value={filters.min_rent} onChange={(e) => setFilters({ ...filters, min_rent: e.target.value })} placeholder="Min" min={0} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Max rent (₹)</label>
            <input type="number" className="input-field" value={filters.max_rent} onChange={(e) => setFilters({ ...filters, max_rent: e.target.value })} placeholder="Max" min={0} />
          </div>
        </div>
        <button type="submit" className="btn-primary mt-4 px-4 py-2">Search</button>
      </form>
      {loading && <div className="text-center py-8 text-gray-500">Loading...</div>}
      {!loading && searched && (
        <>
          <p className="text-sm text-gray-600 mb-4">{listings.length} listing{listings.length !== 1 ? 's' : ''} found</p>
          {listings.length === 0 ? (
            <div className="card p-8 text-center text-gray-500">No listings match. Try different filters.</div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {listings.map((l) => (
                <ListingCard key={l.id} listing={l} />
              ))}
            </div>
          )}
        </>
      )}
      {!searched && !loading && (
        <p className="text-gray-500">Select filters and click Search to see listings.</p>
      )}
    </div>
  );
}
