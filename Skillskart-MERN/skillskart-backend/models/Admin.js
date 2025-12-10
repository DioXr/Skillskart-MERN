// models/Admin.js
const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const AdminSchema = new Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  assigned_language_id: { // <-- Add this field
    type: String,
    default: null 
  }
});

module.exports = mongoose.model('Admin', AdminSchema);