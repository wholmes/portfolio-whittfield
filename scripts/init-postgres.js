/**
 * Initialize PostgreSQL database for Vercel deployment
 * 
 * Usage: 
 * 1. Set POSTGRES_URL or DATABASE_URL environment variable
 * 2. Run: POSTGRES_URL="your-url" node scripts/init-postgres.js
 */

const { Pool } = require('pg');

async function initializeDatabase() {
  console.log('🗄️  Initializing PostgreSQL database...');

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
    // Create tables
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS hero (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        title TEXT NOT NULL,
        subtitle TEXT NOT NULL,
        description TEXT NOT NULL
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS about (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        title TEXT NOT NULL,
        subtitle TEXT NOT NULL,
        philosophy_text TEXT NOT NULL,
        approach_text TEXT NOT NULL,
        currently_text TEXT NOT NULL,
        expertise TEXT NOT NULL
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS contact (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        title TEXT NOT NULL,
        subtitle TEXT NOT NULL,
        email TEXT NOT NULL
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS projects (
        id SERIAL PRIMARY KEY,
        project_number TEXT NOT NULL,
        title TEXT NOT NULL,
        category TEXT NOT NULL,
        year TEXT NOT NULL,
        description TEXT NOT NULL,
        full_description TEXT NOT NULL,
        icon_name TEXT NOT NULL,
        technologies TEXT NOT NULL,
        features TEXT NOT NULL,
        status TEXT DEFAULT 'In Production',
        timeline TEXT DEFAULT '6 months',
        role TEXT DEFAULT 'Lead Developer',
        display_order INTEGER NOT NULL,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS project_screenshots (
        id SERIAL PRIMARY KEY,
        project_id INTEGER NOT NULL,
        screenshot_url TEXT NOT NULL,
        caption TEXT NOT NULL,
        display_order INTEGER NOT NULL
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS icons (
        id SERIAL PRIMARY KEY,
        name TEXT UNIQUE NOT NULL,
        svg_code TEXT NOT NULL,
        category TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

    console.log('✅ Tables created');

    // Insert default hero content
    await pool.query(`
      INSERT INTO hero (id, title, subtitle, description)
      VALUES (1, $1, $2, $3)
      ON CONFLICT (id) DO UPDATE SET
        title = EXCLUDED.title,
        subtitle = EXCLUDED.subtitle,
        description = EXCLUDED.description
    `, ['Whittfield\nHolmes', 'Developer • Creator • Experimentalist', 'Developer and creator specializing in behavioral analytics, spatial computing, and experimental interfaces.']);

    // Insert default about content
    await pool.query(`
      INSERT INTO about (id, title, subtitle, philosophy_text, approach_text, currently_text, expertise)
      VALUES (1, $1, $2, $3, $4, $5, $6)
      ON CONFLICT (id) DO UPDATE SET
        title = EXCLUDED.title,
        subtitle = EXCLUDED.subtitle,
        philosophy_text = EXCLUDED.philosophy_text,
        approach_text = EXCLUDED.approach_text,
        currently_text = EXCLUDED.currently_text,
        expertise = EXCLUDED.expertise
    `, [
      'About',
      'Developer • Creator • Experimentalist',
      'I build tools that reveal patterns in human behavior, creating interfaces that feel more like conversations than transactions.',
      'Every project is an experiment. I push boundaries between analytics and experience, making the invisible visible through thoughtful design.',
      'Building Intently, exploring the intersection of AI and user behavior, and crafting experimental web experiences.',
      JSON.stringify(['Behavioral Analytics', 'Spatial Computing', 'Full-Stack Development', '3D Interfaces', 'Data Visualization'])
    ]);

    // Insert default contact content
    await pool.query(`
      INSERT INTO contact (id, title, subtitle, email)
      VALUES (1, $1, $2, $3)
      ON CONFLICT (id) DO UPDATE SET
        title = EXCLUDED.title,
        subtitle = EXCLUDED.subtitle,
        email = EXCLUDED.email
    `, ['Communication Protocols', 'Select your preferred method', 'hello@whittfieldholmes.com']);

    console.log('✅ Default content inserted');

    // Insert icons
    const icons = [
      { name: 'circle_analytics', category: 'Analytics', svg: `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="30" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="50" cy="50" r="5" fill="currentColor"/><path d="M50 50 L50 20 M50 50 L80 50 M50 50 L35 75" stroke="currentColor" stroke-width="2"/></svg>` },
      { name: 'mobile_device', category: 'Mobile', svg: `<svg viewBox="0 0 100 100"><rect x="30" y="10" width="40" height="70" rx="5" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="50" cy="85" r="3" fill="currentColor"/></svg>` },
      { name: 'data_layers', category: 'Data', svg: `<svg viewBox="0 0 100 100"><rect x="10" y="15" width="80" height="15" fill="currentColor" opacity="0.3"/><rect x="10" y="40" width="80" height="15" fill="currentColor" opacity="0.6"/><rect x="10" y="65" width="80" height="15" fill="currentColor"/></svg>` },
      { name: 'cube_3d', category: '3D', svg: `<svg viewBox="0 0 100 100"><path d="M50 20 L80 40 L80 70 L50 90 L20 70 L20 40 Z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M50 20 L50 50 M80 40 L50 50 M20 40 L50 50" stroke="currentColor" stroke-width="2"/></svg>` },
      { name: 'tool_wrench', category: 'Tools', svg: `<svg viewBox="0 0 100 100"><circle cx="30" cy="30" r="15" fill="none" stroke="currentColor" stroke-width="2"/><path d="M40 40 L75 75" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="75" cy="75" r="8" fill="currentColor"/></svg>` },
      { name: 'brain', category: 'AI', svg: `<svg viewBox="0 0 100 100"><path d="M35 30 Q25 30 25 40 Q25 50 30 55 Q25 60 25 70 Q25 80 35 80 L65 80 Q75 80 75 70 Q75 60 70 55 Q75 50 75 40 Q75 30 65 30 L50 30 L35 30" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="42" cy="45" r="3" fill="currentColor"/><circle cx="58" cy="45" r="3" fill="currentColor"/></svg>` },
      { name: 'book', category: 'Learning', svg: `<svg viewBox="0 0 100 100"><path d="M20 20 L20 80 L50 75 L80 80 L80 20 L50 25 Z" fill="none" stroke="currentColor" stroke-width="2"/><line x1="50" y1="25" x2="50" y2="75" stroke="currentColor" stroke-width="2"/><line x1="30" y1="35" x2="45" y2="33" stroke="currentColor" stroke-width="1.5"/><line x1="30" y1="45" x2="45" y2="43" stroke="currentColor" stroke-width="1.5"/><line x1="30" y1="55" x2="45" y2="53" stroke="currentColor" stroke-width="1.5"/></svg>` },
      { name: 'code_brackets', category: 'Development', svg: `<svg viewBox="0 0 100 100"><path d="M35 20 L15 50 L35 80" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M65 20 L85 50 L65 80" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><line x1="55" y1="20" x2="45" y2="80" stroke="currentColor" stroke-width="3"/></svg>` },
      { name: 'globe', category: 'Web', svg: `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="35" fill="none" stroke="currentColor" stroke-width="2"/><ellipse cx="50" cy="50" rx="15" ry="35" fill="none" stroke="currentColor" stroke-width="2"/><line x1="15" y1="50" x2="85" y2="50" stroke="currentColor" stroke-width="2"/></svg>` },
      { name: 'terminal', category: 'Development', svg: `<svg viewBox="0 0 100 100"><rect x="10" y="20" width="80" height="60" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M20 35 L30 45 L20 55" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><line x1="40" y1="55" x2="60" y2="55" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>` }
    ];

    for (const icon of icons) {
      await pool.query(`
        INSERT INTO icons (name, svg_code, category)
        VALUES ($1, $2, $3)
        ON CONFLICT (name) DO NOTHING
      `, [icon.name, icon.svg, icon.category]);
    }

    console.log(`✅ ${icons.length} icons inserted`);

    // Check if projects exist before inserting sample
    const existingProjects = await pool.query('SELECT COUNT(*) FROM projects');
    if (parseInt(existingProjects.rows[0].count) === 0) {
      // Insert sample project
      await pool.query(`
        INSERT INTO projects (
          project_number, title, category, year, description, full_description,
          icon_name, technologies, features, display_order
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      `, [
        '01',
        'Intently',
        'SaaS Platform',
        '2024',
        'Behavioral analytics engine with advanced intent classification',
        'Intently is a comprehensive SaaS platform that transforms user behavior into actionable insights.',
        'circle_analytics',
        JSON.stringify(['React', 'Node.js', 'PostgreSQL', 'Redis', 'Machine Learning']),
        JSON.stringify(['Real-time behavioral tracking', 'Advanced intent classification', 'Predictive analytics dashboard']),
        1
      ]);
      console.log('✅ Sample project inserted');
    } else {
      console.log('ℹ️  Projects already exist, skipping sample project');
    }

    console.log('🎉 PostgreSQL database initialized successfully!');
    console.log('');
    console.log('Next steps:');
    console.log('1. Create an admin user: POSTGRES_URL="..." node scripts/create-admin-postgres.js username password');
    console.log('2. Deploy to Vercel: vercel deploy --prod');

  } catch (error) {
    console.error('❌ Error initializing database:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

initializeDatabase();
