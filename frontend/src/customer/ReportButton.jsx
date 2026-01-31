import React, { useState } from 'react';
import { api } from '../common/api';

export default function ReportButton({ listingId }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api(`/api/ratings/listings/${listingId}/report`, { method: 'POST', body: JSON.stringify({ reason }) });
      setDone(true);
      setOpen(false);
      setReason('');
    } catch (err) {
      setReason(err.message || 'Failed');
    } finally {
      setLoading(false);
    }
  };

  if (done) return <span className="text-sm text-gray-500">Report submitted</span>;

  return (
    <div>
      <button type="button" onClick={() => setOpen(!open)} className="text-sm text-gray-500 hover:text-gray-700 underline">
        Report listing
      </button>
      {open && (
        <form onSubmit={submit} className="mt-2 p-3 border border-gray-200 rounded-lg bg-gray-50">
          <textarea className="input-field text-sm mb-2" rows={2} placeholder="Reason (optional)" value={reason} onChange={(e) => setReason(e.target.value)} />
          <div className="flex gap-2">
            <button type="submit" className="btn-primary text-sm py-1 px-2" disabled={loading}>Submit</button>
            <button type="button" onClick={() => setOpen(false)} className="btn-secondary text-sm py-1 px-2">Cancel</button>
          </div>
        </form>
      )}
    </div>
  );
}
