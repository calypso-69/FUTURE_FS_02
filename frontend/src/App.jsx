// src/App.jsx — Root with routing
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/Auth/ProtectedRoute';
import AppLayout from './components/Layout/AppLayout';
import LoginPage from './components/Auth/LoginPage';
import DashboardPage from './components/Dashboard/DashboardPage';
import LeadsPage from './components/Leads/LeadsPage';
import AnalyticsPage from './components/Analytics/AnalyticsPage';
import TasksPage from './components/Calendar/TasksPage';
import CalendarPage from './components/Calendar/CalendarPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/" element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }>
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="leads"     element={<LeadsPage />} />
            <Route path="analytics" element={<AnalyticsPage />} />
            <Route path="tasks"     element={<TasksPage />} />
            <Route path="calendar"  element={<CalendarPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
