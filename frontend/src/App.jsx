import React from 'react';
import HowItWorks from './pages/HowItWorks';
import Sitemap from './pages/Sitemap';
import NearestNodal from './pages/NearestNodal';
import About from './pages/About';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Home from './pages/Home';
import Login from './pages/Login';
import Schemes from './pages/Schemes';
import Track from './pages/Track';
import Assistant from './pages/Assistant';
import FileGrievance from './pages/FileGrievance';
import OfficerDashboard from './pages/OfficerDashboard';
import Profile from './pages/Profile';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/schemes" element={<Schemes />} />
          <Route path="/track" element={<Track />} />
          <Route path="/assistant" element={<Assistant />} />
          <Route path="/file-grievance" element={<FileGrievance />} />
          <Route path="/officer-dashboard" element={<OfficerDashboard />} />
          <Route path="/how-it-works" element={<HowItWorks />} />
          <Route path="/sitemap" element={<Sitemap />} />
          <Route path="/nearest-nodal" element={<NearestNodal />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/about" element={<About />} />
          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
