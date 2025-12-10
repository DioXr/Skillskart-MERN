// src/components/Sidebar.js
import React, { useState, useEffect } from 'react';
import { useParams, NavLink } from 'react-router-dom';
import axios from 'axios';
import { Box, Typography, List, ListItem, ListItemButton, ListItemText, Divider } from '@mui/material';

const Sidebar = () => {
  const [modules, setModules] = useState([]);
  const { languageId } = useParams();

  useEffect(() => {
    const fetchModules = async () => {
      try {
        // 1. Fetch all modules for this language
        const moduleRes = await axios.get(`http://localhost:5000/api/roadmap/modules/${languageId}`);
        const sortedModules = moduleRes.data.sort((a, b) => a.orderIndex - b.orderIndex);

        // 2. For each module, fetch its topics
        const modulesWithTopics = await Promise.all(
          sortedModules.map(async (module) => {
            const topicsRes = await axios.get(`http://localhost:5000/api/roadmap/topics/${module._id}`);
            return { ...module, topics: topicsRes.data };
          })
        );
        setModules(modulesWithTopics);
      } catch (error) {
        console.error("Error fetching roadmap:", error);
      }
    };

    if (languageId) {
      fetchModules();
    }
  }, [languageId]);

  const activeLinkStyle = {
    backgroundColor: 'action.selected',
    fontWeight: 'bold',
    color: 'primary.main',
    '& .MuiListItemText-primary': {
      fontWeight: 'bold',
    },
  };

  return (
    <Box
      component="aside"
      sx={{
        width: 300,
        flexShrink: 0,
        height: 'calc(100vh - 64px)',
        overflowY: 'auto',
        borderRight: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper'
      }}
    >
      <Box sx={{ p: 2 }}>
        <Typography variant="h5" sx={{ textTransform: 'capitalize', fontWeight: 'bold' }}>
          {languageId}
        </Typography>
      </Box>
      <List>
        <ListItem disablePadding>
          <ListItemButton component={NavLink} to={`/roadmap/${languageId}`} end>
            <ListItemText primary="Roadmap Overview" primaryTypographyProps={{ fontWeight: 'bold' }} />
          </ListItemButton>
        </ListItem>
        <Divider sx={{ my: 1 }} />
        {modules.map(module => (
          <Box key={module._id} sx={{ mb: 2 }}>
            <Typography variant="subtitle1" sx={{ pl: 2, fontWeight: 'bold' }}>
              {module.title}
            </Typography>
            {module.topics.map(topic => (
              <ListItem key={topic._id} disablePadding>
                <ListItemButton
                  component={NavLink}
                  to={`/roadmap/${languageId}/${topic.slug}`}
                  sx={{ pl: 4, '&.active': activeLinkStyle }}
                >
                  <ListItemText primary={topic.title} />
                </ListItemButton>
              </ListItem>
            ))}
          </Box>
        ))}
      </List>
    </Box>
  );
};

export default Sidebar;