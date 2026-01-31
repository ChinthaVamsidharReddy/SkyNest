import { Router } from 'express';
import path from 'path';
import fs from 'fs';
import { query, queryOne, insert, execute } from '../db/index.js';
import * as listingsService from './listings.service.js';
import { authMiddleware, requireRole, optionalAuth } from '../middleware/auth.js';
import { upload, getUploadDir } from '../common/upload.js';

const router = Router();

router.get('/mine', authMiddleware, requireRole('owner'), async (req, res) => {
  try {
    const listings = await listingsService.getListingsByOwner(req.user.id);
    res.json({ listings });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get('/search', async (req, res) => {
  try {
    const filters = {
      city: req.query.city,
      area: req.query.area,
      property_type: req.query.property_type,
      gender_preference: req.query.gender_preference,
      min_rent: req.query.min_rent != null ? Number(req.query.min_rent) : null,
      max_rent: req.query.max_rent != null ? Number(req.query.max_rent) : null,
    };
    const list = await listingsService.searchListings(filters);
    res.json({ listings: list });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get('/cities', async (req, res) => {
  try {
    const cities = await listingsService.getDistinctCities();
    res.json({ cities });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get('/areas', async (req, res) => {
  try {
    const city = req.query.city;
    if (!city) return res.status(400).json({ error: 'city required' });
    const areas = await listingsService.getAreasByCity(city);
    res.json({ areas });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get('/:id', optionalAuth, async (req, res) => {
  const listing = await listingsService.getListingById(Number(req.params.id), {
    withPhotos: true,
    withOwner: true,
    withStats: true,
  });
  if (!listing) return res.status(404).json({ error: 'Listing not found' });
  res.json(listing);
});

router.post('/', authMiddleware, requireRole('owner'), async (req, res) => {
  try {
    const body = req.body;
    if (!body.property_type || !body.room_type || !body.full_address || !body.city || !body.area || body.rent_amount == null) {
      return res.status(400).json({ error: 'Missing required fields: property_type, room_type, full_address, city, area, rent_amount' });
    }
    const id = await listingsService.createListing(req.user.id, {
      property_type: body.property_type,
      room_type: body.room_type,
      full_address: body.full_address,
      landmark: body.landmark,
      city: body.city,
      area: body.area,
      rent_amount: Number(body.rent_amount),
      facilities: body.facilities,
      gender_preference: body.gender_preference,
      availability: body.availability || 'available',
    });
    const listing = await listingsService.getListingById(Number(id), { withPhotos: true });
    res.status(201).json(listing);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

router.put('/:id', authMiddleware, requireRole('owner'), async (req, res) => {
  const id = Number(req.params.id);
  try {
    const updated = await listingsService.updateListing(id, req.user.id, req.body);
    if (!updated) return res.status(404).json({ error: 'Listing not found or not yours' });
    const listing = await listingsService.getListingById(id, { withPhotos: true });
    res.json(listing);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

router.patch('/:id/availability', authMiddleware, requireRole('owner'), async (req, res) => {
  const availability = req.body.availability;
  if (!['available', 'full'].includes(availability)) return res.status(400).json({ error: 'availability must be available or full' });
  const ok = await listingsService.setAvailability(Number(req.params.id), req.user.id, availability);
  if (!ok) return res.status(404).json({ error: 'Listing not found or not yours' });
  res.json({ availability });
});

router.delete('/:id', authMiddleware, requireRole('owner'), async (req, res) => {
  const ok = await listingsService.deleteListing(Number(req.params.id), req.user.id);
  if (!ok) return res.status(404).json({ error: 'Listing not found or not yours' });
  res.status(204).send();
});

const MAX_PHOTOS_PER_LISTING = 20;
const MAX_PHOTOS_PER_UPLOAD = 20;
router.post('/:id/photos', authMiddleware, requireRole('owner'), upload.array('photos', MAX_PHOTOS_PER_UPLOAD), async (req, res) => {
  const listingId = Number(req.params.id);
  const row = await queryOne('SELECT id FROM listings WHERE id = ? AND owner_id = ?', [listingId, req.user.id]);
  if (!row) return res.status(404).json({ error: 'Listing not found or not yours' });
  const files = req.files || [];
  const countRow = await queryOne('SELECT COUNT(*) as total FROM listing_photos WHERE listing_id = ?', [listingId]);
  const currentCount = Number(countRow?.total ?? 0);
  if (currentCount + files.length > MAX_PHOTOS_PER_LISTING) {
    return res.status(400).json({
      error: `Maximum ${MAX_PHOTOS_PER_LISTING} photos per listing. You have ${currentCount}, so you can add ${MAX_PHOTOS_PER_LISTING - currentCount} more.`,
    });
  }
  const orderRow = await queryOne('SELECT COALESCE(MAX(sort_order),0) + 1 as n FROM listing_photos WHERE listing_id = ?', [listingId]);
  let order = Number(orderRow?.n ?? 1);
  for (const f of files) {
    await insert('INSERT INTO listing_photos (listing_id, file_path, sort_order) VALUES (?, ?, ?)', [listingId, f.filename, order++]);
  }
  const photos = await query('SELECT id, file_path, sort_order FROM listing_photos WHERE listing_id = ? ORDER BY sort_order, id', [listingId]);
  res.status(201).json({ photos });
});

router.delete('/:id/photos/:photoId', authMiddleware, requireRole('owner'), async (req, res) => {
  const row = await queryOne(
    'SELECT lp.id, lp.file_path FROM listing_photos lp JOIN listings l ON l.id = lp.listing_id WHERE lp.listing_id = ? AND lp.id = ? AND l.owner_id = ?',
    [Number(req.params.id), Number(req.params.photoId), req.user.id]
  );
  if (!row) return res.status(404).json({ error: 'Photo or listing not found' });
  await execute('DELETE FROM listing_photos WHERE id = ?', [row.id]);
  const fullPath = path.join(getUploadDir(), row.file_path);
  if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
  res.status(204).send();
});

export default router;
