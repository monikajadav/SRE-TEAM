import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import AnalysisEngine from './pages/AnalysisEngine';
import MemoryBank from './pages/MemoryBank';
import IntelManuals from './pages/IntelManuals';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <Routes>
      {/* 1. Public Stage: The Hook */}
      <Route path="/" element={<LandingPage />} />

      {/* 2. Authentication Stage: The Gate */}
      <Route path="/auth" element={<LoginPage />} />

      {/* 3. Application Stage: The App (Protected) */}
      <Route element={<ProtectedRoute />}>
        {/* We use a workspace-aware layout structure */}
        <Route path="/:workspaceId" element={<Layout />}>
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="analysis" element={<AnalysisEngine />} />
          <Route path="memory" element={<MemoryBank />} />
          <Route path="intel" element={<IntelManuals />} />
          <Route index element={<Navigate to="dashboard" replace />} />
        </Route>
        
        {/* Default route for /dashboard if no workspace is provided */}
        <Route path="/dashboard" element={<Navigate to="/default-workspace/dashboard" replace />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
