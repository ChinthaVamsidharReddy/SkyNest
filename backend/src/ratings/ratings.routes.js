import { Router } from 'express';
import * as ratingsService from './ratings.service.js';
import { authMiddleware, optionalAuth, requireRole } from '../middleware/auth.js';
import * as listingsService from '../listings/listings.service.js';

const router = Router();

router.get('/listings/:listingId/ratings', async (req, res) => {
  const list = await ratingsService.getRatingsForListing(Number(req.params.listingId));
  res.json({ ratings: list });
});

router.post('/listings/:listingId/ratings', authMiddleware, requireRole('customer'), async (req, res) => {
  try {
    const listingId = Number(req.params.listingId);
    const listing = await listingsService.getListingById(listingId);
    if (!listing) return res.status(404).json({ error: 'Listing not found' });
    await ratingsService.addRating(listingId, req.user.id, { stars: req.body.stars, comment: req.body.comment });
    const ratings = await ratingsService.getRatingsForListing(listingId);
    res.status(201).json({ ratings });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

router.post('/listings/:listingId/report', optionalAuth, async (req, res) => {
  const listingId = Number(req.params.listingId);
  const listing = await listingsService.getListingById(listingId);
  if (!listing) return res.status(404).json({ error: 'Listing not found' });
  await ratingsService.reportListing(listingId, req.user?.id, req.body.reason);
  res.status(201).json({ message: 'Report submitted' });
});

router.post('/listings/:listingId/contact', async (req, res) => {
  const listingId = Number(req.params.listingId);
  const contactType = req.body.contact_type;
  const listing = await listingsService.getListingById(listingId);
  if (!listing) return res.status(404).json({ error: 'Listing not found' });
  await ratingsService.recordContactClick(listingId, contactType);
  res.status(201).json({ ok: true });
});

export default router;
