import React, { useState } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { LanguageProvider } from "./contexts/LanguageContext";
import { Toaster } from "sonner";
import Navbar from "./components/Navbar";
import AuthModal from "./components/AuthModal";
import ProtectedRoute from "./components/ProtectedRoute";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import ComplaintFormPage from "./pages/ComplaintFormPage";
import ComplaintDetailPage from "./pages/ComplaintDetailPage";
import MyComplaintsPage from "./pages/MyComplaintsPage";

function App() {
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authTab, setAuthTab] = useState("login");

  const openAuth = (tab = "login") => {
    setAuthTab(tab);
    setAuthModalOpen(true);
  };

  return (
    <AuthProvider>
      <LanguageProvider>
        <BrowserRouter>
          <div className="min-h-screen bg-[#030305] relative">
            <div className="noise-overlay" />
            <Navbar onAuthClick={() => openAuth("login")} />
            <main className="relative z-10">
              <Routes>
                <Route path="/" element={<HomePage onAuthClick={openAuth} />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/dashboard" element={
                  <ProtectedRoute><DashboardPage /></ProtectedRoute>
                } />
                <Route path="/my-complaints" element={
                  <ProtectedRoute><MyComplaintsPage /></ProtectedRoute>
                } />
                <Route path="/submit" element={
                  <ProtectedRoute><ComplaintFormPage /></ProtectedRoute>
                } />
                <Route path="/complaint/:id" element={
                  <ProtectedRoute><ComplaintDetailPage /></ProtectedRoute>
                } />
              </Routes>
            </main>
            <AuthModal
              open={authModalOpen}
              onOpenChange={setAuthModalOpen}
              defaultTab={authTab}
            />
            <Toaster
              theme="dark"
              position="top-right"
              toastOptions={{
                style: {
                  background: 'rgba(10, 10, 15, 0.9)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  color: 'white',
                  backdropFilter: 'blur(24px)',
                },
              }}
            />
          </div>
        </BrowserRouter>
      </LanguageProvider>
    </AuthProvider>
  );
}

export default App;
