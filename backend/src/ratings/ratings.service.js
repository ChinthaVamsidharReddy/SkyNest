import { query, queryOne, execute } from '../db/index.js';

export async function addRating(listingId, userId, { stars, comment }) {
  if (stars < 1 || stars > 5) throw new Error('Stars must be 1-5');
  await execute(
    `INSERT INTO ratings (listing_id, user_id, stars, comment)
     VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE stars = VALUES(stars), comment = VALUES(comment)`,
    [listingId, userId, stars, comment ?? null]
  );
}

export async function getRatingsForListing(listingId) {
  return await query(
    `SELECT r.id, r.stars, r.comment, r.created_at, u.name
     FROM ratings r
     JOIN users u ON u.id = r.user_id
     WHERE r.listing_id = ?
     ORDER BY r.created_at DESC`,
    [listingId]
  );
}

export async function reportListing(listingId, userId, reason) {
  await execute('INSERT INTO reports (listing_id, user_id, reason) VALUES (?, ?, ?)', [
    listingId,
    userId ?? null,
    reason ?? null,
  ]);
}

export async function recordContactClick(listingId, contactType) {
  if (!['call', 'whatsapp'].includes(contactType)) return;
  await execute('INSERT INTO contact_clicks (listing_id, contact_type) VALUES (?, ?)', [listingId, contactType]);
}
