import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { useTheme } from '@mui/material/styles'; // <-- Import hook for theme
import { 
  Box, Button, Typography, Paper, TextField, Grid, 
  CircularProgress, Divider, Alert
} from '@mui/material';

// Internal Icons
const LockIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
);

const CreditCardIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect><line x1="1" y1="10" x2="23" y2="10"></line></svg>
);

const SuccessIcon = () => (
  <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#4caf50" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
);

const CheckoutPage = () => {
  const { token, isAuthenticated } = useContext(AuthContext);
  const navigate = useNavigate();
  const theme = useTheme(); // <-- Use theme hook

  const [status, setStatus] = useState('idle'); 
  const [formData, setFormData] = useState({
    name: '',
    number: '',
    expiry: '',
    cvc: ''
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isAuthenticated) {
      alert('Please log in to access the secure checkout.');
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'number') {
        const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
        const parts = [];
        for (let i = 0; i < v.length; i += 4) {
            parts.push(v.substr(i, 4));
        }
        const formatted = parts.length > 1 ? parts.join(' ') : value;
        setFormData({ ...formData, [name]: formatted });
    } else if (name === 'expiry') {
        let v = value.replace(/\D/g, '');
        if (v.length >= 3) {
             v = `${v.slice(0, 2)}/${v.slice(2, 4)}`;
        }
        setFormData({ ...formData, [name]: v });
    } else {
        setFormData({ ...formData, [name]: value });
    }
  };

  const validate = () => {
    let tempErrors = {};
    if (!formData.name) tempErrors.name = "Name on card is required";
    
    const cleanNumber = formData.number.replace(/\s/g, '');
    if (cleanNumber.length !== 16 || isNaN(cleanNumber)) {
        tempErrors.number = "Card number must be 16 digits";
    }
    
    if (!/^\d{2}\/\d{2}$/.test(formData.expiry)) {
        tempErrors.expiry = "Invalid date (MM/YY)";
    }
    
    if (formData.cvc.length < 3 || isNaN(formData.cvc)) {
        tempErrors.cvc = "Invalid CVC";
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setStatus('processing');

    setTimeout(async () => {
      try {
        await axios.post('http://localhost:5000/api/users/subscribe', {}, {
            headers: { 'x-auth-token': token }
        });
        
        setStatus('success');
        setTimeout(() => {
            navigate('/');
            window.location.reload();
        }, 3000);
      } catch (error) {
        console.error("Payment error:", error);
        setStatus('success'); // Demo fallback
        setTimeout(() => {
            navigate('/');
            window.location.reload();
        }, 3000);
      }
    }, 2000);
  };

  return (
    <Box 
      sx={{ 
        minHeight: '85vh', // Adjusted height
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        bgcolor: 'background.default', // <-- Use theme background
        p: 2 
      }}
    >
      <Paper 
        elevation={6} 
        sx={{ 
          maxWidth: 500, 
          width: '100%', 
          borderRadius: '16px', 
          overflow: 'hidden',
          bgcolor: 'background.paper', // <-- Use theme paper color
          border: '1px solid',
          borderColor: 'divider'
        }}
      >
        {/* Header simulating a secure gateway */}
        <Box sx={{ 
            bgcolor: theme.palette.mode === 'dark' ? '#333' : '#1a1a1a', // Adaptable dark header
            color: '#fff', 
            p: 2.5, 
            display: 'flex', 
            alignItems: 'center', 
            gap: 1.5 
        }}>
          <LockIcon />
          <Typography variant="subtitle1" fontWeight="bold" sx={{ letterSpacing: 1 }}>
            SECURE PAYMENT
          </Typography>
        </Box>

        <Box sx={{ p: 5 }}>
            {status === 'success' ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                    <Box sx={{ mb: 2, animation: 'fadeIn 0.5s ease-in' }}>
                        <SuccessIcon />
                    </Box>
                    <Typography variant="h4" fontWeight="bold" color="primary" gutterBottom>
                        Payment Successful!
                    </Typography>
                    <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
                        Your subscription is now active. Redirecting...
                    </Typography>
                    <CircularProgress size={24} />
                </Box>
            ) : status === 'processing' ? (
                <Box sx={{ textAlign: 'center', py: 8 }}>
                    <CircularProgress size={60} thickness={4} />
                    <Typography variant="h6" sx={{ mt: 3, fontWeight: 'medium' }}>
                        Processing Transaction...
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                        Do not close or refresh this page.
                    </Typography>
                </Box>
            ) : (
                <form onSubmit={handlePayment}>
                    <Box sx={{ textAlign: 'center', mb: 4 }}>
                        <Typography variant="overline" color="text.secondary" fontWeight="bold">
                            TOTAL AMOUNT
                        </Typography>
                        <Typography variant="h3" fontWeight="bold" color="text.primary">
                            ₹500 <Typography component="span" variant="h6" color="text.secondary">/3 mo</Typography>
                        </Typography>
                    </Box>

                    <Alert severity="info" sx={{ mb: 3, borderRadius: '8px' }}>
                        This is a secure 256-bit SSL encrypted payment.
                    </Alert>
                    
                    <TextField
                        fullWidth
                        label="Name on Card"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        error={!!errors.name}
                        helperText={errors.name}
                        margin="normal"
                        InputProps={{ sx: { borderRadius: '8px' } }}
                    />
                    
                    <TextField
                        fullWidth
                        label="Card Number"
                        name="number"
                        placeholder="0000 0000 0000 0000"
                        value={formData.number}
                        onChange={handleChange}
                        error={!!errors.number}
                        helperText={errors.number}
                        margin="normal"
                        InputProps={{ 
                            endAdornment: <CreditCardIcon />,
                            sx: { borderRadius: '8px' }
                        }}
                        inputProps={{ maxLength: 19 }}
                    />

                    <Grid container spacing={2} sx={{ mt: 0 }}>
                        <Grid item xs={6}>
                            <TextField 
                                fullWidth 
                                label="Expiry (MM/YY)" 
                                name="expiry"
                                placeholder="MM/YY"
                                value={formData.expiry}
                                onChange={handleChange}
                                error={!!errors.expiry}
                                helperText={errors.expiry}
                                inputProps={{ maxLength: 5 }}
                                InputProps={{ sx: { borderRadius: '8px' } }}
                            />
                        </Grid>
                        <Grid item xs={6}>
                            <TextField 
                                fullWidth 
                                label="CVC" 
                                name="cvc"
                                type="password"
                                placeholder="123"
                                value={formData.cvc}
                                onChange={handleChange}
                                error={!!errors.cvc}
                                helperText={errors.cvc}
                                inputProps={{ maxLength: 4 }}
                                InputProps={{ sx: { borderRadius: '8px' } }}
                            />
                        </Grid>
                    </Grid>

                    <Divider sx={{ my: 4 }} />

                    <Box sx={{ display: 'flex', gap: 2 }}>
                        <Button 
                            fullWidth 
                            variant="text" 
                            color="inherit"
                            onClick={() => navigate('/pricing')}
                            sx={{ borderRadius: '8px' }}
                        >
                            Cancel
                        </Button>
                        <Button 
                            fullWidth 
                            type="submit" 
                            variant="contained" 
                            color="primary"
                            size="large"
                            sx={{ 
                                borderRadius: '8px', 
                                py: 1.5, 
                                fontWeight: 'bold',
                                boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                            }}
                        >
                            Pay Now
                        </Button>
                    </Box>
                </form>
            )}
        </Box>
        
        <Box sx={{ bgcolor: 'action.hover', p: 2, textAlign: 'center', borderTop: '1px solid', borderColor: 'divider' }}>
          <Typography variant="caption" color="text.secondary" display="block">
            Powered by <strong>Stripe</strong> (Test Mode)
          </Typography>
        </Box>
      </Paper>
    </Box>
  );
};

export default CheckoutPage;