import React, { useState, useContext } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Box, Button, TextField, Typography, Paper, Alert, CircularProgress, Container } from '@mui/material';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';

const LoginPage = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState(''); // State for error message
  const [loading, setLoading] = useState(false); // State for loading spinner
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); // Clear previous errors
    setLoading(true); // Start loading

    try {
      const response = await axios.post('http://localhost:5000/api/users/login', formData);
      login(response.data.token);
      navigate('/');
    } catch (err) {
      // Set the error message to display it nicely
      setError(err.response?.data?.message || 'Login failed. Please check your connection.');
    } finally {
      setLoading(false); // Stop loading whether success or fail
    }
  };

  return (
    <Container component="main" maxWidth="xs" sx={{ minHeight: '80vh', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <Paper 
        elevation={6} 
        sx={{ 
          p: 4, 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center',
          borderRadius: 4,
          borderTop: '6px solid #1976d2' // Add a colored top border for style
        }}
      >
        <Box 
          sx={{ 
            m: 1, 
            bgcolor: 'primary.main', 
            width: 50, 
            height: 50, 
            borderRadius: '50%', 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center',
            color: 'white',
            mb: 2
          }}
        >
          <LockOutlinedIcon />
        </Box>
        
        <Typography component="h1" variant="h5" gutterBottom fontWeight="bold">
          Sign in to Skillskart
        </Typography>
        
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Continue your learning journey
        </Typography>
        
        {/* Show beautiful error alert if login fails */}
        {error && <Alert severity="error" sx={{ width: '100%', mb: 2 }}>{error}</Alert>}

        <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1, width: '100%' }}>
          <TextField
            label="Email Address"
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
            fullWidth
            margin="normal"
            autoComplete="email"
            autoFocus
            disabled={loading} // Disable input while loading
            InputProps={{ sx: { borderRadius: 2 } }}
          />
          <TextField
            label="Password"
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
            fullWidth
            margin="normal"
            autoComplete="current-password"
            disabled={loading}
            InputProps={{ sx: { borderRadius: 2 } }}
          />
          
          <Button 
            type="submit" 
            fullWidth 
            variant="contained" 
            size="large"
            sx={{ mt: 3, mb: 2, py: 1.5, borderRadius: 2, fontWeight: 'bold', fontSize: '1rem' }}
            disabled={loading} // Disable button while loading
          >
            {loading ? <CircularProgress size={24} color="inherit" /> : 'Sign In'}
          </Button>
        </Box>
      </Paper>
    </Container>
  );
};

export default LoginPage;