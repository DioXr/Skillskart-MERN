// routes/users.js
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const userAuth = require('../middleware/userAuth');

// Register a new user
router.post('/register', async (req, res) => {
  const { email, password } = req.body;
  try {
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ message: 'User already exists' });
    }
    user = new User({ email, password });
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);
    await user.save();
    const payload = { user: { id: user.id } };
    jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' }, (err, token) => {
      if (err) throw err;
      res.json({ token });
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// Log in a user
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    try {
      let user = await User.findOne({ email });
      if (!user) {
        return res.status(400).json({ message: 'Invalid credentials' });
      }
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(400).json({ message: 'Invalid credentials' });
      }
      const payload = { user: { id: user.id } };
      jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' }, (err, token) => {
        if (err) throw err;
        res.json({ token });
      });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get the logged-in user's profile
router.get('/me', userAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server Error' });
  }
});

// Get the progress of the logged-in user
router.get('/progress', userAuth, async (req, res) => {
  try {
    if (!req.user) { return res.json({}); }
    const user = await User.findById(req.user.id).select('progress');
    if (!user) { return res.json({}); }
    res.json(user.progress);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server Error' });
  }
});

// In routes/users.js

// @route   POST /api/users/progress
// @desc    Update the progress of the logged-in user
router.post('/progress', userAuth, async (req, res) => {
  const { languageId, topic } = req.body;
  try {
    const user = await User.findById(req.user.id);
    const progressMap = user.progress || new Map();

    const topicsCompleted = progressMap.get(languageId) || [];

    if (topicsCompleted.includes(topic)) {
      const updatedTopics = topicsCompleted.filter(t => t !== topic);
      progressMap.set(languageId, updatedTopics);
    } else {
      topicsCompleted.push(topic);
      progressMap.set(languageId, topicsCompleted);
    }

    user.progress = progressMap;
    user.markModified('progress');
    await user.save();

    // Find the updated user again to return the full object
    const updatedUser = await User.findById(req.user.id).select('-password');
    res.json(updatedUser); // <-- This now returns the full user object

  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server Error' });
  }
});

// Upgrade a user to premium (mock)
router.post('/subscribe', userAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    user.subscription = 'premium';
    await user.save();
    res.json(user);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server Error' });
  }
});

module.exports = router;