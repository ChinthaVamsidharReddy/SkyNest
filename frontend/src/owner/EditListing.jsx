import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api, apiForm, photoUrl } from '../common/api';

const PROPERTY_TYPES = ['PG', 'Room', 'House'];
const ROOM_TYPES = ['single', 'shared'];
const FACILITY_OPTIONS = ['Water', 'WiFi', 'Food', 'AC', 'Laundry', 'Parking', 'Security', 'Power backup'];

export default function EditListing() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState(null);
  const [photoFiles, setPhotoFiles] = useState(null);

  useEffect(() => {
    api(`/api/listings/${id}`)
      .then((data) => {
        setListing(data);
        setForm({
          property_type: data.property_type,
          room_type: data.room_type,
          full_address: data.full_address,
          landmark: data.landmark || '',
          city: data.city,
          area: data.area,
          rent_amount: String(data.rent_amount),
          facilities: data.facilities || [],
          gender_preference: data.gender_preference || '',
          availability: data.availability,
        });
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const toggleFacility = (f) => {
    if (!form) return;
    setForm((prev) => ({
      ...prev,
      facilities: prev.facilities.includes(f) ? prev.facilities.filter((x) => x !== f) : [...prev.facilities, f],
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form) return;
    setError('');
    setSaving(true);
    try {
      const updated = await api(`/api/listings/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ ...form, rent_amount: Number(form.rent_amount) }),
      });
      setListing(updated);
      setForm({ ...form, ...updated });
      if (photoFiles?.length) {
        const fd = new FormData();
        for (const f of photoFiles) fd.append('photos', f);
        const { photos } = await apiForm(`/api/listings/${id}/photos`, fd);
        setListing((prev) => ({ ...prev, photos: photos || prev.photos || [] }));
        setPhotoFiles(null);
      }
    } catch (err) {
      setError(err.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const removePhoto = async (photoId) => {
    try {
      await api(`/api/listings/${id}/photos/${photoId}`, { method: 'DELETE' });
      setListing((prev) => ({ ...prev, photos: prev.photos.filter((p) => p.id !== photoId) }));
    } catch (e) {
      setError(e.message);
    }
  };

  const setAvailability = async (availability) => {
    try {
      await api(`/api/listings/${id}/availability`, { method: 'PATCH', body: JSON.stringify({ availability }) });
      setListing((prev) => ({ ...prev, availability }));
      setForm((prev) => (prev ? { ...prev, availability } : prev));
    } catch (e) {
      setError(e.message);
    }
  };

  if (loading || !form) return <div className="py-8 text-center">Loading...</div>;
  if (error && !listing) return <p className="text-red-600">{error}</p>;

  return (
    <div className="max-w-xl mx-auto py-6">
      <h1 className="text-2xl font-bold mb-6">Edit listing</h1>
      <form onSubmit={handleSave} className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">Availability:</span>
          <button type="button" onClick={() => setAvailability(listing.availability === 'available' ? 'full' : 'available')} className="text-sm font-medium text-primary-600 hover:underline">
            Mark {listing.availability === 'available' ? 'Full' : 'Available'}
          </button>
        </div>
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
          <input type="text" className="input-field" value={form.full_address} onChange={(e) => setForm({ ...form, full_address: e.target.value })} required />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Landmark</label>
          <input type="text" className="input-field" value={form.landmark} onChange={(e) => setForm({ ...form, landmark: e.target.value })} />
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
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Photos</label>
          <p className="text-xs text-gray-500 mb-1">You can upload up to 20 photos per listing. Select multiple images at once.</p>
          {listing.photos?.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-2">
              {listing.photos.map((p) => (
                <div key={p.id} className="relative">
                  <img src={photoUrl(p.file_path)} alt="" className="w-20 h-20 object-cover rounded border" />
                  <button type="button" onClick={() => removePhoto(p.id)} className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full text-xs">×</button>
                </div>
              ))}
            </div>
          )}
          <input type="file" accept="image/*" multiple onChange={(e) => setPhotoFiles(e.target.files?.length ? Array.from(e.target.files) : null)} className="text-sm block w-full" />
        </div>
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <div className="flex gap-3">
          <button type="submit" className="btn-primary px-4 py-2" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
          <button type="button" onClick={() => navigate('/owner')} className="btn-secondary px-4 py-2">Back to dashboard</button>
        </div>
      </form>
    </div>
  );
}
