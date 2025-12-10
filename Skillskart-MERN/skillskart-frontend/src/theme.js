// src/theme.js
import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#00796b', // A nice professional teal
    },
    secondary: {
      main: '#f50057',
    },
    background: {
      default: '#f4f6f8', // A very light gray for the background
      paper: '#ffffff',   // The background for cards, navbars, etc.
    },
  },
  typography: {
    fontFamily: 'Poppins, sans-serif', // Set our new font
    h3: {
        fontWeight: 700,
    },
    h5: {
        fontWeight: 500,
    }
  },
});

export default theme;