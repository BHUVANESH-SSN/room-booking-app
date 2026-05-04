const bcrypt = require('bcrypt');
const db = require('../config/db');

const accounts = [
  {
    name: 'Admin Tester',
    email: 'admin@test.com',
    password: 'admin123',
    role: 'admin'
  },
  {
    name: 'Booker One',
    email: 'user1@test.com',
    password: 'user1234',
    role: 'user'
  },
  {
    name: 'Booker Two',
    email: 'user2@test.com',
    password: 'user1234',
    role: 'user'
  }
];

async function createTestAccounts() {
  try {
    for (const account of accounts) {
      const passwordHash = await bcrypt.hash(account.password, 10);

      await db.query(
        `
          INSERT INTO users (name, email, password_hash, role)
          VALUES (?, ?, ?, ?)
          ON DUPLICATE KEY UPDATE
            name = VALUES(name),
            password_hash = VALUES(password_hash),
            role = VALUES(role)
        `,
        [account.name, account.email, passwordHash, account.role]
      );
    }

    console.log('Test accounts are ready:');
    accounts.forEach((account) => {
      console.log(`${account.role}: ${account.email} / ${account.password}`);
    });
  } catch (err) {
    console.error('Failed to create test accounts:', err.message);
    process.exitCode = 1;
  } finally {
    await db.end();
  }
}

createTestAccounts();
