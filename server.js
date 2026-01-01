const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const initSqlJs = require('sql.js');
const fs = require('fs');
const session = require('express-session');
const bcrypt = require('bcryptjs');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET || process.env.JWT_SECRET || 'your-secret-key-change-this-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

app.use(express.static('public'));

// Clean URLs - serve HTML files without .html extension
app.get('*', (req, res, next) => {
  // Skip API routes
  if (req.path.startsWith('/api/')) {
    return next();
  }
  
  // Skip if path has an extension (like .css, .js, .png)
  if (req.path.match(/\.\w+$/)) {
    return next();
  }
  
  // Skip root (already handled)
  if (req.path === '/') {
    return res.sendFile(`${__dirname}/public/index.html`);
  }
  
  // Try to serve the .html file
  const filePath = `${__dirname}/public${req.path}.html`;
  if (fs.existsSync(filePath)) {
    return res.sendFile(filePath);
  }
  
  // Not found, continue to next middleware
  next();
});

let db;

// Load database
async function loadDatabase() {
  const SQL = await initSqlJs();
  
  if (fs.existsSync('portfolio.db')) {
    const buffer = fs.readFileSync('portfolio.db');
    db = new SQL.Database(buffer);
    console.log('📂 Database loaded from file');
  } else {
    db = new SQL.Database();
    console.log('⚠️  No database file found. Run: npm run init-db');
  }
}

// Save database
function saveDatabase() {
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync('portfolio.db', buffer);
}

// Helper to run queries
function queryAll(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const results = [];
  while (stmt.step()) {
    results.push(stmt.getAsObject());
  }
  stmt.free();
  return results;
}

function queryOne(sql, params = []) {
  const results = queryAll(sql, params);
  return results.length > 0 ? results[0] : null;
}

function runQuery(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.run(params);
  stmt.free();
  saveDatabase();
}

// Authentication middleware
function requireAuth(req, res, next) {
  if (req.session && req.session.userId) {
    next();
  } else {
    res.status(401).json({ error: 'Authentication required' });
  }
}

// ==================== AUTH ENDPOINTS ====================

app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password required' });
    }

    const user = queryOne('SELECT * FROM users WHERE username = ?', [username]);
    
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const passwordMatch = await bcrypt.compare(password, user.password_hash);
    
    if (!passwordMatch) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Set session
    req.session.userId = user.id;
    req.session.username = user.username;
    
    res.json({ success: true, username: user.username });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ error: 'Logout failed' });
    }
    res.json({ success: true });
  });
});

app.get('/api/check-auth', (req, res) => {
  if (req.session && req.session.userId) {
    res.json({ authenticated: true, username: req.session.username });
  } else {
    res.json({ authenticated: false });
  }
});

// ==================== HERO ENDPOINTS ====================

