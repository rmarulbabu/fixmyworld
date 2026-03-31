import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Mail, Lock, ArrowRight, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

const AuthModal = ({ open, onOpenChange, defaultTab = 'login' }) => {
  const [tab, setTab] = useState(defaultTab);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const { login, register } = useAuth();

  React.useEffect(() => {
    if (open) setTab(defaultTab);
  }, [open, defaultTab]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (tab === 'login') {
        await login(formData.email, formData.password);
        toast.success('Welcome back!');
      } else {
        await register(formData.name, formData.email, formData.password);
        toast.success('Account created!');
      }
      onOpenChange(false);
      setFormData({ name: '', email: '', password: '' });
    } catch (err) {
      const msg = err.response?.data?.detail || 'Something went wrong';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-[440px] p-0 border-0 bg-transparent shadow-none"
        data-testid="auth-modal"
      >
        <div className="glass-card p-8 relative overflow-hidden">
          {/* Glow */}
          <div className="absolute -top-20 -right-20 w-40 h-40 bg-purple-600/20 rounded-full blur-[60px] pointer-events-none" />
          <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-pink-600/20 rounded-full blur-[60px] pointer-events-none" />

          <DialogHeader className="relative z-10">
            <DialogTitle className="text-2xl font-heading font-bold text-white text-center mb-2">
              {tab === 'login' ? 'Welcome Back' : 'Create Account'}
            </DialogTitle>
            <p className="text-white/40 text-sm text-center font-body" id="auth-modal-desc">
              {tab === 'login'
                ? 'Sign in to file and track complaints'
                : 'Join CivicVoice to make your voice heard'}
            </p>
          </DialogHeader>

          {/* Tab Switcher */}
          <div className="flex mt-6 mb-6 rounded-full bg-white/[0.03] border border-white/[0.06] p-1 relative z-10">
            {['login', 'register'].map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                data-testid={`auth-tab-${t}`}
                className={`flex-1 py-2 text-sm font-medium rounded-full relative ${
                  tab === t ? 'text-white' : 'text-white/40'
                }`}
              >
                {tab === t && (
                  <motion.div
                    layoutId="auth-tab-bg"
                    className="absolute inset-0 bg-gradient-to-r from-purple-600/30 to-pink-600/30 rounded-full border border-white/10"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                <span className="relative z-10 capitalize">{t === 'login' ? 'Sign In' : 'Sign Up'}</span>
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
                      placeholder="Full Name"
                      data-testid="auth-name-input"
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
                placeholder="Email Address"
                data-testid="auth-email-input"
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
                placeholder="Password"
                data-testid="auth-password-input"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="glass-input pl-11"
                required
                minLength={6}
              />
            </div>

            <button
              type="submit"
              data-testid="auth-submit-btn"
              disabled={loading}
              className="neon-btn w-full py-3 rounded-full text-sm font-medium flex items-center justify-center gap-2"
            >
              {loading ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <>
                  {tab === 'login' ? 'Sign In' : 'Create Account'}
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AuthModal;
