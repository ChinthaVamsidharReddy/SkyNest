import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../common/api';
import { photoUrl } from '../common/api';

export default function OwnerDashboard() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/api/listings/mine')
      .then((data) => setListings(data.listings || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const setAvailability = async (id, availability) => {
    try {
      await api(`/api/listings/${id}/availability`, { method: 'PATCH', body: JSON.stringify({ availability }) });
      setListings((prev) => prev.map((l) => (l.id === id ? { ...l, availability } : l)));
    } catch (e) {
      setError(e.message);
    }
  };

  if (loading) return <div className="py-8 text-center text-gray-500">Loading your listings...</div>;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <div className="py-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">My listings</h1>
        <Link to="/owner/listings/new" className="btn-primary px-4 py-2">Add listing</Link>
      </div>
      {listings.length === 0 ? (
        <div className="card p-8 text-center text-gray-500">
          <p className="mb-4">You have no listings yet.</p>
          <Link to="/owner/listings/new" className="btn-primary px-4 py-2">Add your first listing</Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {listings.map((l) => (
            <div key={l.id} className="card flex overflow-hidden">
              <div className="w-28 h-28 flex-shrink-0 bg-gray-200">
                {l.cover_photo ? (
                  <img src={photoUrl(l.cover_photo)} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">No photo</div>
                )}
              </div>
              <div className="p-4 flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-semibold truncate">{l.property_type} · {l.area}</h2>
                    <p className="text-sm text-gray-600">₹{l.rent_amount}/mo · {l.room_type}</p>
                  </div>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded ${l.availability === 'available' ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-700'}`}>
                    {l.availability}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-1">Enquiries: {l.call_clicks || 0} calls, {l.whatsapp_clicks || 0} WhatsApp</p>
                <div className="flex flex-wrap gap-2 mt-3">
                  <Link to={`/owner/listings/${l.id}/edit`} className="text-sm text-primary-600 hover:underline">Edit</Link>
                  <button
                    type="button"
                    onClick={() => setAvailability(l.id, l.availability === 'available' ? 'full' : 'available')}
                    className="text-sm text-gray-600 hover:underline"
                  >
                    Mark {l.availability === 'available' ? 'Full' : 'Available'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
