import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { api, photoUrl } from '../common/api';
import { useAuth } from '../common/AuthContext';
import ContactButtons from './ContactButtons';
import RatingForm from './RatingForm';
import ReportButton from './ReportButton';

export default function ListingDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [listing, setListing] = useState(null);
  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0);

  useEffect(() => {
    Promise.all([
      api(`/api/listings/${id}`),
      api(`/api/ratings/listings/${id}/ratings`),
    ])
      .then(([list, rate]) => {
        setListing(list);
        setRatings(rate.ratings || []);
        setSelectedPhotoIndex(0);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const onRated = () => {
    api(`/api/ratings/listings/${id}/ratings`).then((data) => setRatings(data.ratings || []));
    if (listing) api(`/api/listings/${id}`).then(setListing);
  };

  if (loading) return <div className="py-8 text-center">Loading...</div>;
  if (error || !listing) return <p className="text-red-600">{error || 'Listing not found'}</p>;

  const avgRating = listing.avg_rating != null ? Number(listing.avg_rating).toFixed(1) : null;
  const owner = listing.owner || {};
  const contactPhone = owner.phone || '';
  const contactEmail = owner.email || '';

  const photos = listing.photos || [];
  const mainPhoto = photos[selectedPhotoIndex];

  return (
    <div className="py-6 max-w-4xl mx-auto">
      <div className="card overflow-hidden mb-6">
        {photos.length > 0 ? (
          <div className="flex flex-col sm:flex-row gap-3 p-3">
            <div className="flex-1 aspect-[4/3] sm:min-h-[360px] bg-gray-200 rounded-lg overflow-hidden flex items-center justify-center">
              <img
                src={photoUrl(mainPhoto?.file_path)}
                alt=""
                className="w-full h-full object-contain"
              />
            </div>
            {photos.length > 1 && (
              <div className="flex sm:flex-col gap-2 sm:w-28 overflow-x-auto sm:overflow-x-visible sm:overflow-y-auto pb-2 sm:pb-0 sm:max-h-[360px]">
                {photos.map((p, i) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedPhotoIndex(i)}
                    className={`flex-shrink-0 w-20 h-20 sm:w-24 sm:h-24 rounded-lg overflow-hidden border-2 transition ${
                      i === selectedPhotoIndex ? 'border-primary-500 ring-2 ring-primary-200' : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <img src={photoUrl(p.file_path)} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="aspect-video bg-gray-200 flex items-center justify-center text-gray-400">No photos</div>
        )}
      </div>

      <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
        <div>
          <h1 className="text-2xl font-bold">{listing.property_type} · {listing.area}, {listing.city}</h1>
          <p className="text-primary-600 font-semibold text-lg">₹{listing.rent_amount}/month</p>
          <p className="text-sm text-gray-600">{listing.room_type} · {listing.availability === 'available' ? 'Available' : 'Full'}</p>
          {listing.gender_preference && <p className="text-sm text-gray-500">Gender: {listing.gender_preference}</p>}
        </div>
        {avgRating != null && (
          <div className="text-right">
            <span className="text-2xl font-semibold">★ {avgRating}</span>
            <p className="text-sm text-gray-500">{listing.rating_count} reviews</p>
          </div>
        )}
      </div>

      <div className="card p-4 mb-6">
        <h2 className="font-semibold mb-2">Address & landmark</h2>
        <p className="text-gray-700">{listing.full_address}</p>
        {listing.landmark && <p className="text-sm text-gray-500 mt-1">Near: {listing.landmark}</p>}
      </div>

      {listing.facilities?.length > 0 && (
        <div className="card p-4 mb-6">
          <h2 className="font-semibold mb-2">Facilities</h2>
          <div className="flex flex-wrap gap-2">
            {listing.facilities.map((f) => (
              <span key={f} className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-sm">{f}</span>
            ))}
          </div>
        </div>
      )}

      <div className="card p-4 mb-6">
        <h2 className="font-semibold mb-2">Contact owner</h2>
        <p className="text-sm text-gray-600 mb-3">Reach out offline. No payments or bookings on SkyNest.</p>
        <ContactButtons listingId={listing.id} phone={contactPhone} email={contactEmail} ownerName={owner.name} />
      </div>

      <div className="card p-4 mb-6 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">Ratings & reviews</h2>
        <ReportButton listingId={listing.id} />
      </div>
      {user?.role === 'customer' && (
        <div className="mb-6">
          <RatingForm listingId={listing.id} onRated={onRated} />
        </div>
      )}
      {user?.role !== 'customer' && !user && (
        <p className="text-sm text-gray-500 mb-4">Login as customer to leave a rating.</p>
      )}
      <div className="space-y-3">
        {ratings.length === 0 ? (
          <p className="text-gray-500 text-sm">No reviews yet.</p>
        ) : (
          ratings.map((r) => (
            <div key={r.id} className="border border-gray-200 rounded-lg p-3">
              <div className="flex items-center gap-2">
                <span className="font-medium">★ {r.stars}</span>
                <span className="text-sm text-gray-500">{r.name || 'Customer'}</span>
                <span className="text-xs text-gray-400">{r.created_at?.slice(0, 10)}</span>
              </div>
              {r.comment && <p className="text-sm text-gray-700 mt-1">{r.comment}</p>}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
