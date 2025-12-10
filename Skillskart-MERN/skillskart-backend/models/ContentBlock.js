// models/ContentBlock.js
const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const ContentBlockSchema = new Schema({
    topicId: {
        type: Schema.Types.ObjectId,
        ref: 'Topic',
        required: true
    },
    type: {
        type: String,
        enum: ['paragraph', 'code', 'heading', 'list'],
        required: true
    },
    value: {
        type: Schema.Types.Mixed, // Can be a string or an array of strings
        required: true
    },
    orderIndex: {
        type: Number,
        required: true
    }
});

module.exports = mongoose.model('ContentBlock', ContentBlockSchema);