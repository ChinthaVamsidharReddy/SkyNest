import { Router } from 'express';
import { registerUser, loginUser, getUserById } from './auth.service.js';
import { authMiddleware, requireRole } from '../middleware/auth.js';

const router = Router();

router.post('/register', async (req, res) => {
  try {
    const id = await registerUser({
      email: req.body.email,
      phone: req.body.phone,
      password: req.body.password,
      role: req.body.role || 'customer',
      name: req.body.name,
    });
    const user = await getUserById(Number(id));
    res.status(201).json({ user, message: 'Registered' });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const result = await loginUser({
      email: req.body.email,
      phone: req.body.phone,
      password: req.body.password,
    });
    res.json(result);
  } catch (e) {
    res.status(401).json({ error: e.message });
  }
});

router.get('/me', authMiddleware, async (req, res) => {
  const user = await getUserById(req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(user);
});

export default router;
