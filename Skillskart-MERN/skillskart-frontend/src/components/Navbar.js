// src/components/Navbar.js
import React, { useContext } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { ThemeContext } from '../context/ThemeContext'; // <-- Import ThemeContext
import { useTheme } from '@mui/material/styles'; // <-- Import useTheme hook

import { Box, Toolbar, Typography, Button, Link, IconButton, AppBar } from '@mui/material';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';

const Navbar = () => {
  const { isAuthenticated, logout } = useContext(AuthContext);
  const colorMode = useContext(ThemeContext); // <-- Get our theme toggle function
  const theme = useTheme(); // <-- Get the current theme details (light/dark)
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <Box sx={{ flexGrow: 1 }}>
      <AppBar position="static" color="default" elevation={1}>
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            <Link component={RouterLink} to="/" color="inherit" underline="none">
              Skillskart
            </Link>
          </Typography>

          {/* --- THEME TOGGLE BUTTON --- */}
          <IconButton sx={{ ml: 1 }} onClick={colorMode.toggleTheme} color="inherit">
            {theme.palette.mode === 'dark' ? <Brightness7Icon /> : <Brightness4Icon />}
          </IconButton>

          {isAuthenticated ? (
            <Box>
              <Button component={RouterLink} to="/profile" color="inherit">
                Profile
              </Button>
              <Button color="inherit" onClick={handleLogout}>
                Logout
              </Button>
            </Box>
          ) : (
            <Box>
              <Button component={RouterLink} to="/login" color="inherit">
                Login
              </Button>
              <Button component={RouterLink} to="/register" variant="contained">
                Sign Up
              </Button>
            </Box>
          )}
        </Toolbar>
      </AppBar>
    </Box>
  );
};

export default Navbar;