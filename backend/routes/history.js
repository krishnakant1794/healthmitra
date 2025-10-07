const express = require('express');
const { protect } = require('../middleware/auth'); // Import the middleware
const router = express.Router();

// Mock data (temporary placeholder data)
const mockHistoryData = [
    { date: '2024-06-25', type: 'Migraine Attack', doctor: 'Dr. Sharma', notes: 'Prescribed Sumatriptan. Advised stress reduction.' },
    { date: '2024-05-10', type: 'Annual Checkup', doctor: 'Dr. Smith', notes: 'Blood work normal. Advised to increase Vitamin D intake.' },
    { date: '2024-03-01', type: 'Upper Respiratory Infection', doctor: 'Dr. Singh', notes: 'Confirmed mild flu. Treatment: Rest and hydration.' },
    { date: '2023-12-15', type: 'Allergy Test', doctor: 'Dr. Jones', notes: 'Positive for pollen. Started daily antihistamines.' },
    { date: '2023-09-05', type: 'Dermatitis flare-up', doctor: 'Dr. Lee', notes: 'Prescribed topical steroid cream for eczema.' },
    { date: '2023-04-20', type: 'Sprained Ankle', doctor: 'Dr. Patel', notes: 'Advised R.I.C.E. and physical therapy for 4 weeks.' },
];

// @route   GET /api/history
// @desc    Get user's health history
// @access  Private (Requires token)
router.get('/', protect, (req, res) => {
    // req.userId now contains the ID of the logged-in user, thanks to the 'protect' middleware.

    // In a real application, you would fetch data from a database based on req.userId
    // Example: const history = await HealthRecord.find({ user: req.userId });

    // For now, return mock data as JSON
    // 🔥 FIX: We must return JSON data for the frontend to parse correctly.
    res.status(200).json(mockHistoryData);
});

module.exports = router;