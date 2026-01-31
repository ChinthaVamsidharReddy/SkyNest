import mysql from 'mysql2/promise';
import { config } from '../config/index.js';

export async function createDatabaseIfNotExists() {
  const { host, port, user, password, database } = config.mysql;
  const adminPool = mysql.createPool({ host, port, user, password });
  await adminPool.execute(`CREATE DATABASE IF NOT EXISTS \`${database}\``);
  await adminPool.end();
}

export async function runSchema(pool) {
  const statements = [
    `CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      email VARCHAR(255) UNIQUE,
      phone VARCHAR(50) UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      role ENUM('customer','owner') NOT NULL,
      name VARCHAR(255),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS listings (
      id INT AUTO_INCREMENT PRIMARY KEY,
      owner_id INT NOT NULL,
      property_type ENUM('PG','Room','House') NOT NULL,
      room_type ENUM('single','shared') NOT NULL,
      full_address TEXT NOT NULL,
      landmark VARCHAR(255),
      city VARCHAR(100) NOT NULL,
      area VARCHAR(100) NOT NULL,
      rent_amount INT NOT NULL,
      facilities TEXT,
      gender_preference VARCHAR(20),
      availability ENUM('available','full') NOT NULL DEFAULT 'available',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS listing_photos (
      id INT AUTO_INCREMENT PRIMARY KEY,
      listing_id INT NOT NULL,
      file_path VARCHAR(255) NOT NULL,
      sort_order INT DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (listing_id) REFERENCES listings(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS ratings (
      id INT AUTO_INCREMENT PRIMARY KEY,
      listing_id INT NOT NULL,
      user_id INT NOT NULL,
      stars TINYINT NOT NULL CHECK (stars >= 1 AND stars <= 5),
      comment TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uq_rating_listing_user (listing_id, user_id),
      FOREIGN KEY (listing_id) REFERENCES listings(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS reports (
      id INT AUTO_INCREMENT PRIMARY KEY,
      listing_id INT NOT NULL,
      user_id INT,
      reason TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (listing_id) REFERENCES listings(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    )`,
    `CREATE TABLE IF NOT EXISTS contact_clicks (
      id INT AUTO_INCREMENT PRIMARY KEY,
      listing_id INT NOT NULL,
      contact_type ENUM('call','whatsapp') NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (listing_id) REFERENCES listings(id) ON DELETE CASCADE
    )`,
  ];
  for (const sql of statements) {
    await pool.execute(sql);
  }
  const indexes = [
    'CREATE INDEX idx_listings_owner ON listings(owner_id)',
    'CREATE INDEX idx_listings_city_area ON listings(city, area)',
    'CREATE INDEX idx_listings_availability ON listings(availability)',
    'CREATE INDEX idx_ratings_listing ON ratings(listing_id)',
    'CREATE INDEX idx_contact_clicks_listing ON contact_clicks(listing_id)',
  ];
  for (const sql of indexes) {
    try {
      await pool.execute(sql);
    } catch (e) {
      if (e.code !== 'ER_DUP_KEYNAME') throw e;
    }
  }
}

export async function initDbStandalone() {
  await createDatabaseIfNotExists();
  const pool = mysql.createPool({
    ...config.mysql,
    waitForConnections: true,
    connectionLimit: 10,
  });
  await runSchema(pool);
  await pool.end();
  console.log('MySQL database initialized:', config.mysql.database);
}

if (process.argv[1]?.endsWith('init.js')) {
  initDbStandalone().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
