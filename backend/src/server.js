import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { config } from './config/index.js';
import { getUploadDir } from './common/upload.js';
import { ensureSchema } from './db/index.js';
import authRoutes from './auth/auth.routes.js';
import listingsRoutes from './listings/listings.routes.js';
import ratingsRoutes from './ratings/ratings.routes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/listings', listingsRoutes);
app.use('/api/ratings', ratingsRoutes);

app.use('/uploads', express.static(getUploadDir()));

app.get('/health', (req, res) => res.json({ ok: true }));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

ensureSchema()
  .then(() => {
    app.listen(config.port, () => {
      console.log(`SkyNest API at http://localhost:${config.port}`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize database:', err);
    process.exit(1);
  });
