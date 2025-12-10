// src/layouts/RoadmapLayout.js
import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';

const layoutStyle = {
  display: 'flex',
};

const mainContentStyle = {
  flex: 1,
  padding: '20px',
};

const RoadmapLayout = () => {
  return (
    <div style={layoutStyle}>
      <Sidebar />
      <main style={mainContentStyle}>
        <Outlet />
      </main>
    </div>
  );
};

export default RoadmapLayout;