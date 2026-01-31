import React from 'react';
import { Link } from 'react-router-dom';
import { photoUrl } from '../common/api';

export default function ListingCard({ listing }) {
  const rating = listing.avg_rating != null ? Number(listing.avg_rating).toFixed(1) : null;
  const count = listing.rating_count || 0;

  return (
    <Link to={`/listings/${listing.id}`} className="card block hover:shadow-md transition overflow-hidden">
      <div className="aspect-[4/3] bg-gray-200">
        {listing.cover_photo ? (
          <img src={photoUrl(listing.cover_photo)} alt="" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">No photo</div>
        )}
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h2 className="font-semibold truncate">{listing.property_type} · {listing.area}</h2>
          <span className="text-primary-600 font-semibold">₹{listing.rent_amount}/mo</span>
        </div>
        <p className="text-sm text-gray-600">{listing.room_type} · {listing.city}</p>
        {listing.gender_preference && <p className="text-xs text-gray-500">{listing.gender_preference}</p>}
        {rating != null && (
          <p className="text-sm text-gray-600 mt-1">★ {rating} ({count})</p>
        )}
      </div>
    </Link>
  );
}
