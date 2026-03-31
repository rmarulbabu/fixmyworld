import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { motion } from 'framer-motion';
import MapPicker from '../components/MapPicker';
import { toast } from 'sonner';
import {
  ArrowLeft, ExternalLink, MessageCircle, AlertTriangle, CheckCircle2,
  Send, Clock, Shield, MapPin, Calendar, User, Mail, Phone, Globe,
  TrendingUp, Loader2, Copy, Building2
} from 'lucide-react';

const statusConfig = {
  sent: { color: '#10B981', icon: Send, label: 'Sent', bg: 'rgba(16,185,129,0.1)' },
  pending: { color: '#F59E0B', icon: Clock, label: 'Pending', bg: 'rgba(245,158,11,0.1)' },
  escalated: { color: '#EF4444', icon: AlertTriangle, label: 'Escalated', bg: 'rgba(239,68,68,0.1)' },
  resolved: { color: '#3B82F6', icon: CheckCircle2, label: 'Resolved', bg: 'rgba(59,130,246,0.1)' },
};

const escalationSteps = [
  { level: 1, label: 'Level 1', desc: 'Initial complaint sent' },
  { level: 2, label: 'Level 2', desc: 'Escalated - pending review' },
  { level: 3, label: 'Level 3', desc: 'Maximum escalation' },
];

