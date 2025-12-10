import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import {
  Box, Typography, Paper, CircularProgress, List, ListItem,
  ListItemText, Divider, Accordion, AccordionSummary, AccordionDetails,
  Grid, Avatar, Chip, Container, Stack, Button, useTheme
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import SchoolIcon from '@mui/icons-material/School';
import NoteIcon from '@mui/icons-material/Note';
import StarIcon from '@mui/icons-material/Star';

const ProfilePage = () => {
  const { user, token, isLoading } = useContext(AuthContext);
  const [noteRequests, setNoteRequests] = useState([]);
  const theme = useTheme(); // Hook to access current theme mode

  useEffect(() => {
    const fetchNoteRequests = async () => {
      if (token) {
        try {
          const res = await axios.get('http://localhost:5000/api/requests/my-requests', {
            headers: { 'x-auth-token': token }
          });
          setNoteRequests(res.data);
        } catch (error) {
          console.error("Failed to fetch note requests", error);
        }
      }
    };
    fetchNoteRequests();
  }, [token]);

  if (isLoading || !user) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  const progressArray = Object.entries(user.progress || {});
  const totalCompleted = progressArray.reduce((acc, [_, topics]) => acc + topics.length, 0);

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 8 }}>
      {/* --- PROFILE HEADER --- */}
      <Paper 
        elevation={3} 
        sx={{ 
          p: 4, 
          mb: 4, 
          borderRadius: 4, 
          display: 'flex', 
          alignItems: 'center', 
          gap: 3, 
          // Adaptive gradient based on theme mode
          background: theme.palette.mode === 'dark' 
            ? 'linear-gradient(to right, #1e1e1e, #2d2d2d)' 
            : 'linear-gradient(to right, #ffffff, #f8f9fa)',
          flexWrap: 'wrap',
          border: '1px solid',
          borderColor: 'divider'
        }}
      >
        <Avatar 
          sx={{ 
            width: 80, 
            height: 80, 
            bgcolor: 'primary.main', 
            fontSize: '2.5rem',
            boxShadow: 3,
            color: '#fff'
          }}
        >
          {user.email[0].toUpperCase()}
        </Avatar>
        
        <Box sx={{ flexGrow: 1 }}>
          <Typography variant="h4" fontWeight="bold" gutterBottom color="text.primary">
            My Profile
          </Typography>
          <Typography variant="h6" color="text.secondary">
            {user.email}
          </Typography>
        </Box>

        <Box sx={{ textAlign: 'right' }}>
          <Chip
            icon={user.subscription === 'premium' ? <StarIcon style={{ color: '#fff' }} /> : undefined}
            label={user.subscription === 'premium' ? 'PREMIUM MEMBER' : 'FREE PLAN'}
            color={user.subscription === 'premium' ? 'warning' : 'default'}
            sx={{ 
              fontWeight: 'bold', 
              px: 1, 
              py: 2.5, 
              borderRadius: 3, 
              fontSize: '0.9rem',
              color: user.subscription === 'premium' ? '#fff' : 'text.primary'
            }}
          />
          {user.subscription !== 'premium' && (
            <Button 
              component={Link} 
              to="/pricing" 
              variant="contained" 
              size="small" 
              sx={{ display: 'block', mt: 1 }}
            >
              Upgrade
            </Button>
          )}
        </Box>
      </Paper>

      <Grid container spacing={4}>
        {/* --- LEFT COLUMN: STATS --- */}
        <Grid item xs={12} md={4}>
          <Paper 
            elevation={2} 
            sx={{ 
              p: 3, 
              borderRadius: 4, 
              height: '100%',
              bgcolor: 'background.paper',
              border: '1px solid',
              borderColor: 'divider'
            }}
          >
            <Stack spacing={4}>
              <Box>
                <Typography variant="overline" color="text.secondary" fontWeight="bold" letterSpacing={1}>
                  Total Progress
                </Typography>
                <Typography variant="h2" color="primary.main" fontWeight="800">
                  {totalCompleted}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Topics Completed
                </Typography>
              </Box>
              <Divider />
              <Box>
                <Typography variant="overline" color="text.secondary" fontWeight="bold" letterSpacing={1}>
                  Expert Help
                </Typography>
                <Typography variant="h2" fontWeight="800" color="text.primary">
                  {noteRequests.length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Requests Submitted
                </Typography>
              </Box>
            </Stack>
          </Paper>
        </Grid>

        {/* --- RIGHT COLUMN: DETAILS --- */}
        <Grid item xs={12} md={8}>
          <Stack spacing={4}>
            
            {/* 1. Learning Progress Section */}
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 1 }}>
                <SchoolIcon color="primary" />
                <Typography variant="h5" fontWeight="bold" color="text.primary">Learning Progress</Typography>
              </Box>
              
              {progressArray.length > 0 ? (
                progressArray.map(([language, topics]) => (
                  <Accordion 
                    key={language} 
                    disableGutters
                    elevation={0}
                    sx={{ 
                      border: '1px solid',
                      borderColor: 'divider',
                      borderRadius: '8px !important',
                      mb: 1,
                      bgcolor: 'background.paper',
                      '&:before': { display: 'none' } 
                    }}
                  >
                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                      <Typography sx={{ flexGrow: 1, textTransform: 'capitalize', fontWeight: '600' }}>
                        {language}
                      </Typography>
                      <Chip label={`${topics.length} done`} size="small" variant="outlined" />
                    </AccordionSummary>
                    <AccordionDetails>
                      <List dense disablePadding>
                        {topics.map((topic, index) => (
                          <ListItem key={index} divider={index !== topics.length - 1}>
                            <ListItemText primary={topic} primaryTypographyProps={{ color: 'text.primary' }} />
                          </ListItem>
                        ))}
                      </List>
                    </AccordionDetails>
                  </Accordion>
                ))
              ) : (
                <Paper 
                  sx={{ 
                    p: 4, 
                    textAlign: 'center', 
                    borderRadius: 3, 
                    bgcolor: 'background.paper', 
                    border: '1px dashed', 
                    borderColor: 'divider' 
                  }} 
                  elevation={0}
                >
                  <Typography color="text.secondary" gutterBottom>
                    You haven't completed any topics yet.
                  </Typography>
                  <Button component={Link} to="/" variant="outlined" sx={{ mt: 1 }}>
                    Browse Roadmaps
                  </Button>
                </Paper>
              )}
            </Box>

            {/* 2. Custom Notes Section */}
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 1 }}>
                <NoteIcon color="primary" />
                <Typography variant="h5" fontWeight="bold" color="text.primary">My Expert Notes</Typography>
              </Box>

              {noteRequests.length > 0 ? (
                noteRequests.map(request => (
                  <Accordion 
                    key={request._id} 
                    disableGutters
                    elevation={0}
                    sx={{ 
                      border: '1px solid',
                      borderColor: 'divider',
                      borderRadius: '8px !important',
                      mb: 1,
                      bgcolor: 'background.paper',
                      '&:before': { display: 'none' } 
                    }}
                  >
                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                      <Box sx={{ display: 'flex', alignItems: 'center', width: '100%', pr: 2 }}>
                        <Typography sx={{ flexGrow: 1, fontWeight: '500' }}>
                          {request.topicTitle}
                        </Typography>
                        <Chip 
                          label={request.status} 
                          size="small" 
                          color={request.status === 'fulfilled' ? 'success' : 'warning'} 
                          variant={request.status === 'fulfilled' ? 'filled' : 'outlined'}
                          sx={{ textTransform: 'uppercase', fontWeight: 'bold', fontSize: '0.7rem' }}
                        />
                      </Box>
                    </AccordionSummary>
                    <AccordionDetails sx={{ bgcolor: 'action.hover', borderBottomLeftRadius: 8, borderBottomRightRadius: 8 }}>
                      {request.status === 'fulfilled' ? (
                        <Box>
                          <Typography variant="subtitle2" color="success.main" gutterBottom>
                            Expert Response:
                          </Typography>
                          <Typography 
                            sx={{ 
                              whiteSpace: 'pre-wrap', 
                              fontFamily: 'monospace', 
                              fontSize: '0.9rem', 
                              p: 2, 
                              bgcolor: 'background.paper',
                              color: 'text.primary',
                              borderRadius: 2,
                              border: '1px solid',
                              borderColor: 'divider'
                            }}
                          >
                            {request.responseNotes}
                          </Typography>
                        </Box>
                      ) : (
                        <Typography color="text.secondary" fontStyle="italic">
                          Your request is currently in the queue. A language expert will review it soon.
                        </Typography>
                      )}
                    </AccordionDetails>
                  </Accordion>
                ))
              ) : (
                <Paper 
                  sx={{ 
                    p: 4, 
                    textAlign: 'center', 
                    borderRadius: 3, 
                    bgcolor: 'background.paper',
                    border: '1px dashed',
                    borderColor: 'divider'
                  }} 
                  elevation={0}
                >
                  <Typography color="text.secondary">
                    You haven't requested any notes yet.
                  </Typography>
                </Paper>
              )}
            </Box>
          </Stack>
        </Grid>
      </Grid>
    </Container>
  );
};

export default ProfilePage;