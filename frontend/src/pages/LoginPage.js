import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Mail, Lock, ArrowRight, Loader2, Shield } from 'lucide-react';
import { toast } from 'sonner';

const CIVIC_SHIELD = "https://static.prod-images.emergentagent.com/jobs/109dd32d-7334-4237-b732-ccf3e2dc4147/images/e9be9c80b22de0fc370ca8ea71482efbd8d923e8d687be556041ef7b259c6357.png";

const LoginPage = () => {
  const { user, login, register } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [tab, setTab] = useState('login');
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });

  if (user) return <Navigate to="/dashboard" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (tab === 'login') {
        await login(formData.email, formData.password);
        toast.success(t('welcomeBack') + '!');
      } else {
        await register(formData.name, formData.email, formData.password);
        toast.success(t('createAccount') + '!');
      }
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-16 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-[#030305]" />
      <div className="glow-orb w-[500px] h-[500px] bg-purple-600/15 -top-40 -left-60" />
      <div className="glow-orb w-[400px] h-[400px] bg-pink-600/15 top-20 -right-40" style={{ animationDelay: '2s' }} />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-md"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <img src={CIVIC_SHIELD} alt="CivicVoice" className="w-16 h-16 mx-auto mb-4" />
          <h1 className="font-heading text-3xl font-bold gradient-text mb-2">CivicVoice</h1>
          <p className="text-white/40 text-sm font-body">{t('loginRequiredDesc')}</p>
        </div>

        <div className="glass-card p-8 relative overflow-hidden">
          <div className="absolute -top-20 -right-20 w-40 h-40 bg-purple-600/20 rounded-full blur-[60px] pointer-events-none" />
          <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-pink-600/20 rounded-full blur-[60px] pointer-events-none" />

          {/* Tab Switcher */}
          <div className="flex mb-6 rounded-full bg-white/[0.03] border border-white/[0.06] p-1 relative z-10">
            {['login', 'register'].map((t_tab) => (
              <button
                key={t_tab}
                onClick={() => setTab(t_tab)}
                data-testid={`login-tab-${t_tab}`}
                className={`flex-1 py-2.5 text-sm font-medium rounded-full relative ${
                  tab === t_tab ? 'text-white' : 'text-white/40'
                }`}
              >
                {tab === t_tab && (
                  <motion.div
                    layoutId="login-tab-bg"
                    className="absolute inset-0 bg-gradient-to-r from-purple-600/30 to-pink-600/30 rounded-full border border-white/10"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                <span className="relative z-10">{t_tab === 'login' ? t('signIn') : t('signUp')}</span>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
            <AnimatePresence mode="wait">
              {tab === 'register' && (
                <motion.div
                  key="name"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <div className="relative">
                    <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
                    <input
                      type="text"
                      placeholder={t('fullName')}
                      data-testid="login-name-input"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="glass-input pl-11"
                      required={tab === 'register'}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <div className="relative">
              <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
              <input
                type="email"
                placeholder={t('emailAddress')}
                data-testid="login-email-input"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="glass-input pl-11"
                required
              />
            </div>
            <div className="relative">
              <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
              <input
                type="password"
                placeholder={t('password')}
                data-testid="login-password-input"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="glass-input pl-11"
                required
                minLength={6}
              />
            </div>
            <button
              type="submit"
              data-testid="login-submit-btn"
              disabled={loading}
              className="neon-btn w-full py-3.5 rounded-full text-sm font-medium flex items-center justify-center gap-2"
            >
              {loading ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <>
                  {tab === 'login' ? t('signIn') : t('signUp')}
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
};

export default LoginPage;
