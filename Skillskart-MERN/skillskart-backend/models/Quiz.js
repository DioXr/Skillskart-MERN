// models/Quiz.js
const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const QuizSchema = new Schema({
    topicId: {
        type: Schema.Types.ObjectId,
        ref: 'Topic',
        required: true,
        unique: true // One quiz per topic
    },
    questions: [
        {
            question: { type: String, required: true },
            options: [String],
            correctAnswer: { type: String, required: true }
        }
    ]
});

module.exports = mongoose.model('Quiz', QuizSchema);