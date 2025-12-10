// models/User.js
const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const UserSchema = new Schema({
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  // This will store progress, e.g., { 'python': ['Variables', 'Operators'] }
  progress: {
    type: Map,
    of: [String],
    default: {}
  },
  subscription: {
    type: String,
    default: 'free' // Can be 'free' or 'premium'
  }
});

module.exports = mongoose.model('User', UserSchema);