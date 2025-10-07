// server.js

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const authRoutes = require('./routes/auth');
const healthRoutes = require('./routes/health');
// 🔥 NEW: Import the routes
const historyRoutes = require('./routes/history');
const chatRoutes = require('./routes/chat');
const analyzeRoutes = require('./routes/analyze');
const profileRoutes = require('./routes/profile');
// The auth routes (login/register) you already have
// const authRoutes = require('./routes/auth'); 

dotenv.config();
connectDB(); // Connect to the database

const app = express();

// Middleware
app.use(cors()); // Allows cross-origin requests from your frontend
app.use(express.json());
app.use(express.urlencoded({ extended: false })); // Allows parsing JSON body data
 // 🔥 NEW: Define the protected API routes
app.use('/api/history', historyRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/analyze', analyzeRoutes);
app.use('/api/profile', profileRoutes);
// You already have: app.use('/api/auth', authRoutes);
// Define Routes
app.use('/api/auth', authRoutes);
app.use('/api/health', healthRoutes);

// Simple welcome route for testing
app.get('/', (req, res) => {
  res.send('HealthMitra Backend API is running...');
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));