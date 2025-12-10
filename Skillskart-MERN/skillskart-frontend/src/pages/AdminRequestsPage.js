// src/pages/AdminRequestsPage.js
import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { Paper, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Button, TextField } from '@mui/material';
import Modal from '../components/Modal';

const AdminRequestsPage = () => {
    const [requests, setRequests] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentRequest, setCurrentRequest] = useState(null);
    const [notes, setNotes] = useState('');
    const token = localStorage.getItem('token');

    const fetchRequests = useCallback(async () => {
        try {
            // --- THIS IS THE CORRECTED URL ---
            const res = await axios.get('http://localhost:5000/api/requests', {
                headers: { 'x-auth-token': token }
            });
            setRequests(res.data);
        } catch (error) {
            console.error('Failed to fetch requests', error);
        }
    }, [token]);

    useEffect(() => {
        fetchRequests();
    }, [fetchRequests]);

    const handleFulfillClick = (request) => {
        setCurrentRequest(request);
        setIsModalOpen(true);
    };

    const handleModalClose = () => {
        setIsModalOpen(false);
        setCurrentRequest(null);
        setNotes('');
    };

    const handleFulfillSubmit = async () => {
        if (!notes || !currentRequest) return;
        try {
            await axios.put(`http://localhost:5000/api/requests/${currentRequest._id}`, 
                { responseNotes: notes },
                { headers: { 'x-auth-token': token } }
            );
            alert('Request fulfilled successfully!');
            handleModalClose();
            fetchRequests(); // Refresh the list
        } catch (error) {
            alert('Failed to fulfill request.');
        }
    };

    return (
        <>
            <Paper elevation={3} sx={{ p: 4, mt: 4 }}>
                <Typography variant="h5" component="h1" gutterBottom>Note Requests</Typography>
                <TableContainer component={Paper}>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>User</TableCell>
                                <TableCell>Topic</TableCell>
                                <TableCell>Language</TableCell>
                                <TableCell>Status</TableCell>
                                <TableCell>Action</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {requests.map(req => (
                                <TableRow key={req._id}>
                                    <TableCell>{req.user?.email || 'N/A'}</TableCell>
                                    <TableCell>{req.topicTitle}</TableCell>
                                    <TableCell>{req.languageId}</TableCell>
                                    <TableCell sx={{ color: req.status === 'pending' ? 'orange' : 'green', fontWeight: 'bold' }}>{req.status}</TableCell>
                                    <TableCell>
                                        {req.status === 'pending' && (
                                            <Button variant="contained" size="small" onClick={() => handleFulfillClick(req)}>
                                                Fulfill
                                            </Button>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>

            <Modal isOpen={isModalOpen} onClose={handleModalClose}>
                <Typography variant="h6">Fulfill Request for "{currentRequest?.topicTitle}"</Typography>
                <TextField
                    label="Enter Notes / Video Link"
                    multiline
                    rows={8}
                    fullWidth
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    margin="normal"
                />
                <Button variant="contained" onClick={handleFulfillSubmit} sx={{ mt: 2 }}>
                    Submit Fulfillment
                </Button>
            </Modal>
        </>
    );
};

export default AdminRequestsPage;