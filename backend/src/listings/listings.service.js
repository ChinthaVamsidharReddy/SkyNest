import { query, queryOne, insert, execute } from '../db/index.js';

export async function createListing(ownerId, data) {
  const facilities = data.facilities ? JSON.stringify(data.facilities) : null;
  const id = await insert(
    `INSERT INTO listings (owner_id, property_type, room_type, full_address, landmark, city, area, rent_amount, facilities, gender_preference, availability)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      ownerId,
      data.property_type,
      data.room_type,
      data.full_address,
      data.landmark ?? null,
      data.city,
      data.area,
      data.rent_amount,
      facilities,
      data.gender_preference ?? null,
      data.availability ?? 'available',
    ]
  );
  return id;
}

export async function updateListing(listingId, ownerId, data) {
  const row = await queryOne('SELECT id FROM listings WHERE id = ? AND owner_id = ?', [listingId, ownerId]);
  if (!row) return null;
  const facilities = data.facilities != null ? JSON.stringify(data.facilities) : undefined;
  const updates = [];
  const values = [];
  const fields = ['property_type', 'room_type', 'full_address', 'landmark', 'city', 'area', 'rent_amount', 'facilities', 'gender_preference', 'availability'];
  for (const f of fields) {
    if (data[f] !== undefined) {
      updates.push(`${f} = ?`);
      values.push(f === 'facilities' && typeof data[f] !== 'string' ? (data[f] ? JSON.stringify(data[f]) : null) : data[f]);
    }
  }
  if (updates.length === 0) return listingId;
  updates.push('updated_at = CURRENT_TIMESTAMP');
  values.push(listingId, ownerId);
  await execute(`UPDATE listings SET ${updates.join(', ')} WHERE id = ? AND owner_id = ?`, values);
  return listingId;
}

export async function getListingById(id, options = {}) {
  const row = await queryOne('SELECT * FROM listings WHERE id = ?', [id]);
  if (!row) return null;
  const listing = { ...row, facilities: row.facilities ? JSON.parse(row.facilities) : [] };
  if (options.withPhotos) {
    listing.photos = await query('SELECT id, file_path, sort_order FROM listing_photos WHERE listing_id = ? ORDER BY sort_order, id', [id]);
  }
  if (options.withOwner) {
    listing.owner = await queryOne('SELECT id, name, phone, email FROM users WHERE id = ?', [listing.owner_id]);
  }
  if (options.withStats) {
    const ratingRow = await queryOne('SELECT AVG(stars) as avg_stars, COUNT(*) as count FROM ratings WHERE listing_id = ?', [id]);
    listing.avg_rating = ratingRow?.avg_stars ?? null;
    listing.rating_count = ratingRow?.count ?? 0;
    const clicks = await query('SELECT contact_type, COUNT(*) as c FROM contact_clicks WHERE listing_id = ? GROUP BY contact_type', [id]);
    listing.call_clicks = clicks.find((c) => c.contact_type === 'call')?.c ?? 0;
    listing.whatsapp_clicks = clicks.find((c) => c.contact_type === 'whatsapp')?.c ?? 0;
  }
  return listing;
}

export async function getListingsByOwner(ownerId) {
  const rows = await query('SELECT * FROM listings WHERE owner_id = ? ORDER BY updated_at DESC', [ownerId]);
  const listings = rows.map((r) => ({ ...r, facilities: r.facilities ? JSON.parse(r.facilities) : [] }));
  for (const l of listings) {
    const photo = await queryOne('SELECT file_path FROM listing_photos WHERE listing_id = ? ORDER BY sort_order, id LIMIT 1', [l.id]);
    l.cover_photo = photo?.file_path ?? null;
    const clicks = await query('SELECT contact_type, COUNT(*) as c FROM contact_clicks WHERE listing_id = ? GROUP BY contact_type', [l.id]);
    l.call_clicks = clicks.find((c) => c.contact_type === 'call')?.c ?? 0;
    l.whatsapp_clicks = clicks.find((c) => c.contact_type === 'whatsapp')?.c ?? 0;
  }
  return listings;
}

export async function searchListings(filters) {
  let sql = 'SELECT l.* FROM listings l WHERE l.availability = ?';
  const params = ['available'];
  if (filters.city) {
    sql += ' AND l.city = ?';
    params.push(filters.city);
  }
  if (filters.area) {
    sql += ' AND l.area = ?';
    params.push(filters.area);
  }
  if (filters.property_type) {
    sql += ' AND l.property_type = ?';
    params.push(filters.property_type);
  }
  if (filters.gender_preference) {
    sql += ' AND (l.gender_preference IS NULL OR l.gender_preference = ?)';
    params.push(filters.gender_preference);
  }
  if (filters.min_rent != null) {
    sql += ' AND l.rent_amount >= ?';
    params.push(filters.min_rent);
  }
  if (filters.max_rent != null) {
    sql += ' AND l.rent_amount <= ?';
    params.push(filters.max_rent);
  }
  sql += ' ORDER BY l.updated_at DESC';
  const rows = await query(sql, params);
  const listings = rows.map((r) => ({ ...r, facilities: r.facilities ? JSON.parse(r.facilities) : [] }));
  for (const l of listings) {
    const photo = await queryOne('SELECT file_path FROM listing_photos WHERE listing_id = ? ORDER BY sort_order, id LIMIT 1', [l.id]);
    l.cover_photo = photo?.file_path ?? null;
    const ratingRow = await queryOne('SELECT AVG(stars) as avg_stars, COUNT(*) as count FROM ratings WHERE listing_id = ?', [l.id]);
    l.avg_rating = ratingRow?.avg_stars ?? null;
    l.rating_count = ratingRow?.count ?? 0;
  }
  return listings;
}

export async function deleteListing(listingId, ownerId) {
  const result = await execute('DELETE FROM listings WHERE id = ? AND owner_id = ?', [listingId, ownerId]);
  return result.affectedRows > 0;
}

export async function setAvailability(listingId, ownerId, availability) {
  const result = await execute('UPDATE listings SET availability = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND owner_id = ?', [
    availability,
    listingId,
    ownerId,
  ]);
  return result.affectedRows > 0;
}

export async function getDistinctCities() {
  const rows = await query('SELECT DISTINCT city FROM listings WHERE availability = ? ORDER BY city', ['available']);
  return rows.map((r) => r.city);
}

export async function getAreasByCity(city) {
  const rows = await query('SELECT DISTINCT area FROM listings WHERE city = ? AND availability = ? ORDER BY area', [city, 'available']);
  return rows.map((r) => r.area);
}
