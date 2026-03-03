import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useState, useEffect } from 'react';
import {
  HiOutlineLink,
  HiOutlineBolt,
  HiOutlineShieldCheck,
  HiOutlineDocumentMagnifyingGlass,
  HiOutlineChartBarSquare,
  HiOutlineCommandLine,
  HiOutlineArrowRight,
  HiOutlineFingerPrint,
  HiOutlineGlobeAlt,
  HiOutlineClock,
} from 'react-icons/hi2';

const features = [
  {
    icon: HiOutlineBolt,
    title: 'Instant Endpoints',
    description: 'Generate unique webhook URLs in seconds. Each endpoint is tied to your account and fully isolated.',
    gradient: 'from-brand-500/20 to-brand-600/5',
    border: 'group-hover:border-brand-500/30',
    iconBg: 'bg-brand-500/10',
    iconColor: 'text-brand-400',
    glow: 'group-hover:shadow-[0_0_30px_rgba(245,158,11,0.1)]',
  },
  {
    icon: HiOutlineShieldCheck,
    title: 'Signature Verification',
    description: 'HMAC-SHA256 signature verification with constant-time comparison to prevent timing attacks.',
    gradient: 'from-accent-500/20 to-accent-600/5',
    border: 'group-hover:border-accent-500/30',
    iconBg: 'bg-accent-500/10',
    iconColor: 'text-accent-400',
    glow: 'group-hover:shadow-[0_0_30px_rgba(6,182,212,0.1)]',
  },
  {
    icon: HiOutlineDocumentMagnifyingGlass,
    title: 'Payload Inspection',
    description: 'Inspect every request header, body, and metadata. JSON payloads are automatically formatted.',
    gradient: 'from-emerald-500/20 to-emerald-600/5',
    border: 'group-hover:border-emerald-500/30',
    iconBg: 'bg-emerald-500/10',
    iconColor: 'text-emerald-400',
    glow: 'group-hover:shadow-[0_0_30px_rgba(52,211,153,0.1)]',
  },
  {
    icon: HiOutlineChartBarSquare,
    title: 'Request Analytics',
    description: 'Track success rates, response times, and request volumes across all your webhook endpoints.',
    gradient: 'from-violet-500/20 to-violet-600/5',
    border: 'group-hover:border-violet-500/30',
    iconBg: 'bg-violet-500/10',
    iconColor: 'text-violet-400',
    glow: 'group-hover:shadow-[0_0_30px_rgba(139,92,246,0.1)]',
  },
  {
    icon: HiOutlineFingerPrint,
    title: 'Secret Management',
    description: 'Securely generated secrets with one-click rotation. Never compromise your webhook security.',
    gradient: 'from-rose-500/20 to-rose-600/5',
    border: 'group-hover:border-rose-500/30',
    iconBg: 'bg-rose-500/10',
    iconColor: 'text-rose-400',
    glow: 'group-hover:shadow-[0_0_30px_rgba(244,63,94,0.1)]',
  },
  {
    icon: HiOutlineCommandLine,
    title: 'Developer First',
    description: 'Clean REST API, structured logging, and a dashboard built by developers for developers.',
    gradient: 'from-brand-500/15 to-accent-500/5',
    border: 'group-hover:border-brand-500/25',
    iconBg: 'bg-brand-500/10',
    iconColor: 'text-brand-400',
    glow: 'group-hover:shadow-[0_0_30px_rgba(245,158,11,0.08)]',
  },
];

