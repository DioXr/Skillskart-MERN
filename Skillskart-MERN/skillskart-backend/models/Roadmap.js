// models/Roadmap.js
const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const ContentSchema = new Schema({
  type: { 
    type: String, 
    required: true, 
    enum: ['paragraph', 'code', 'heading', 'list']
  },
  value: { 
    type: Schema.Types.Mixed, 
    required: true 
  }
});

const QuizSchema = new Schema({
  question: { type: String, required: true },
  options: [String],
  correctAnswer: { type: String, required: true }
});

const TopicSchema = new Schema({
  id: { type: String, required: true },
  title: { type: String, required: true },
  content: [ContentSchema],
  quiz: [QuizSchema],
  isPremium: {
    type: Boolean,
    default: false
  }
});

const ModuleSchema = new Schema({
  title: { type: String, required: true },
  topics: [TopicSchema]
});

const RoadmapSchema = new Schema({
  languageId: { type: String, required: true, unique: true },
  languageName: { type: String, required: true },
  modules: [ModuleSchema]
});

module.exports = mongoose.model('Roadmap', RoadmapSchema);