import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  HiOutlineLink,
  HiOutlineHome,
  HiOutlineBolt,
  HiOutlineUser,
  HiOutlineArrowRightOnRectangle,
  HiOutlinePlus,
  HiOutlineBars3,
  HiOutlineXMark,
} from 'react-icons/hi2';
import { useState } from 'react';
import { classNames } from '../lib/utils';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: HiOutlineHome },
  { name: 'Webhooks', href: '/webhooks', icon: HiOutlineBolt },
  { name: 'Profile', href: '/profile', icon: HiOutlineUser },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-dark-950 flex">
      {/* Animated ambient background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-1/4 w-[500px] h-[300px] bg-brand-500/[0.03] rounded-full blur-[120px] animate-morph" />
        <div className="absolute bottom-0 left-1/3 w-[400px] h-[300px] bg-accent-500/[0.02] rounded-full blur-[100px] animate-morph-delay" />
        <div className="absolute inset-0" style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.015) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }} />
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <div className="fixed inset-y-0 left-0 w-72 bg-dark-900/95 backdrop-blur-xl border-r border-dark-700/30 p-5 z-50 animate-slide-up">
            <SidebarContent
              user={user}
              location={location}
              onLogout={handleLogout}
              onClose={() => setSidebarOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-[270px] lg:fixed lg:inset-y-0 bg-dark-900/50 backdrop-blur-xl border-r border-dark-700/20 p-5">
        <SidebarContent user={user} location={location} onLogout={handleLogout} />
      </aside>

      {/* Main content */}
      <div className="flex-1 lg:pl-[270px]">
        {/* Mobile top bar */}
        <div className="lg:hidden sticky top-0 z-30 bg-dark-900/60 backdrop-blur-xl border-b border-dark-700/30 px-4 py-3 flex items-center justify-between">
          <button onClick={() => setSidebarOpen(true)} className="text-dark-300 hover:text-white transition-colors">
            <HiOutlineBars3 className="w-6 h-6" />
          </button>
          <Link to="/dashboard" className="flex items-center gap-2">
            <div className="w-7 h-7 bg-gradient-to-br from-brand-400 to-brand-600 rounded-lg flex items-center justify-center shadow-glow-sm">
              <HiOutlineLink className="w-4 h-4 text-white" />
            </div>
            <span className="font-display font-bold text-white">Hook Relay</span>
          </Link>
          <div className="w-6" />
        </div>

        <main className="relative z-10 p-4 sm:p-6 lg:p-8 page-enter">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function SidebarContent({
  user,
  location,
  onLogout,
  onClose,
}: {
  user: any;
  location: any;
  onLogout: () => void;
  onClose?: () => void;
}) {
  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center justify-between mb-8">
        <Link to="/dashboard" className="flex items-center gap-2.5 group">
          <div className="relative w-10 h-10 bg-gradient-to-br from-brand-400 to-brand-600 rounded-xl flex items-center justify-center shadow-glow-sm group-hover:shadow-glow-brand transition-all duration-500 group-hover:scale-105">
            <HiOutlineLink className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-display font-bold text-white">Hook Relay</span>
        </Link>
        {onClose && (
          <button onClick={onClose} className="lg:hidden text-dark-300 hover:text-white transition-colors">
            <HiOutlineXMark className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Create button */}
      <Link
        to="/webhooks/create"
        className="btn-primary flex items-center justify-center gap-2 mb-8 group"
        onClick={onClose}
      >
        <HiOutlinePlus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-300" />
        New Webhook
      </Link>

      {/* Navigation */}
      <nav className="flex-1 space-y-1">
        {navigation.map((item) => {
          const isActive = location.pathname === item.href || location.pathname.startsWith(item.href + '/');
          return (
            <Link
              key={item.name}
              to={item.href}
              onClick={onClose}
              className={classNames(
                'group flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300 relative',
                isActive
                  ? 'bg-brand-500/10 text-brand-400 border border-brand-500/15'
                  : 'text-dark-300 hover:text-white hover:bg-dark-800/40'
              )}
            >
              {isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-brand-500 rounded-r-full" />
              )}
              <item.icon className={classNames('w-5 h-5 transition-transform duration-300', isActive ? 'text-brand-400' : 'group-hover:scale-110')} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* User section */}
      <div className="border-t border-dark-700/20 pt-5 mt-4">
        <div className="flex items-center gap-3 mb-4 p-2 rounded-xl hover:bg-dark-800/30 transition-all duration-300 cursor-default">
          <div className="relative w-10 h-10 bg-gradient-to-br from-brand-500/20 to-accent-500/10 text-brand-400 rounded-xl flex items-center justify-center text-sm font-bold font-display border border-brand-500/10">
            {user?.name?.charAt(0)?.toUpperCase() || '?'}
            {/* Online indicator */}
            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-400 rounded-full border-2 border-dark-900" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{user?.name}</p>
            <p className="text-xs text-dark-400 truncate">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="flex items-center gap-2 text-dark-400 hover:text-red-400 text-sm px-4 py-2.5 rounded-xl hover:bg-red-500/5 w-full transition-all duration-300 group"
        >
          <HiOutlineArrowRightOnRectangle className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          Sign Out
        </button>
      </div>
    </div>
  );
}
