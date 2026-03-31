import React, { useState } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { Toaster } from "sonner";
import Navbar from "./components/Navbar";
import AuthModal from "./components/AuthModal";
import HomePage from "./pages/HomePage";
import DashboardPage from "./pages/DashboardPage";
import ComplaintFormPage from "./pages/ComplaintFormPage";
import ComplaintDetailPage from "./pages/ComplaintDetailPage";

function App() {
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authTab, setAuthTab] = useState("login");

  const openAuth = (tab = "login") => {
    setAuthTab(tab);
    setAuthModalOpen(true);
  };

  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-[#030305] relative">
          <div className="noise-overlay" />
          <Navbar onAuthClick={() => openAuth("login")} />
          <main className="relative z-10">
            <Routes>
              <Route path="/" element={<HomePage onAuthClick={openAuth} />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/submit" element={<ComplaintFormPage onAuthClick={openAuth} />} />
              <Route path="/complaint/:id" element={<ComplaintDetailPage onAuthClick={openAuth} />} />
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
    </AuthProvider>
  );
}

export default App;
