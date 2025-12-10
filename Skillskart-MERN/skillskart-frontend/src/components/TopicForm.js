// src/components/TopicForm.js
import React, { useState } from 'react';
import { TextField, Button, Box, FormControlLabel, Checkbox } from '@mui/material';

const TopicForm = ({ onSubmit, onCancel, initialData = {} }) => {
  const [title, setTitle] = useState(initialData.title || '');
  const [slug, setSlug] = useState(initialData.slug || '');
  const [isPremium, setIsPremium] = useState(initialData.isPremium || false);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ title, slug, isPremium });
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
      <TextField
        label="Topic Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        fullWidth
        required
        margin="normal"
      />
      <TextField
        label="URL Slug (e.g., 'python-variables')"
        value={slug}
        onChange={(e) => setSlug(e.target.value)}
        fullWidth
        required
        margin="normal"
        disabled={!!initialData.slug} // Don't allow changing slug on edit
      />
      <FormControlLabel
        control={
          <Checkbox
            checked={isPremium}
            onChange={(e) => setIsPremium(e.target.checked)}
          />
        }
        label="Is this premium content?"
      />
      <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
        <Button onClick={onCancel} variant="outlined">Cancel</Button>
        <Button type="submit" variant="contained">Save</Button>
      </Box>
    </Box>
  );
};

export default TopicForm;