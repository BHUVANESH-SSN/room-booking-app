const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');
require('dotenv').config();

async function seed() {
  const db = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || ''
  });

  console.log("Dropping and recreating database...");
  await db.query(`DROP DATABASE IF EXISTS ${process.env.DB_NAME}`);
  await db.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME}`);
  await db.query(`USE ${process.env.DB_NAME}`);

  console.log("Creating tables...");
  
  await db.query(`
    CREATE TABLE users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100),
      email VARCHAR(100) UNIQUE,
      password_hash VARCHAR(255),
      role ENUM('admin','vip','user') DEFAULT 'user',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await db.query(`
    CREATE TABLE buildings (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(50),
      description TEXT
    )
  `);

  await db.query(`
    CREATE TABLE rooms (
      id INT AUTO_INCREMENT PRIMARY KEY,
      building_id INT,
      room_number VARCHAR(10),
      type ENUM('standard','deluxe','vip','suite','single','double'),
      price_per_night DECIMAL(10,2),
      floor INT DEFAULT 1,
      description TEXT,
      is_vip BOOLEAN DEFAULT FALSE,
      status ENUM('available','booked') DEFAULT 'available',
      FOREIGN KEY (building_id) REFERENCES buildings(id) ON DELETE CASCADE
    )
  `);

  await db.query(`
    CREATE TABLE bookings (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT,
      room_id INT,
      check_in DATE,
      check_out DATE,
      total_amount DECIMAL(10,2),
      status ENUM('pending','approved','rejected','paid') DEFAULT 'pending',
      admin_note TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE
    )
  `);

  await db.query(`
    CREATE TABLE payments (
      id INT AUTO_INCREMENT PRIMARY KEY,
      booking_id INT,
      user_id INT,
      amount DECIMAL(10,2),
      status ENUM('pending','success','failed') DEFAULT 'pending',
      transaction_id VARCHAR(100),
      stripe_payment_intent_id VARCHAR(255),
      stripe_client_secret VARCHAR(255),
      receipt_path VARCHAR(255),
      receipt_filename VARCHAR(255),
      paid_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  console.log("Seeding Default Users...");
  const adminPassword = await bcrypt.hash('Admin@123', 10);
  const userPassword = await bcrypt.hash('User@1234', 10);
  const vipPassword = await bcrypt.hash('Vip@1234', 10);
  await db.query(`INSERT INTO users (name, email, password_hash, role) VALUES ('Admin', 'admin@rooms.com', ?, 'admin')`, [adminPassword]);
  await db.query(`INSERT INTO users (name, email, password_hash, role) VALUES ('Normal User', 'user@rooms.com', ?, 'user')`, [userPassword]);
  await db.query(`INSERT INTO users (name, email, password_hash, role) VALUES ('VIP User', 'vip@rooms.com', ?, 'vip')`, [vipPassword]);

  console.log("Seeding Buildings and Rooms...");
  await db.query(`INSERT INTO buildings (name, description) VALUES ('Building A', 'Main Building'), ('Building B', 'Annex Building')`);
  
  // Building A Rooms
  for(let i=101; i<=140; i++) {
    let type = 'standard', price = 1500, isVip = 0;
    if (i > 120 && i <= 135) { type = 'deluxe'; price = 2500; }
    if (i > 135) { type = 'vip'; price = 5000; isVip = 1; }
    await db.query(`INSERT INTO rooms (building_id, room_number, type, price_per_night, is_vip) VALUES (1, 'A${i}', ?, ?, ?)`, [type, price, isVip]);
  }

  // Building B Rooms
  for(let i=101; i<=125; i++) {
    let type = 'standard', price = 1500, isVip = 0;
    if (i > 115 && i <= 120) { type = 'deluxe'; price = 2500; }
    if (i > 120) { type = 'vip'; price = 5000; isVip = 1; }
    await db.query(`INSERT INTO rooms (building_id, room_number, type, price_per_night, is_vip) VALUES (2, 'B${i}', ?, ?, ?)`, [type, price, isVip]);
  }

  console.log("Database seeded successfully!");
  process.exit();
}

seed().catch(err => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
