const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET;

function authMiddleware(req, res, next) {
  try {
    const token = req.cookies && req.cookies.token;
    if (!token) return res.status(401).json({ message: 'No auth token' });

    jwt.verify(token, JWT_SECRET, (err, payload) => {
      if (err) return res.status(401).json({ message: 'Invalid token' });
      // attach payload (should contain username and id)
      req.user = payload;
      next();
    });
  } catch (err) {
    return res.status(500).json({ message: `Auth middleware error: ${err}` });
  }
}

module.exports = authMiddleware;
