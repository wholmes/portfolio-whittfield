const { getPool } = require('../../lib/db');
const { requireAuth } = require('../../lib/auth');

async function reorderProjects(req, res) {
  try {
    const { projects } = req.body;

    if (!projects || !Array.isArray(projects)) {
      return res.status(400).json({ error: 'Invalid projects data' });
    }

    const pool = getPool();

    for (const item of projects) {
      const projectNumber = String(item.display_order).padStart(2, '0');
      await pool.query(
        'UPDATE projects SET display_order = $1, project_number = $2 WHERE id = $3',
        [item.display_order, projectNumber, item.id]
      );
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Error reordering projects:', error);
    res.status(500).json({ error: error.message });
  }
}

module.exports = async function handler(req, res) {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'PUT') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  return requireAuth(reorderProjects)(req, res);
};
