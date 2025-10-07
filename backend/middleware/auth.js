const jwt = require('jsonwebtoken');

// ⚠️ IMPORTANT: Replace 'YOUR_SECRET_KEY' with the actual secret used in your user model/login route!
const JWT_SECRET = process.env.JWT_SECRET || 'YOUR_SECRET_KEY'; 

const protect = (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Get token from header (Format: Bearer <token>)
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(token, JWT_SECRET);

      // Attach the user ID to the request object
      // This allows protected routes to know which user is logged in
      req.userId = decoded.id; 

      next();
    } catch (error) {
      console.error(error);
      // 🔥 FIX: Error hone par SAAF SAAF JSON response bhejein, HTML nahi.
      return res.status(401).json({ message: 'Not authorized, token failed or expired.' });
    }
  }

  if (!token) {
    // 🔥 FIX: Token missing hone par SAAF SAAF JSON response bhejein, HTML nahi.
    return res.status(401).json({ message: 'Not authorized, no token.' });
  }
};

module.exports = { protect };