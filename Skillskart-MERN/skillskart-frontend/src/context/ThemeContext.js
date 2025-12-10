// src/context/ThemeContext.js
import React, { createContext, useState, useMemo } from 'react';
import { createTheme, ThemeProvider as MuiThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

export const ThemeContext = createContext({
    toggleTheme: () => {},
});

// This is the theme configuration we'll use
const getDesignTokens = (mode) => ({
    palette: {
        mode,
        ...(mode === 'light'
        ? {
            // palette values for light mode
            primary: { main: '#00796b' },
            background: { default: '#f4f6f8', paper: '#ffffff' },
        }
        : {
            // palette values for dark mode
            primary: { main: '#4db6ac' },
            background: { default: '#121212', paper: '#1e1e1e' },
        }),
    },
    typography: {
        fontFamily: 'Poppins, sans-serif',
    },
});


export const CustomThemeProvider = ({ children }) => {
    const [mode, setMode] = useState(localStorage.getItem('themeMode') || 'light');

    const colorMode = useMemo(
        () => ({
            toggleTheme: () => {
                setMode((prevMode) => {
                    const newMode = prevMode === 'light' ? 'dark' : 'light';
                    localStorage.setItem('themeMode', newMode);
                    return newMode;
                });
            },
        }),
        [],
    );

    const theme = useMemo(() => createTheme(getDesignTokens(mode)), [mode]);

    return (
        <ThemeContext.Provider value={colorMode}>
            <MuiThemeProvider theme={theme}>
                <CssBaseline />
                {children}
            </MuiThemeProvider>
        </ThemeContext.Provider>
    );
};