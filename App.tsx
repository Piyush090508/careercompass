import React from 'react';
import { HashRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AppProvider, useAppContext } from './context/AppContext';
import IntroPage from './pages/IntroPage';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import AssessmentPage from './pages/AssessmentPage';
import AptitudeTestPage from './pages/AptitudeTestPage';
import ResultsPage from './pages/ResultsPage';
import AICounselorPage from './pages/AICounselorPage';
import MockInterviewPage from './pages/MockInterviewPage';
import Header from './components/layout/Header';
import PricingPage from './pages/PricingPage';
import AppLayout from './components/layout/AppLayout';
import SettingsPage from './pages/SettingsPage';
import CollegeExplorerPage from './pages/CollegeExplorerPage';
import CollegeDetailPage from './pages/CollegeDetailPage';
import LoadingSpinner from './components/common/LoadingSpinner';
import AcademicsPage from './pages/AcademicsPage';
import VoiceCounselorPage from './pages/VoiceCounselorPage';
import CounselorHubPage from './pages/CounselorHubPage';
import PersonalAssessmentPage from './pages/PersonalAssessmentPage';
import StreamSelectionPage from './pages/StreamSelectionPage';
import JobPathPage from './pages/JobPathPage';
import StreamResultPage from './pages/StreamResultPage';
import CollegeFinderPage from './pages/CollegeFinderPage';

const PublicLayout = () => (
    <>
        <Header />
        <main>
            <Outlet />
        </main>
    </>
);

const PrivateRoutes = () => {
    const { isAuthenticated } = useAppContext();
    if (!isAuthenticated) {
        return <Navigate to="/auth" replace />;
    }
    return (
        <AppLayout>
            <Outlet />
        </AppLayout>
    );
};


const AppRoutes: React.FC = () => {
    const { isAuthenticated, isLoading } = useAppContext();

    if (isLoading) {
        return (
          <div className="fixed inset-0 bg-brand-dark flex items-center justify-center">
            <div className="w-16 h-16 border-4 border-t-transparent border-primary rounded-full animate-spin"></div>
          </div>
        );
    }

    return (
        <Routes>
            <Route element={<PublicLayout />}>
                <Route path="/" element={<IntroPage />} />
                <Route path="/auth" element={isAuthenticated ? <Navigate to="/dashboard" /> : <AuthPage />} />
            </Route>

            <Route element={<PrivateRoutes />}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/assessment" element={<AssessmentPage />} />
                <Route path="/personal-assessment" element={<PersonalAssessmentPage />} />
                <Route path="/college-finder" element={<CollegeFinderPage />} />
                <Route path="/stream-selection" element={<StreamSelectionPage />} />
                <Route path="/stream-result" element={<StreamResultPage />} />
                <Route path="/academics" element={<AcademicsPage />} />
                <Route path="/aptitude-test" element={<AptitudeTestPage />} />
                <Route path="/results" element={<ResultsPage />} />
                <Route path="/counselor" element={<CounselorHubPage />} />
                <Route path="/text-counselor" element={<AICounselorPage />} />
                <Route path="/voice-counselor" element={<VoiceCounselorPage />} />
                <Route path="/mock-interview" element={<MockInterviewPage />} />
                <Route path="/pricing" element={<PricingPage />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="/college-explorer" element={<CollegeExplorerPage />} />
                <Route path="/college-detail/:collegeId" element={<CollegeDetailPage />} />
                <Route path="/job-path" element={<JobPathPage />} />
            </Route>
            
            <Route path="*" element={<Navigate to={isAuthenticated ? "/dashboard" : "/"} />} />
        </Routes>
    );
};


const App: React.FC = () => {
  return (
    <HashRouter>
      <AppProvider>
        <div className="min-h-screen bg-transparent font-sans relative">
          <div className="fixed inset-0 -z-10 aurora-bg animate-aurora"></div>
          <AppRoutes />
        </div>
      </AppProvider>
    </HashRouter>
  );
};

export default App;