/**
 * Migrate data from SQLite to PostgreSQL
 * 
 * Usage:
 * POSTGRES_URL="your-url" node scripts/migrate-sqlite-to-postgres.js
 */

const { Pool } = require('pg');
const initSqlJs = require('sql.js');
const fs = require('fs');

async function migrate() {
  console.log('🔄 Migrating data from SQLite to PostgreSQL...\n');

  // Check for SQLite database
  if (!fs.existsSync('portfolio.db')) {
    console.error('❌ portfolio.db not found!');
    process.exit(1);
  }

  // Connect to PostgreSQL
  const connectionString = process.env.POSTGRES_URL || process.env.DATABASE_URL;
  if (!connectionString) {
    console.error('❌ No POSTGRES_URL or DATABASE_URL found');
    process.exit(1);
  }

  const pool = new Pool({
    connectionString,
    ssl: { rejectUnauthorized: false }
  });

  // Load SQLite
  const SQL = await initSqlJs();
  const buffer = fs.readFileSync('portfolio.db');
  const sqlite = new SQL.Database(buffer);

  try {
    // Helper to query SQLite
    function sqliteQuery(sql) {
      const stmt = sqlite.prepare(sql);
      const results = [];
      while (stmt.step()) {
        results.push(stmt.getAsObject());
      }
      stmt.free();
      return results;
    }

    // Migrate Hero
    console.log('📝 Migrating hero...');
    const hero = sqliteQuery('SELECT * FROM hero WHERE id = 1')[0];
    if (hero) {
      await pool.query(`
        INSERT INTO hero (id, title, subtitle, description)
        VALUES (1, $1, $2, $3)
        ON CONFLICT (id) DO UPDATE SET
          title = EXCLUDED.title,
          subtitle = EXCLUDED.subtitle,
          description = EXCLUDED.description
      `, [hero.title, hero.subtitle, hero.description]);
      console.log('  ✅ Hero migrated');
    }

    // Migrate About
    console.log('📝 Migrating about...');
    const about = sqliteQuery('SELECT * FROM about WHERE id = 1')[0];
    if (about) {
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
      `, [about.title, about.subtitle, about.philosophy_text, about.approach_text, about.currently_text, about.expertise]);
      console.log('  ✅ About migrated');
    }

    // Migrate Contact
    console.log('📝 Migrating contact...');
    const contact = sqliteQuery('SELECT * FROM contact WHERE id = 1')[0];
    if (contact) {
      await pool.query(`
        INSERT INTO contact (id, title, subtitle, email)
        VALUES (1, $1, $2, $3)
        ON CONFLICT (id) DO UPDATE SET
          title = EXCLUDED.title,
          subtitle = EXCLUDED.subtitle,
          email = EXCLUDED.email
      `, [contact.title, contact.subtitle, contact.email]);
      console.log('  ✅ Contact migrated');
    }

    // Migrate Icons
    console.log('📝 Migrating icons...');
    const icons = sqliteQuery('SELECT * FROM icons');
    for (const icon of icons) {
      await pool.query(`
        INSERT INTO icons (name, svg_code, category)
        VALUES ($1, $2, $3)
        ON CONFLICT (name) DO UPDATE SET
          svg_code = EXCLUDED.svg_code,
          category = EXCLUDED.category
      `, [icon.name, icon.svg_code, icon.category]);
    }
    console.log(`  ✅ ${icons.length} icons migrated`);

    // Clear existing projects and screenshots in PostgreSQL
    console.log('📝 Clearing existing projects...');
    await pool.query('DELETE FROM project_screenshots');
    await pool.query('DELETE FROM projects');
    
    // Reset sequence
    await pool.query('ALTER SEQUENCE projects_id_seq RESTART WITH 1');
    await pool.query('ALTER SEQUENCE project_screenshots_id_seq RESTART WITH 1');

    // Migrate Projects
    console.log('📝 Migrating projects...');
    const projects = sqliteQuery('SELECT * FROM projects ORDER BY display_order ASC');
    
    for (const project of projects) {
      const result = await pool.query(`
        INSERT INTO projects (
          project_number, title, category, year, description, full_description,
          icon_name, technologies, features, status, timeline, role, display_order
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
        RETURNING id
      `, [
        project.project_number,
        project.title,
        project.category,
        project.year,
        project.description,
        project.full_description,
        project.icon_name,
        project.technologies,
        project.features,
        project.status || 'In Production',
        project.timeline || '6 months',
        project.role || 'Lead Developer',
        project.display_order
      ]);

      const newProjectId = result.rows[0].id;

      // Migrate screenshots for this project
      const screenshots = sqliteQuery(`SELECT * FROM project_screenshots WHERE project_id = ${project.id} ORDER BY display_order ASC`);
      for (const screenshot of screenshots) {
        await pool.query(`
          INSERT INTO project_screenshots (project_id, screenshot_url, caption, display_order)
          VALUES ($1, $2, $3, $4)
        `, [newProjectId, screenshot.screenshot_url, screenshot.caption, screenshot.display_order]);
      }
    }
    console.log(`  ✅ ${projects.length} projects migrated with screenshots`);

    // Migrate Users (if any)
    console.log('📝 Checking for users...');
    try {
      const users = sqliteQuery('SELECT * FROM users');
      for (const user of users) {
        await pool.query(`
          INSERT INTO users (username, password_hash)
          VALUES ($1, $2)
          ON CONFLICT (username) DO UPDATE SET
            password_hash = EXCLUDED.password_hash
        `, [user.username, user.password_hash]);
      }
      if (users.length > 0) {
        console.log(`  ✅ ${users.length} users migrated`);
      }
    } catch (e) {
      console.log('  ℹ️  No users table in SQLite or empty');
    }

    console.log('\n🎉 Migration complete!');

  } catch (error) {
    console.error('❌ Migration error:', error);
    process.exit(1);
  } finally {
    sqlite.close();
    await pool.end();
  }
}

migrate();

