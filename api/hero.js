const { queryOne, runQuery } = require('../lib/db');
const { requireAuth } = require('../lib/auth');

async function getHero(req, res) {
  try {
    const hero = await queryOne('SELECT * FROM hero WHERE id = 1');
    res.json(hero);
  } catch (error) {
    console.error('Error fetching hero:', error);
    res.status(500).json({ error: error.message });
  }
}

async function updateHero(req, res) {
  try {
    const { title, subtitle, description } = req.body;
    await runQuery(
      'UPDATE hero SET title = $1, subtitle = $2, description = $3 WHERE id = 1',
      [title, subtitle, description]
    );
    res.json({ success: true });
  } catch (error) {
    console.error('Error updating hero:', error);
    res.status(500).json({ error: error.message });
  }
}

module.exports = async function handler(req, res) {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method === 'GET') {
    return getHero(req, res);
  }

  if (req.method === 'PUT') {
    return requireAuth(updateHero)(req, res);
  }

  return res.status(405).json({ error: 'Method not allowed' });
};

