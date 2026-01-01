const { queryAll, queryOne, runQuery, getPool } = require('../../lib/db');
const { requireAuth } = require('../../lib/auth');

async function getProjects(req, res) {
  try {
    const projects = await queryAll('SELECT * FROM projects ORDER BY display_order ASC');

    // Get screenshots for each project
    for (const project of projects) {
      project.technologies = JSON.parse(project.technologies || '[]');
      project.features = JSON.parse(project.features || '[]');

      const screenshots = await queryAll(
        'SELECT * FROM project_screenshots WHERE project_id = $1 ORDER BY display_order ASC',
        [project.id]
      );
      project.screenshots = screenshots;
    }

    res.json(projects);
  } catch (error) {
    console.error('Error fetching projects:', error);
    res.status(500).json({ error: error.message });
  }
}

async function createProject(req, res) {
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
      website_url,
      github_url,
      screenshots
    } = req.body;

    // Get the next display order
    const maxOrder = await queryOne('SELECT MAX(display_order) as max FROM projects');
    const display_order = (maxOrder?.max || 0) + 1;

    const pool = getPool();
    const result = await pool.query(`
      INSERT INTO projects (
        project_number, title, category, year, description, full_description,
        icon_name, technologies, features, status, timeline, role, website_url, github_url, display_order
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
      RETURNING id
    `, [
      project_number, title, category, year, description, full_description,
      icon_name, JSON.stringify(technologies), JSON.stringify(features),
      status || 'In Production', timeline || '6 months', role || 'Lead Developer',
      website_url || null, github_url || null, display_order
    ]);

    const projectId = result.rows[0].id;

    // Insert screenshots
    if (screenshots && screenshots.length > 0) {
      for (let i = 0; i < screenshots.length; i++) {
        const screenshot = screenshots[i];
        await pool.query(`
          INSERT INTO project_screenshots (project_id, screenshot_url, caption, size, display_order)
          VALUES ($1, $2, $3, $4, $5)
        `, [projectId, screenshot.screenshot_url, screenshot.caption, screenshot.size || 'large', i + 1]);
      }
    }

    res.json({ success: true, id: projectId });
  } catch (error) {
    console.error('Error creating project:', error);
    res.status(500).json({ error: error.message });
  }
}

module.exports = async function handler(req, res) {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method === 'GET') {
    return getProjects(req, res);
  }

  if (req.method === 'POST') {
    return requireAuth(createProject)(req, res);
  }

  return res.status(405).json({ error: 'Method not allowed' });
};
