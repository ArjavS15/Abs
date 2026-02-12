import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Shield, CheckCircle, Zap, Target, ArrowRight, Sparkles } from 'lucide-react';

interface LandingPageProps {
  onGetStarted: () => void;
}

export const LandingPage = ({ onGetStarted }: LandingPageProps) => {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-32 pb-24 md:pt-40 md:pb-32">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-100 via-white to-white opacity-50" />
        
        <div className="relative max-w-7xl mx-auto px-6 md:px-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-4xl mx-auto"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring' }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-slate-50 border border-slate-200 rounded-full mb-6"
            >
              <Sparkles className="w-4 h-4 text-slate-600" />
              <span className="text-sm font-medium text-slate-700">AI Detection Technology</span>
            </motion.div>

            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tighter text-slate-900 mb-6 font-heading" data-testid="hero-title">
              Restore Trust in
              <br />
              <span className="text-slate-600">Digital Content</span>
            </h1>

            <p className="text-lg md:text-xl leading-relaxed text-slate-600 mb-8 max-w-2xl mx-auto">
              Advanced AI detection for text, images, and videos. Know what's real and what's generated with precision analysis.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                onClick={onGetStarted}
                size="lg"
                className="bg-slate-900 text-white hover:bg-slate-800 rounded-lg px-8 py-6 text-lg font-medium shadow-sm hover:shadow-md transition-all active:scale-95"
                data-testid="get-started-btn"
              >
                Get Started Free
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="border-slate-200 hover:bg-slate-50 rounded-lg px-8 py-6 text-lg font-medium"
                data-testid="learn-more-btn"
              >
                Learn More
              </Button>
            </div>
          </motion.div>

          {/* Hero Image/Mockup */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="mt-16 max-w-5xl mx-auto"
          >
            <div className="bg-white/80 backdrop-blur-xl border border-slate-200 rounded-2xl p-6 shadow-[0_24px_48px_rgba(15,23,42,0.08)]">
              <div className="aspect-video bg-slate-50 rounded-lg flex items-center justify-center overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1765046255517-412341954c4c?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NjZ8MHwxfHNlYXJjaHwyfHxhYnN0cmFjdCUyMGdlb21ldHJpYyUyMGRpZ2l0YWwlMjB0ZWNobm9sb2d5JTIwd2hpdGUlMjBtaW5pbWFsfGVufDB8fHx8MTc3MDg5NTUzOXww&ixlib=rb-4.1.0&q=85"
                  alt="PlegiAi Dashboard Preview"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 md:py-32 bg-slate-50" data-testid="features-section">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-semibold tracking-tight text-slate-900 mb-4 font-heading">
              Why Choose PlegiAi?
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Industry-leading detection technology with unmatched accuracy
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="bg-white border border-slate-100 rounded-2xl p-8 shadow-sm hover:shadow-md transition-shadow"
              data-testid="feature-card"
            >
              <div className="w-14 h-14 bg-emerald-100 rounded-xl flex items-center justify-center mb-6">
                <CheckCircle className="w-7 h-7 text-emerald-600" strokeWidth={2} />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-3 font-heading">High Accuracy</h3>
              <p className="text-slate-600 leading-relaxed">
                Our advanced algorithms deliver precise detection with confidence scores you can trust.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="bg-white border border-slate-100 rounded-2xl p-8 shadow-sm hover:shadow-md transition-shadow"
              data-testid="feature-card"
            >
              <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center mb-6">
                <Zap className="w-7 h-7 text-blue-600" strokeWidth={2} />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-3 font-heading">Lightning Fast</h3>
              <p className="text-slate-600 leading-relaxed">
                Get instant results. Analyze text, images, and videos in seconds, not minutes.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="bg-white border border-slate-100 rounded-2xl p-8 shadow-sm hover:shadow-md transition-shadow"
              data-testid="feature-card"
            >
              <div className="w-14 h-14 bg-violet-100 rounded-xl flex items-center justify-center mb-6">
                <Target className="w-7 h-7 text-violet-600" strokeWidth={2} />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-3 font-heading">Multi-Format</h3>
              <p className="text-slate-600 leading-relaxed">
                Detect AI-generated content across text, images, and videos from a single platform.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 md:py-32">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-slate-900 rounded-3xl p-12 md:p-16 text-center relative overflow-hidden"
            data-testid="cta-section"
          >
            <div className="absolute inset-0 opacity-10">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent" />
            </div>
            
            <div className="relative">
              <Shield className="w-16 h-16 text-white mx-auto mb-6" strokeWidth={1.5} />
              <h2 className="text-3xl md:text-5xl font-bold text-white mb-6 font-heading">
                Ready to Get Started?
              </h2>
              <p className="text-lg text-slate-300 mb-8 max-w-2xl mx-auto">
                Join thousands of users who trust PlegiAi for content verification
              </p>
              <Button
                onClick={onGetStarted}
                size="lg"
                className="bg-white text-slate-900 hover:bg-slate-100 rounded-lg px-8 py-6 text-lg font-medium shadow-lg hover:shadow-xl transition-all active:scale-95"
                data-testid="cta-button"
              >
                Start Analyzing Now
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-100 py-12">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center">
                <Shield className="w-5 h-5 text-white" strokeWidth={2} />
              </div>
              <span className="text-lg font-bold font-heading text-slate-900">PlegiAi</span>
            </div>
            <p className="text-sm text-slate-500">© 2024 PlegiAi. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
