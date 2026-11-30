import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { AdminRoute, GuestOnlyRoute, ProtectedRoute } from './components/RouteGuards';
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';

import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import AboutPage from './pages/AboutPage';
import PortfolioPage from './pages/PortfolioPage';
import ServicesPage from './pages/ServicesPage';
import ContactPage from './pages/ContactPage';
import DashboardPage from './pages/DashboardPage';
import MyPhotosPage from './pages/MyPhotosPage';
import UploadPhotosPage from './pages/UploadPhotosPage';
import MyBookingsPage from './pages/MyBookingsPage';
import MyProfilePage from './pages/MyProfilePage';
import AdminDashboardPage from './pages/AdminDashboardPage';

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <Routes>
          {/* Guest-only auth screens: root / shows LoginPage first; authenticated users redirect to /dashboard */}
          <Route element={<GuestOnlyRoute />}>
            <Route path="/" element={<LoginPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          </Route>

          {/* Public Studio Pages */}
          <Route element={<PublicLayout />}>
            <Route path="/portfolio" element={<PortfolioPage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
          </Route>

          {/* Authenticated User Dashboard */}
          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/dashboard/my-photos" element={<MyPhotosPage />} />
              <Route path="/dashboard/upload" element={<UploadPhotosPage />} />
              <Route path="/dashboard/bookings" element={<MyBookingsPage />} />
              <Route path="/dashboard/profile" element={<MyProfilePage defaultTab="profile" />} />
              <Route path="/dashboard/settings" element={<MyProfilePage defaultTab="settings" />} />
            </Route>
          </Route>

          {/* Admin Console */}
          <Route element={<AdminRoute />}>
            <Route element={<DashboardLayout />}>
              <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </ToastProvider>
  );
}
