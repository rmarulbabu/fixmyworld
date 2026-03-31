import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';
import MapPicker from '../components/MapPicker';
import { toast } from 'sonner';
import {
  FileText, MapPin, AlignLeft, ImagePlus, Send, Loader2,
  Zap, Droplets, ShieldAlert, Monitor, Heart, CloudOff, Landmark, Construction,
  X, CheckCircle2, Sparkles, RefreshCw, Eye, Edit3, Globe
} from 'lucide-react';

const categories = [
  { key: 'road', label: 'road', icon: Construction, color: '#F97316' },
  { key: 'electricity', label: 'electricity', icon: Zap, color: '#FBBF24' },
  { key: 'water', label: 'water', icon: Droplets, color: '#38BDF8' },
  { key: 'crime', label: 'crime', icon: ShieldAlert, color: '#EF4444' },
  { key: 'cyber', label: 'cyber', icon: Monitor, color: '#8B5CF6' },
  { key: 'women', label: 'women', icon: Heart, color: '#EC4899' },
  { key: 'pollution', label: 'pollution', icon: CloudOff, color: '#6EE7B7' },
  { key: 'land', label: 'land', icon: Landmark, color: '#A78BFA' },
];

const ComplaintFormPage = () => {
  const { user, api } = useAuth();
  const { t, language, toggleLanguage } = useLanguage();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiPreview, setAiPreview] = useState(null); // { title, description }
  const [showPreview, setShowPreview] = useState(false);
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
  const [errors, setErrors] = useState({});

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
      setErrors((e) => ({ ...e, image: null }));
      setAiPreview(null);
      setShowPreview(false);
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setForm((f) => ({ ...f, image: null }));
    setImagePreview(null);
    setAiPreview(null);
    setShowPreview(false);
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

  const generateWithAI = async () => {
    if (!form.image) {
      toast.error(t('uploadImageFirst'));
      setErrors((e) => ({ ...e, image: t('imageRequiredError') }));
      return;
    }
    setAiGenerating(true);
    setAiPreview(null);
    setShowPreview(false);
    try {
      const res = await api.post('/generate-complaint', {
        image: form.image,
        language: language,
        category: form.category || '',
        location: form.location || '',
      });
      setAiPreview({
        title: res.data.title,
        description: res.data.description,
        suggested_category: res.data.suggested_category || '',
        priority: res.data.priority || 'medium',
      });
      setShowPreview(true);
      toast.success(language === 'ta' ? 'AI புகார் உருவாக்கப்பட்டது!' : 'AI complaint generated!');
    } catch (err) {
      const msg = err.response?.data?.detail || 'AI generation failed';
      toast.error(msg);
    } finally {
      setAiGenerating(false);
    }
  };

  const useAiContent = () => {
    if (aiPreview) {
      const updates = { description: `${aiPreview.title}\n\n${aiPreview.description}` };
      if (aiPreview.suggested_category && categories.find(c => c.key === aiPreview.suggested_category)) {
        updates.category = aiPreview.suggested_category;
      }
      setForm((f) => ({ ...f, ...updates }));
      setShowPreview(false);
      setErrors((e) => ({ ...e, description: null, category: null }));
      toast.success(language === 'ta' ? 'புகார் உரை பயன்படுத்தப்பட்டது' : 'AI content applied to form');
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!form.image) newErrors.image = t('imageRequiredError');
    if (!form.description?.trim()) newErrors.description = t('descriptionRequired');
    if (!form.category) newErrors.category = t('allFieldsRequired');
    if (!form.location?.trim()) newErrors.location = t('allFieldsRequired');
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      const first = Object.values(newErrors)[0];
      toast.error(first);
    }
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!validate()) {
      // Scroll to first error
      const firstError = document.querySelector('[data-testid="image-error"], [data-testid="description-error"]');
      if (firstError) firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post('/complaint', form);
      toast.success(language === 'ta' ? 'புகார் வெற்றிகரமாக சமர்ப்பிக்கப்பட்டது!' : 'Complaint submitted successfully!');
      navigate(`/complaint/${res.data.id}`);
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to submit complaint');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen pt-20">
      <div className="glow-orb w-[400px] h-[400px] bg-purple-600/10 -top-20 -right-40" />
      <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-start justify-between mb-8">
          <div>
            <h1 className="font-heading text-3xl sm:text-4xl font-bold text-white tracking-tight mb-2" data-testid="form-title">
              {t('fileAComplaint')}
            </h1>
            <p className="text-white/40 text-sm font-body">{t('aiWillGenerate')}</p>
          </div>
          {/* Language Toggle on form */}
          <button
            onClick={toggleLanguage}
            data-testid="form-language-toggle"
            className="flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium bg-white/[0.03] border border-white/[0.08] text-white/60 hover:text-white hover:border-purple-500/30 flex-shrink-0"
          >
            <Globe size={14} />
            {language === 'en' ? 'தமிழ்' : 'English'}
          </button>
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
            <label className="block text-sm text-white/60 mb-3 font-body">{t('issueCategory')} *</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3" data-testid="category-grid">
              {categories.map((cat) => {
                const isSelected = form.category === cat.key;
                const Icon = cat.icon;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => { setForm((f) => ({ ...f, category: cat.key })); setErrors((e) => ({ ...e, category: null })); }}
                    data-testid={`category-${cat.key}`}
                    className={`p-3 rounded-2xl border text-left group ${
                      isSelected
                        ? 'border-purple-500/40 bg-purple-500/10'
                        : 'border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/[0.12]'
                    } ${errors.category ? 'border-red-500/30' : ''}`}
                  >
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center mb-2"
                      style={{ background: `${cat.color}15`, border: `1px solid ${cat.color}20` }}
                    >
                      <Icon size={16} style={{ color: cat.color }} />
                    </div>
                    <span className={`text-xs font-medium ${isSelected ? 'text-white' : 'text-white/50'}`}>
                      {t(cat.label)}
                    </span>
                  </button>
                );
              })}
            </div>
            {errors.category && <p className="text-red-400 text-xs mt-2">{errors.category}</p>}
          </div>

          {/* Image Upload - REQUIRED */}
          <div>
            <label className="block text-sm text-white/60 mb-2 font-body">
              {t('uploadImage')} * <span className="text-purple-400 text-xs">({t('imageRequired')})</span>
            </label>
            {imagePreview ? (
              <div className="relative glass-card p-4">
                <img src={imagePreview} alt="Preview" className="max-h-52 rounded-xl mx-auto" data-testid="image-preview" />
                <button
                  type="button"
                  onClick={removeImage}
                  data-testid="remove-image-btn"
                  className="absolute top-2 right-2 w-7 h-7 bg-red-500/80 hover:bg-red-500 rounded-full flex items-center justify-center"
                >
                  <X size={14} className="text-white" />
                </button>
              </div>
            ) : (
              <label
                data-testid="image-upload"
                className={`flex flex-col items-center justify-center w-full h-36 glass-card glass-card-hover cursor-pointer ${
                  errors.image ? 'border-red-500/40' : ''
                }`}
              >
                <ImagePlus size={28} className="text-purple-400/40 mb-3" />
                <span className="text-sm text-white/40 font-body">{t('clickToUpload')}</span>
                <span className="text-xs text-purple-400/60 mt-1">{t('imageRequired')}</span>
                <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
              </label>
            )}
            {errors.image && <p className="text-red-400 text-xs mt-2" data-testid="image-error">{errors.image}</p>}
          </div>

          {/* AI Generate Button - ABOVE description */}
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <motion.button
                whileHover={{ scale: aiGenerating ? 1 : 1.02 }}
                whileTap={{ scale: aiGenerating ? 1 : 0.98 }}
                type="button"
                onClick={generateWithAI}
                disabled={aiGenerating || !form.image}
                data-testid="generate-ai-btn"
                className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium ${
                  form.image
                    ? 'bg-gradient-to-r from-purple-600/80 to-indigo-600/80 text-white shadow-[0_0_15px_rgba(147,51,234,0.3)] hover:shadow-[0_0_25px_rgba(147,51,234,0.5)]'
                    : 'bg-white/[0.03] text-white/20 border border-white/[0.06] cursor-not-allowed'
                }`}
              >
                {aiGenerating ? (
                  <><Loader2 size={16} className="animate-spin" /> {t('aiGenerating')}</>
                ) : (
                  <><Sparkles size={16} /> {t('generateWithAI')}</>
                )}
              </motion.button>

              {aiPreview && (
                <motion.button
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  whileHover={{ scale: 1.02 }}
                  type="button"
                  onClick={generateWithAI}
                  data-testid="regenerate-btn"
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-medium bg-white/[0.03] border border-white/[0.08] text-white/50 hover:text-white hover:border-purple-500/30"
                >
                  <RefreshCw size={13} /> {t('regenerate')}
                </motion.button>
              )}
            </div>

            {!form.image && (
              <p className="text-xs text-white/20 flex items-center gap-1.5">
                <ImagePlus size={12} /> {t('uploadImageFirst')}
              </p>
            )}
          </div>

          {/* AI Preview */}
          <AnimatePresence>
            {showPreview && aiPreview && (
              <motion.div
                initial={{ opacity: 0, y: -10, height: 0 }}
                animate={{ opacity: 1, y: 0, height: 'auto' }}
                exit={{ opacity: 0, y: -10, height: 0 }}
                className="overflow-hidden"
                data-testid="ai-preview-card"
              >
                <div className="glass-card p-5 border-purple-500/20">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-heading font-semibold text-white flex items-center gap-2">
                      <Eye size={15} className="text-purple-400" />
                      {t('aiPreview')}
                    </h4>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20 font-mono">AI</span>
                  </div>
                  <div className="mb-3">
                    <p className="text-xs text-white/30 mb-1">Title</p>
                    <p className="text-sm font-medium text-white">{aiPreview.title}</p>
                  </div>
                  {/* Category & Priority badges */}
                  <div className="flex items-center gap-2 mb-3">
                    {aiPreview.suggested_category && (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-medium bg-purple-500/10 text-purple-400 border border-purple-500/20">
                        {language === 'ta' ? 'பரிந்துரைக்கப்பட்ட வகை' : 'Suggested'}: {t(aiPreview.suggested_category)}
                      </span>
                    )}
                    {aiPreview.priority && (
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-medium ${
                        aiPreview.priority === 'high' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                        aiPreview.priority === 'medium' ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' :
                        'bg-green-500/10 text-green-400 border border-green-500/20'
                      }`}>
                        {aiPreview.priority === 'high' ? (language === 'ta' ? 'உயர் முன்னுரிமை' : 'High Priority') :
                         aiPreview.priority === 'medium' ? (language === 'ta' ? 'நடுத்தர முன்னுரிமை' : 'Medium Priority') :
                         (language === 'ta' ? 'குறைந்த முன்னுரிமை' : 'Low Priority')}
                      </span>
                    )}
                  </div>
                  <div className="mb-4">
                    <p className="text-xs text-white/30 mb-1">{t('description')}</p>
                    <p className="text-sm text-white/60 leading-relaxed whitespace-pre-wrap border-l-2 border-purple-500/20 pl-3">{aiPreview.description}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={useAiContent}
                      data-testid="use-ai-content-btn"
                      className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium bg-gradient-to-r from-purple-600/60 to-pink-600/60 text-white hover:from-purple-600/80 hover:to-pink-600/80"
                    >
                      <CheckCircle2 size={13} /> {language === 'ta' ? 'படிவத்தில் பயன்படுத்து' : 'Apply to Form'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setForm((f) => ({ ...f, description: `${aiPreview.title}\n\n${aiPreview.description}` }));
                        setShowPreview(false);
                      }}
                      data-testid="edit-manually-btn"
                      className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium bg-white/[0.03] border border-white/[0.08] text-white/50 hover:text-white"
                    >
                      <Edit3 size={13} /> {t('editManually')}
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Description */}
          <div>
            <label className="block text-sm text-white/60 mb-2 font-body">{t('description')} *</label>
            <div className="relative">
              <AlignLeft size={16} className="absolute left-4 top-4 text-white/30" />
              <textarea
                placeholder={t('describeIssue')}
                data-testid="description-input"
                value={form.description}
                onChange={(e) => { setForm((f) => ({ ...f, description: e.target.value })); setErrors((er) => ({ ...er, description: null })); }}
                className={`glass-input pl-11 min-h-[140px] resize-none ${errors.description ? 'border-red-500/40' : ''}`}
                rows={5}
              />
            </div>
            {errors.description && <p className="text-red-400 text-xs mt-2" data-testid="description-error">{errors.description}</p>}
          </div>

          {/* Location */}
          <div>
            <label className="block text-sm text-white/60 mb-2 font-body">{t('location')} *</label>
            <div className="relative">
              <MapPin size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
              <input
                type="text"
                placeholder={t('enterLocation')}
                data-testid="location-input"
                value={form.location}
                onChange={(e) => { setForm((f) => ({ ...f, location: e.target.value })); setErrors((er) => ({ ...er, location: null })); }}
                className={`glass-input pl-11 ${errors.location ? 'border-red-500/40' : ''}`}
              />
            </div>
          </div>

          {/* Map */}
          <div>
            <label className="block text-sm text-white/60 mb-2 font-body">{t('pinLocation')}</label>
            <MapPicker onLocationChange={handleMapChange} height="280px" />
          </div>

          {/* Submit */}
          <motion.button
            whileHover={{ scale: submitting ? 1 : 1.01 }}
            whileTap={{ scale: submitting ? 1 : 0.99 }}
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            data-testid="submit-complaint-btn"
            className="neon-btn w-full py-4 rounded-2xl text-base font-medium flex items-center justify-center gap-2.5"
          >
            {submitting ? (
              <><Loader2 size={20} className="animate-spin" /> {t('submitting')}</>
            ) : (
              <><Send size={18} /> {t('submitComplaint')}</>
            )}
          </motion.button>

          {form.category && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card p-4 flex items-start gap-3"
            >
              <CheckCircle2 size={16} className="text-purple-400 mt-0.5 flex-shrink-0" />
              <p className="text-xs text-white/60 font-body">
                {language === 'ta'
                  ? `உங்கள் புகார் AI மூலம் செயலாக்கப்பட்டு சம்பந்தப்பட்ட அரசு அதிகாரிக்கு அனுப்பப்படும். (${t(form.category)})`
                  : `Your complaint will be processed by AI and directed to the relevant government authority. (${t(form.category)})`
                }
              </p>
            </motion.div>
          )}
        </motion.form>
      </div>
    </div>
  );
};

export default ComplaintFormPage;
