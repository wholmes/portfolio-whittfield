const { queryAll, queryOne } = require('../lib/db');

module.exports = async function handler(req, res) {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Check if specific icon requested via query param
    const { name } = req.query;
    
    if (name) {
      const icon = await queryOne('SELECT * FROM icons WHERE name = $1', [name]);
      return res.json(icon);
    }

    const icons = await queryAll('SELECT * FROM icons ORDER BY category, name');
    res.json(icons);
  } catch (error) {
    console.error('Error fetching icons:', error);
    res.status(500).json({ error: error.message });
  }
};

