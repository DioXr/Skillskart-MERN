// src/App.js
import React from 'react';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import AdminProtectedRoute from './components/AdminProtectedRoute';
import UserProtectedRoute from './components/UserProtectedRoute';
import RoadmapLayout from './layouts/RoadmapLayout';
import HomePage from './pages/HomePage';
import RoadmapPage from './pages/RoadmapPage';
import TopicDetailPage from './pages/TopicDetailPage';
import RegisterPage from './pages/RegisterPage';
import LoginPage from './pages/LoginPage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AdminManageRoadmap from './pages/AdminManageRoadmap';
import AdminEditContent from './pages/AdminEditContent'; //
import ProfilePage from './pages/ProfilePage';
import PricingPage from './pages/PricingPage';//
import CheckoutPage from './pages/CheckoutPage';
import AdminManagementPage from './pages/AdminManagementPage';
import AdminRequestsPage from './pages/AdminRequestsPage';
import AdminUserManagementPage from './pages/AdminUserManagementPage';

function App() {
  return (
    <Router>
      <Navbar />
      <div>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<div style={{ padding: '20px', maxWidth: '800px', margin: 'auto' }}><HomePage /></div>} />
          <Route path="/register" element={<div style={{ padding: '20px', maxWidth: '800px', margin: 'auto' }}><RegisterPage /></div>} />
          <Route path="/login" element={<div style={{ padding: '20px', maxWidth: '800px', margin: 'auto' }}><LoginPage /></div>} />
          <Route path="/pricing" element={<div style={{ padding: '20px', maxWidth: '800px', margin: 'auto' }}><PricingPage /></div>} />
          <Route path="/checkout" element={<div style={{ padding: '20px', maxWidth: '800px', margin: 'auto' }}><CheckoutPage /></div>} />

          {/* User Protected Route */}
          <Route 
            path="/profile" 
            element={ <UserProtectedRoute> <div style={{ padding: '20px', maxWidth: '800px', margin: 'auto' }}> <ProfilePage /> </div> </UserProtectedRoute> } 
          />

          {/* Nested Roadmap Routes */}
          <Route path="/roadmap/:languageId/*" element={<RoadmapLayout />}>
            <Route index element={<RoadmapPage />} />
            <Route path=":topicId" element={<TopicDetailPage />} />
          </Route>
          
          {/* Admin Protected Routes */}
          <Route path="/admin/login" element={<div style={{ padding: '20px', maxWidth: '800px', margin: 'auto' }}><AdminLoginPage /></div>} />
          <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="/admin/dashboard" element={ <div style={{ padding: '20px', maxWidth: '800px', margin: 'auto' }}> <AdminProtectedRoute> <AdminDashboardPage /> </AdminProtectedRoute> </div> } />
          <Route path="/admin/roadmap-editor/:languageId" element={ <div style={{ padding: '20px', maxWidth: '800px', margin: 'auto' }}> <AdminProtectedRoute> <AdminManageRoadmap /> </AdminProtectedRoute> </div> } />
          <Route path="/admin/manage-admins" element={ <div style={{ padding: '20px', maxWidth: '1100px', margin: 'auto' }}> <AdminProtectedRoute> <AdminManagementPage /> </AdminProtectedRoute> </div> } />
          <Route path="/admin/requests" element={ <div style={{ padding: '20px', maxWidth: '1100px', margin: 'auto' }}> <AdminProtectedRoute> <AdminRequestsPage /> </AdminProtectedRoute> </div> } />
          <Route path="/admin/manage-users" element={ <div style={{ padding: '20px', maxWidth: '1100px', margin: 'auto' }}> <AdminProtectedRoute> <AdminUserManagementPage /> </AdminProtectedRoute> </div> } />

          {/* --- NEW ROUTE --- */}
          <Route
            path="/admin/edit-content/:topicId"
            element={
              <div style={{ padding: '20px', maxWidth: '800px', margin: 'auto' }}>
                <AdminProtectedRoute>
                  <AdminEditContent />
                </AdminProtectedRoute>
              </div>
            }
          />

        </Routes>
      </div>
    </Router>
  );
}
export default App;