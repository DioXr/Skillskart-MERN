import React from 'react';
import { Card, CardContent, CardMedia, Typography, Box } from '@mui/material';

const LanguageCard = ({ language }) => {
  return (
    <Card 
      sx={{ 
        width: 220, // Restored fixed width
        height: '100%', // Keeps cards equal height in the row
        display: 'flex', 
        flexDirection: 'column',
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'divider',
        transition: 'transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out',
        '&:hover': {
          transform: 'translateY(-5px)',
          boxShadow: 6,
          borderColor: 'primary.main',
        }
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'center', pt: 3 }}>
        <CardMedia
          component="img"
          sx={{ width: 50, height: 50, objectFit: 'contain' }} // Restored fixed image size
          image={language.image}
          alt={`${language.name} logo`}
        />
      </Box>
      <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Typography gutterBottom variant="h6" component="div" align="center" fontWeight="bold">
          {language.name}
        </Typography>
        <Typography variant="body2" color="text.secondary" align="center">
          {language.description}
        </Typography>
      </CardContent>
    </Card>
  );
};

export default LanguageCard;