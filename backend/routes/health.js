// routes/health.js

const express = require('express');
const jwt = require('jsonwebtoken');

const router = express.Router();

// Middleware to protect routes (checks for a valid JWT)
const protect = (req, res, next) => {
    let token;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ) {
        try {
            token = req.headers.authorization.split(' ')[1];

            // Verify token and get user ID
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            
            // You would normally fetch the user here by ID: req.user = await User.findById(decoded.id).select('-password');
            req.userId = decoded.id; // Just attach the user ID for simplicity
            next();
        } catch (error) {
            console.error(error);
            res.status(401).json({ message: 'Not authorized, token failed' });
        }
    }

    if (!token) {
        res.status(401).json({ message: 'Not authorized, no token' });
    }
};

// @route GET /api/health/history
// @desc Get user's health history (PROTECTED ROUTE)
router.get('/history', protect, (req, res) => {
  // In a real app, you would use req.userId to fetch data from the database
  const mockHistory = [
    { id: 101, date: '2024-01-15', condition: 'Flu', details: 'Fever and body aches.' },
    { id: 102, date: '2023-11-01', condition: 'Checkup', details: 'Routine annual checkup.' },
  ];
  res.json(mockHistory);
});

module.exports = router;