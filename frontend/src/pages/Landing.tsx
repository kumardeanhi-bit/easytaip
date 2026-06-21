import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView, useAnimation } from 'framer-motion';
import {
  Sparkles,
  Image,
  Video,
  Camera,
  Users,
  ArrowRight,
  ChevronRight,
  Star,
  Quote,
  Play,
  Zap,
  Shield,
  Layers,
} from 'lucide-react';

// ── Animation helpers ──
function AnimatedSection({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });
  const controls = useAnimation();

  useEffect(() => {
    if (isInView) controls.start('visible');
  }, [isInView, controls]);

  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={controls}
      variants={{
        hidden: { opacity: 0, y: 40 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ── Feature data ──
const features = [
  {
    icon: Users,
    title: 'AI Influencer Studio',
    desc: 'Create and customize virtual influencers with realistic faces, expressions, and full-body animations.',
    color: 'from-purple-500 to-pink-500',
    link: '/studio',
  },
  {
    icon: Image,
    title: 'Image Generation',
    desc: 'Generate stunning, photorealistic images from text prompts with state-of-the-art AI models.',
    color: 'from-blue-500 to-cyan-500',
    link: '/generate/image',
  },
  {
    icon: Video,
    title: 'Video Generation',
    desc: 'Create engaging videos from text or transform existing footage with AI-powered effects.',
    color: 'from-emerald-500 to-teal-500',
    link: '/generate/video',
  },
  {
    icon: Camera,
    title: 'Motion Capture',
    desc: 'Upload reference videos and let AI capture and replicate movements for your characters.',
    color: 'from-orange-500 to-red-500',
    link: '/generate/motion',
  },
  {
    icon: Star,
    title: 'Brand Collabs',
    desc: 'Seamlessly integrate branded content with AI-generated influencers and scenes.',
    color: 'from-pink-500 to-rose-500',
    link: '#',
  },
];

const steps = [
  { step: '01', title: 'Describe Your Vision', desc: 'Write a detailed prompt or upload reference material.' },
  { step: '02', title: 'AI Creates', desc: 'Our advanced AI processes your input with chosen models.' },
  { step: '03', title: 'Refine & Iterate', desc: 'Adjust settings, style, or regenerate until perfect.' },
  { step: '04', title: 'Export & Share', desc: 'Download in 4K, share directly, or integrate with your workflow.' },
];

const testimonials = [
  {
    name: 'Sarah Chen',
    role: 'Content Creator',
    avatar: 'SC',
    text: 'AI Studio completely transformed my content workflow. I can create professional-grade influencer content in minutes instead of days.',
  },
  {
    name: 'Marcus Johnson',
    role: 'Marketing Director',
    avatar: 'MJ',
    text: 'The video generation capabilities are mind-blowing. We cut our production costs by 70% while maintaining quality.',
  },
  {
    name: 'Elena Rodriguez',
    role: 'Indie Game Developer',
    avatar: 'ER',
    text: 'Motion capture feature is a game-changer. I can animate characters with just a reference video — no expensive equipment needed.',
  },
];

const stats = [
  { value: '500K+', label: 'Generations' },
  { value: '50K+', label: 'Creators' },
  { value: '99.9%', label: 'Uptime' },
  { value: '< 5s', label: 'Avg. Speed' },
];

export default function Landing() {
  return (
    <div className="min-h-screen">
      {/* ── HERO ── */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
        {/* Background effects */}
        <div className="absolute inset-0 bg-grid opacity-30" />
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-primary-500/20 rounded-full blur-[128px]" />
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-accent-500/15 rounded-full blur-[128px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary-500/5 rounded-full blur-[200px]" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass border border-primary-500/20 mb-8"
          >
            <Sparkles className="w-4 h-4 text-primary-400" />
            <span className="text-sm text-primary-300">Powered by next-gen AI</span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold leading-tight mb-6"
          >
            Create with{' '}
            <span className="gradient-text">Intelligence</span>
            <br />
            Without Limits
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="max-w-2xl mx-auto text-lg md:text-xl text-gray-400 leading-relaxed mb-10"
          >
            Generate AI-powered influencers, images, videos, and motion capture — all in one platform.
            No expertise required. Just your imagination.
          </motion.p>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link to="/register" className="btn-primary text-lg !px-8 !py-4 flex items-center gap-2">
              Start Creating Free
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link to="/studio" className="btn-secondary text-lg !px-8 !py-4 flex items-center gap-2">
              <Play className="w-5 h-5" />
              Watch Demo
            </Link>
          </motion.div>

          {/* Floating elements */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="mt-16 flex items-center justify-center gap-8 text-sm text-gray-600"
          >
            <span>No credit card required</span>
            <span className="w-1 h-1 rounded-full bg-gray-700" />
            <span>Free tier available</span>
            <span className="w-1 h-1 rounded-full bg-gray-700" />
            <span>API access included</span>
          </motion.div>
        </div>
      </section>

      {/* ── STATS ── */}
      <section className="relative py-16 border-y border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center"
              >
                <p className="text-3xl md:text-4xl font-bold gradient-text">{stat.value}</p>
                <p className="text-sm text-gray-500 mt-1">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="relative py-24">
        <div className="absolute inset-0 bg-grid opacity-20" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AnimatedSection className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Everything you need to{' '}
              <span className="gradient-text">create</span>
            </h2>
            <p className="max-w-2xl mx-auto text-gray-400 text-lg">
              One platform, endless possibilities. From virtual influencers to cinematic videos.
            </p>
          </AnimatedSection>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <Link to={feature.link} key={feature.title}>
                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1, duration: 0.5 }}
                  whileHover={{ y: -6, scale: 1.01 }}
                  className="group relative p-6 rounded-2xl glass hover:bg-white/[0.07] transition-all duration-300 h-full"
                >
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} p-2.5 mb-4`}>
                    <feature.icon className="w-full h-full text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-200 mb-2 group-hover:text-white transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-gray-500 leading-relaxed mb-4">
                    {feature.desc}
                  </p>
                  <span className="inline-flex items-center gap-1 text-sm text-primary-400 opacity-0 group-hover:opacity-100 transition-opacity">
                    Try now <ChevronRight className="w-3 h-3" />
                  </span>
                </motion.div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="relative py-24 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AnimatedSection className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              How it <span className="gradient-text">works</span>
            </h2>
            <p className="text-gray-400 text-lg">Four simple steps to create anything.</p>
          </AnimatedSection>

          <div className="grid md:grid-cols-4 gap-8">
            {steps.map((step, i) => (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="relative text-center"
              >
                <div className="w-14 h-14 rounded-2xl bg-primary-500/10 border border-primary-500/20 flex items-center justify-center mx-auto mb-4">
                  <span className="text-lg font-bold text-primary-400">{step.step}</span>
                </div>
                {i < steps.length - 1 && (
                  <div className="hidden md:block absolute top-7 left-[60%] w-[calc(80%)] h-px bg-gradient-to-r from-primary-500/30 to-transparent" />
                )}
                <h3 className="text-lg font-semibold text-gray-200 mb-2">{step.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="relative py-24 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AnimatedSection className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Loved by <span className="gradient-text">creators</span>
            </h2>
            <p className="text-gray-400 text-lg">See what our community is saying.</p>
          </AnimatedSection>

          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="p-6 rounded-2xl glass"
              >
                <Quote className="w-6 h-6 text-primary-400/40 mb-4" />
                <p className="text-sm text-gray-400 leading-relaxed mb-6">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-xs font-bold">
                    {t.avatar}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-200">{t.name}</p>
                    <p className="text-xs text-gray-500">{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ── */}
      <section className="relative py-24 border-t border-white/5">
        <div className="absolute inset-0 bg-gradient-to-b from-primary-500/5 to-transparent" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <AnimatedSection>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="p-12 rounded-3xl glass border border-primary-500/10"
            >
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Ready to create something{' '}
                <span className="gradient-text">amazing</span>?
              </h2>
              <p className="text-gray-400 text-lg mb-8 max-w-2xl mx-auto">
                Join thousands of creators using AI Studio. Start free, upgrade when you need more power.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link to="/register" className="btn-primary text-lg !px-8 !py-4 flex items-center gap-2">
                  Get Started Free
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <Link to="/pricing" className="btn-secondary text-lg !px-8 !py-4 flex items-center gap-2">
                  View Pricing
                </Link>
              </div>
            </motion.div>
          </AnimatedSection>
        </div>
      </section>
    </div>
  );
}
