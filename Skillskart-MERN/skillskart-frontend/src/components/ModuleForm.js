// src/components/ModuleForm.js
import React, { useState } from 'react';
import { TextField, Button, Box } from '@mui/material';

const ModuleForm = ({ onSubmit, onCancel, initialData = {} }) => {
  const [title, setTitle] = useState(initialData.title || '');
  const [orderIndex, setOrderIndex] = useState(initialData.orderIndex || 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ title, orderIndex: Number(orderIndex) });
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
      <TextField
        label="Module Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        fullWidth
        required
        margin="normal"
      />
      <TextField
        label="Order Index"
        type="number"
        value={orderIndex}
        onChange={(e) => setOrderIndex(e.target.value)}
        fullWidth
        required
        margin="normal"
      />
      <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
        <Button onClick={onCancel} variant="outlined">Cancel</Button>
        <Button type="submit" variant="contained">Save</Button>
      </Box>
    </Box>
  );
};

export default ModuleForm;