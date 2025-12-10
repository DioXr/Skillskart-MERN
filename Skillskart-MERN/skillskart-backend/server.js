// server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

const MONGO_URI = 'mongodb://127.0.0.1:27017/skillskartDB';
mongoose.connect(MONGO_URI)
  .then(() => console.log('Successfully connected to local MongoDB!'))
  .catch(err => console.error('Connection error', err));

// API Routes
const adminRoutes = require('./routes/admin');
const userRoutes = require('./routes/users');
const requestRoutes = require('./routes/requests');
const adminManagementRoutes = require('./routes/admins');
const userManagementRoutes = require('./routes/userManagement');
const roadmapRoutes = require('./routes/roadmap'); // This has all content routes

// Use the routes
app.use('/api/admin', adminRoutes);
app.use('/api/users', userRoutes);
app.use('/api/requests', requestRoutes);
app.use('/api/admins', adminManagementRoutes);
app.use('/api/users/manage', userManagementRoutes);
app.use('/api/roadmap', roadmapRoutes); // All roadmap/language routes are here

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});