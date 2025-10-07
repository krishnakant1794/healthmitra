const express = require('express');
const { protect } = require('../middleware/auth');
const User = require('../models/User'); // Import the User model

const router = express.Router();

// @route   POST /api/profile/setup
// @desc    Save initial profile setup data (sex, age, history)
// @access  Private (Requires token)
router.post('/setup', protect, async (req, res) => {
    // req.userId is set by the 'protect' middleware after verifying the JWT.
    const userId = req.userId; 
    const { sex, age, preExistingConditions } = req.body;
    
    // Basic validation
    if (!sex || !age) {
        return res.status(400).json({ message: "Sex and Age are required fields." });
    }

    try {
        // Find the user by ID
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({ message: "User not found." });
        }

        // Update the profile sub-document fields
        user.profile.sex = sex;
        user.profile.age = age;
        user.profile.preExistingConditions = preExistingConditions;
        user.profile.isSetupComplete = true; // Mark setup as complete

        // Save the updated user document to MongoDB
        await user.save();
        
        console.log(`User ${userId} profile updated successfully.`);

        // Return a successful JSON response (Frontend expects this to show the "Saved" message)
        res.status(200).json({ 
            message: 'Profile data saved successfully.',
            userId: userId,
            profile: user.profile
        });

    } catch (error) {
        console.error('MongoDB Profile Save Error:', error);
        // Send back a server error response if the database operation fails
        res.status(500).json({ message: 'Server error during profile save.', error: error.message });
    }
});

module.exports = router;