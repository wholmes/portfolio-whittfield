const { verifyToken, getTokenFromHeader } = require('../lib/auth');

module.exports = async function handler(req, res) {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const token = getTokenFromHeader(req);

  if (!token) {
    return res.json({ authenticated: false });
  }

  const decoded = verifyToken(token);

  if (!decoded) {
    return res.json({ authenticated: false });
  }

  res.json({ authenticated: true, username: decoded.username });
};

