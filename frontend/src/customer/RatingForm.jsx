import React, { useState } from 'react';
import { api } from '../common/api';

export default function RatingForm({ listingId, onRated }) {
  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    if (stars < 1 || stars > 5) {
      setError('Select 1–5 stars');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await api(`/api/ratings/listings/${listingId}/ratings`, {
        method: 'POST',
        body: JSON.stringify({ stars, comment: comment || undefined }),
      });
      setStars(0);
      setComment('');
      onRated?.();
    } catch (err) {
      setError(err.message || 'Failed to submit');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="card p-4 mb-4">
      <h3 className="font-medium mb-2">Your rating</h3>
      <div className="flex gap-1 mb-2">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" onClick={() => setStars(n)} className="text-2xl focus:outline-none">
            {n <= stars ? '★' : '☆'}
          </button>
        ))}
      </div>
      <textarea className="input-field mb-2" rows={2} placeholder="Comment (optional)" value={comment} onChange={(e) => setComment(e.target.value)} />
      {error && <p className="text-red-600 text-sm mb-2">{error}</p>}
      <button type="submit" className="btn-primary px-3 py-1.5 text-sm" disabled={loading || stars < 1}>
        {loading ? 'Submitting...' : 'Submit rating'}
      </button>
    </form>
  );
}
