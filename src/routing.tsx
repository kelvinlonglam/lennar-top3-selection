import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { Dashboard } from './pages/Dashboard';
import { SlateView } from './pages/SlateView';
import { Schedule } from './pages/Schedule';
import { SchedulingLinks } from './pages/SchedulingLinks';
import { Deliveries } from './pages/Deliveries';
import { Settings } from './pages/Settings';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/slate/:reqId" element={<SlateView />} />
      <Route path="/schedule/:token" element={<Schedule />} />
      <Route path="/scheduling-links" element={<SchedulingLinks />} />
      <Route path="/deliveries" element={<Deliveries />} />
      <Route path="/settings" element={<Settings />} />
    </Routes>
  );
}