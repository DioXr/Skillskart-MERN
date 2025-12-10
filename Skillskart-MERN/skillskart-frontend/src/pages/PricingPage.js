import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { 
  Box, Button, Typography, Paper, List, ListItem, 
  ListItemIcon, ListItemText 
} from '@mui/material';

// Simple mock icon SVG
const CheckIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#00796b' }}>
    <polyline points="20 6 9 17 4 12"></polyline>
  </svg>
);

const PricingPage = () => {
  const { isAuthenticated } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleUpgradeClick = () => {
    if (!isAuthenticated) {
        alert('Please log in to subscribe.');
        navigate('/login');
        return;
    }
    // Redirect to the dedicated checkout page
    navigate('/checkout');
  };

  const benefits = [
    "Access to all Premium Roadmaps",
    "Request Custom Notes from Experts",
    "Unlimited Quizzes & Assessments",
    "Downloadable Source Code",
    "Priority Support"
  ];

  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8, mb: 8, px: 2 }}>
      <Paper 
        elevation={6} 
        sx={{ 
          p: 5, 
          maxWidth: 500, 
          width: '100%', 
          textAlign: 'center', 
          borderRadius: '16px',
          border: '1px solid #eee'
        }}
      >
        <Typography variant="overline" color="primary" fontWeight="bold" fontSize="1rem">
          PRO MEMBERSHIP
        </Typography>
        <Typography variant="h2" component="h1" fontWeight="800" sx={{ my: 2 }}>
          ₹500<Typography component="span" variant="h6" color="text.secondary">/3 mo</Typography>
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
          Accelerate your career with the complete Skillskart experience.
        </Typography>

        <List sx={{ mb: 4 }}>
          {benefits.map((benefit, index) => (
            <ListItem key={index} disableGutters>
              <ListItemIcon sx={{ minWidth: '40px' }}>
                <CheckIcon />
              </ListItemIcon>
              <ListItemText primary={benefit} />
            </ListItem>
          ))}
        </List>

        <Button 
          variant="contained" 
          size="large" 
          fullWidth 
          onClick={handleUpgradeClick}
          sx={{ py: 1.5, fontSize: '1.1rem', borderRadius: '8px' }}
        >
          Proceed to Checkout
        </Button>
        
        <Typography variant="caption" display="block" sx={{ mt: 2, color: 'text.secondary' }}>
          Secure SSL Encrypted Payment
        </Typography>
      </Paper>
    </Box>
  );
};

export default PricingPage;