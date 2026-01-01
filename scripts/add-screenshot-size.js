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
  console.error('❌ POSTGRES_URL not found in .env.local');
  process.exit(1);
}

async function addScreenshotSizeColumn() {
  const pool = new Pool({
    connectionString: POSTGRES_URL,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
  });

  try {
    console.log('🔄 Adding size column to project_screenshots table...');

    // Check if column already exists
    const checkResult = await pool.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'project_screenshots' AND column_name = 'size'
    `);

    if (checkResult.rows.length > 0) {
      console.log('✅ Size column already exists');
      await pool.end();
      return;
    }

    // Add size column with default value 'large'
    await pool.query(`
      ALTER TABLE project_screenshots 
      ADD COLUMN size TEXT DEFAULT 'large' CHECK (size IN ('small', 'medium', 'large', 'full', 'real'))
    `);

    console.log('✅ Size column added successfully');
    console.log('   Default size: large');
    console.log('   Available sizes: small, medium, large, full, real');

    await pool.end();
  } catch (error) {
    console.error('❌ Error adding size column:', error);
    await pool.end();
    process.exit(1);
  }
}

addScreenshotSizeColumn();

