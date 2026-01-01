const { queryAll, queryOne, runQuery, getPool } = require('../../lib/db');
const { requireAuth } = require('../../lib/auth');

async function getProject(req, res) {
  try {
    const { id } = req.query;
    const project = await queryOne('SELECT * FROM projects WHERE id = $1', [id]);

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    project.technologies = JSON.parse(project.technologies || '[]');
    project.features = JSON.parse(project.features || '[]');

    const screenshots = await queryAll(
      'SELECT * FROM project_screenshots WHERE project_id = $1 ORDER BY display_order ASC',
      [id]
    );
    project.screenshots = screenshots;

    res.json(project);
  } catch (error) {
    console.error('Error fetching project:', error);
    res.status(500).json({ error: error.message });
  }
}

async function updateProject(req, res) {
  try {
    const { id } = req.query;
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

    const pool = getPool();

    await pool.query(`
      UPDATE projects 
      SET project_number = $1, title = $2, category = $3, 
          year = $4, description = $5, full_description = $6, 
          icon_name = $7, technologies = $8, 
          features = $9, status = $10, timeline = $11, 
          role = $12, website_url = $13, github_url = $14, updated_at = NOW()
      WHERE id = $15
    `, [
      project_number, title, category, year, description, full_description,
      icon_name, JSON.stringify(technologies), JSON.stringify(features),
      status, timeline, role, website_url || null, github_url || null, id
    ]);

    // Delete existing screenshots
    await pool.query('DELETE FROM project_screenshots WHERE project_id = $1', [id]);

    // Insert new screenshots
    if (screenshots && screenshots.length > 0) {
      for (let i = 0; i < screenshots.length; i++) {
        const screenshot = screenshots[i];
        await pool.query(`
          INSERT INTO project_screenshots (project_id, screenshot_url, caption, size, display_order)
          VALUES ($1, $2, $3, $4, $5)
        `, [id, screenshot.screenshot_url, screenshot.caption, screenshot.size || 'large', i + 1]);
      }
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Error updating project:', error);
    res.status(500).json({ error: error.message });
  }
}

async function deleteProject(req, res) {
  try {
    const { id } = req.query;
    const pool = getPool();

    // Delete screenshots first
    await pool.query('DELETE FROM project_screenshots WHERE project_id = $1', [id]);
    // Delete project
    await pool.query('DELETE FROM projects WHERE id = $1', [id]);

    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting project:', error);
    res.status(500).json({ error: error.message });
  }
}

module.exports = async function handler(req, res) {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method === 'GET') {
    return getProject(req, res);
  }

  if (req.method === 'PUT') {
    return requireAuth(updateProject)(req, res);
  }

  if (req.method === 'DELETE') {
    return requireAuth(deleteProject)(req, res);
  }

  return res.status(405).json({ error: 'Method not allowed' });
};
