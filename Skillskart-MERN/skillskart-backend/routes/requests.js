// routes/requests.js
const express = require('express');
const router = express.Router();
const userAuth = require('../middleware/userAuth');
const auth = require('../middleware/auth');
const NoteRequest = require('../models/NoteRequest');
const Admin = require('../models/Admin');

// @route   POST /api/requests
// @desc    A user creates a new note request
router.post('/', userAuth, async (req, res) => {
    const { topicId, topicTitle, languageId } = req.body;
    try {
        // Check if a request already exists
        const existingRequest = await NoteRequest.findOne({ user: req.user.id, topicId });
        if (existingRequest) {
            return res.status(400).json({ message: 'Request for this topic already exists.' });
        }

        const newRequest = new NoteRequest({
            user: req.user.id,
            topicId,
            topicTitle,
            languageId
        });

        await newRequest.save();
        res.status(201).json(newRequest);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Server Error' });
    }
});

// @route   GET /api/requests
// @desc    An admin/expert views note requests
router.get('/', auth, async (req, res) => {
    try {
        const admin = await Admin.findById(req.admin.id);
        
        let query = {};
        // If admin is a language expert, only show requests for their language
        if (admin.assigned_language_id) {
            query.languageId = admin.assigned_language_id;
        }

        const requests = await NoteRequest.find(query).populate('user', 'email').sort({ createdAt: -1 });
        res.json(requests);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Server Error' });
    }
});

// @route   PUT /api/requests/:id
// @desc    An expert fulfills a request
router.put('/:id', auth, async (req, res) => {
    const { responseNotes } = req.body;
    try {
        const request = await NoteRequest.findById(req.params.id);
        if (!request) {
            return res.status(404).json({ message: 'Request not found' });
        }

        // Add security check here to ensure expert has permission for this language
        
        request.status = 'fulfilled';
        request.responseNotes = responseNotes;
        await request.save();
        
        res.json(request);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Server Error' });
    }
});
// In routes/requests.js, add this before module.exports

// @route   GET /api/requests/my-requests
// @desc    Get all requests for the logged-in user
router.get('/my-requests', userAuth, async (req, res) => {
    try {
        const requests = await NoteRequest.find({ user: req.user.id }).sort({ createdAt: -1 });
        res.json(requests);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Server Error' });
    }
});

// In routes/requests.js

// @route   GET /api/requests/check/:topicId
// @desc    Check if a request already exists for a topic
router.get('/check/:topicId', userAuth, async (req, res) => {
    try {
        const existingRequest = await NoteRequest.findOne({ user: req.user.id, topicId: req.params.topicId });
        if (existingRequest) {
            return res.json({ exists: true });
        }
        res.json({ exists: false });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Server Error' });
    }
});


module.exports = router;