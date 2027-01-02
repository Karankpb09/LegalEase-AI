import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import ErrorBoundary from './components/ErrorBoundary';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';

import LandingPage from './pages/public/LandingPage';
import FeaturesPage from './pages/public/FeaturesPage';
import AboutPage from './pages/public/AboutPage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';
import PrivacyPolicyPage from './pages/public/PrivacyPolicyPage';
import TermsDisclaimerPage from './pages/public/TermsDisclaimerPage';
import OAuthCallbackPage from './pages/public/OAuthCallbackPage';

import OverviewPage from './pages/app/OverviewPage';
import MyDocumentsPage from './pages/app/MyDocumentsPage';
import UploadDocumentPage from './pages/app/UploadDocumentPage';
import DocumentAnalysisPage from './pages/app/DocumentAnalysisPage';
import DocumentChatPage from './pages/app/DocumentChatPage';
import RiskAnalysisPage from './pages/app/RiskAnalysisPage';
import DocumentComparisonPage from './pages/app/DocumentComparisonPage';
import LegalGlossaryPage from './pages/app/LegalGlossaryPage';
import AnalysisHistoryPage from './pages/app/AnalysisHistoryPage';
import SettingsPage from './pages/app/SettingsPage';
import AdminDashboardPage from './pages/app/AdminDashboardPage';
import { useAuth } from './context/AuthContext';

function AdminRoute({ children }) {
  const { user } = useAuth();
  if (user?.role !== 'admin') {
    return <Navigate to="/app" replace />;
  }
  return children;
}

export function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/features" element={<FeaturesPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/oauth/callback" element={<OAuthCallbackPage />} />
        <Route path="/privacy" element={<PrivacyPolicyPage />} />
        <Route path="/terms" element={<TermsDisclaimerPage />} />
      </Route>

      {/* Protected Authenticated Workspace */}
      <Route
        path="/app"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<OverviewPage />} />
        <Route path="documents" element={<MyDocumentsPage />} />
        <Route path="documents/:id" element={<DocumentAnalysisPage />} />
        <Route path="upload" element={<UploadDocumentPage />} />
        <Route path="chat" element={<DocumentChatPage />} />
        <Route path="risks" element={<RiskAnalysisPage />} />
        <Route path="compare" element={<DocumentComparisonPage />} />
        <Route path="glossary" element={<LegalGlossaryPage />} />
        <Route path="history" element={<AnalysisHistoryPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route
          path="admin"
          element={
            <AdminRoute>
              <AdminDashboardPage />
            </AdminRoute>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}
