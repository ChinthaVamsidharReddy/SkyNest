import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query, queryOne, insert } from '../db/index.js';
import { config } from '../config/index.js';

const SALT_ROUNDS = 10;

export function hashPassword(plain) {
  return bcrypt.hashSync(plain, SALT_ROUNDS);
}

export function verifyPassword(plain, hash) {
  return bcrypt.compareSync(plain, hash);
}

export function createToken(payload) {
  return jwt.sign(payload, config.jwtSecret, { expiresIn: '7d' });
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, config.jwtSecret);
  } catch {
    return null;
  }
}

export async function registerUser({ email, phone, password, role, name }) {
  if (!email && !phone) throw new Error('Email or phone required');
  if (!password || password.length < 6) throw new Error('Password must be at least 6 characters');
  if (!['customer', 'owner'].includes(role)) throw new Error('Invalid role');
  const password_hash = hashPassword(password);
  try {
    const id = await insert(
      `INSERT INTO users (email, phone, password_hash, role, name)
       VALUES (?, ?, ?, ?, ?)`,
      [email || null, phone || null, password_hash, role, name || null]
    );
    return id;
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') throw new Error('Email or phone already registered');
    throw e;
  }
}

export async function findUserByEmailOrPhone(email, phone) {
  if (email) return await queryOne('SELECT * FROM users WHERE email = ?', [email]);
  if (phone) return await queryOne('SELECT * FROM users WHERE phone = ?', [phone]);
  return null;
}

export async function loginUser({ email, phone, password }) {
  const user = await findUserByEmailOrPhone(email, phone);
  if (!user) throw new Error('User not found');
  if (!verifyPassword(password, user.password_hash)) throw new Error('Invalid password');
  const { password_hash, ...safe } = user;
  return { user: safe, token: createToken({ id: user.id, role: user.role }) };
}

export async function getUserById(id) {
  return await queryOne('SELECT id, email, phone, role, name, created_at FROM users WHERE id = ?', [id]);
}
