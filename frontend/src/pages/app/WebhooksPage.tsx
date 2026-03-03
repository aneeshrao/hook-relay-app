import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../lib/api';
import { formatRelative, copyToClipboard } from '../../lib/utils';
import type { Webhook } from '../../types';
import toast from 'react-hot-toast';
import {
  HiOutlineBolt,
  HiOutlinePlus,
  HiOutlineClipboard,
  HiOutlineEye,
  HiOutlineArrowRight,
  HiOutlineCheckCircle,
} from 'react-icons/hi2';

export default function WebhooksPage() {
  const [webhooks, setWebhooks] = useState<Webhook[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    fetchWebhooks();
  }, []);

  async function fetchWebhooks() {
    try {
      const { data } = await api.get('/api/webhooks/');
      setWebhooks(data.data || data.results || []);
    } catch {
      toast.error('Failed to load webhooks');
    } finally {
      setLoading(false);
    }
  }

  const handleCopyUrl = async (webhook: Webhook) => {
    await copyToClipboard(webhook.webhook_url);
    setCopiedId(webhook.id);
    toast.success('URL copied to clipboard');
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="relative">
          <div className="w-12 h-12 border-2 border-brand-500/20 border-t-brand-500 rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-display text-white tracking-tight">Webhooks</h1>
          <p className="text-dark-400 text-sm mt-1">Manage your webhook endpoints</p>
        </div>
        <Link to="/webhooks/create" className="btn-primary flex items-center gap-2 group">
          <HiOutlinePlus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-300" />
          New Webhook
        </Link>
      </div>

      {webhooks.length === 0 ? (
        <div className="card text-center py-20 border-glow">
          <div className="w-20 h-20 mx-auto mb-5 rounded-2xl bg-brand-500/10 flex items-center justify-center border border-brand-500/10 animate-float">
            <HiOutlineBolt className="w-10 h-10 text-brand-400" />
          </div>
          <h3 className="text-xl font-semibold font-display text-white mb-2">No webhooks yet</h3>
          <p className="text-dark-400 mb-8 max-w-sm mx-auto">
            Create your first webhook endpoint to start receiving and inspecting requests.
          </p>
          <Link to="/webhooks/create" className="btn-primary inline-flex items-center gap-2 group">
            <HiOutlinePlus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-300" />
            Create Your First Webhook
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {webhooks.map((webhook, i) => (
            <div
              key={webhook.id}
              className="card highlight-card group hover:border-dark-600/50"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="relative">
                      <div className={`w-2.5 h-2.5 rounded-full ${webhook.status === 'active' ? 'bg-emerald-400' : 'bg-dark-500'}`} />
                      {webhook.status === 'active' && (
                        <div className="absolute inset-0 w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping opacity-40" />
                      )}
                    </div>
                    <Link
                      to={`/webhooks/${webhook.id}`}
                      className="text-lg font-semibold font-display text-white hover:text-brand-400 transition-colors duration-300 truncate"
                    >
                      {webhook.name}
                    </Link>
                    <span className={webhook.status === 'active' ? 'badge-success' : 'badge-danger'}>
                      {webhook.status}
                    </span>
                  </div>

                  {webhook.description && (
                    <p className="text-sm text-dark-400 mb-3">{webhook.description}</p>
                  )}

                  <div className="flex items-center gap-2">
                    <code className="text-xs text-dark-300 bg-dark-800/60 px-3 py-1.5 rounded-lg font-mono truncate max-w-md border border-dark-700/20 group-hover:border-dark-700/40 transition-colors">
                      {webhook.webhook_url}
                    </code>
                    <button
                      onClick={() => handleCopyUrl(webhook)}
                      className="text-dark-400 hover:text-brand-400 transition-all duration-300 flex-shrink-0 hover:scale-110"
                      title="Copy URL"
                    >
                      {copiedId === webhook.id ? (
                        <HiOutlineCheckCircle className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <HiOutlineClipboard className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-5 text-sm">
                  <div className="text-center group/stat">
                    <p className="text-white font-semibold font-display text-lg">{webhook.total_requests}</p>
                    <p className="text-dark-500 text-xs">Requests</p>
                  </div>
                  <div className="w-px h-8 bg-dark-700/30" />
                  <div className="text-center">
                    <p className="text-emerald-400 font-semibold font-display text-lg">{webhook.successful_requests}</p>
                    <p className="text-dark-500 text-xs">Verified</p>
                  </div>
                  <div className="w-px h-8 bg-dark-700/30" />
                  <div className="text-center">
                    <p className="text-red-400 font-semibold font-display text-lg">{webhook.failed_requests}</p>
                    <p className="text-dark-500 text-xs">Failed</p>
                  </div>
                  <Link
                    to={`/webhooks/${webhook.id}`}
                    className="btn-secondary text-sm flex items-center gap-1.5 group/btn"
                  >
                    <HiOutlineEye className="w-4 h-4" />
                    View
                    <HiOutlineArrowRight className="w-3.5 h-3.5 opacity-0 -ml-1 group-hover/btn:opacity-100 group-hover/btn:ml-0 transition-all duration-300" />
                  </Link>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-dark-700/20">
                <span className="text-xs text-dark-500 font-mono">Created {formatRelative(webhook.created_at)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
