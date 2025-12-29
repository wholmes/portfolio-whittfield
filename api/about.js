const { queryOne, runQuery } = require('../lib/db');
const { requireAuth } = require('../lib/auth');

async function getAbout(req, res) {
  try {
    const about = await queryOne('SELECT * FROM about WHERE id = 1');
    if (about && about.expertise) {
      about.expertise = JSON.parse(about.expertise);
    }
    res.json(about);
  } catch (error) {
    console.error('Error fetching about:', error);
    res.status(500).json({ error: error.message });
  }
}

async function updateAbout(req, res) {
  try {
    const { title, subtitle, philosophy_text, approach_text, currently_text, expertise } = req.body;
    await runQuery(
      `UPDATE about 
       SET title = $1, subtitle = $2, philosophy_text = $3, approach_text = $4, currently_text = $5, expertise = $6 
       WHERE id = 1`,
      [title, subtitle, philosophy_text, approach_text, currently_text, JSON.stringify(expertise)]
    );
    res.json({ success: true });
  } catch (error) {
    console.error('Error updating about:', error);
    res.status(500).json({ error: error.message });
  }
}

module.exports = async function handler(req, res) {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method === 'GET') {
    return getAbout(req, res);
  }

  if (req.method === 'PUT') {
    return requireAuth(updateAbout)(req, res);
  }

  return res.status(405).json({ error: 'Method not allowed' });
};

