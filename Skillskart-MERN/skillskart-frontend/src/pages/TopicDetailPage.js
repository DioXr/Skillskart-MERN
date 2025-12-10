import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link as RouterLink } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { 
  Box, Typography, Paper, CircularProgress, List, ListItem, 
  ListItemIcon, Button, Link, Divider, Container, Chip, Stack 
} from '@mui/material';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { atomDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import StarIcon from '@mui/icons-material/Star';
import QuizIcon from '@mui/icons-material/Quiz';
import QuizModal from '../components/QuizModal';

const TopicDetailPage = () => {
  const { languageId, topicId: topicSlug } = useParams();
  const [topic, setTopic] = useState(null);
  const [content, setContent] = useState([]);
  const [quiz, setQuiz] = useState(null);
  const [isQuizOpen, setIsQuizOpen] = useState(false);
  const [requestSent, setRequestSent] = useState(false);
  const { isAuthenticated, user, isLoading, token, updateProgress } = useContext(AuthContext);

  useEffect(() => {
    setTopic(null);
    setContent([]);
    setQuiz(null);
    setRequestSent(false);

    const fetchDetails = async () => {
      try {
        const topicRes = await axios.get(`http://localhost:5000/api/roadmap/topic/${topicSlug}`);
        const currentTopic = topicRes.data;
        setTopic(currentTopic);

        const contentRes = await axios.get(`http://localhost:5000/api/roadmap/content/${currentTopic._id}`);
        setContent(contentRes.data);

        try {
          const quizRes = await axios.get(`http://localhost:5000/api/roadmap/quiz/${currentTopic._id}`);
          setQuiz(quizRes.data);
        } catch (quizError) {
          // No quiz found, ignore
        }

        if (token) {
          const checkRes = await axios.get(`http://localhost:5000/api/requests/check/${currentTopic._id}`, {
            headers: { 'x-auth-token': token }
          });
          setRequestSent(checkRes.data.exists);
        }
      } catch (error) {
        console.error("Error fetching topic details:", error);
      }
    };
    fetchDetails();
  }, [languageId, topicSlug, token]);
  
  const handleToggleComplete = () => {
    if (!isAuthenticated || !topic) return;
    updateProgress(languageId, topic.title);
  };

  const handleRequestNotes = async () => {
    try {
      await axios.post('http://localhost:5000/api/requests', 
        { topicId: topic._id, topicTitle: topic.title, languageId }, 
        { headers: { 'x-auth-token': token } }
      );
      setRequestSent(true);
      alert('Your request for notes has been sent!');
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to send request.');
    }
  };

  if (isLoading || !topic) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  const isCompleted = isAuthenticated && user?.progress?.[languageId]?.includes(topic.title);
  const isPremiumUser = user && user.subscription === 'premium';

  // --- PREMIUM PAYWALL VIEW ---
  if (topic.isPremium && !isPremiumUser) {
    return (
      <Container maxWidth="sm" sx={{ mt: 8, textAlign: 'center' }}>
        <Paper elevation={4} sx={{ p: 6, borderRadius: 4, bgcolor: 'background.paper' }}>
          <StarIcon sx={{ fontSize: 60, color: 'warning.main', mb: 2 }} />
          <Typography variant="h4" gutterBottom fontWeight="bold">Premium Content</Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
            This topic contains advanced concepts available exclusively to our premium members.
          </Typography>
          <Button 
            component={RouterLink} 
            to="/pricing" 
            variant="contained" 
            size="large" 
            color="primary"
            sx={{ px: 4, py: 1.5, borderRadius: 2 }}
          >
            Upgrade to Unlock
          </Button>
        </Paper>
      </Container>
    );
  }

  // --- STANDARD CONTENT VIEW ---
  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 8 }}>
      {/* Back Navigation */}
      <Button 
        component={RouterLink} 
        to={`/roadmap/${languageId}`} 
        startIcon={<ArrowBackIcon />} 
        sx={{ mb: 2, color: 'text.secondary', '&:hover': { color: 'primary.main' } }}
      >
        Back to Roadmap
      </Button>

      <Paper elevation={0} sx={{ p: { xs: 3, md: 5 }, borderRadius: 4, border: '1px solid', borderColor: 'divider' }}>
        {/* Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4, flexWrap: 'wrap', gap: 2 }}>
          <Box>
            <Typography variant="overline" color="primary" fontWeight="bold" letterSpacing={1}>
              {languageId} Module
            </Typography>
            <Typography variant="h3" component="h1" fontWeight="800" sx={{ mt: -1 }}>
              {topic.title}
            </Typography>
          </Box>
          
          {isAuthenticated && (
            <Chip
              icon={isCompleted ? <CheckCircleIcon /> : <RadioButtonUncheckedIcon />}
              label={isCompleted ? "Completed" : "Mark as Complete"}
              color={isCompleted ? "success" : "default"}
              onClick={handleToggleComplete}
              variant={isCompleted ? "filled" : "outlined"}
              sx={{ 
                cursor: 'pointer', 
                fontWeight: 'bold', 
                px: 1, 
                height: 40,
                '&:hover': { bgcolor: isCompleted ? 'success.dark' : 'action.hover' }
              }}
            />
          )}
        </Box>
        
        <Divider sx={{ mb: 4 }} />
        
        {/* Content Blocks */}
        <Stack spacing={3}>
          {content.map((block, index) => {
            switch (block.type) {
              case 'paragraph':
                return <Typography variant="body1" key={index} sx={{ lineHeight: 1.8, fontSize: '1.05rem', color: 'text.primary' }}>{block.value}</Typography>;
              case 'heading':
                return <Typography variant="h5" key={index} sx={{ mt: 2, fontWeight: 700, color: 'text.primary' }}>{block.value}</Typography>;
              case 'code':
                return (
                  <Box key={index} sx={{ borderRadius: 2, overflow: 'hidden', border: '1px solid', borderColor: 'divider' }}>
                    <SyntaxHighlighter 
                      language={languageId === 'javascript' ? 'javascript' : languageId} 
                      style={atomDark} 
                      showLineNumbers
                      customStyle={{ margin: 0, padding: '1.5rem' }}
                    >
                      {String(block.value)}
                    </SyntaxHighlighter>
                  </Box>
                );
              case 'list':
                return (
                  <List key={index} sx={{ pl: 2 }}>
                    {Array.isArray(block.value) && block.value.map((item, i) => (
                      <ListItem key={i} disableGutters alignItems="flex-start">
                        <ListItemIcon sx={{ minWidth: '32px', mt: 0.5 }}><CheckCircleOutlineIcon fontSize="small" color="primary" /></ListItemIcon>
                        <Typography variant="body1">{item}</Typography>
                      </ListItem>
                    ))}
                  </List>
                );
              default:
                return null;
            }
          })}
        </Stack>

        {/* Footer Actions */}
        <Stack spacing={3} sx={{ mt: 6 }}>
          {isAuthenticated && isPremiumUser && (
              <Box 
                sx={{ 
                  p: 3, 
                  borderRadius: 3, 
                  bgcolor: 'background.default', 
                  border: '1px dashed', 
                  borderColor: 'primary.main',
                  display: 'flex',
                  flexDirection: { xs: 'column', sm: 'row' },
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 2
                }}
              >
                  <Box>
                    <Typography variant="h6" gutterBottom color="text.primary" fontWeight="bold">Stuck? Ask an Expert.</Typography>
                    <Typography variant="body2" color="text.secondary">
                        Request custom notes or a video explanation for this specific topic.
                    </Typography>
                  </Box>
                  <Button 
                    variant="contained" 
                    onClick={handleRequestNotes} 
                    disabled={requestSent}
                    disableElevation
                  >
                      {requestSent ? 'Request Sent' : 'Request Notes'}
                  </Button>
              </Box>
          )}
          
          {quiz && quiz.questions && quiz.questions.length > 0 && (
            <Button 
              variant="outlined" 
              size="large" 
              startIcon={<QuizIcon />}
              onClick={() => setIsQuizOpen(true)}
              fullWidth
              sx={{ 
                py: 2, 
                borderWidth: 2, 
                fontWeight: 'bold',
                '&:hover': { borderWidth: 2 }
              }}
            >
              Test Your Knowledge
            </Button>
          )}
        </Stack>
      </Paper>

      <QuizModal
        isOpen={isQuizOpen}
        onClose={() => setIsQuizOpen(false)}
        quiz={quiz?.questions}
      />
    </Container>
  );
};

export default TopicDetailPage;