app.get('/api/hero', (req, res) => {
  try {
    const hero = queryOne('SELECT * FROM hero WHERE id = 1');
    res.json(hero);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/hero', requireAuth, (req, res) => {
  try {
    const { title, subtitle, description } = req.body;
    runQuery(`
      UPDATE hero 
      SET title = ?, subtitle = ?, description = ?
      WHERE id = 1
    `, [title, subtitle, description]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== ABOUT ENDPOINTS ====================

app.get('/api/about', (req, res) => {
  try {
    const about = queryOne('SELECT * FROM about WHERE id = 1');
    about.expertise = JSON.parse(about.expertise);
    res.json(about);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/about', requireAuth, (req, res) => {
  try {
    const { title, subtitle, philosophy_text, approach_text, currently_text, expertise } = req.body;
    runQuery(`
      UPDATE about 
      SET title = ?, subtitle = ?, philosophy_text = ?, approach_text = ?, currently_text = ?, expertise = ?
      WHERE id = 1
    `, [title, subtitle, philosophy_text, approach_text, currently_text, JSON.stringify(expertise)]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== CONTACT ENDPOINTS ====================

app.get('/api/contact', (req, res) => {
  try {
    const contact = queryOne('SELECT * FROM contact WHERE id = 1');
    res.json(contact);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/contact', requireAuth, (req, res) => {
  try {
    const { title, subtitle, email } = req.body;
    runQuery(`
      UPDATE contact 
      SET title = ?, subtitle = ?, email = ?
      WHERE id = 1
    `, [title, subtitle, email]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== ICONS ENDPOINTS ====================

app.get('/api/icons', (req, res) => {
  try {
    const icons = queryAll('SELECT * FROM icons ORDER BY category, name');
    res.json(icons);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/icons/:name', (req, res) => {
  try {
    const icon = queryOne('SELECT * FROM icons WHERE name = ?', [req.params.name]);
    res.json(icon);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== PROJECTS ENDPOINTS ====================

app.get('/api/projects', (req, res) => {
  try {
    const projects = queryAll(`
      SELECT * FROM projects 
      ORDER BY display_order ASC
    `);
    
    // Parse JSON fields and get screenshots for each project
    projects.forEach(project => {
      project.technologies = JSON.parse(project.technologies);
      project.features = JSON.parse(project.features);
      
      const screenshots = queryAll(`
        SELECT * FROM project_screenshots 
        WHERE project_id = ? 
        ORDER BY display_order ASC
      `, [project.id]);
      
      project.screenshots = screenshots;
    });
    
    res.json(projects);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/projects/:id', (req, res) => {
  try {
    const project = queryOne('SELECT * FROM projects WHERE id = ?', [req.params.id]);
    
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    project.technologies = JSON.parse(project.technologies);
    project.features = JSON.parse(project.features);
    
    const screenshots = queryAll(`
      SELECT * FROM project_screenshots 
      WHERE project_id = ? 
      ORDER BY display_order ASC
    `, [project.id]);
    
    project.screenshots = screenshots;
    res.json(project);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/projects', requireAuth, (req, res) => {
  try {
    const {
      project_number,
      title,
      category,
      year,
      description,
      full_description,
      icon_name,
      technologies,
      features,
      status,
      timeline,
      role,
      screenshots
    } = req.body;
    
    // Get the next display order
    const maxOrder = queryOne('SELECT MAX(display_order) as max FROM projects');
    const display_order = (maxOrder.max || 0) + 1;
    
    const stmt = db.prepare(`
      INSERT INTO projects (
        project_number, title, category, year, description, full_description,
        icon_name, technologies, features, status, timeline, role, display_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    stmt.run([
      project_number,
      title,
      category,
      year,
      description,
      full_description,
      icon_name,
      JSON.stringify(technologies),
      JSON.stringify(features),
      status || 'In Production',
      timeline || '6 months',
      role || 'Lead Developer',
      display_order
    ]);
    
    const projectId = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
    stmt.free();
    
    // Insert screenshots
    if (screenshots && screenshots.length > 0) {
      screenshots.forEach((screenshot, index) => {
        const screenshotStmt = db.prepare(`
          INSERT INTO project_screenshots (project_id, screenshot_url, caption, display_order)
          VALUES (?, ?, ?, ?)
        `);
        screenshotStmt.run([projectId, screenshot.screenshot_url, screenshot.caption, index + 1]);
        screenshotStmt.free();
      });
    }
    
    saveDatabase();
    res.json({ success: true, id: projectId });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/projects/:id', requireAuth, (req, res) => {
  try {
    const {
      project_number,
      title,
      category,
      year,
      description,
      full_description,
      icon_name,
      technologies,
      features,
      status,
      timeline,
      role,
      screenshots
    } = req.body;
    
    runQuery(`
      UPDATE projects 
      SET project_number = ?, title = ?, category = ?, year = ?, 
          description = ?, full_description = ?, icon_name = ?,
          technologies = ?, features = ?, status = ?, timeline = ?, role = ?,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [
      project_number,
      title,
      category,
      year,
      description,
      full_description,
      icon_name,
      JSON.stringify(technologies),
      JSON.stringify(features),
      status,
      timeline,
      role,
      req.params.id
    ]);
    
    // Delete existing screenshots
    runQuery('DELETE FROM project_screenshots WHERE project_id = ?', [req.params.id]);
    
    // Insert new screenshots
    if (screenshots && screenshots.length > 0) {
      screenshots.forEach((screenshot, index) => {
        const stmt = db.prepare(`
          INSERT INTO project_screenshots (project_id, screenshot_url, caption, display_order)
          VALUES (?, ?, ?, ?)
        `);
        stmt.run([req.params.id, screenshot.screenshot_url, screenshot.caption, index + 1]);
        stmt.free();
      });
      saveDatabase();
    }
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/projects/:id', requireAuth, (req, res) => {
  try {
    // Delete screenshots first
    runQuery('DELETE FROM project_screenshots WHERE project_id = ?', [req.params.id]);
    // Delete project
    runQuery('DELETE FROM projects WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Reorder projects - with pre-auth logging
app.put('/api/projects/reorder', (req, res, next) => {
  console.log('🔔 REORDER ENDPOINT HIT - Body:', req.body);
  console.log('🔔 Auth session:', req.session ? 'exists' : 'missing');
  next();
}, requireAuth, (req, res) => {
  try {
    console.log('📝 Reorder request received (authenticated):', req.body);
    
    const { projects } = req.body;
    
    if (!projects || !Array.isArray(projects)) {
      console.error('❌ Invalid projects data:', projects);
      return res.status(400).json({ error: 'Invalid projects data' });
    }
    
    if (!db) {
      console.error('❌ Database not loaded!');
      return res.status(500).json({ error: 'Database not initialized' });
    }
    
    console.log(`📊 Updating ${projects.length} projects...`);
    
    projects.forEach((item, index) => {
      const projectNumber = String(item.display_order).padStart(2, '0');
      console.log(`  Updating project ${item.id}: order=${item.display_order}, number=${projectNumber}`);
      
      const stmt = db.prepare('UPDATE projects SET display_order = ?, project_number = ? WHERE id = ?');
      stmt.run([item.display_order, projectNumber, item.id]);
      stmt.free();
    });
    
    saveDatabase();
    console.log('✅ Projects reordered successfully');
    res.json({ success: true });
  } catch (error) {
    console.error('❌ Error reordering projects:', error);
    res.status(500).json({ error: error.message });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start server
loadDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📊 API available at http://localhost:${PORT}/api`);
    console.log(`⚙️  Admin interface at http://localhost:${PORT}/admin.html`);
    console.log(`🌐 Portfolio at http://localhost:${PORT}/portfolio.html`);
  });
}).catch(error => {
  console.error('❌ Failed to start server:', error);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGINT', () => {
  if (db) {
    saveDatabase();
    db.close();
  }
  process.exit(0);
});
