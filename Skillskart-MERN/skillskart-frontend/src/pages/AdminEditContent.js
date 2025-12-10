// src/pages/AdminEditContent.js
import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { Paper, Box, Typography, Button, CircularProgress, List, ListItem, ListItemText, IconButton, TextField, Select, MenuItem, FormControl, InputLabel } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';

const AdminEditContent = () => {
    const { topicId } = useParams();
    const [topic, setTopic] = useState(null);
    const [blocks, setBlocks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [newBlock, setNewBlock] = useState({ type: 'paragraph', value: '', orderIndex: 0 });
    const token = localStorage.getItem('token');

    const fetchContent = useCallback(async () => {
        try {
            const [topicRes, blocksRes] = await Promise.all([
                axios.get(`http://localhost:5000/api/roadmap/topic/by-id/${topicId}`), // We'll add this route
                axios.get(`http://localhost:5000/api/roadmap/content/${topicId}`)
            ]);
            setTopic(topicRes.data);
            setBlocks(blocksRes.data.sort((a, b) => a.orderIndex - b.orderIndex));
            setNewBlock({ type: 'paragraph', value: '', orderIndex: blocksRes.data.length + 1 });
        } catch (error) {
            console.error("Error fetching content:", error);
        } finally {
            setLoading(false);
        }
    }, [topicId]);

    useEffect(() => {
        fetchContent();
    }, [fetchContent]);

    const handleAddBlock = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:5000/api/roadmap/content', { ...newBlock, topicId }, {
                headers: { 'x-auth-token': token }
            });
            fetchContent(); // Refresh
            setNewBlock({ type: 'paragraph', value: '', orderIndex: blocks.length + 2 });
        } catch (error) {
            alert('Failed to add content block.');
        }
    };

    const handleDeleteBlock = async (blockId) => {
        if (window.confirm('Are you sure you want to delete this block?')) {
            try {
                await axios.delete(`http://localhost:5000/api/roadmap/content/${blockId}`, {
                    headers: { 'x-auth-token': token }
                });
                fetchContent(); // Refresh
            } catch (error) {
                alert('Failed to delete block.');
            }
        }
    };

    if (loading) {
        return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><CircularProgress /></Box>;
    }

    return (
        <Paper elevation={3} sx={{ p: 4, mt: 4 }}>
            <Typography variant="h4" gutterBottom>Edit Content for: {topic?.title}</Typography>
            <Button component={Link} to={`/admin/roadmap-editor/${topic?.languageId}`}>&larr; Back to Roadmap</Button>
            <hr />
            <h3>Existing Content Blocks</h3>
            <List>
                {blocks.map(block => (
                    <ListItem key={block._id} secondaryAction={
                        <IconButton edge="end" aria-label="delete" onClick={() => handleDeleteBlock(block._id)}>
                            <DeleteIcon color="error" />
                        </IconButton>
                    }>
                        <ListItemText primary={block.type} secondary={String(block.value).substring(0, 50) + '...'} />
                    </ListItem>
                ))}
            </List>
            <hr />
            <h3>Add New Content Block</h3>
            <Box component="form" onSubmit={handleAddBlock}>
                <FormControl fullWidth margin="normal">
                    <InputLabel>Block Type</InputLabel>
                    <Select
                        value={newBlock.type}
                        label="Block Type"
                        onChange={(e) => setNewBlock({ ...newBlock, type: e.target.value })}
                    >
                        <MenuItem value="paragraph">Paragraph</MenuItem>
                        <MenuItem value="heading">Heading</MenuItem>
                        <MenuItem value="code">Code</MenuItem>
                        <MenuItem value="list">List (use ["item1", "item2"])</MenuItem>
                    </Select>
                </FormControl>
                <TextField
                    label="Content (use JSON array for lists)"
                    multiline
                    rows={5}
                    value={newBlock.value}
                    onChange={(e) => setNewBlock({ ...newBlock, value: e.target.value })}
                    fullWidth
                    margin="normal"
                />
                <Button type="submit" variant="contained" sx={{ mt: 2 }}>Add Block</Button>
            </Box>
        </Paper>
    );
};

export default AdminEditContent;