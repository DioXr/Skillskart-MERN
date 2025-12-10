// src/pages/AdminUserManagementPage.js
import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { Paper, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, IconButton, Tooltip } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';

const AdminUserManagementPage = () => {
    const [users, setUsers] = useState([]);
    const token = localStorage.getItem('token');

    const fetchUsers = useCallback(async () => {
        try {
            // This is the corrected URL
            const res = await axios.get('http://localhost:5000/api/users/manage', {
                headers: { 'x-auth-token': token }
            });
            setUsers(res.data);
        } catch (error) {
            console.error('Failed to fetch users', error);
        }
    }, [token]);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    const handleDelete = async (userId) => {
        if (window.confirm('Are you sure you want to delete this user?')) {
            try {
                await axios.delete(`http://localhost:5000/api/users/manage/${userId}`, {
                    headers: { 'x-auth-token': token }
                });
                fetchUsers(); // Refresh the list
            } catch (error) {
                alert('Failed to delete user.');
            }
        }
    };

    const handleToggleSubscription = async (user) => {
        const newStatus = user.subscription === 'premium' ? 'free' : 'premium';
        if (window.confirm(`Change this user's subscription to ${newStatus}?`)) {
            try {
                await axios.put(`http://localhost:5000/api/users/manage/${user._id}`, 
                    { subscription: newStatus },
                    { headers: { 'x-auth-token': token } }
                );
                fetchUsers(); // Refresh the list
            } catch (error) {
                alert('Failed to update subscription.');
            }
        }
    };

    return (
        <Paper elevation={3} sx={{ p: 4, mt: 4 }}>
            <Typography variant="h5" component="h1" gutterBottom>Manage User Accounts</Typography>
            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Email</TableCell>
                            <TableCell>Subscription Status</TableCell>
                            <TableCell align="right">Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {users.map(user => (
                            <TableRow key={user._id}>
                                <TableCell>{user.email}</TableCell>
                                <TableCell sx={{ textTransform: 'capitalize' }}>{user.subscription}</TableCell>
                                <TableCell align="right">
                                    <Tooltip title="Toggle Subscription">
                                        <IconButton onClick={() => handleToggleSubscription(user)} color="primary">
                                            <EditIcon />
                                        </IconButton>
                                    </Tooltip>
                                    <Tooltip title="Delete User">
                                        <IconButton onClick={() => handleDelete(user._id)} color="error">
                                            <DeleteIcon />
                                        </IconButton>
                                    </Tooltip>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
        </Paper>
    );
};

export default AdminUserManagementPage;