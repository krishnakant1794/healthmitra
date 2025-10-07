// routes/auth.js

const express = require('express');
const bcrypt = require('bcryptjs'); // <--- ⚠️ CRITICAL: Import bcryptjs for hashing/comparison
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

// Helper function to generate JWT
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d', // Token expires in 30 days
    });
};

// @route POST /api/auth/register
// @desc Register a new user
router.post('/register', async (req, res) => {
    const { email, password } = req.body;

    try {
        let user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({ message: 'User already exists' });
        }
        
        // NOTE: The password hashing happens automatically in the User Model's pre('save') hook.
        user = await User.create({ email, password });

        res.status(201).json({
            _id: user._id,
            email: user.email,
            token: generateToken(user._id),
        });
    } catch (error) {
        console.error("Registration Error:", error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route POST /api/auth/login
// @desc Authenticate user & get token
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email });

        // 1. Check if user exists AND if the password matches using the custom method.
        if (user && (await user.matchPassword(password))) {
            // 2. Success: Send back user data and token
            res.json({
                _id: user._id,
                email: user.email,
                token: generateToken(user._id),
            });
        } else {
            // 3. Failure: Invalid credentials
            res.status(401).json({ message: 'Invalid credentials' });
        }
    } catch (error) {
        // This catch block usually catches errors within bcrypt.compare or Mongoose connection issues.
        console.error("Login Route Error:", error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;