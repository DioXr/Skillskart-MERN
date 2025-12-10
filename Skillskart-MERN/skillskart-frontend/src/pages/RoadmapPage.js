// src/pages/RoadmapPage.js
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import Flowchart from '../components/Flowchart';
import { Box, CircularProgress, Typography } from '@mui/material'; // <-- Import Typography here

const RoadmapPage = () => {
  const [roadmapData, setRoadmapData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { languageId } = useParams();

  useEffect(() => {
    const fetchRoadmapData = async () => {
      setLoading(true);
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
        
        // 3. Set the data in the format our Flowchart component expects
        setRoadmapData({ modules: modulesWithTopics });
        
      } catch (error) {
        console.error("Error fetching roadmap:", error);
      } finally {
        setLoading(false);
      }
    };

    if (languageId) {
      fetchRoadmapData();
    }
  }, [languageId]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!roadmapData || roadmapData.modules.length === 0) {
    return <Typography>No roadmap data found for this language.</Typography>;
  }
  
  return <Flowchart roadmap={roadmapData} />;
};

export default RoadmapPage;