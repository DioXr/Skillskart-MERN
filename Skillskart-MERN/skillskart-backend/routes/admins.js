// routes/admins.js
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const auth = require('../middleware/auth');
const Admin = require('../models/Admin');

// @route   GET /api/admins
// @desc    Get all admin accounts (Super Admin only)
router.get('/', auth, async (req, res) => {
    try {
        const requester = await Admin.findById(req.admin.id);
        if (requester.assigned_language_id !== null) {
            return res.status(403).json({ message: 'Authorization Denied' });
        }
        const admins = await Admin.find().select('-password');
        res.json(admins);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Server Error' });
    }
});

// @route   POST /api/admins
// @desc    Create a new admin account (Super Admin only)
router.post('/', auth, async (req, res) => {
    try {
        const requester = await Admin.findById(req.admin.id);
        if (requester.assigned_language_id !== null) {
            return res.status(403).json({ message: 'Authorization Denied' });
        }

        const { username, password, assigned_language_id } = req.body;
        
        let admin = await Admin.findOne({ username });
        if (admin) {
            return res.status(400).json({ message: 'Admin with that username already exists' });
        }

        admin = new Admin({
            username,
            password,
            assigned_language_id: assigned_language_id || null
        });

        const salt = await bcrypt.genSalt(10);
        admin.password = await bcrypt.hash(password, salt);
        await admin.save();
        res.status(201).json({ message: 'Admin created successfully' });

    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Server Error' });
    }
});

module.exports = router;