import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { motion } from 'framer-motion';
import MapPicker from '../components/MapPicker';
import { toast } from 'sonner';
import {
  FileText, MapPin, AlignLeft, ImagePlus, Send, Loader2,
  Zap, Droplets, ShieldAlert, Monitor, Heart, CloudOff, Landmark, Construction, X, CheckCircle2
} from 'lucide-react';

const categories = [
  { key: 'road', label: 'Road / Garbage / Drainage', icon: Construction, color: '#F97316' },
  { key: 'electricity', label: 'Electricity', icon: Zap, color: '#FBBF24' },
  { key: 'water', label: 'Water Supply', icon: Droplets, color: '#38BDF8' },
  { key: 'crime', label: 'Crime / Safety', icon: ShieldAlert, color: '#EF4444' },
  { key: 'cyber', label: 'Cyber Crime', icon: Monitor, color: '#8B5CF6' },
  { key: 'women', label: 'Women Safety', icon: Heart, color: '#EC4899' },
  { key: 'pollution', label: 'Pollution', icon: CloudOff, color: '#6EE7B7' },
  { key: 'land', label: 'Land Issues', icon: Landmark, color: '#A78BFA' },
];

const ComplaintFormPage = ({ onAuthClick }) => {
  const { user, api } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    category: '',
    location: '',
    description: '',
    image: null,
    latitude: null,
    longitude: null,
    address: '',
  });
  const [imagePreview, setImagePreview] = useState(null);

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be under 5MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      setForm((f) => ({ ...f, image: ev.target.result }));
      setImagePreview(ev.target.result);
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setForm((f) => ({ ...f, image: null }));
    setImagePreview(null);
  };

  const handleMapChange = useCallback((loc) => {
    setForm((f) => ({
      ...f,
      latitude: loc.lat,
      longitude: loc.lng,
      address: loc.address,
      location: f.location || loc.address,
    }));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) { onAuthClick('login'); return; }
    if (!form.category || !form.location || !form.description) {
      toast.error('Please fill in all required fields');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post('/complaint', form);
      toast.success('Complaint submitted successfully!');
      navigate(`/complaint/${res.data.id}`);
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to submit complaint');
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) {
    return (
      <div className="relative min-h-screen pt-20 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center glass-card p-12 max-w-md"
        >
          <FileText size={48} className="text-purple-400/40 mx-auto mb-4" />
          <h2 className="font-heading text-2xl font-bold text-white mb-2">Sign In Required</h2>
          <p className="text-white/40 text-sm mb-6 font-body">You need to sign in to file a complaint</p>
          <button onClick={() => onAuthClick('login')} data-testid="auth-cta" className="neon-btn px-8 py-3 rounded-full text-sm font-medium">
            Sign In to Continue
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen pt-20">
      <div className="glow-orb w-[400px] h-[400px] bg-purple-600/10 -top-20 -right-40" />
      <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-white tracking-tight mb-2" data-testid="form-title">
            File a Complaint
          </h1>
          <p className="text-white/40 text-sm mb-8 font-body">AI will generate a formal letter for the relevant authority</p>
        </motion.div>

        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          onSubmit={handleSubmit}
          className="space-y-6"
        >
          {/* Category Selection */}
          <div>
            <label className="block text-sm text-white/60 mb-3 font-body">Issue Category *</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3" data-testid="category-grid">
              {categories.map((cat) => {
                const isSelected = form.category === cat.key;
                const Icon = cat.icon;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, category: cat.key }))}
                    data-testid={`category-${cat.key}`}
                    className={`p-3 rounded-2xl border text-left group ${
                      isSelected
                        ? 'border-purple-500/40 bg-purple-500/10'
                        : 'border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/[0.12]'
                    }`}
                  >
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center mb-2"
                      style={{ background: `${cat.color}15`, border: `1px solid ${cat.color}20` }}
                    >
                      <Icon size={16} style={{ color: cat.color }} />
                    </div>
                    <span className={`text-xs font-medium ${isSelected ? 'text-white' : 'text-white/50'}`}>
                      {cat.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Location */}
          <div>
            <label className="block text-sm text-white/60 mb-2 font-body">Location *</label>
            <div className="relative">
              <MapPin size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
              <input
                type="text"
                placeholder="Enter the location of the issue"
                data-testid="location-input"
                value={form.location}
                onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                className="glass-input pl-11"
                required
              />
            </div>
          </div>

          {/* Map */}
          <div>
            <label className="block text-sm text-white/60 mb-2 font-body">Pin Location on Map</label>
            <MapPicker onLocationChange={handleMapChange} height="280px" />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm text-white/60 mb-2 font-body">Description *</label>
            <div className="relative">
              <AlignLeft size={16} className="absolute left-4 top-4 text-white/30" />
              <textarea
                placeholder="Describe the issue in detail..."
                data-testid="description-input"
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                className="glass-input pl-11 min-h-[140px] resize-none"
                required
                rows={5}
              />
            </div>
          </div>

          {/* Image Upload */}
          <div>
            <label className="block text-sm text-white/60 mb-2 font-body">Attach Image (optional)</label>
            {imagePreview ? (
              <div className="relative glass-card p-3 inline-block">
                <img src={imagePreview} alt="Preview" className="max-h-40 rounded-xl" />
                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center"
                >
                  <X size={12} className="text-white" />
                </button>
              </div>
            ) : (
              <label
                data-testid="image-upload"
                className="flex flex-col items-center justify-center w-full h-28 glass-card glass-card-hover cursor-pointer"
              >
                <ImagePlus size={24} className="text-white/20 mb-2" />
                <span className="text-xs text-white/30 font-body">Click to upload (max 5MB)</span>
                <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
              </label>
            )}
          </div>

          {/* Submit */}
          <motion.button
            whileHover={{ scale: submitting ? 1 : 1.01 }}
            whileTap={{ scale: submitting ? 1 : 0.99 }}
            type="submit"
            disabled={submitting}
            data-testid="submit-complaint-btn"
            className="neon-btn w-full py-4 rounded-2xl text-base font-medium flex items-center justify-center gap-2.5"
          >
            {submitting ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                Generating AI Letter & Submitting...
              </>
            ) : (
              <>
                <Send size={18} />
                Submit Complaint
              </>
            )}
          </motion.button>

          {form.category && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card p-4 flex items-start gap-3"
            >
              <CheckCircle2 size={16} className="text-purple-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs text-white/60 font-body">
                  Your complaint will be processed by AI and directed to the relevant government authority.
                  {categories.find(c => c.key === form.category)?.label && (
                    <span className="text-purple-400"> ({categories.find(c => c.key === form.category).label})</span>
                  )}
                </p>
              </div>
            </motion.div>
          )}
        </motion.form>
      </div>
    </div>
  );
};

export default ComplaintFormPage;