const ComplaintDetailPage = ({ onAuthClick }) => {
  const { id } = useParams();
  const { user, api } = useAuth();
  const navigate = useNavigate();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState('');

  useEffect(() => {
    loadComplaint();
  }, [id]);

  const loadComplaint = async () => {
    try {
      const res = await api.get(`/complaint/${id}`);
      setComplaint(res.data);
    } catch {
      toast.error('Complaint not found');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleEscalate = async () => {
    if (!user) { onAuthClick('login'); return; }
    setActionLoading('escalate');
    try {
      const res = await api.patch(`/complaint/${id}/escalate`);
      setComplaint(res.data);
      toast.success('Complaint escalated successfully');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to escalate');
    } finally {
      setActionLoading('');
    }
  };

  const handleResolve = async () => {
    if (!user) { onAuthClick('login'); return; }
    setActionLoading('resolve');
    try {
      const res = await api.patch(`/complaint/${id}/resolve`);
      setComplaint(res.data);
      toast.success('Complaint marked as resolved');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to resolve');
    } finally {
      setActionLoading('');
    }
  };

  const getWhatsAppLink = () => {
    if (!complaint) return '#';
    const text = encodeURIComponent(`Complaint regarding ${complaint.authority?.category} at ${complaint.location}:\n\n${complaint.ai_letter?.substring(0, 500)}`);
    const phone = complaint.authority?.whatsapp?.replace('+', '') || '';
    return `https://wa.me/${phone}?text=${text}`;
  };

  const copyLetter = () => {
    navigator.clipboard.writeText(complaint?.ai_letter || '');
    toast.success('Letter copied to clipboard');
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <Loader2 size={32} className="animate-spin text-purple-500" />
      </div>
    );
  }

  if (!complaint) return null;

  const status = statusConfig[complaint.status] || statusConfig.sent;
  const StatusIcon = status.icon;

  return (
    <div className="relative min-h-screen pt-20">
      <div className="glow-orb w-[400px] h-[400px] bg-purple-600/10 -top-20 -left-40" />
      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 py-8">
        {/* Back button */}
        <motion.button
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => navigate('/dashboard')}
          data-testid="back-btn"
          className="flex items-center gap-2 text-white/40 hover:text-white/70 text-sm mb-6"
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </motion.button>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex flex-wrap items-center gap-3 mb-2">
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-white" data-testid="complaint-title">
              {complaint.authority?.category}
            </h1>
            <span
              className="px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1.5"
              style={{ color: status.color, background: status.bg, border: `1px solid ${status.color}20` }}
              data-testid="complaint-status-badge"
            >
              <StatusIcon size={12} />
              {status.label}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs text-white/30">
            <span className="flex items-center gap-1"><MapPin size={12} /> {complaint.location}</span>
            <span className="flex items-center gap-1"><Calendar size={12} /> {new Date(complaint.created_at).toLocaleString()}</span>
            <span className="flex items-center gap-1"><User size={12} /> {complaint.user_name}</span>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* AI Letter */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="glass-card p-6"
              data-testid="ai-letter-card"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-heading text-lg font-semibold text-white flex items-center gap-2">
                  <FileTextIcon size={18} className="text-purple-400" />
                  AI-Generated Letter
                </h3>
                <button onClick={copyLetter} data-testid="copy-letter-btn" className="text-white/30 hover:text-white/60 p-1.5">
                  <Copy size={16} />
                </button>
              </div>
              <div className="text-sm text-white/60 leading-relaxed whitespace-pre-wrap font-body border-l-2 border-purple-500/30 pl-4">
                {complaint.ai_letter}
              </div>
            </motion.div>

            {/* Escalation Bar */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="glass-card p-6"
              data-testid="escalation-card"
            >
              <h3 className="font-heading text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <TrendingUp size={18} className="text-purple-400" />
                Escalation Level
              </h3>
              <div className="flex items-center gap-2 mb-4">
                {escalationSteps.map((step) => {
                  const isActive = complaint.escalation_level >= step.level;
                  const colors = ['#10B981', '#F59E0B', '#EF4444'];
                  const color = colors[step.level - 1];
                  return (
                    <div key={step.level} className="flex-1">
                      <div
                        className="h-2 rounded-full"
                        style={{
                          background: isActive ? color : 'rgba(255,255,255,0.05)',
                          boxShadow: isActive ? `0 0 8px ${color}40` : 'none',
                        }}
                      />
                      <div className="mt-2">
                        <span className={`text-xs font-medium ${isActive ? 'text-white' : 'text-white/20'}`}>
                          {step.label}
                        </span>
                        <p className="text-[10px] text-white/20">{step.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>

            {/* Timeline */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-card p-6"
              data-testid="timeline-card"
            >
              <h3 className="font-heading text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Clock size={18} className="text-purple-400" />
                Timeline
              </h3>
              <div className="space-y-0">
                {complaint.timeline?.map((event, i) => {
                  const evStatus = statusConfig[event.status] || statusConfig.sent;
                  const EvIcon = evStatus.icon;
                  const isLast = i === complaint.timeline.length - 1;
                  return (
                    <div key={i} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div
                          className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                          style={{ background: evStatus.bg, border: `1px solid ${evStatus.color}30`, boxShadow: `0 0 10px ${evStatus.color}20` }}
                        >
                          <EvIcon size={14} style={{ color: evStatus.color }} />
                        </div>
                        {!isLast && (
                          <div className="w-0.5 h-10 bg-gradient-to-b from-purple-500/30 to-pink-500/10 my-1" />
                        )}
                      </div>
                      <div className="pb-6">
                        <p className="text-sm text-white/80 font-medium">{event.note}</p>
                        <p className="text-xs text-white/20 mt-0.5">{new Date(event.timestamp).toLocaleString()}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>

            {/* Image */}
            {complaint.image && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="glass-card p-6"
              >
                <h3 className="font-heading text-lg font-semibold text-white mb-4">Attached Image</h3>
                <img src={complaint.image} alt="Complaint" className="rounded-xl max-w-full" />
              </motion.div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Authority Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="glass-card p-6"
              data-testid="authority-card"
            >
              <div className="flex items-center gap-2 mb-4">
                <Building2 size={18} className="text-purple-400" />
                <h3 className="font-heading text-base font-semibold text-white">Authority</h3>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-purple-500/10 text-purple-400 border border-purple-500/20 uppercase tracking-wider">
                  Official
                </span>
              </div>
              <p className="text-sm text-white/70 font-medium mb-3">{complaint.authority?.name}</p>
              <div className="space-y-2 text-xs text-white/40">
                {complaint.authority?.email && (
                  <div className="flex items-center gap-2"><Mail size={12} /> {complaint.authority.email}</div>
                )}
                {complaint.authority?.phone && (
                  <div className="flex items-center gap-2"><Phone size={12} /> {complaint.authority.phone}</div>
                )}
                <div className="flex items-center gap-2">
                  <Globe size={12} />
                  <a href={complaint.authority?.website} target="_blank" rel="noopener noreferrer" className="text-purple-400 hover:underline truncate">
                    {complaint.authority?.website?.replace('https://', '')}
                  </a>
                </div>
              </div>
              {complaint.email_sent && (
                <div className="mt-3 px-3 py-2 rounded-xl bg-green-500/10 border border-green-500/20 text-green-400 text-xs flex items-center gap-2">
                  <CheckCircle2 size={12} /> Email delivered to authority
                </div>
              )}
            </motion.div>

            {/* Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="space-y-3"
            >
              {/* WhatsApp */}
              <a
                href={getWhatsAppLink()}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="whatsapp-btn"
                className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl text-sm font-medium bg-[#25D366]/10 border border-[#25D366]/20 text-[#25D366] hover:bg-[#25D366]/20"
              >
                <MessageCircle size={16} />
                Send via WhatsApp
              </a>

              {/* Website */}
              <a
                href={complaint.authority?.website}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="website-btn"
                className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl text-sm font-medium glass-card glass-card-hover text-white/70 hover:text-white"
              >
                <ExternalLink size={16} />
                Official Website
              </a>

              {/* Escalate */}
              {complaint.status !== 'resolved' && complaint.escalation_level < 3 && (
                <button
                  onClick={handleEscalate}
                  disabled={actionLoading === 'escalate'}
                  data-testid="escalate-btn"
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl text-sm font-medium bg-orange-500/10 border border-orange-500/20 text-orange-400 hover:bg-orange-500/20"
                >
                  {actionLoading === 'escalate' ? <Loader2 size={16} className="animate-spin" /> : <AlertTriangle size={16} />}
                  Escalate Complaint
                </button>
              )}

              {/* Resolve */}
              {complaint.status !== 'resolved' && (
                <button
                  onClick={handleResolve}
                  disabled={actionLoading === 'resolve'}
                  data-testid="resolve-btn"
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl text-sm font-medium bg-blue-500/10 border border-blue-500/20 text-blue-400 hover:bg-blue-500/20"
                >
                  {actionLoading === 'resolve' ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
                  Mark as Resolved
                </button>
              )}
            </motion.div>

            {/* Location Map */}
            {(complaint.latitude && complaint.longitude) && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="glass-card p-4"
                data-testid="location-map-card"
              >
                <h3 className="font-heading text-sm font-semibold text-white mb-3 flex items-center gap-2">
                  <MapPin size={14} className="text-purple-400" />
                  Location
                </h3>
                <MapPicker
                  initialPosition={[complaint.latitude, complaint.longitude]}
                  height="180px"
                  interactive={false}
                />
                <div className="mt-2 text-xs text-white/30 font-mono">
                  {complaint.latitude?.toFixed(6)}, {complaint.longitude?.toFixed(6)}
                </div>
                <a
                  href={`https://www.google.com/maps?q=${complaint.latitude},${complaint.longitude}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-purple-400 hover:underline mt-1 inline-flex items-center gap-1"
                >
                  Open in Google Maps <ExternalLink size={10} />
                </a>
              </motion.div>
            )}

            {/* Complaint ID */}
            <div className="glass-card p-4">
              <p className="text-[10px] text-white/20 uppercase tracking-wider mb-1 font-body">Complaint ID</p>
              <p className="text-xs text-white/40 font-mono break-all">{complaint.id}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// FileText icon alias to avoid naming conflict
const FileTextIcon = ({ size, className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/><line x1="10" x2="8" y1="9" y2="9"/>
  </svg>
);

export default ComplaintDetailPage;
