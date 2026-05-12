import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Pages
import Splash from './pages/Splash';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import UploadResume from './pages/UploadResume';
import Candidates from './pages/Candidates';
import FairnessReport from './pages/FairnessReport';
import ManageJobs from './pages/ManageJobs';
import AvailableJobs from './pages/AvailableJobs';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-white text-gray-800 font-sans">
        <Routes>
          <Route path="/" element={<Splash />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/manage-jobs" element={<ManageJobs />} />
          <Route path="/jobs" element={<AvailableJobs />} />
          <Route path="/upload" element={<UploadResume />} />
          <Route path="/candidates" element={<Candidates />} />
          <Route path="/fairness" element={<FairnessReport />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
