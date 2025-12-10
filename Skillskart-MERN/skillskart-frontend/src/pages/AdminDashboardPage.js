// src/pages/AdminDashboardPage.js
import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import Modal from '../components/Modal';
import LanguageForm from '../components/LanguageForm';
import { Box, Button, Typography, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, IconButton, Tooltip } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';

const AdminDashboardPage = () => {
  const [languages, setLanguages] = useState([]);
  const [admin, setAdmin] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLanguage, setEditingLanguage] = useState(null);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  const handleLogout = useCallback(() => {
    localStorage.removeItem('token');
    navigate('/admin/login');
  }, [navigate]);

  useEffect(() => {
    const fetchAdminAndLanguages = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const adminRes = await axios.get('http://localhost:5000/api/admin/me', {
          headers: { 'x-auth-token': token }
        });
        setAdmin(adminRes.data);

        const langRes = await axios.get('http://localhost:5000/api/roadmap/languages');
        
        if (adminRes.data && adminRes.data.assigned_language_id) {
          setLanguages(langRes.data.filter(lang => lang.id === adminRes.data.assigned_language_id));
        } else {
          setLanguages(langRes.data);
        }
      } catch (error) {
        console.error("Failed to fetch data:", error);
        if (error.response && (error.response.status === 401 || error.response.status === 403)) {
            handleLogout();
        }
      } finally {
        setLoading(false);
      }
    };
    fetchAdminAndLanguages();
  }, [token, handleLogout]);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this language and all its content?')) {
      try {
        await axios.delete(`http://localhost:5000/api/roadmap/languages/${id}`, {
          headers: { 'x-auth-token': token }
        });
        setLanguages(languages.filter(lang => lang.id !== id));
        alert('Language deleted successfully!');
      } catch (error) {
        alert('Failed to delete language. You may not have permission.');
      }
    }
  };

  const handleAddLanguage = async (formData) => {
    try {
      const response = await axios.post('http://localhost:5000/api/roadmap/languages', formData, {
        headers: { 'x-auth-token': token }
      });
      setLanguages([...languages, response.data]);
      closeModal();
    } catch (error) {
      alert('Failed to add language.');
    }
  };

  const handleEditClick = (language) => {
    setEditingLanguage(language);
    setIsModalOpen(true);
  };

  const handleUpdateLanguage = async (formData) => {
    try {
      const response = await axios.put(`http://localhost:5000/api/roadmap/languages/${editingLanguage.id}`, formData, {
        headers: { 'x-auth-token': token }
      });
      setLanguages(languages.map(lang => lang.id === editingLanguage.id ? response.data : lang));
      closeModal();
    } catch (error) {
      alert('Failed to update language.');
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingLanguage(null);
  };

  const isSuperAdmin = admin && admin.assigned_language_id === null;

  if (loading) {
    return (
        <Paper elevation={3} sx={{ p: 2, mt: 4 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h5" component="h1"><Skeleton width={200} /></Typography>
                <Skeleton width={80} height={40} />
            </Box>
            <Skeleton width={180} height={50} style={{ marginBottom: '16px' }} />
            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell><Skeleton /></TableCell>
                            <TableCell><Skeleton /></TableCell>
                            <TableCell><Skeleton /></TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {Array.from(new Array(3)).map((_, index) => (
                            <TableRow key={index}>
                                <TableCell><Skeleton /></TableCell>
                                <TableCell><Skeleton /></TableCell>
                                <TableCell><Skeleton /></TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
        </Paper>
    );
  }

  return (
    <Paper elevation={3} sx={{ p: 2, mt: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h5" component="h1">Admin Dashboard</Typography>
        <Button variant="outlined" onClick={handleLogout}>Logout</Button>
      </Box>
      
      <Box sx={{ mb: 2 }}>
        <Button component={Link} to="/admin/requests" variant="contained" color="info" sx={{ mr: 2 }}>
            View Note Requests
        </Button>
        {isSuperAdmin && (
          <>
            <Button component={Link} to="/admin/manage-users" variant="contained" color="warning" sx={{ mr: 2 }}>
                Manage Users
            </Button>
            <Button component={Link} to="/admin/manage-admins" variant="contained" color="secondary" sx={{ mr: 2 }}>
                Manage Admins
            </Button>
            <Button 
              variant="contained" 
              color="primary" 
              onClick={() => { setEditingLanguage(null); setIsModalOpen(true); }}
            >
              + Add New Language
            </Button>
          </>
        )}
      </Box>
      
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold' }}>Name</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Description</TableCell>
              <TableCell align="right" sx={{ fontWeight: 'bold' }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {languages.map((lang) => (
              <TableRow key={lang.id} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                <TableCell>{lang.name}</TableCell>
                <TableCell>{lang.description}</TableCell>
                <TableCell align="right">
                  <Tooltip title="Edit Roadmap Content">
                    <IconButton component={Link} to={`/admin/roadmap-editor/${lang.id}`} color="secondary">
                        <MenuBookIcon />
                    </IconButton>
                  </Tooltip>
                  {isSuperAdmin && (
                    <>
                      <Tooltip title="Edit Language Details">
                        <IconButton onClick={() => handleEditClick(lang)} color="primary">
                          <EditIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete Language">
                        <IconButton onClick={() => handleDelete(lang.id)} color="error">
                          <DeleteIcon />
                        </IconButton>
                      </Tooltip>
                    </>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Modal isOpen={isModalOpen} onClose={closeModal}>
        <LanguageForm
          onSubmit={editingLanguage ? handleUpdateLanguage : handleAddLanguage}
          onClose={closeModal}
          initialData={editingLanguage}
        />
      </Modal>
    </Paper>
  );
};

export default AdminDashboardPage;