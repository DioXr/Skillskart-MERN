// src/context/AuthContext.js
import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      if (token) {
        try {
          const res = await axios.get('http://localhost:5000/api/users/me', {
            headers: { 'x-auth-token': token }
          });
          setUser(res.data);
        } catch (error) {
          console.error("Could not fetch user, logging out.", error);
          logout();
        } finally {
          setIsLoading(false);
        }
      } else {
        setIsLoading(false);
      }
    };
    fetchUser();
  }, [token]);

  const login = (newToken) => {
    localStorage.setItem('token', newToken);
    setToken(newToken);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  // --- ADD THIS FUNCTION BACK ---
  const updateProgress = async (languageId, topic) => {
    try {
        const res = await axios.post('http://localhost:5000/api/users/progress', 
          { languageId, topic },
          { headers: { 'x-auth-token': token } }
        );
        // The backend returns the full updated user, so we can update our state
        setUser(res.data);
    } catch (error) {
        console.error("Failed to update progress", error);
    }
  };

  const authContextValue = {
    isAuthenticated: !!token,
    token,
    user,
    isLoading,
    login,
    logout,
    updateProgress // <-- Make sure it's included here
  };

  return (
    <AuthContext.Provider value={authContextValue}>
      {children}
    </AuthContext.Provider>
  );
};