import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import { DisclaimerBanner } from '@/components/layout/DisclaimerBanner';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

// Pages
import { HomePage } from '@/pages/HomePage';
import { DonorDirectoryPage } from '@/pages/DonorDirectoryPage';
import { BloodAvailabilityPage } from '@/pages/BloodAvailabilityPage';
import { BloodRequestsPage } from '@/pages/BloodRequestsPage';
import { RegisterDonorPage } from '@/pages/RegisterDonorPage';
import { PrivacyPolicyPage } from '@/pages/PrivacyPolicyPage';
import { DonorDashboardPage } from '@/pages/DonorDashboardPage';
import { HospitalDashboardPage } from '@/pages/HospitalDashboardPage';
import { AdminDashboardPage } from '@/pages/AdminDashboardPage';
import { LoginPage } from '@/pages/LoginPage';
import { SignUpPage } from '@/pages/SignUpPage';

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
          {/* Mandatory Healthcare & Service Boundaries Notice */}
          <DisclaimerBanner />

          {/* Navigation Bar */}
          <Navbar />

          {/* Main App Routes */}
          <main className="flex-grow">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/donors" element={<DonorDirectoryPage />} />
              <Route path="/availability" element={<BloodAvailabilityPage />} />
              <Route path="/requests" element={<BloodRequestsPage />} />
              <Route path="/register" element={<RegisterDonorPage />} />
              <Route path="/privacy" element={<PrivacyPolicyPage />} />
              <Route path="/dashboard" element={<DonorDashboardPage />} />
              <Route path="/hospital-dashboard" element={<HospitalDashboardPage />} />
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignUpPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>

          {/* Platform Footer */}
          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
