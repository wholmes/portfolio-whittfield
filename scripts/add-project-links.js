// Migration script to add website_url and github_url columns to projects table
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

// Read POSTGRES_URL from .env.local
let POSTGRES_URL = process.env.POSTGRES_URL;
if (!POSTGRES_URL) {
  const envPath = path.join(__dirname, '..', '.env.local');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');
    const match = envContent.match(/POSTGRES_URL=(.+)/);
    if (match) {
      POSTGRES_URL = match[1].trim().replace(/^["']|["']$/g, '');
    }
  }
}

if (!POSTGRES_URL) {
  console.error('❌ POSTGRES_URL not found in environment variables');
  process.exit(1);
}

async function addProjectLinks() {
  const pool = new Pool({
    connectionString: POSTGRES_URL,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
  });

  try {
    console.log('🔄 Adding website_url and github_url columns to projects table...');

    // Add website_url column if it doesn't exist
    await pool.query(`
      ALTER TABLE projects 
      ADD COLUMN IF NOT EXISTS website_url TEXT
    `);

    // Add github_url column if it doesn't exist
    await pool.query(`
      ALTER TABLE projects 
      ADD COLUMN IF NOT EXISTS github_url TEXT
    `);

    console.log('✅ Successfully added website_url and github_url columns');
  } catch (error) {
    console.error('❌ Error adding columns:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

addProjectLinks();

