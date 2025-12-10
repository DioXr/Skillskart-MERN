// models/Module.js
const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const ModuleSchema = new Schema({
    languageId: { // e.g., 'python'
        type: String,
        required: true
    },
    title: {
        type: String,
        required: true
    },
    orderIndex: {
        type: Number,
        required: true
    }
});

module.exports = mongoose.model('Module', ModuleSchema);