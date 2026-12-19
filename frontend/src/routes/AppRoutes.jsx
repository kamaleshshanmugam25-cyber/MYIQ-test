import { Navigate, Route, Routes } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import ProtectedRoute from '../components/ProtectedRoute';
import HomePage from '../pages/HomePage';
import InfoPage from '../pages/InfoPage';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import ForgotPasswordPage from '../pages/ForgotPasswordPage';
import ResetPasswordPage from '../pages/ResetPasswordPage';
import TestPage from '../pages/TestPage';
import CodingAssessmentPage from '../pages/CodingAssessmentPage';
import ResultsPage from '../pages/ResultsPage';
import UserDashboardPage from '../pages/UserDashboardPage';
import AdminDashboardPage from '../pages/AdminDashboardPage';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Distraction-free & full-screen standalone routes */}
      <Route path="/test" element={<TestPage />} />
      <Route path="/coding" element={<CodingAssessmentPage />} />
      <Route path="/coding/:problemId" element={<CodingAssessmentPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/results/:resultId" element={<ResultsPage />} />
        <Route path="/dashboard" element={<UserDashboardPage />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute adminOnly>
              <AdminDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route path="/about" element={<InfoPage pageKey="about" />} />
        <Route path="/contact" element={<InfoPage pageKey="contact" />} />
        <Route path="/privacy" element={<InfoPage pageKey="privacy" />} />
        <Route path="/terms" element={<InfoPage pageKey="terms" />} />
        <Route path="/refund-policy" element={<InfoPage pageKey="refund-policy" />} />
        <Route path="/disclaimer" element={<InfoPage pageKey="disclaimer" />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
