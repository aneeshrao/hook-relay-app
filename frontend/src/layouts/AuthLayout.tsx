import { Outlet, Link } from 'react-router-dom';
import { HiOutlineLink } from 'react-icons/hi2';

export default function AuthLayout() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-dark-950 px-4">
      {/* Dynamic ambient background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-brand-500/[0.06] rounded-full blur-[120px] animate-morph" />
        <div className="absolute -bottom-40 -left-40 w-[400px] h-[400px] bg-accent-500/[0.04] rounded-full blur-[120px] animate-morph-delay" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-brand-500/[0.02] rounded-full blur-[100px] animate-float-slow" />
        {/* Dot grid */}
        <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:32px_32px]" />
      </div>

      <div className="w-full max-w-md relative z-10 animate-slide-up">
        {/* Logo */}
        <Link to="/" className="flex items-center justify-center gap-2.5 mb-8 group">
          <div className="w-11 h-11 bg-gradient-to-br from-brand-500 to-brand-600 rounded-xl flex items-center justify-center shadow-glow-sm group-hover:shadow-glow-brand group-hover:scale-110 transition-all duration-500">
            <HiOutlineLink className="w-5 h-5 text-white" />
          </div>
          <span className="text-2xl font-display font-bold text-white">Hook Relay</span>
        </Link>

        {/* Form Card */}
        <div className="glass-card p-8 border-glow noise-overlay">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
