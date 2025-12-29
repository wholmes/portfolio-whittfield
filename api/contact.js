const { queryOne, runQuery } = require('../lib/db');
const { requireAuth } = require('../lib/auth');

async function getContact(req, res) {
  try {
    const contact = await queryOne('SELECT * FROM contact WHERE id = 1');
    res.json(contact);
  } catch (error) {
    console.error('Error fetching contact:', error);
    res.status(500).json({ error: error.message });
  }
}

async function updateContact(req, res) {
  try {
    const { title, subtitle, email } = req.body;
    await runQuery(
      'UPDATE contact SET title = $1, subtitle = $2, email = $3 WHERE id = 1',
      [title, subtitle, email]
    );
    res.json({ success: true });
  } catch (error) {
    console.error('Error updating contact:', error);
    res.status(500).json({ error: error.message });
  }
}

module.exports = async function handler(req, res) {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method === 'GET') {
    return getContact(req, res);
  }

  if (req.method === 'PUT') {
    return requireAuth(updateContact)(req, res);
  }

  return res.status(405).json({ error: 'Method not allowed' });
};

