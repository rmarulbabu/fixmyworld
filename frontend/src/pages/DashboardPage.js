import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { Skeleton } from '../components/ui/skeleton';
import {
  Send, Clock, AlertTriangle, CheckCircle2, FileText,
  MapPin, ChevronRight, Loader2, Filter, BarChart3,
  Zap, Droplets, ShieldAlert, Monitor, Heart, CloudOff, Landmark, Construction
} from 'lucide-react';

const DASHBOARD_BG = "https://static.prod-images.emergentagent.com/jobs/109dd32d-7334-4237-b732-ccf3e2dc4147/images/078449d5f1f9ad0b43a96078d98d1ecc8d772892a0b1eea6d677fe1ae62b17d3.png";

const statusConfig = {
  sent: { color: '#10B981', icon: Send, label: 'Sent', bgClass: 'status-sent' },
  pending: { color: '#F59E0B', icon: Clock, label: 'Pending', bgClass: 'status-pending' },
  escalated: { color: '#EF4444', icon: AlertTriangle, label: 'Escalated', bgClass: 'status-escalated' },
  resolved: { color: '#3B82F6', icon: CheckCircle2, label: 'Resolved', bgClass: 'status-resolved' },
};

const categoryIcons = {
  road: Construction, electricity: Zap, water: Droplets, crime: ShieldAlert,
  cyber: Monitor, women: Heart, pollution: CloudOff, land: Landmark,
};

const stagger = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};
const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } },
};

const DashboardPage = () => {
  const { api } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ total: 0, sent: 0, pending: 0, escalated: 0, resolved: 0 });
  const [complaints, setComplaints] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [filter]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [statsRes, complaintsRes] = await Promise.all([
        api.get('/stats'),
        api.get(`/complaints${filter !== 'all' ? `?status=${filter}` : ''}`),
      ]);
      setStats(statsRes.data);
      setComplaints(complaintsRes.data.complaints);
    } catch (err) {
      console.error('Failed to load dashboard', err);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { key: 'total', label: t('totalComplaints'), value: stats.total, icon: BarChart3, color: '#A855F7' },
    { key: 'sent', label: t('sentComplaints'), value: stats.sent, icon: Send, color: '#10B981' },
    { key: 'pending', label: t('pendingComplaints'), value: stats.pending, icon: Clock, color: '#F59E0B' },
    { key: 'escalated', label: t('escalatedComplaints'), value: stats.escalated, icon: AlertTriangle, color: '#EF4444' },
  ];

  const filterTabs = [
    { key: 'all', label: t('all') },
    { key: 'sent', label: t('sent') },
    { key: 'pending', label: t('pending') },
    { key: 'escalated', label: t('escalated') },
    { key: 'resolved', label: t('resolved') },
  ];

  return (
    <div className="relative min-h-screen pt-20">
      {/* BG */}
      <div className="fixed inset-0 pointer-events-none">
        <img src={DASHBOARD_BG} alt="" className="absolute inset-0 w-full h-full object-cover opacity-10" />
        <div className="absolute inset-0 bg-[#030305]/90" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-white tracking-tight" data-testid="dashboard-title">
            {t('complaintDashboard')}
          </h1>
          <p className="text-white/40 text-sm mt-1 font-body">{t('realTimeTracking')}</p>
        </motion.div>

        {/* Stats Grid */}
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="show"
          className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
          data-testid="stats-grid"
        >
          {statCards.map((s) => (
            <motion.div
              key={s.key}
              variants={fadeUp}
              className="glass-card glass-card-hover p-5 cursor-pointer"
              onClick={() => setFilter(s.key === 'total' ? 'all' : s.key)}
              data-testid={`stat-card-${s.key}`}
            >
              <div className="flex items-center justify-between mb-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: `${s.color}12`, border: `1px solid ${s.color}20` }}
                >
                  <s.icon size={18} style={{ color: s.color }} />
                </div>
              </div>
              <div className="text-2xl font-heading font-bold text-white">{s.value}</div>
              <div className="text-xs text-white/40 mt-0.5 font-body">{s.label}</div>
            </motion.div>
          ))}
        </motion.div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-2" data-testid="filter-tabs">
          <Filter size={16} className="text-white/30 flex-shrink-0" />
          {filterTabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setFilter(t.key)}
              data-testid={`filter-${t.key}`}
              className={`px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border ${
                filter === t.key
                  ? 'bg-white/[0.06] border-white/[0.12] text-white'
                  : 'bg-transparent border-transparent text-white/40 hover:text-white/60'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Complaint List */}
        {loading ? (
          <div className="space-y-3" data-testid="dashboard-loading">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="glass-card p-4 sm:p-5 flex items-center gap-4">
                <Skeleton className="w-10 h-10 rounded-xl flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
                <Skeleton className="w-4 h-4 rounded" />
              </div>
            ))}
          </div>
        ) : complaints.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
            data-testid="empty-state"
          >
            <FileText size={48} className="text-white/10 mx-auto mb-4" />
            <h3 className="text-white/30 font-heading text-lg mb-1">{t('noComplaints')}</h3>
            <p className="text-white/15 text-sm font-body">
              {filter !== 'all' ? t('tryDifferentFilter') : ''}
            </p>
          </motion.div>
        ) : (
          <motion.div
            variants={stagger}
            initial="hidden"
            animate="show"
            className="space-y-3"
            data-testid="complaint-list"
          >
            {complaints.map((c) => {
              const statusCfg = statusConfig[c.status] || statusConfig.sent;
              const StatusIcon = statusCfg.icon;
              const CatIcon = categoryIcons[c.category] || FileText;
              return (
                <motion.div
                  key={c.id}
                  variants={fadeUp}
                  onClick={() => navigate(`/complaint/${c.id}`)}
                  data-testid={`complaint-item-${c.id}`}
                  className="glass-card glass-card-hover p-4 sm:p-5 cursor-pointer flex items-center gap-4 group"
                >
                  <div
                    className="w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center"
                    style={{ background: `${statusCfg.color}12`, border: `1px solid ${statusCfg.color}20` }}
                  >
                    <CatIcon size={18} style={{ color: statusCfg.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-sm font-medium text-white truncate">
                        {c.authority?.category || c.category}
                      </h3>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${statusCfg.bgClass}`}>
                        {statusCfg.label}
                      </span>
                    </div>
                    <p className="text-xs text-white/30 truncate font-body">{c.description}</p>
                    <div className="flex items-center gap-3 mt-1.5 text-white/20 text-[11px]">
                      <span className="flex items-center gap-1"><MapPin size={10} /> {c.location}</span>
                      <span>{new Date(c.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <ChevronRight size={16} className="text-white/10 group-hover:text-white/30 flex-shrink-0" />
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
