import React from 'react';
import { api } from '../common/api';

export default function ContactButtons({ listingId, phone, email, ownerName }) {
  const recordClick = (type) => {
    api(`/api/ratings/listings/${listingId}/contact`, { method: 'POST', body: JSON.stringify({ contact_type: type }) }).catch(() => {});
  };

  const tel = phone ? (phone.startsWith('+') ? phone : `+91${phone.replace(/\D/g, '')}`) : '';
  const wa = tel ? `https://wa.me/91${phone.replace(/\D/g, '')}` : '';

  return (
    <div className="flex flex-wrap gap-3">
      {tel && (
        <a
          href={`tel:${tel}`}
          onClick={() => recordClick('call')}
          className="btn-primary px-4 py-2 inline-flex items-center gap-2"
        >
          Call owner
        </a>
      )}
      {wa && (
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => recordClick('whatsapp')}
          className="bg-green-600 text-white rounded-lg font-medium px-4 py-2 hover:bg-green-700 inline-flex items-center gap-2"
        >
          WhatsApp
        </a>
      )}
      {!tel && !email && <p className="text-sm text-gray-500">Contact details not shared by owner.</p>}
      {email && !tel && <a href={`mailto:${email}`} className="text-primary-600 underline">Email owner</a>}
    </div>
  );
}
