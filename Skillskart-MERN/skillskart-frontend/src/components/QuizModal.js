// src/components/QuizModal.js
import React, { useState, useEffect } from 'react';
import { Box, Typography, Button, RadioGroup, FormControlLabel, Radio } from '@mui/material';
import Modal from './Modal';

const QuizModal = ({ isOpen, onClose, quiz }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedValue, setSelectedValue] = useState('');
  const [score, setScore] = useState(0);
  const [isQuizFinished, setIsQuizFinished] = useState(false);

  // Reset state when the modal is opened with a new quiz
  useEffect(() => {
    if (isOpen) {
      setCurrentQuestionIndex(0);
      setSelectedValue('');
      setScore(0);
      setIsQuizFinished(false);
    }
  }, [isOpen]);
  
  if (!quiz || quiz.length === 0) return null;

  const handleNextQuestion = () => {
    // Check if the answer is correct and update score
    if (selectedValue === quiz[currentQuestionIndex].correctAnswer) {
      setScore(prev => prev + 1);
    }
    
    // Move to the next question or finish the quiz
    if (currentQuestionIndex < quiz.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedValue('');
    } else {
      setIsQuizFinished(true);
    }
  };

  const handleClose = () => {
    onClose();
  };
  
  const currentQuestion = quiz[currentQuestionIndex];

  return (
    <Modal isOpen={isOpen} onClose={handleClose}>
      {!isQuizFinished ? (
        // --- Question View ---
        <Box>
          <Typography variant="h6" gutterBottom>
            Question {currentQuestionIndex + 1} of {quiz.length}
          </Typography>
          <Typography variant="body1" sx={{ mb: 2 }}>{currentQuestion.question}</Typography>
          <RadioGroup value={selectedValue} onChange={(e) => setSelectedValue(e.target.value)}>
            {currentQuestion.options.map((option, index) => (
              <FormControlLabel key={index} value={option} control={<Radio />} label={option} />
            ))}
          </RadioGroup>
          <Button onClick={handleNextQuestion} variant="contained" sx={{ mt: 2 }} disabled={!selectedValue}>
            {currentQuestionIndex === quiz.length - 1 ? 'Finish' : 'Next Question'}
          </Button>
        </Box>
      ) : (
        // --- Final Score View ---
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="h5" gutterBottom>Quiz Complete!</Typography>
          <Typography variant="h6">
            Your score: {score} out of {quiz.length}
          </Typography>
          <Button onClick={handleClose} variant="outlined" sx={{ mt: 2 }}>
            Close
          </Button>
        </Box>
      )}
    </Modal>
  );
};

export default QuizModal;