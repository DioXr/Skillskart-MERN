// src/pages/AdminManagementPage.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Paper, Box, Typography, TextField, Button, Select, MenuItem, FormControl, InputLabel, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';

const AdminManagementPage = () => {
    const [admins, setAdmins] = useState([]);
    const [languages, setLanguages] = useState([]);
    const [newAdmin, setNewAdmin] = useState({ username: '', password: '', assigned_language_id: '' });
    const token = localStorage.getItem('token');

    useEffect(() => {
        const fetchData = async () => {
            try {
                // --- THESE ARE THE CORRECTED URLS ---
                const [adminsRes, langsRes] = await Promise.all([
                    axios.get('http://localhost:5000/api/admins', { headers: { 'x-auth-token': token } }),
                    axios.get('http://localhost:5000/api/roadmap/languages')
                ]);
                setAdmins(adminsRes.data);
                setLanguages(langsRes.data);
            } catch (error) {
                console.error('Failed to fetch data', error);
            }
        };
        fetchData();
    }, [token]);

    const handleInputChange = (e) => {
        setNewAdmin({ ...newAdmin, [e.target.name]: e.target.value });
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:5000/api/admins', newAdmin, { headers: { 'x-auth-token': token } });
            alert('Admin created successfully!');
            const adminsRes = await axios.get('http://localhost:5000/api/admins', { headers: { 'x-auth-token': token } });
            setAdmins(adminsRes.data);
            setNewAdmin({ username: '', password: '', assigned_language_id: '' });
        } catch (error) {
            alert('Error creating admin: ' + error.response.data.message);
        }
    };

    return (
        <Paper elevation={3} sx={{ p: 4, mt: 4 }}>
            <Typography variant="h5" component="h1" gutterBottom>Manage Admin Accounts</Typography>
            <Box display="flex" gap={4}>
                <Box flex={1}>
                    <Typography variant="h6">Existing Admins</Typography>
                    <TableContainer component={Paper}>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell>Username</TableCell>
                                    <TableCell>Role</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {admins.map(admin => (
                                    <TableRow key={admin._id}>
                                        <TableCell>{admin.username}</TableCell>
                                        <TableCell>{admin.assigned_language_id ? `Expert: ${admin.assigned_language_id}` : 'Super Admin'}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Box>
                <Box flex={1} component="form" onSubmit={handleFormSubmit}>
                    <Typography variant="h6">Add New Admin</Typography>
                    <TextField name="username" label="Username" value={newAdmin.username} onChange={handleInputChange} fullWidth margin="normal" required />
                    <TextField name="password" label="Password" type="password" value={newAdmin.password} onChange={handleInputChange} fullWidth margin="normal" required />
                    <FormControl fullWidth margin="normal">
                        <InputLabel>Role</InputLabel>
                        <Select name="assigned_language_id" value={newAdmin.assigned_language_id} label="Role" onChange={handleInputChange}>
                            <MenuItem value=""><em>Super Admin</em></MenuItem>
                            {languages.map(lang => (
                                <MenuItem key={lang.id} value={lang.id}>{lang.name} Expert</MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                    <Button type="submit" variant="contained" sx={{ mt: 2 }}>Create Admin</Button>
                </Box>
            </Box>
        </Paper>
    );
};

export default AdminManagementPage;