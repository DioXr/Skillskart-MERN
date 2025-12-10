// routes/userManagement.js
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Admin = require('../models/Admin');
const User = require('../models/User');

// Middleware to check if user is a Super Admin
const superAdminAuth = async (req, res, next) => {
    try {
        const admin = await Admin.findById(req.admin.id);
        if (admin.assigned_language_id !== null) {
            return res.status(403).json({ message: 'Authorization Denied: Super Admins only.' });
        }
        next();
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @route   GET /api/users/manage
// @desc    Get all users (Super Admin only)
router.get('/', [auth, superAdminAuth], async (req, res) => {
    try {
        const users = await User.find().select('-password').sort({ _id: -1 });
        res.json(users);
    } catch (err) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// @route   PUT /api/users/manage/:id
// @desc    Update a user's subscription (Super Admin only)
router.put('/:id', [auth, superAdminAuth], async (req, res) => {
    const { subscription } = req.body;
    try {
        const user = await User.findByIdAndUpdate(
            req.params.id,
            { $set: { subscription } },
            { new: true }
        ).select('-password');
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json(user);
    } catch (err) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// @route   DELETE /api/users/manage/:id
// @desc    Delete a user (Super Admin only)
router.delete('/:id', [auth, superAdminAuth], async (req, res) => {
    try {
        const user = await User.findByIdAndDelete(req.params.id);
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json({ message: 'User deleted' });
    } catch (err) {
        res.status(500).json({ message: 'Server Error' });
    }
});

module.exports = router;