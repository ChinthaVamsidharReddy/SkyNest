import mysql from 'mysql2/promise';
import { config } from '../config/index.js';
import { createDatabaseIfNotExists, runSchema } from './init.js';

let pool = null;
let schemaRun = false;

export async function ensureSchema() {
  if (schemaRun) return;
  await createDatabaseIfNotExists();
  pool = mysql.createPool({
    ...config.mysql,
    waitForConnections: true,
    connectionLimit: 10,
  });
  await runSchema(pool);
  schemaRun = true;
}

export function getDb() {
  return pool;
}

export async function query(sql, params = []) {
  const [rows] = await pool.execute(sql, params);
  return rows;
}

export async function queryOne(sql, params = []) {
  const rows = await query(sql, params);
  return rows[0] ?? null;
}

export async function insert(sql, params = []) {
  const [result] = await pool.execute(sql, params);
  return result.insertId;
}

export async function execute(sql, params = []) {
  const [result] = await pool.execute(sql, params);
  return result;
}
