import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import LanguageCard from '../components/LanguageCard';
import { 
  Container, Typography, Grid, Box, TextField, InputAdornment, Skeleton
} from '@mui/material'; 
import SearchIcon from '@mui/icons-material/Search';

const HomePage = () => {
  const [languages, setLanguages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchLanguages = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/roadmap/languages');
        setLanguages(response.data);
      } catch (error) {
        console.error("Error fetching languages:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchLanguages();
  }, []);

  const filteredLanguages = languages.filter(lang =>
    lang.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* --- HERO SECTION --- */}
      <Box 
        sx={{ 
          bgcolor: 'primary.main', 
          color: 'white', 
          pt: { xs: 8, md: 12 },
          pb: { xs: 10, md: 16 },
          px: 2,
          mb: 6,
          borderRadius: { xs: '0 0 20px 20px', md: '0 0 40px 40px' },
          boxShadow: 3,
          textAlign: 'center'
        }}
      >
        <Container maxWidth="md">
          <Typography 
            variant="h2" 
            component="h1" 
            fontWeight="800" 
            gutterBottom 
            sx={{ letterSpacing: '-1px', fontSize: { xs: '2.5rem', md: '3.75rem' } }}
          >
            Master Your Craft
          </Typography>
          <Typography 
            variant="h5" 
            component="h2" 
            sx={{ opacity: 0.9, mb: 5, fontWeight: 400, fontSize: { xs: '1.2rem', md: '1.5rem' } }}
          >
            Select a technology to view its curated learning roadmap.
          </Typography>

          <TextField
            variant="outlined"
            placeholder="Search languages (e.g., Python, React)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            fullWidth
            sx={{ 
              maxWidth: 600,
              bgcolor: 'background.paper',
              borderRadius: 3,
              '& .MuiOutlinedInput-root': { borderRadius: 3, '& fieldset': { border: 'none' } },
              boxShadow: '0 4px 20px rgba(0,0,0,0.15)'
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon color="action" />
                </InputAdornment>
              ),
            }}
          />
        </Container>
      </Box>

      {/* --- CARD GRID SECTION --- */}
      <Container maxWidth="lg" sx={{ pb: 8, mt: -10 }}>
        {/* justifyContent="center" centers the grid items in the row.
            spacing={4} gives nice gaps.
        */}
        <Grid container spacing={4} justifyContent="center"> 
          {loading ? (
            // MUI SKELETON LOADERS
            Array.from(new Array(4)).map((_, index) => (
              <Grid item key={index} xs={12} sm={6} md={6} sx={{ display: 'flex', justifyContent: 'center' }}>
                <Skeleton variant="rectangular" width={220} height={280} sx={{ borderRadius: 4 }} />
              </Grid>
            ))
          ) : (
            // ACTUAL CARDS - 2 Columns (md={6})
            // display: 'flex' and justifyContent: 'center' ensures the fixed-width card is centered in its column
            filteredLanguages.map(lang => (
              <Grid item key={lang.id} xs={12} sm={6} md={6} sx={{ display: 'flex', justifyContent: 'center' }}>
                <Link 
                  to={`/roadmap/${lang.id}`} 
                  style={{ textDecoration: 'none' }}
                >
                  <LanguageCard language={lang} />
                </Link>
              </Grid>
            ))
          )}
          
          {!loading && filteredLanguages.length === 0 && (
            <Box sx={{ width: '100%', textAlign: 'center', mt: 4 }}>
                <Typography variant="h6" color="text.secondary">
                    No languages found matching "{searchTerm}"
                </Typography>
            </Box>
          )}
        </Grid>
      </Container>
    </Box>
  );
};

export default HomePage;