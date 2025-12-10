// routes/roadmap.js
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth'); // Admin auth
const Language = require('../models/Language');
const Module = require('../models/Module');
const Topic = require('../models/Topic');
const ContentBlock = require('../models/ContentBlock');
const Quiz = require('../models/Quiz');
const Admin = require('../models/Admin');

// --- Helper Middleware to check permission ---
const checkPermission = async (req, res, next) => {
    try {
        const admin = await Admin.findById(req.admin.id);
        if (admin.assigned_language_id === null) {
            return next(); // Super admin, all access
        }
        
        // This logic needs to be robust. Let's find the languageId
        // This is a simplified check. A more complex app might need to trace topicId -> moduleId -> languageId
        let languageId = req.body.languageId; // Check body first
        
        if (!languageId && req.params.languageId) { // Check URL params
            languageId = req.params.languageId;
        }
        
        // If still no ID, we need to find it from the item being accessed
        if (!languageId) {
            let item;
            if (req.params.id) {
                 // Try finding module
                try {
                    item = await Module.findById(req.params.id);
                    if (item) languageId = item.languageId;
                } catch (e) {}
                
                // Try finding topic
                if (!item) {
                    try {
                        const topic = await Topic.findById(req.params.id);
                        if (topic) {
                            item = await Module.findById(topic.moduleId);
                            if (item) languageId = item.languageId;
                        }
                    } catch (e) {}
                }
            } else if (req.body.moduleId) {
                 const module = await Module.findById(req.body.moduleId);
                 if (module) languageId = module.languageId;
            }
        }
        
        if (admin.assigned_language_id !== languageId) {
            return res.status(403).json({ message: 'Authorization Denied' });
        }
        next();
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// --- LANGUAGE ROUTES ---

// GET all languages
router.get('/languages', async (req, res) => {
    try {
        const languages = await Language.find().sort({ name: 1 });
        res.json(languages);
    } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST a new language (Super Admin only)
router.post('/languages', auth, async (req, res) => {
    try {
        const admin = await Admin.findById(req.admin.id);
        if (admin.assigned_language_id !== null) {
            return res.status(403).json({ message: 'Authorization Denied' });
        }
        const newLang = new Language(req.body);
        await newLang.save();
        res.status(201).json(newLang);
    } catch (err) { res.status(400).json({ message: err.message }); }
});

// PUT - Update a language (Super Admin only)
router.put('/languages/:id', auth, async (req, res) => {
    try {
        const admin = await Admin.findById(req.admin.id);
        if (admin.assigned_language_id !== null) {
            return res.status(403).json({ message: 'Authorization Denied' });
        }
        const updatedLang = await Language.findOneAndUpdate({ id: req.params.id }, req.body, { new: true });
        res.json(updatedLang);
    } catch (err) { res.status(400).json({ message: err.message }); }
});

// DELETE a language (Super Admin only)
router.delete('/languages/:id', auth, async (req, res) => {
    try {
        const admin = await Admin.findById(req.admin.id);
        if (admin.assigned_language_id !== null) {
            return res.status(403).json({ message: 'Authorization Denied' });
        }
        // This is a simplified delete. A full implementation would delete
        // all modules, topics, content, etc. associated with this languageId.
        await Language.findOneAndDelete({ id: req.params.id });
        res.json({ message: 'Language deleted' });
    } catch (err) { res.status(500).json({ message: err.message }); }
});


// --- MODULE ROUTES ---

// GET all modules for a language
router.get('/modules/:languageId', async (req, res) => {
    try {
        const modules = await Module.find({ languageId: req.params.languageId }).sort({ orderIndex: 1 });
        res.json(modules);
    } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST a new module
router.post('/modules', auth, checkPermission, async (req, res) => {
    const { title, languageId, orderIndex } = req.body;
    try {
        const newModule = new Module({ title, languageId, orderIndex });
        await newModule.save();
        res.status(201).json(newModule);
    } catch (err) { res.status(400).json({ message: err.message }); }
});

// PUT - Update a module
router.put('/modules/:id', auth, checkPermission, async (req, res) => {
    try {
        const updatedModule = await Module.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updatedModule);
    } catch (err) { res.status(400).json({ message: err.message }); }
});

// DELETE a module
router.delete('/modules/:id', auth, checkPermission, async (req, res) => {
    try {
        const topics = await Topic.find({ moduleId: req.params.id });
        for (let topic of topics) {
            await ContentBlock.deleteMany({ topicId: topic._id });
            await Quiz.deleteMany({ topicId: topic._id });
            await Topic.findByIdAndDelete(topic._id);
        }
        await Module.findByIdAndDelete(req.params.id);
        res.json({ message: 'Module and all its content deleted' });
    } catch (err) { res.status(500).json({ message: err.message }); }
});

// --- TOPIC ROUTES ---

// GET all topics for a module
router.get('/topics/:moduleId', async (req, res) => {
    try {
        const topics = await Topic.find({ moduleId: req.params.moduleId });
        res.json(topics);
    } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET a single topic by its SLUG
router.get('/topic/:slug', async (req, res) => {
    try {
        const topic = await Topic.findOne({ slug: req.params.slug });
        if (!topic) return res.status(404).json({ message: 'Topic not found' });
        res.json(topic);
    } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET a single topic by its MONGO_ID
router.get('/topic/by-id/:id', async (req, res) => {
    try {
        const topic = await Topic.findById(req.params.id);
        if (!topic) return res.status(404).json({ message: 'Topic not found' });
        res.json(topic);
    } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST a new topic
router.post('/topics', auth, checkPermission, async (req, res) => {
    const { title, slug, moduleId, isPremium } = req.body;
    try {
        const newTopic = new Topic({ title, slug, moduleId, isPremium });
        await newTopic.save();
        res.status(201).json(newTopic);
    } catch (err) { res.status(400).json({ message: err.message }); }
});

// PUT - Update a topic
router.put('/topics/:id', auth, checkPermission, async (req, res) => {
    try {
        const updatedTopic = await Topic.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updatedTopic);
    } catch (err) { res.status(400).json({ message: err.message }); }
});

// DELETE a topic
router.delete('/topics/:id', auth, checkPermission, async (req, res) => {
    try {
        await ContentBlock.deleteMany({ topicId: req.params.id });
        await Quiz.deleteMany({ topicId: req.params.id });
        await Topic.findByIdAndDelete(req.params.id);
        res.json({ message: 'Topic and its content deleted' });
    } catch (err) { res.status(500).json({ message: err.message }); }
});

// --- CONTENT ROUTES ---

// GET all content blocks for a topic
router.get('/content/:topicId', async (req, res) => {
    try {
        const blocks = await ContentBlock.find({ topicId: req.params.topicId }).sort({ orderIndex: 1 });
        res.json(blocks);
    } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST a new content block
router.post('/content', auth, async (req, res) => {
    const { topicId, type, value, orderIndex } = req.body;
    try {
        const newBlock = new ContentBlock({ topicId, type, value, orderIndex });
        await newBlock.save();
        res.status(201).json(newBlock);
    } catch (err) { res.status(400).json({ message: err.message }); }
});

// DELETE a content block
router.delete('/content/:id', auth, async (req, res) => {
    try {
        await ContentBlock.findByIdAndDelete(req.params.id);
        res.json({ message: 'Content block deleted' });
    } catch (err) { res.status(500).json({ message: err.message }); }
});

// --- QUIZ ROUTES ---

// GET the quiz for a topic
router.get('/quiz/:topicId', async (req, res) => {
    try {
        const quiz = await Quiz.findOne({ topicId: req.params.topicId });
        if (!quiz) return res.status(404).json({ message: 'Quiz not found' });
        res.json(quiz);
    } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;