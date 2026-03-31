import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, LayoutDashboard, FileText, LogOut, Menu, X, Globe, History } from 'lucide-react';
import NotificationBell from './NotificationBell';

const CIVIC_SHIELD = "https://static.prod-images.emergentagent.com/jobs/109dd32d-7334-4237-b732-ccf3e2dc4147/images/e9be9c80b22de0fc370ca8ea71482efbd8d923e8d687be556041ef7b259c6357.png";

const Navbar = ({ onAuthClick }) => {
  const { user, logout } = useAuth();
  const { language, toggleLanguage, t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { to: '/', label: t('home'), icon: Shield },
    { to: '/dashboard', label: t('dashboard'), icon: LayoutDashboard, auth: true },
    { to: '/my-complaints', label: language === 'ta' ? 'என் புகார்கள்' : 'My Complaints', icon: History, auth: true },
    { to: '/submit', label: t('fileComplaint'), icon: FileText, auth: true },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <nav
      data-testid="navbar"
      className="fixed top-0 left-0 right-0 z-50 bg-black/40 backdrop-blur-2xl border-b border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2.5" data-testid="nav-logo">
            <img src={CIVIC_SHIELD} alt="CivicVoice" className="w-8 h-8 object-contain" />
            <span className="text-lg font-heading font-bold gradient-text">CivicVoice</span>
          </Link>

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

          <div className="flex items-center gap-3">
            {/* Language Toggle */}
            <button
              onClick={toggleLanguage}
              data-testid="language-toggle"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-white/[0.03] border border-white/[0.08] text-white/60 hover:text-white hover:border-purple-500/30"
              title={t('language')}
            >
              <Globe size={13} />
              <span>{language === 'en' ? 'EN' : 'தமிழ்'}</span>
            </button>

            {user ? (
              <div className="flex items-center gap-2">
                <NotificationBell />
                <div
                  data-testid="user-avatar"
                  className="w-8 h-8 rounded-full bg-gradient-to-r from-purple-600 to-pink-500 flex items-center justify-center text-white font-medium text-sm"
                >
                  {user.name?.charAt(0).toUpperCase()}
                </div>
                <span className="text-sm text-white/70 hidden lg:block font-body">{user.name}</span>
                <button
                  onClick={handleLogout}
                  data-testid="logout-btn"
                  className="text-white/40 hover:text-white/80 p-1.5"
                  title={t('logout')}
                >
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                data-testid="sign-in-btn"
                className="neon-btn px-5 py-2 rounded-full text-sm"
              >
                {t('signIn')}
              </Link>
            )}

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
