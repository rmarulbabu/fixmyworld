import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Check, CheckCheck, Send, AlertTriangle, CheckCircle2 } from 'lucide-react';

const typeIcons = {
  complaint_created: Send,
  complaint_escalated: AlertTriangle,
  complaint_resolved: CheckCircle2,
};

const typeColors = {
  complaint_created: '#10B981',
  complaint_escalated: '#F59E0B',
  complaint_resolved: '#3B82F6',
};

const NotificationBell = () => {
  const { user, api } = useAuth();
  const { language } = useLanguage();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const ref = useRef(null);

  useEffect(() => {
    if (user) loadNotifications();
    const interval = setInterval(() => {
      if (user) loadNotifications();
    }, 30000);
    return () => clearInterval(interval);
  }, [user]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const loadNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data.notifications || []);
      setUnreadCount(res.data.unread_count || 0);
    } catch {}
  };

  const markRead = async (notifId) => {
    try {
      await api.post('/notifications/read', { notification_id: notifId });
      setNotifications((prev) =>
        prev.map((n) => (n.id === notifId ? { ...n, is_read: true } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch {}
  };

  const markAllRead = async () => {
    try {
      await api.post('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch {}
  };

  const handleClick = (notif) => {
    if (!notif.is_read) markRead(notif.id);
    if (notif.complaint_id) {
      navigate(`/complaint/${notif.complaint_id}`);
      setOpen(false);
    }
  };

  const timeAgo = (iso) => {
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return language === 'ta' ? 'இப்போது' : 'Just now';
    if (mins < 60) return `${mins}m`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h`;
    const days = Math.floor(hrs / 24);
    return `${days}d`;
  };

  if (!user) return null;

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => { setOpen(!open); if (!open && user) loadNotifications(); }}
        data-testid="notification-bell"
        className="relative p-2 text-white/40 hover:text-white/80"
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-0.5 -right-0.5 w-4.5 h-4.5 min-w-[18px] bg-gradient-to-r from-purple-600 to-pink-500 rounded-full flex items-center justify-center text-[9px] font-bold text-white"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </motion.span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-full mt-2 w-80 sm:w-96 glass-card overflow-hidden z-50"
            data-testid="notification-dropdown"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.06]">
              <h3 className="text-sm font-heading font-semibold text-white">
                {language === 'ta' ? 'அறிவிப்புகள்' : 'Notifications'}
              </h3>
              {unreadCount > 0 && (
                <button
                  onClick={markAllRead}
                  data-testid="mark-all-read-btn"
                  className="text-[10px] text-purple-400 hover:text-purple-300 flex items-center gap-1 font-medium"
                >
                  <CheckCheck size={12} />
                  {language === 'ta' ? 'அனைத்தும் படிக்கப்பட்டது' : 'Mark all read'}
                </button>
              )}
            </div>

            {/* List */}
            <div className="max-h-80 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="py-10 text-center">
                  <Bell size={24} className="text-white/10 mx-auto mb-2" />
                  <p className="text-xs text-white/20 font-body">
                    {language === 'ta' ? 'அறிவிப்புகள் இல்லை' : 'No notifications yet'}
                  </p>
                </div>
              ) : (
                notifications.map((notif) => {
                  const Icon = typeIcons[notif.type] || Bell;
                  const color = typeColors[notif.type] || '#A855F7';
                  return (
                    <button
                      key={notif.id}
                      onClick={() => handleClick(notif)}
                      data-testid={`notification-item-${notif.id}`}
                      className={`w-full text-left px-4 py-3 flex items-start gap-3 hover:bg-white/[0.02] border-b border-white/[0.03] ${
                        !notif.is_read ? 'bg-purple-500/[0.03]' : ''
                      }`}
                    >
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                        style={{ background: `${color}12`, border: `1px solid ${color}20` }}
                      >
                        <Icon size={14} style={{ color }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-xs leading-relaxed ${!notif.is_read ? 'text-white/80' : 'text-white/40'}`}>
                          {notif.message}
                        </p>
                        <p className="text-[10px] text-white/20 mt-1">{timeAgo(notif.created_at)}</p>
                      </div>
                      {!notif.is_read && (
                        <div className="w-2 h-2 rounded-full bg-purple-500 flex-shrink-0 mt-2" />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default NotificationBell;
