/**
 * Create admin user for PostgreSQL database
 * 
 * Usage: 
 * POSTGRES_URL="your-url" node scripts/create-admin-postgres.js username password
 */

const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
const readline = require('readline');

async function createAdmin() {
  const args = process.argv.slice(2);
  let username, password;

  if (args.length >= 2) {
    // Use command line arguments
    username = args[0];
    password = args[1];
  } else {
    // Interactive mode
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });

    const question = (prompt) => new Promise((resolve) => rl.question(prompt, resolve));

    console.log('🔐 Create Admin User for PostgreSQL\n');
    
    username = await question('Username: ');
    password = await question('Password: ');
    
    rl.close();
  }

  if (!username || !password) {
    console.error('❌ Username and password are required');
    process.exit(1);
  }

  const connectionString = process.env.POSTGRES_URL || process.env.DATABASE_URL;
  if (!connectionString) {
    console.error('❌ No database connection string found. Set POSTGRES_URL or DATABASE_URL.');
    process.exit(1);
  }

  const pool = new Pool({
    connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Insert or update user
    await pool.query(`
      INSERT INTO users (username, password_hash)
      VALUES ($1, $2)
      ON CONFLICT (username) DO UPDATE SET
        password_hash = EXCLUDED.password_hash
    `, [username, passwordHash]);

    console.log(`\n✅ Admin user "${username}" created successfully!`);
    console.log('\nYou can now log in at /login');

  } catch (error) {
    console.error('❌ Error creating admin:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

createAdmin();
