import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { motion } from 'framer-motion';
import { ArrowRight, Brain, Building2, TrendingUp, Send, ShieldCheck, MapPin } from 'lucide-react';

const HERO_BG = "https://static.prod-images.emergentagent.com/jobs/109dd32d-7334-4237-b732-ccf3e2dc4147/images/9cbea6966c3f580c2c9d5ea82b01c6cfe200633a856152f2ae4fb6dcfc65cbbc.png";
const CIVIC_SHIELD = "https://static.prod-images.emergentagent.com/jobs/109dd32d-7334-4237-b732-ccf3e2dc4147/images/e9be9c80b22de0fc370ca8ea71482efbd8d923e8d687be556041ef7b259c6357.png";

const stagger = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.15 } },
};
const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

const features = [
  { icon: Brain, title: 'AI-Powered Letters', desc: 'GPT generates formal complaint letters that demand attention from authorities', color: '#A855F7' },
  { icon: Building2, title: 'Real Authority Mapping', desc: '8 government departments with verified contacts, websites & direct channels', color: '#EC4899' },
  { icon: TrendingUp, title: 'Auto-Escalation', desc: 'Unresolved complaints automatically escalate through enforcement levels', color: '#6366F1' },
];

const stats = [
  { icon: Send, label: 'Complaints Sent', value: '100%', desc: 'Delivered to authorities' },
  { icon: ShieldCheck, label: 'Verified Contacts', value: '8', desc: 'Government departments' },
  { icon: MapPin, label: 'Location Tracking', value: 'GPS', desc: 'Precise pin-drop mapping' },
];

const HomePage = ({ onAuthClick }) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleCTA = () => {
    if (user) navigate('/submit');
    else onAuthClick('login');
  };

  return (
    <div className="relative overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center" data-testid="hero-section">
        {/* Background layers */}
        <div className="absolute inset-0">
          <img src={HERO_BG} alt="" className="absolute inset-0 w-full h-full object-cover opacity-20" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#030305]/30 via-[#030305]/70 to-[#030305]" />
        </div>

        {/* Glow orbs */}
        <div className="glow-orb w-[500px] h-[500px] bg-purple-600/15 -top-40 -left-60" style={{ animationDelay: '0s' }} />
        <div className="glow-orb w-[400px] h-[400px] bg-pink-600/15 top-20 -right-40" style={{ animationDelay: '2s' }} />
        <div className="glow-orb w-[300px] h-[300px] bg-indigo-600/10 bottom-0 left-1/3" style={{ animationDelay: '4s' }} />

        <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 pt-28 pb-20 w-full">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-3xl"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1, duration: 0.5 }}
              className="mb-8"
            >
              <img src={CIVIC_SHIELD} alt="" className="w-16 h-16 object-contain" />
            </motion.div>

            <h1 className="font-heading text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.05] mb-6">
              <span className="gradient-text">Your Voice,</span>
              <br />
              <span className="text-white">Their Action.</span>
            </h1>

            <p className="text-base sm:text-lg text-[#A1A1AA] max-w-xl mb-10 leading-relaxed font-body">
              AI-powered complaint escalation that transforms your grievances into formal letters and delivers them to the right government authority. Track, escalate, and get results.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleCTA}
                data-testid="hero-cta-btn"
                className="neon-btn px-8 py-3.5 rounded-full text-base font-medium flex items-center gap-2.5"
              >
                File a Complaint
                <ArrowRight size={18} />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate('/dashboard')}
                data-testid="hero-dashboard-btn"
                className="glass-card px-8 py-3.5 rounded-full text-white/70 font-medium text-base hover:text-white glass-card-hover"
              >
                View Dashboard
              </motion.button>
            </div>
          </motion.div>

          {/* Stats Row */}
          <motion.div
            variants={stagger}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-20 max-w-2xl"
          >
            {stats.map((s, i) => (
              <motion.div key={i} variants={fadeUp} className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center">
                  <s.icon size={18} className="text-purple-400" />
                </div>
                <div>
                  <div className="text-white font-heading font-bold text-lg">{s.value}</div>
                  <div className="text-white/30 text-xs font-body">{s.desc}</div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative py-24 md:py-32" data-testid="features-section">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mb-16"
          >
            <p className="text-xs uppercase tracking-[0.15em] text-purple-400 mb-3 font-body">How It Works</p>
            <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-white tracking-tight">
              From complaint to action<br />
              <span className="text-white/40">in three steps.</span>
            </h2>
          </motion.div>

          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {features.map((f, i) => (
              <motion.div
                key={i}
                variants={fadeUp}
                className="glass-card glass-card-hover p-8 group cursor-default"
                data-testid={`feature-card-${i}`}
              >
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center mb-6"
                  style={{ background: `${f.color}15`, border: `1px solid ${f.color}20` }}
                >
                  <f.icon size={22} style={{ color: f.color }} />
                </div>
                <h3 className="font-heading text-lg font-semibold text-white mb-2">{f.title}</h3>
                <p className="text-sm text-white/40 leading-relaxed font-body">{f.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-24">
        <div className="max-w-7xl mx-auto px-6 md:px-12 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-white mb-4">
              Ready to make a difference?
            </h2>
            <p className="text-white/40 mb-8 font-body max-w-md mx-auto">
              Your complaint deserves to be heard. Let AI amplify your voice to the right authorities.
            </p>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleCTA}
              data-testid="cta-submit-btn"
              className="neon-btn px-10 py-4 rounded-full text-base font-medium inline-flex items-center gap-2.5"
            >
              Get Started Now
              <ArrowRight size={18} />
            </motion.button>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
