import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../common/api';

const PROPERTY_TYPES = ['PG', 'Room', 'House'];
const ROOM_TYPES = ['single', 'shared'];
const FACILITY_OPTIONS = ['Water', 'WiFi', 'Food', 'AC', 'Laundry', 'Parking', 'Security', 'Power backup'];

export default function AddListing() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    property_type: 'Room',
    room_type: 'single',
    full_address: '',
    landmark: '',
    city: '',
    area: '',
    rent_amount: '',
    facilities: [],
    gender_preference: '',
    availability: 'available',
  });

  const toggleFacility = (f) => {
    setForm((prev) => ({
      ...prev,
      facilities: prev.facilities.includes(f) ? prev.facilities.filter((x) => x !== f) : [...prev.facilities, f],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.full_address || !form.city || !form.area || form.rent_amount === '') {
      setError('Fill address, city, area and rent');
      return;
    }
    setLoading(true);
    try {
      const listing = await api('/api/listings', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          rent_amount: Number(form.rent_amount),
        }),
      });
      navigate(`/owner/listings/${listing.id}/edit`);
    } catch (err) {
      setError(err.message || 'Failed to create');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto py-6">
      <h1 className="text-2xl font-bold mb-6">Add listing</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Property type</label>
          <select className="input-field" value={form.property_type} onChange={(e) => setForm({ ...form, property_type: e.target.value })}>
            {PROPERTY_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Room type</label>
          <select className="input-field" value={form.room_type} onChange={(e) => setForm({ ...form, room_type: e.target.value })}>
            {ROOM_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Full address *</label>
          <input type="text" className="input-field" value={form.full_address} onChange={(e) => setForm({ ...form, full_address: e.target.value })} required placeholder="Street, building, floor" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Landmark</label>
          <input type="text" className="input-field" value={form.landmark} onChange={(e) => setForm({ ...form, landmark: e.target.value })} placeholder="Near metro / mall" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">City *</label>
            <input type="text" className="input-field" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Area *</label>
            <input type="text" className="input-field" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} required />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Rent (₹/month) *</label>
          <input type="number" className="input-field" value={form.rent_amount} onChange={(e) => setForm({ ...form, rent_amount: e.target.value })} required min={1} />
        </div>
        {form.property_type === 'PG' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Gender preference</label>
            <select className="input-field" value={form.gender_preference} onChange={(e) => setForm({ ...form, gender_preference: e.target.value })}>
              <option value="">Any</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
          </div>
        )}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Facilities</label>
          <div className="flex flex-wrap gap-2">
            {FACILITY_OPTIONS.map((f) => (
              <label key={f} className="flex items-center gap-1 text-sm">
                <input type="checkbox" checked={form.facilities.includes(f)} onChange={() => toggleFacility(f)} />
                {f}
              </label>
            ))}
          </div>
        </div>
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <div className="flex gap-3">
          <button type="submit" className="btn-primary px-4 py-2" disabled={loading}>{loading ? 'Saving...' : 'Save listing'}</button>
          <button type="button" onClick={() => navigate('/owner')} className="btn-secondary px-4 py-2">Cancel</button>
        </div>
      </form>
    </div>
  );
}
