// src/components/AdminProtectedRoute.js
import React from 'react';
import { Navigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';

const AdminProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');

  if (!token) {
    return <Navigate to="/admin/login" />;
  }

  try {
    const decodedToken = jwtDecode(token);
    // Check if token is expired and if it's an admin token
    if (decodedToken.exp * 1000 < Date.now() || !decodedToken.admin) {
      localStorage.removeItem('token'); // Clean up expired/invalid token
      return <Navigate to="/admin/login" />;
    }
  } catch (error) {
    localStorage.removeItem('token'); // Clean up corrupted token
    return <Navigate to="/admin/login" />;
  }

  return children; // If token is valid and is an admin, show the page
};

export default AdminProtectedRoute;