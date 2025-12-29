const bcrypt = require('bcryptjs');
const initSqlJs = require('sql.js');
const fs = require('fs');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(prompt) {
  return new Promise(resolve => rl.question(prompt, resolve));
}

async function createAdmin() {
  console.log('🔐 Create Admin User\n');

  const username = await question('Enter username: ');
  const password = await question('Enter password: ');
  
  if (!username || !password) {
    console.log('❌ Username and password are required');
    rl.close();
    return;
  }

  if (password.length < 6) {
    console.log('❌ Password must be at least 6 characters');
    rl.close();
    return;
  }

  try {
    const SQL = await initSqlJs();
    
    let db;
    if (fs.existsSync('portfolio.db')) {
      const buffer = fs.readFileSync('portfolio.db');
      db = new SQL.Database(buffer);
    } else {
      console.log('❌ Database not found. Run: npm run init-db');
      rl.close();
      return;
    }

    // Create users table if it doesn't exist
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert or replace user
    const stmt = db.prepare(`
      INSERT OR REPLACE INTO users (username, password_hash)
      VALUES (?, ?)
    `);
    stmt.run([username, hashedPassword]);
    stmt.free();

    // Save database
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync('portfolio.db', buffer);
    
    db.close();
    
    console.log('\n✅ Admin user created successfully!');
    console.log(`Username: ${username}`);
    console.log('\n🔑 You can now login at: http://localhost:3001/login.html\n');
    
  } catch (error) {
    console.error('❌ Error creating admin:', error.message);
  }
  
  rl.close();
}

createAdmin();