const liveFeed = [
  { method: 'POST', status: 200, time: '12ms', from: 'stripe.com' },
  { method: 'POST', status: 200, time: '8ms', from: 'github.com' },
  { method: 'POST', status: 200, time: '15ms', from: 'shopify.com' },
  { method: 'POST', status: 401, time: '3ms', from: 'unknown' },
  { method: 'POST', status: 200, time: '9ms', from: 'twilio.com' },
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const [feedIndex, setFeedIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setFeedIndex((i) => (i + 1) % liveFeed.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-dark-950 noise-overlay">
      {/* Animated morphing blobs background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[15%] w-[700px] h-[700px] bg-brand-500/[0.06] animate-morph blur-[150px]" />
        <div className="absolute top-[30%] right-[-5%] w-[500px] h-[500px] bg-accent-500/[0.04] animate-morph-delay blur-[130px]" />
        <div className="absolute bottom-[-10%] left-[40%] w-[600px] h-[600px] bg-brand-600/[0.03] animate-morph blur-[140px]" style={{ animationDelay: '10s' }} />
        {/* Dot grid overlay */}
        <div className="absolute inset-0" style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.03) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }} />
      </div>

      {/* Nav */}
      <nav className="relative z-10 border-b border-dark-800/30 backdrop-blur-2xl bg-dark-950/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="relative w-9 h-9 bg-gradient-to-br from-brand-400 to-brand-600 rounded-xl flex items-center justify-center shadow-glow-sm group-hover:shadow-glow-brand transition-all duration-500 group-hover:scale-110">
                <HiOutlineLink className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-display font-bold text-white">Hook Relay</span>
            </Link>
            <div className="flex items-center gap-3">
              {isAuthenticated ? (
                <Link to="/dashboard" className="btn-primary text-sm flex items-center gap-1.5">
                  Dashboard <HiOutlineArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <>
                  <Link to="/login" className="btn-ghost text-sm">Sign In</Link>
                  <Link to="/register" className="btn-primary text-sm">Get Started</Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 pt-24 sm:pt-40 pb-20 sm:pb-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="animate-slide-up">
            <div className="inline-flex items-center gap-2.5 bg-brand-500/[0.08] border border-brand-500/20 rounded-full px-5 py-2 mb-8 backdrop-blur-sm">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-brand-500" />
              </span>
              <span className="text-brand-300 text-sm font-medium font-display tracking-wide">Developer Webhook Toolkit</span>
            </div>
          </div>

          <h1 className="animate-slide-up-delay text-5xl sm:text-6xl lg:text-8xl font-extrabold font-display text-white leading-[1.05] tracking-tight">
            Catch, Inspect &<br className="hidden sm:block" /> Debug{' '}
            <span className="text-shimmer">Webhooks</span>
          </h1>

          <p className="animate-slide-up-delay-2 mt-8 text-lg sm:text-xl text-dark-300 max-w-3xl mx-auto leading-relaxed">
            Generate secure webhook endpoints, verify signatures with HMAC-SHA256,
            and inspect every payload in a beautiful developer dashboard.
          </p>

          <div className="animate-slide-up-delay-2 mt-12 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/register" className="btn-primary text-base px-8 py-3.5 flex items-center gap-2 shadow-glow-brand group">
              Start For Free
              <HiOutlineArrowRight className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" />
            </Link>
            <Link to="/login" className="btn-secondary text-base px-8 py-3.5">
              Sign In
            </Link>
          </div>

          {/* Live feed terminal + stats */}
          <div className="mt-24 max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-5 gap-6">
            {/* Terminal */}
            <div className="lg:col-span-3 animate-scale-in">
              <div className="glass-card overflow-hidden border-glow-animated">
                <div className="flex items-center gap-2 px-4 py-3 border-b border-dark-700/30 bg-dark-900/50">
                  <div className="w-3 h-3 rounded-full bg-red-500/70" />
                  <div className="w-3 h-3 rounded-full bg-amber-500/70" />
                  <div className="w-3 h-3 rounded-full bg-emerald-500/70" />
                  <span className="ml-2 text-xs text-dark-400 font-mono">webhook-test.sh</span>
                </div>
                <div className="p-6 text-left font-mono text-sm leading-relaxed">
                  <p className="text-dark-500">&#47;&#47; Send a webhook with signature</p>
                  <p className="mt-1">
                    <span className="text-brand-400">curl</span>
                    <span className="text-gray-300"> -X POST \</span>
                  </p>
                  <p className="pl-4 text-accent-400">https://hookrelay.in/wh/&#123;id&#125;/ \</p>
                  <p className="pl-4">
                    <span className="text-brand-300">-H</span>
                    <span className="text-gray-400"> "X-Webhook-Signature: sha256=..." \</span>
                  </p>
                  <p className="pl-4">
                    <span className="text-brand-300">-d</span>
                    <span className="text-gray-400"> '&#123;"event": "payment.success"&#125;'</span>
                  </p>
                  <div className="mt-4 pt-3 border-t border-dark-700/20">
                    <p className="text-dark-500">&#47;&#47; Response</p>
                    <p className="text-emerald-400 mt-1">
                      &#123;"status": "received", "signature_valid": true&#125;
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Live feed sidebar */}
            <div className="lg:col-span-2 animate-scale-in">
              <div className="glass-card overflow-hidden h-full border-glow">
                <div className="flex items-center gap-2 px-4 py-3 border-b border-dark-700/30 bg-dark-900/50">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                  </span>
                  <span className="text-xs text-dark-300 font-display font-medium">Live Feed</span>
                </div>
                <div className="p-4 space-y-2">
                  {liveFeed.map((item, i) => (
                    <div
                      key={i}
                      className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-mono transition-all duration-700 ${
                        i === feedIndex
                          ? 'bg-brand-500/[0.08] border border-brand-500/20 scale-[1.02]'
                          : 'bg-dark-800/20 border border-transparent'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className={`w-1.5 h-1.5 rounded-full ${item.status === 200 ? 'bg-emerald-400' : 'bg-red-400'}`} />
                        <span className="text-dark-200">{item.method}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-dark-400">{item.from}</span>
                        <span className={item.status === 200 ? 'text-emerald-400' : 'text-red-400'}>{item.status}</span>
                        <span className="text-dark-500">{item.time}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <section className="relative z-10 py-12 border-y border-dark-800/20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { label: 'Requests Processed', value: '2.4M+', icon: HiOutlineGlobeAlt },
              { label: 'Active Endpoints', value: '12K+', icon: HiOutlineBolt },
              { label: 'Avg Latency', value: '<10ms', icon: HiOutlineClock },
              { label: 'Uptime', value: '99.9%', icon: HiOutlineShieldCheck },
            ].map((stat) => (
              <div key={stat.label} className="group">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <stat.icon className="w-4 h-4 text-dark-400 group-hover:text-brand-400 transition-colors duration-300" />
                  <p className="text-2xl sm:text-3xl font-bold font-display text-white">{stat.value}</p>
                </div>
                <p className="text-dark-400 text-sm">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="relative z-10 py-24 sm:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-3xl sm:text-5xl font-bold font-display text-white tracking-tight">
              Everything you need to<br className="hidden sm:block" /> debug webhooks
            </h2>
            <p className="mt-5 text-dark-300 text-lg max-w-2xl mx-auto">
              A complete toolkit for receiving, verifying, and inspecting webhook events from any service.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((feature) => (
              <div
                key={feature.title}
                className={`group card highlight-card border-dark-700/30 ${feature.border} ${feature.glow} p-7 transition-all duration-500 hover:-translate-y-1`}
              >
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-5 ${feature.iconBg} transition-transform duration-500 group-hover:scale-110`}>
                  <feature.icon className={`w-6 h-6 ${feature.iconColor}`} />
                </div>
                <h3 className="text-lg font-semibold font-display text-white mb-2 group-hover:text-brand-400 transition-colors duration-300">{feature.title}</h3>
                <p className="text-dark-300 text-sm leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 py-24 sm:py-32">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="glass-card p-12 sm:p-20 border-glow-animated relative overflow-hidden noise-overlay">
            <div className="absolute inset-0 bg-gradient-glow pointer-events-none" />
            <div className="relative z-10">
              <h2 className="text-3xl sm:text-5xl font-bold font-display text-white mb-5 tracking-tight">
                Ready to debug smarter?
              </h2>
              <p className="text-dark-300 text-lg mb-10 max-w-xl mx-auto">
                Create your first webhook endpoint in under 30 seconds.
                No credit card required.
              </p>
              <Link to="/register" className="btn-primary text-base px-10 py-4 inline-flex items-center gap-2 shadow-glow-brand group">
                Get Started Free
                <HiOutlineArrowRight className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-dark-800/30 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 bg-gradient-to-br from-brand-400 to-brand-600 rounded-lg flex items-center justify-center">
                <HiOutlineLink className="w-4 h-4 text-white" />
              </div>
              <span className="font-display font-semibold text-white">Hook Relay</span>
            </div>
            <p className="text-sm text-dark-400">
              &copy; {new Date().getFullYear()} Hook Relay. Built for developers, by developers.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
