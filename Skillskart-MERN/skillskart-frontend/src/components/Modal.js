// src/components/Modal.js
import React from 'react';
import { Box, Button } from '@mui/material'; // <-- Import MUI components

const modalOverlayStyle = {
  position: 'fixed',
  top: 0,
  left: 0,
  width: '100%',
  height: '100%',
  backgroundColor: 'rgba(0, 0, 0, 0.5)',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  zIndex: 1300, // Ensure it's on top
};

const modalContentStyle = {
  backgroundColor: 'background.paper',
  padding: '24px',
  borderRadius: '8px',
  width: '450px',
  boxShadow: 24,
};

const Modal = ({ isOpen, onClose, children }) => {
  if (!isOpen) return null;

  return (
    <Box sx={modalOverlayStyle} onClick={onClose}>
      <Box sx={modalContentStyle} onClick={e => e.stopPropagation()}>
        {children}
        {/* The ugly button is now a styled MUI Button */}
        <Button onClick={onClose} variant="outlined" sx={{ mt: 2 }}>
          Close
        </Button>
      </Box>
    </Box>
  );
};

export default Modal;