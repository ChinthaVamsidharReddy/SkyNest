/**
 * Core API tests for SkyNest MVP.
 * Run with backend up: node --test tests/core.test.js
 * Requires: no payment/booking logic; owners can add/edit listings; search/filters work; contact and ratings work.
 */
import { describe, it } from 'node:test';
import assert from 'node:assert';

const API = process.env.API_URL || 'http://localhost:3001';

async function fetchApi(path, options = {}) {
  const url = `${API}${path}`;
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  const res = await fetch(url, { ...options, headers });
  const text = await res.text();
  const data = text ? JSON.parse(text) : {};
  if (!res.ok) throw new Error(data.error || res.statusText);
  return data;
}

describe('SkyNest core', () => {
  it('health check', async () => {
    const data = await fetchApi('/health');
    assert.strictEqual(data.ok, true);
  });

  it('no payment or booking routes', async () => {
    const payRes = await fetch(`${API}/api/payments`, { method: 'POST' });
    const bookRes = await fetch(`${API}/api/bookings`, { method: 'POST' });
    assert.ok(payRes.status === 404 || payRes.status === 401);
    assert.ok(bookRes.status === 404 || bookRes.status === 401);
  });

  it('owner flow: register, add listing, search, availability, contact, customer rate', async () => {
    const email = `owner-${Date.now()}@test.com`;
    await fetchApi('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password: 'pass1234', role: 'owner', name: 'Test Owner' }),
    });
    const login = await fetchApi('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password: 'pass1234' }),
    });
    assert.ok(login.token);
    assert.strictEqual(login.user.role, 'owner');
    const ownerToken = login.token;

    const listing = await fetchApi('/api/listings', {
      method: 'POST',
      headers: { Authorization: `Bearer ${ownerToken}` },
      body: JSON.stringify({
        property_type: 'Room',
        room_type: 'single',
        full_address: '123 Test St',
        city: 'TestCity',
        area: 'TestArea',
        rent_amount: 5000,
      }),
    });
    assert.ok(listing.id);
    const listingId = listing.id;

    const { listings } = await fetchApi('/api/listings/search?city=TestCity');
    assert.ok(listings.some((l) => l.id === listingId));

    const { listings: byRent } = await fetchApi('/api/listings/search?min_rent=1000&max_rent=10000');
    assert.ok(Array.isArray(byRent));

    await fetchApi('/api/ratings/listings/' + listingId + '/contact', {
      method: 'POST',
      body: JSON.stringify({ contact_type: 'call' }),
    });
    const detail = await fetchApi('/api/listings/' + listingId);
    assert.ok(detail.call_clicks >= 0);

    const custEmail = `customer-${Date.now()}@test.com`;
    await fetchApi('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email: custEmail, password: 'pass1234', role: 'customer' }),
    });
    const custLogin = await fetchApi('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: custEmail, password: 'pass1234' }),
    });
    await fetchApi('/api/ratings/listings/' + listingId + '/ratings', {
      method: 'POST',
      headers: { Authorization: `Bearer ${custLogin.token}` },
      body: JSON.stringify({ stars: 5, comment: 'Great' }),
    });
    const { ratings } = await fetchApi('/api/ratings/listings/' + listingId + '/ratings');
    assert.ok(ratings.length >= 1);

    await fetchApi('/api/listings/' + listingId + '/availability', {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${ownerToken}` },
      body: JSON.stringify({ availability: 'full' }),
    });
    const updated = await fetchApi('/api/listings/' + listingId);
    assert.strictEqual(updated.availability, 'full');
  });
});
