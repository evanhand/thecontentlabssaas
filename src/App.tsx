import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';
import SetupWizard from './pages/SetupWizard';
import SetupWizardResults from './pages/SetupWizardResults';
import Clients from './pages/Clients';
import Dashboard from './pages/Dashboard';
import CalendarV2DetailsPage from './pages/CalendarV2DetailsPage';
import CalendarV2 from './pages/CalendarV2';
import SOPs from './pages/SOPs';
import SOPViewer from './pages/SOPViewer';
import Courses from './pages/Courses';
import AIScriptwriting from './pages/AIScriptwriting';
import ShortFormFunnel from './pages/ShortFormFunnel';
import ConversionStrategies from './pages/ConversionStrategies';
import StyleDetail from './pages/StyleDetail';
import ContentIdeas from './pages/ContentIdeas';
import ProfileOptimization from './pages/ProfileOptimization';
import FAQ from './pages/FAQ.tsx';
import Onboarding from './pages/Onboarding';
import Settings from './pages/Settings';
import StyleBank from './pages/StyleBank';
import AITools from './pages/AITools';
import HookGenerator from './pages/HookGenerator';
import PowerPrompts from './pages/PowerPrompts';
import EducationDashboard from './pages/EducationDashboard';
import ContentStrategyPage from './pages/ContentStrategy';
import ChatbotDemo from './pages/ChatbotDemo';
import LandingPage from './pages/LandingPage';
import BuildStrategy from './pages/BuildStrategy';
import CompetitorAnalysisPage from './pages/CompetitorAnalysisPage';
import InitiateCompetitorAnalysisPage from './pages/InitiateCompetitorAnalysisPage';
import ContentAuditPage from './pages/ContentAudit';
import ConfirmSocialMedia from './pages/ConfirmSocialMedia';
import Pricing from './pages/Pricing';
import VideoDetailsPage from './pages/VideoDetailsPage';
import CheckoutSuccess from './pages/CheckoutSuccess';
import CalendarGenerationStatusPage from './pages/CalendarGenerationStatusPage';
import TermsAndConditions from './pages/TermsAndConditions';
import PrivacyPolicy from './pages/PrivacyPolicy';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/checkout-success" element={<CheckoutSuccess />} />
            <Route path="/terms" element={<TermsAndConditions />} />
            <Route path="/privacy" element={<PrivacyPolicy />} />
           <Route path="/setup-wizard" element={<SetupWizard />} />
            <Route path="/setup-wizard-results" element={<Navigate to="/dashboard/setup-wizard-results" replace />} />
            <Route path="/dashboard" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
              <Route index element={<Dashboard />} />
              <Route path="pricing" element={<Pricing />} />
              <Route path="clients" element={<Clients />} />
              <Route path="calendar" element={<Navigate to="/dashboard/calendar-v2" replace />} />
              <Route path="calendar-v2" element={<CalendarV2 />} />
              <Route path="calendar-v2/:contentId" element={<CalendarV2DetailsPage />} />
              <Route path="calendar-generation-status" element={<CalendarGenerationStatusPage />} />
              <Route path="sops" element={<SOPs />} />
              <Route path="sops/:id" element={<SOPViewer />} />
              <Route path="courses" element={<Courses />} />
              <Route path="ai-tools" element={<AITools />} />
              <Route path="ai-tools/scripts" element={<AIScriptwriting />} />
              <Route path="ai-tools/hooks" element={<HookGenerator />} />
              <Route path="ai-tools/power-prompts" element={<PowerPrompts />} />
              <Route path="funnel" element={<ShortFormFunnel />} />
              <Route path="conversion" element={<ConversionStrategies />} />
              <Route path="style-bank/:id" element={<StyleDetail />} />
              <Route path="profile-optimization" element={<ProfileOptimization />} />
              <Route path="ideas" element={<ContentIdeas />} />
              <Route path="faq" element={<FAQ />} />
              <Route path="onboarding" element={<Onboarding />} />
             <Route path="setup-wizard-results" element={<SetupWizardResults />} />
              <Route path="setup-wizard-results" element={<SetupWizardResults />} />
              <Route path="settings" element={<Settings />} />
              <Route path="style-bank" element={<StyleBank />} />
              <Route path="education" element={<EducationDashboard />} />
              <Route path="content-strategy" element={<ContentStrategyPage />} />
              <Route path="chatbot" element={<ChatbotDemo />} />
              <Route path="build-strategy" element={<BuildStrategy />} />
              <Route path="build-strategy/competitor-analysis" element={<InitiateCompetitorAnalysisPage />} />
              <Route path="content-audit" element={<ContentAuditPage />} />
              <Route path="content-audit/:auditId" element={<VideoDetailsPage />} />
              <Route path="competitor-analysis" element={<CompetitorAnalysisPage />} />
              <Route path="confirm-social-media" element={<ConfirmSocialMedia />} />
            </Route>
          </Routes>
        </AuthProvider>
      </Router>
    </QueryClientProvider>
  );
}

export default App;