// src/pages/AdminRoadmapEditor.js
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Box, Button, TextareaAutosize, Typography, Paper, CircularProgress } from '@mui/material';

const AdminRoadmapEditor = () => {
  const { languageId } = useParams();
  const navigate = useNavigate();
  const [roadmapJson, setRoadmapJson] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRoadmap = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/roadmaps/${languageId}`);
        setRoadmapJson(JSON.stringify(res.data, null, 2));
        setLoading(false);
      } catch (error) {
        console.error("Failed to fetch roadmap", error);
        setLoading(false);
      }
    };
    fetchRoadmap();
  }, [languageId]);

  const handleSave = async () => {
    // This is the new line for debugging
    console.log('Attempting to parse this string:', roadmapJson);

    try {
      const updatedRoadmap = JSON.parse(roadmapJson);
      const token = localStorage.getItem('token');

      await axios.put(`http://localhost:5000/api/roadmaps/${languageId}`, updatedRoadmap, {
        headers: { 'x-auth-token': token }
      });

      alert('Roadmap updated successfully!');
      navigate('/admin/dashboard');
    } catch (error) {
      console.error('Failed to save roadmap', error);
      alert('Error saving roadmap. Please ensure the text is valid JSON.');
    }
  };

  if (loading) {
    return <CircularProgress />;
  }

  return (
    <Paper elevation={3} sx={{ p: 4 }}>
      <Typography variant="h5" gutterBottom>
        Edit Roadmap JSON for: <span style={{ fontWeight: 'bold' }}>{languageId}</span>
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Warning: You are editing the raw JSON data. Be careful with the structure.
      </Typography>
      <TextareaAutosize
        minRows={25}
        style={{ width: '100%', fontFamily: 'monospace', fontSize: '14px', padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }}
        value={roadmapJson}
        onChange={(e) => setRoadmapJson(e.target.value)}
      />
      <Box sx={{ mt: 2, display: 'flex', gap: 2 }}>
        <Button variant="contained" onClick={handleSave}>Save Changes</Button>
        <Button variant="outlined" onClick={() => navigate('/admin/dashboard')}>Cancel</Button>
      </Box>
    </Paper>
  );
};

export default AdminRoadmapEditor;