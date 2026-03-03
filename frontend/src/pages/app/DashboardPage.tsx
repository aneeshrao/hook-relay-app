import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../lib/api';
import { formatRelative } from '../../lib/utils';
import type { Webhook, WebhookLog } from '../../types';
import {
  HiOutlineBolt,
  HiOutlineCheckCircle,
  HiOutlineXCircle,
  HiOutlineArrowTrendingUp,
  HiOutlinePlus,
  HiOutlineSignal,
  HiOutlineShieldCheck,
  HiOutlineArrowRight,
} from 'react-icons/hi2';

export default function DashboardPage() {
  const { user } = useAuth();
  const [webhooks, setWebhooks] = useState<Webhook[]>([]);
  const [recentLogs, setRecentLogs] = useState<WebhookLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    try {
      const [webhooksRes] = await Promise.all([
        api.get('/api/webhooks/'),
      ]);
      const webhookList = webhooksRes.data.data || webhooksRes.data.results || [];
      setWebhooks(webhookList);

      if (webhookList.length > 0) {
        try {
          const logsRes = await api.get(`/api/webhooks/${webhookList[0].id}/logs/?page_size=5`);
          setRecentLogs(logsRes.data.results || logsRes.data.data || []);
        } catch {
          // Logs might not exist yet
        }
      }
    } catch {
      // Handle error silently
    } finally {
      setLoading(false);
    }
  }

  const totalRequests = webhooks.reduce((sum, w) => sum + (w.total_requests || 0), 0);
  const successfulRequests = webhooks.reduce((sum, w) => sum + (w.successful_requests || 0), 0);
  const failedRequests = webhooks.reduce((sum, w) => sum + (w.failed_requests || 0), 0);
  const activeWebhooks = webhooks.filter((w) => w.status === 'active').length;

  const stats = [
    {
      name: 'Total Webhooks',
      value: webhooks.length,
      icon: HiOutlineBolt,
      iconColor: 'text-brand-400',
      accentColor: '#f59e0b',
      trend: `${activeWebhooks} active`,
      trendColor: 'text-emerald-400',
    },
    {
      name: 'Total Requests',
      value: totalRequests,
      icon: HiOutlineSignal,
      iconColor: 'text-accent-400',
      accentColor: '#06b6d4',
      trend: 'All time',
      trendColor: 'text-dark-400',
    },
    {
      name: 'Verified',
      value: successfulRequests,
      icon: HiOutlineShieldCheck,
      iconColor: 'text-emerald-400',
      accentColor: '#34d399',
      trend: totalRequests > 0 ? `${Math.round((successfulRequests / totalRequests) * 100)}%` : '—',
      trendColor: 'text-emerald-400',
    },
    {
      name: 'Failed',
      value: failedRequests,
      icon: HiOutlineXCircle,
      iconColor: 'text-red-400',
      accentColor: '#f87171',
      trend: totalRequests > 0 ? `${Math.round((failedRequests / totalRequests) * 100)}%` : '—',
      trendColor: 'text-red-400',
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="relative">
          <div className="w-12 h-12 border-2 border-brand-500/20 border-t-brand-500 rounded-full animate-spin" />
          <div className="absolute inset-0 w-12 h-12 border-2 border-transparent border-b-accent-500/30 rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }} />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-display text-white tracking-tight">
            Welcome back, <span className="text-shimmer">{user?.name?.split(' ')[0]}</span>
          </h1>
          <p className="text-dark-400 text-sm mt-2">
            Here's what's happening with your webhooks
          </p>
        </div>
        <Link to="/webhooks/create" className="btn-primary flex items-center gap-2 w-fit group">
          <HiOutlinePlus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-300" />
          New Webhook
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div
            key={stat.name}
            className="stat-card group"
            style={{ '--stat-accent': `linear-gradient(90deg, ${stat.accentColor}, transparent)` } as React.CSSProperties}
          >
            <div className="flex items-start justify-between mb-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center bg-dark-800/60 group-hover:scale-110 transition-transform duration-300`}>
                <stat.icon className={`w-5 h-5 ${stat.iconColor}`} />
              </div>
              <span className={`text-xs font-mono ${stat.trendColor}`}>{stat.trend}</span>
            </div>
            <p className="text-3xl font-bold font-display text-white animate-ticker">{stat.value}</p>
            <p className="text-sm text-dark-400 mt-1">{stat.name}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Webhooks */}
        <div className="card highlight-card">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-semibold font-display text-white flex items-center gap-2">
              Your Webhooks
              {webhooks.length > 0 && (
                <span className="text-xs font-mono text-dark-400 bg-dark-800/60 px-2 py-0.5 rounded-md">{webhooks.length}</span>
              )}
            </h2>
            <Link to="/webhooks" className="text-sm text-brand-400 hover:text-brand-300 transition-colors flex items-center gap-1 group">
              View all
              <HiOutlineArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
          {webhooks.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-brand-500/10 flex items-center justify-center border border-brand-500/10">
                <HiOutlineBolt className="w-8 h-8 text-brand-400" />
              </div>
              <p className="text-dark-300 mb-2 font-display font-medium">No webhooks yet</p>
              <p className="text-dark-400 text-sm mb-5">Create your first one to get started!</p>
              <Link to="/webhooks/create" className="btn-primary text-sm inline-flex items-center gap-2 group">
                <HiOutlinePlus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-300" />
                Create Webhook
              </Link>
            </div>
          ) : (
            <div className="space-y-1.5">
              {webhooks.slice(0, 5).map((webhook, i) => (
                <Link
                  key={webhook.id}
                  to={`/webhooks/${webhook.id}`}
                  className="flex items-center justify-between p-3 rounded-xl bg-dark-800/20 hover:bg-dark-800/50 border border-transparent hover:border-dark-700/30 transition-all duration-300 group"
                  style={{ animationDelay: `${i * 50}ms` }}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative">
                      <div className={`w-2.5 h-2.5 rounded-full ${webhook.status === 'active' ? 'bg-emerald-400' : 'bg-dark-500'}`} />
                      {webhook.status === 'active' && (
                        <div className="absolute inset-0 w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping opacity-40" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white truncate group-hover:text-brand-400 transition-colors duration-300">
                        {webhook.name}
                      </p>
                      <p className="text-xs text-dark-400">{webhook.total_requests} requests</p>
                    </div>
                  </div>
                  <HiOutlineArrowRight className="w-4 h-4 text-dark-600 group-hover:text-dark-300 group-hover:translate-x-0.5 transition-all duration-300" />
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div className="card highlight-card">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-semibold font-display text-white flex items-center gap-2">
              Recent Activity
              {recentLogs.length > 0 && (
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-accent-400" />
                </span>
              )}
            </h2>
          </div>
          {recentLogs.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-accent-500/10 flex items-center justify-center border border-accent-500/10">
                <HiOutlineArrowTrendingUp className="w-8 h-8 text-accent-400" />
              </div>
              <p className="text-dark-300 mb-1 font-display font-medium">No requests yet</p>
              <p className="text-dark-400 text-sm">Send a POST request to one of your webhook URLs.</p>
            </div>
          ) : (
            <div className="space-y-1.5">
              {recentLogs.map((log, i) => (
                <Link
                  key={log.id}
                  to={`/logs/${log.id}`}
                  className="flex items-center justify-between p-3 rounded-xl bg-dark-800/20 hover:bg-dark-800/50 border border-transparent hover:border-dark-700/30 transition-all duration-300 group"
                >
                  <div className="flex items-center gap-3">
                    {log.signature_valid ? (
                      <HiOutlineCheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                    ) : (
                      <HiOutlineXCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
                    )}
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-white font-mono">{log.method}</span>
                        <span className={`text-xs px-1.5 py-0.5 rounded ${log.signature_valid ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                          {log.response_status || (log.signature_valid ? '200' : '401')}
                        </span>
                      </div>
                      <p className="text-xs text-dark-400">{log.ip_address}</p>
                    </div>
                  </div>
                  <span className="text-xs text-dark-500 font-mono">{formatRelative(log.created_at)}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
