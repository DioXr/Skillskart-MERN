// src/pages/AdminManageRoadmap.js
import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import {
  Paper, Box, Typography, Button, CircularProgress, Accordion,
  AccordionSummary, AccordionDetails, List, ListItem, ListItemText, IconButton, Tooltip
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import NoteAddIcon from '@mui/icons-material/NoteAdd';
import FormModal from '../components/FormModal';
import ModuleForm from '../components/ModuleForm';
import TopicForm from '../components/TopicForm';

const AdminManageRoadmap = () => {
    const { languageId } = useParams();
    const [modules, setModules] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState(''); // Start with an empty mode
    const [currentModule, setCurrentModule] = useState(null);
    const [currentTopic, setCurrentTopic] = useState(null);
    const token = localStorage.getItem('token');

    const fetchRoadmap = useCallback(async () => {
        setLoading(true);
        try {
            const moduleRes = await axios.get(`http://localhost:5000/api/roadmap/modules/${languageId}`);
            const sortedModules = moduleRes.data.sort((a, b) => a.orderIndex - b.orderIndex);

            const modulesWithTopics = await Promise.all(
                sortedModules.map(async (module) => {
                    const topicsRes = await axios.get(`http://localhost:5000/api/roadmap/topics/${module._id}`);
                    return { ...module, topics: topicsRes.data };
                })
            );
            setModules(modulesWithTopics);
        } catch (error) {
            console.error("Error fetching roadmap:", error);
        } finally {
            setLoading(false);
        }
    }, [languageId]);

    useEffect(() => {
        fetchRoadmap();
    }, [fetchRoadmap]);

    const handleOpenModal = (mode, module = null, topic = null) => {
        setModalMode(mode);
        setCurrentModule(module);
        setCurrentTopic(topic);
        setModalOpen(true);
    };

    const handleCloseModal = () => {
        setModalOpen(false);
        // We reset the state *after* a short delay to allow the modal to fade out
        setTimeout(() => {
            setModalMode('');
            setCurrentModule(null);
            setCurrentTopic(null);
        }, 200); // 200ms delay
    };
    
    const handleDeleteModule = async (moduleId) => {
        if (window.confirm('Are you sure? This will delete all topics inside.')) {
            try {
                await axios.delete(`http://localhost:5000/api/roadmap/modules/${moduleId}`, {
                    headers: { 'x-auth-token': token }
                });
                fetchRoadmap();
            } catch (error) { alert('Failed to delete module.'); }
        }
    };

    const handleDeleteTopic = async (topicId) => {
        if (window.confirm('Are you sure you want to delete this topic?')) {
            try {
                await axios.delete(`http://localhost:5000/api/roadmap/topics/${topicId}`, {
                    headers: { 'x-auth-token': token }
                });
                fetchRoadmap();
            } catch (error) { alert('Failed to delete topic.'); }
        }
    };

    const handleAddModule = async (formData) => {
        try {
            await axios.post('http://localhost:5000/api/roadmap/modules', { ...formData, languageId }, {
                headers: { 'x-auth-token': token }
            });
            fetchRoadmap();
            handleCloseModal();
        } catch (error) { alert('Failed to add module.'); }
    };

    const handleEditModule = async (formData) => {
        try {
            await axios.put(`http://localhost:5000/api/roadmap/modules/${currentModule._id}`, formData, {
                headers: { 'x-auth-token': token }
            });
            fetchRoadmap();
            handleCloseModal();
        } catch (error) { alert('Failed to update module.'); }
    };

    const handleAddTopic = async (formData) => {
        try {
            await axios.post('http://localhost:5000/api/roadmap/topics', { ...formData, moduleId: currentModule._id }, {
                headers: { 'x-auth-token': token }
            });
            fetchRoadmap();
            handleCloseModal();
        } catch (error) { alert('Failed to add topic.'); }
    };

    const handleEditTopic = async (formData) => {
        try {
            await axios.put(`http://localhost:5000/api/roadmap/topics/${currentTopic._id}`, formData, {
                headers: { 'x-auth-token': token }
            });
            fetchRoadmap();
            handleCloseModal();
        } catch (error) { alert('Failed to update topic.'); }
    };

    if (loading) {
        return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><CircularProgress /></Box>;
    }

    const getModalTitle = () => {
        // Use optional chaining (?.) to prevent crash if currentModule or currentTopic is null
        switch (modalMode) {
            case 'addModule':
                return 'Add New Module';
            case 'editModule':
                return `Edit ${currentModule?.title || ''}`;
            case 'addTopic':
                return `Add Topic to ${currentModule?.title || ''}`;
            case 'editTopic':
                return `Edit ${currentTopic?.title || ''}`;
            default:
                return '';
        }
    };

    return (
        <>
            <Paper elevation={3} sx={{ p: 4, mt: 4 }}>
                <Typography variant="h4" component="h1" gutterBottom sx={{ textTransform: 'capitalize' }}>
                    Manage Roadmap: {languageId}
                </Typography>
                <Button variant="contained" sx={{ mb: 2 }} onClick={() => handleOpenModal('addModule')}>
                    + Add New Module
                </Button>
                
                {modules.map((module) => (
                    <Accordion key={module._id} defaultExpanded>
                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                            <Typography sx={{ flexGrow: 1, fontWeight: 'bold' }}>{module.title}</Typography>
                            <Button size="small" sx={{ mr: 1 }} onClick={(e) => { e.stopPropagation(); handleOpenModal('editModule', module); }}>Edit Module</Button>
                            <Button size="small" color="error" onClick={(e) => { e.stopPropagation(); handleDeleteModule(module._id); }}>Delete Module</Button>
                        </AccordionSummary>
                        <AccordionDetails>
                            <Button variant="outlined" size="small" sx={{ mb: 2 }} onClick={() => handleOpenModal('addTopic', module)}>
                                + Add New Topic
                            </Button>
                            <List dense>
                                {module.topics.map(topic => (
                                    <ListItem key={topic._id} secondaryAction={
                                        <>
                                            <Tooltip title="Edit Content">
                                                <IconButton component={Link} to={`/admin/edit-content/${topic._id}`} edge="end" aria-label="edit-content" sx={{ mr: 1 }}>
                                                    <NoteAddIcon />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title="Edit Topic Title/Slug">
                                                <IconButton edge="end" aria-label="edit-topic" sx={{ mr: 1 }} onClick={() => handleOpenModal('editTopic', module, topic)}>
                                                    <EditIcon />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title="Delete Topic">
                                                <IconButton edge="end" aria-label="delete" onClick={() => handleDeleteTopic(topic._id)}>
                                                    <DeleteIcon color="error" />
                                                </IconButton>
                                            </Tooltip>
                                        </>
                                    }>
                                        <ListItemText primary={topic.title} secondary={`Slug: ${topic.slug} ${topic.isPremium ? '(Premium)' : ''}`} />
                                    </ListItem>
                                ))}
                            </List>
                        </AccordionDetails>
                    </Accordion>
                ))}
            </Paper>

            <FormModal isOpen={modalOpen} onClose={handleCloseModal} title={getModalTitle()}>
                {modalMode === 'addModule' && (
                    <ModuleForm onSubmit={handleAddModule} onCancel={handleCloseModal} />
                )}
                {modalMode === 'editModule' && (
                    <ModuleForm onSubmit={handleEditModule} onCancel={handleCloseModal} initialData={currentModule} />
                )}
                {modalMode === 'addTopic' && (
                    <TopicForm onSubmit={handleAddTopic} onCancel={handleCloseModal} />
                )}
                {modalMode === 'editTopic' && (
                    <TopicForm onSubmit={handleEditTopic} onCancel={handleCloseModal} initialData={currentTopic} />
                )}
            </FormModal>
        </>
    );
};

export default AdminManageRoadmap;