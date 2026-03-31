import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { motion } from 'framer-motion';
import { Skeleton } from '../components/ui/skeleton';
import {
  Send, Clock, AlertTriangle, CheckCircle2, FileText, MapPin,
  ChevronRight, Loader2, Filter, Search, Zap, Droplets,
  ShieldAlert, Monitor, Heart, CloudOff, Landmark, Construction, X, History
} from 'lucide-react';

const statusConfig = {
  sent: { color: '#10B981', icon: Send, label: 'Sent' },
  pending: { color: '#F59E0B', icon: Clock, label: 'Pending' },
  escalated: { color: '#EF4444', icon: AlertTriangle, label: 'Escalated' },
  resolved: { color: '#3B82F6', icon: CheckCircle2, label: 'Resolved' },
};

const categoryIcons = {
  road: Construction, electricity: Zap, water: Droplets, crime: ShieldAlert,
  cyber: Monitor, women: Heart, pollution: CloudOff, land: Landmark,
};

const stagger = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};
const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } },
};

const ComplaintSkeleton = () => (
  <div className="glass-card p-4 sm:p-5 flex items-center gap-4">
    <Skeleton className="w-10 h-10 rounded-xl flex-shrink-0" />
    <div className="flex-1 space-y-2">
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-3 w-1/2" />
      <Skeleton className="h-3 w-1/3" />
    </div>
    <Skeleton className="w-4 h-4 rounded" />
  </div>
);

const MyComplaintsPage = () => {
  const { api } = useAuth();
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [searchDebounce, setSearchDebounce] = useState('');

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => setSearchDebounce(search), 400);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    loadComplaints();
  }, [filter, searchDebounce]);

  const loadComplaints = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filter !== 'all') params.append('status', filter);
      if (searchDebounce) params.append('search', searchDebounce);
      const res = await api.get(`/my-complaints?${params.toString()}`);
      setComplaints(res.data.complaints);
    } catch (err) {
      console.error('Failed to load complaints', err);
    } finally {
      setLoading(false);
    }
  };

  const filterTabs = [
    { key: 'all', label: t('all') },
    { key: 'sent', label: t('sent') },
    { key: 'pending', label: t('pending') },
    { key: 'escalated', label: t('escalated') },
    { key: 'resolved', label: t('resolved') },
  ];

  return (
    <div className="relative min-h-screen pt-20">
      <div className="glow-orb w-[400px] h-[400px] bg-purple-600/10 -top-20 -right-40" />

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-12 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-1">
            <History size={24} className="text-purple-400" />
            <h1 className="font-heading text-3xl sm:text-4xl font-bold text-white tracking-tight" data-testid="my-complaints-title">
              {language === 'ta' ? 'என் புகார்கள்' : 'My Complaints'}
            </h1>
          </div>
          <p className="text-white/40 text-sm font-body ml-9">
            {language === 'ta' ? 'உங்கள் அனைத்து புகார்களையும் கண்காணிக்கவும்' : 'Track and manage all your submitted complaints'}
          </p>
        </motion.div>

        {/* Search Bar */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="mb-6"
        >
          <div className="relative">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
            <input
              type="text"
              placeholder={language === 'ta' ? 'புகார்களை தேடு...' : 'Search complaints...'}
              data-testid="search-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="glass-input pl-11 pr-10"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </motion.div>

        {/* Filter Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex items-center gap-2 mb-6 overflow-x-auto pb-2"
          data-testid="my-complaints-filters"
        >
          <Filter size={16} className="text-white/30 flex-shrink-0" />
          {filterTabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key)}
              data-testid={`my-filter-${tab.key}`}
              className={`px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border ${
                filter === tab.key
                  ? 'bg-white/[0.06] border-white/[0.12] text-white'
                  : 'bg-transparent border-transparent text-white/40 hover:text-white/60'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </motion.div>

        {/* Complaint List */}
        {loading ? (
          <div className="space-y-3" data-testid="loading-skeletons">
            {[1, 2, 3, 4].map((i) => (
              <ComplaintSkeleton key={i} />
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
            <h3 className="text-white/30 font-heading text-lg mb-1">
              {language === 'ta' ? 'புகார்கள் இல்லை' : 'No complaints found'}
            </h3>
            <p className="text-white/15 text-sm font-body mb-6">
              {search
                ? (language === 'ta' ? 'உங்கள் தேடலுக்கு பொருத்தமான முடிவுகள் இல்லை' : 'No results match your search')
                : filter !== 'all'
                ? t('tryDifferentFilter')
                : (language === 'ta' ? 'இன்னும் புகார்கள் சமர்ப்பிக்கப்படவில்லை' : 'You haven\'t submitted any complaints yet')}
            </p>
            {!search && filter === 'all' && (
              <button
                onClick={() => navigate('/submit')}
                className="neon-btn px-6 py-2.5 rounded-full text-sm font-medium"
                data-testid="file-first-complaint-btn"
              >
                {t('fileCTA')}
              </button>
            )}
          </motion.div>
        ) : (
          <motion.div
            variants={stagger}
            initial="hidden"
            animate="show"
            className="space-y-3"
            data-testid="my-complaint-list"
          >
            {complaints.map((c) => {
              const sc = statusConfig[c.status] || statusConfig.sent;
              const StatusIcon = sc.icon;
              const CatIcon = categoryIcons[c.category] || FileText;
              return (
                <motion.div
                  key={c.id}
                  variants={fadeUp}
                  onClick={() => navigate(`/complaint/${c.id}`)}
                  data-testid={`my-complaint-${c.id}`}
                  className="glass-card glass-card-hover p-4 sm:p-5 cursor-pointer flex items-center gap-4 group"
                >
                  <div
                    className="w-11 h-11 rounded-xl flex-shrink-0 flex items-center justify-center"
                    style={{ background: `${sc.color}12`, border: `1px solid ${sc.color}20` }}
                  >
                    <CatIcon size={18} style={{ color: sc.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-sm font-medium text-white truncate">
                        {c.authority?.category || t(c.category)}
                      </h3>
                      <span
                        className="px-2 py-0.5 rounded-full text-[10px] font-medium flex items-center gap-1"
                        style={{
                          color: sc.color,
                          background: `${sc.color}15`,
                          border: `1px solid ${sc.color}20`,
                        }}
                      >
                        <StatusIcon size={10} />
                        {sc.label}
                      </span>
                    </div>
                    <p className="text-xs text-white/30 truncate font-body">{c.description}</p>
                    <div className="flex items-center gap-3 mt-1.5 text-white/20 text-[11px]">
                      <span className="flex items-center gap-1">
                        <MapPin size={10} /> {c.location}
                      </span>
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

export default MyComplaintsPage;
