import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, LayoutDashboard, FileText, LogOut, Menu, X } from 'lucide-react';

const CIVIC_SHIELD = "https://static.prod-images.emergentagent.com/jobs/109dd32d-7334-4237-b732-ccf3e2dc4147/images/e9be9c80b22de0fc370ca8ea71482efbd8d923e8d687be556041ef7b259c6357.png";

const navLinks = [
  { to: '/', label: 'Home', icon: Shield },
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/submit', label: 'File Complaint', icon: FileText, auth: true },
];

const Navbar = ({ onAuthClick }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav
      data-testid="navbar"
      className="fixed top-0 left-0 right-0 z-50 bg-black/40 backdrop-blur-2xl border-b border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5" data-testid="nav-logo">
            <img src={CIVIC_SHIELD} alt="CivicVoice" className="w-8 h-8 object-contain" />
            <span className="text-lg font-heading font-bold gradient-text">CivicVoice</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              if (link.auth && !user) return null;
              const isActive = location.pathname === link.to;
              const Icon = link.icon;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  data-testid={`nav-${link.label.toLowerCase().replace(/\s/g, '-')}`}
                  className={`relative flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium ${
                    isActive ? 'text-white' : 'text-white/50 hover:text-white/80'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="nav-active"
                      className="absolute inset-0 bg-white/[0.06] rounded-full border border-white/10"
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    />
                  )}
                  <Icon size={16} className="relative z-10" />
                  <span className="relative z-10">{link.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Auth Area */}
          <div className="flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3">
                <div
                  data-testid="user-avatar"
                  className="w-8 h-8 rounded-full bg-gradient-to-r from-purple-600 to-pink-500 flex items-center justify-center text-white font-medium text-sm"
                >
                  {user.name?.charAt(0).toUpperCase()}
                </div>
                <span className="text-sm text-white/70 hidden lg:block font-body">{user.name}</span>
                <button
                  onClick={logout}
                  data-testid="logout-btn"
                  className="text-white/40 hover:text-white/80 p-1.5"
                >
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <button
                onClick={onAuthClick}
                data-testid="sign-in-btn"
                className="neon-btn px-5 py-2 rounded-full text-sm"
              >
                Sign In
              </button>
            )}

            {/* Mobile menu */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden text-white/60 hover:text-white p-1"
              data-testid="mobile-menu-btn"
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-black/80 backdrop-blur-2xl border-t border-white/5"
          >
            <div className="px-4 py-4 space-y-1">
              {navLinks.map((link) => {
                if (link.auth && !user) return null;
                const Icon = link.icon;
                const isActive = location.pathname === link.to;
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm ${
                      isActive
                        ? 'text-white bg-white/[0.06] border border-white/10'
                        : 'text-white/50 hover:text-white/80'
                    }`}
                  >
                    <Icon size={18} />
                    {link.label}
                  </Link>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
