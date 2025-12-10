// models/Topic.js
const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const TopicSchema = new Schema({
    moduleId: {
        type: Schema.Types.ObjectId,
        ref: 'Module',
        required: true
    },
    slug: { // e.g., 'python-variables'
        type: String,
        required: true,
        unique: true
    },
    title: {
        type: String,
        required: true
    },
    isPremium: {
        type: Boolean,
        default: false
    }
});

module.exports = mongoose.model('Topic', TopicSchema);