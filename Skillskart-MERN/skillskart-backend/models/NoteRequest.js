// models/NoteRequest.js
const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const NoteRequestSchema = new Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  topicId: { // We'll store the human-readable topic slug, e.g., 'python-variables'
    type: String,
    required: true
  },
  topicTitle: {
    type: String,
    required: true
  },
  languageId: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'fulfilled'],
    default: 'pending'
  },
  responseNotes: {
    type: String,
    default: ''
  },
  responseFilePath: {
    type: String,
    default: ''
  }
}, { timestamps: true }); // Automatically adds createdAt and updatedAt fields

module.exports = mongoose.model('NoteRequest', NoteRequestSchema);