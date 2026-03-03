import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../lib/api';
import { formatDate, copyToClipboard } from '../../lib/utils';
import type { Webhook } from '../../types';
import toast from 'react-hot-toast';
import {
  HiOutlineArrowLeft,
  HiOutlineClipboard,
  HiOutlineArrowPath,
  HiOutlineTrash,
  HiOutlineEye,
  HiOutlineEyeSlash,
  HiOutlineDocumentText,
  HiOutlineCheckCircle,
  HiOutlineXCircle,
  HiOutlineBolt,
  HiOutlineArrowRight,
} from 'react-icons/hi2';

export default function WebhookDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [webhook, setWebhook] = useState<Webhook | null>(null);
  const [loading, setLoading] = useState(true);
  const [showSecret, setShowSecret] = useState(false);
  const [rotating, setRotating] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    fetchWebhook();
  }, [id]);

  async function fetchWebhook() {
    try {
      const { data } = await api.get(`/api/webhooks/${id}/`);
      setWebhook(data.data);
    } catch {
      toast.error('Webhook not found');
      navigate('/webhooks');
    } finally {
      setLoading(false);
    }
  }

  async function handleRotateSecret() {
    if (!confirm('Are you sure? This will invalidate the current secret.')) return;
    setRotating(true);
    try {
      const { data } = await api.post(`/api/webhooks/${id}/rotate-secret/`);
      setWebhook((prev) => prev ? { ...prev, secret: data.data.secret } : null);
      toast.success('Secret rotated successfully');
    } catch {
      toast.error('Failed to rotate secret');
    } finally {
      setRotating(false);
    }
  }

  async function handleToggleStatus() {
    setToggling(true);
    const newStatus = webhook?.status === 'active' ? 'inactive' : 'active';
    try {
      await api.patch(`/api/webhooks/${id}/`, { status: newStatus });
      setWebhook((prev) => prev ? { ...prev, status: newStatus } : null);
      toast.success(`Webhook ${newStatus === 'active' ? 'activated' : 'deactivated'}`);
    } catch {
      toast.error('Failed to update webhook');
    } finally {
      setToggling(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await api.delete(`/api/webhooks/${id}/`);
      toast.success('Webhook deleted');
      navigate('/webhooks');
    } catch {
      toast.error('Failed to delete webhook');
    } finally {
      setDeleting(false);
    }
  }

  const handleCopy = (text: string, label: string) => {
    copyToClipboard(text);
    setCopied(label);
    toast.success(`${label} copied!`);
    setTimeout(() => setCopied(null), 2000);
  };

  if (loading || !webhook) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="relative">
          <div className="w-12 h-12 border-2 border-brand-500/20 border-t-brand-500 rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl animate-fade-in">
      <button
        onClick={() => navigate('/webhooks')}
        className="flex items-center gap-2 text-dark-400 hover:text-white text-sm transition-all duration-300 group"
      >
        <HiOutlineArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
        Back to Webhooks
      </button>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className={`w-3 h-3 rounded-full ${webhook.status === 'active' ? 'bg-emerald-400' : 'bg-dark-500'}`} />
            {webhook.status === 'active' && (
              <div className="absolute inset-0 w-3 h-3 rounded-full bg-emerald-400 animate-ping opacity-40" />
            )}
          </div>
          <h1 className="text-2xl font-bold font-display text-white tracking-tight">{webhook.name}</h1>
          <span className={webhook.status === 'active' ? 'badge-success' : 'badge-danger'}>
            {webhook.status}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Link to={`/webhooks/${id}/logs`} className="btn-secondary text-sm flex items-center gap-1.5 group">
            <HiOutlineDocumentText className="w-4 h-4" />
            View Logs
            <HiOutlineArrowRight className="w-3.5 h-3.5 opacity-0 -ml-1 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300" />
          </Link>
          <button
            onClick={handleToggleStatus}
            disabled={toggling}
            className="btn-secondary text-sm"
          >
            {webhook.status === 'active' ? 'Disable' : 'Enable'}
          </button>
        </div>
      </div>

      {webhook.description && (
        <p className="text-dark-400">{webhook.description}</p>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { icon: HiOutlineBolt, iconColor: 'text-brand-400', accentColor: '#f59e0b', value: webhook.total_requests, label: 'Total Requests', valueColor: 'text-white' },
          { icon: HiOutlineCheckCircle, iconColor: 'text-emerald-400', accentColor: '#34d399', value: webhook.successful_requests, label: 'Verified', valueColor: 'text-emerald-400' },
          { icon: HiOutlineXCircle, iconColor: 'text-red-400', accentColor: '#f87171', value: webhook.failed_requests, label: 'Failed', valueColor: 'text-red-400' },
        ].map((stat) => (
          <div
            key={stat.label}
            className="stat-card"
            style={{ '--stat-accent': `linear-gradient(90deg, ${stat.accentColor}, transparent)` } as React.CSSProperties}
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-dark-800/60 rounded-xl flex items-center justify-center">
                <stat.icon className={`w-5 h-5 ${stat.iconColor}`} />
              </div>
              <div>
                <p className={`text-xl font-bold font-display ${stat.valueColor}`}>{stat.value}</p>
                <p className="text-xs text-dark-400">{stat.label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Webhook URL */}
      <div className="card highlight-card">
        <h2 className="text-sm font-medium font-display text-dark-300 mb-3">Webhook URL</h2>
        <div className="flex items-center gap-2">
          <code className="flex-1 bg-dark-800/50 border border-dark-700/20 rounded-xl px-4 py-3 text-sm text-accent-400 font-mono truncate">
            {webhook.webhook_url}
          </code>
          <button
            onClick={() => handleCopy(webhook.webhook_url, 'URL')}
            className="btn-secondary flex-shrink-0 hover:scale-105 transition-transform"
            title="Copy URL"
          >
            {copied === 'URL' ? <HiOutlineCheckCircle className="w-4 h-4 text-emerald-400" /> : <HiOutlineClipboard className="w-4 h-4" />}
          </button>
        </div>
        <p className="text-xs text-dark-500 mt-2">
          Send POST requests to this URL. Include the <code className="text-dark-300 bg-dark-800/50 px-1.5 py-0.5 rounded">X-Webhook-Signature</code> header for verification.
        </p>
      </div>

      {/* Secret */}
      <div className="card highlight-card">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-medium font-display text-dark-300">Webhook Secret</h2>
          <button
            onClick={handleRotateSecret}
            disabled={rotating}
            className="text-sm text-brand-400 hover:text-brand-300 flex items-center gap-1 transition-colors duration-300 group"
          >
            <HiOutlineArrowPath className={`w-4 h-4 ${rotating ? 'animate-spin' : 'group-hover:rotate-180 transition-transform duration-500'}`} />
            Rotate Secret
          </button>
        </div>
        <div className="flex items-center gap-2">
          <code className="flex-1 bg-dark-800/50 border border-dark-700/20 rounded-xl px-4 py-3 text-sm text-dark-200 font-mono truncate">
            {showSecret ? webhook.secret : '••••••••••••••••••••••••••••••••'}
          </code>
          <button
            onClick={() => setShowSecret(!showSecret)}
            className="btn-secondary flex-shrink-0 hover:scale-105 transition-transform"
            title={showSecret ? 'Hide' : 'Show'}
          >
            {showSecret ? <HiOutlineEyeSlash className="w-4 h-4" /> : <HiOutlineEye className="w-4 h-4" />}
          </button>
          <button
            onClick={() => handleCopy(webhook.secret, 'Secret')}
            className="btn-secondary flex-shrink-0 hover:scale-105 transition-transform"
            title="Copy Secret"
          >
            {copied === 'Secret' ? <HiOutlineCheckCircle className="w-4 h-4 text-emerald-400" /> : <HiOutlineClipboard className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Metadata */}
      <div className="card">
        <h2 className="text-sm font-medium font-display text-dark-300 mb-3">Details</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-dark-500 mb-0.5">Webhook ID</p>
            <p className="text-dark-200 font-mono text-xs">{webhook.id}</p>
          </div>
          <div>
            <p className="text-dark-500 mb-0.5">Created</p>
            <p className="text-dark-200">{formatDate(webhook.created_at)}</p>
          </div>
          <div>
            <p className="text-dark-500 mb-0.5">Last Updated</p>
            <p className="text-dark-200">{formatDate(webhook.updated_at)}</p>
          </div>
          <div>
            <p className="text-dark-500 mb-0.5">Status</p>
            <p className={webhook.status === 'active' ? 'text-emerald-400' : 'text-red-400'}>{webhook.status}</p>
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="card border-red-500/10 bg-red-500/[0.02] hover:border-red-500/20 transition-colors duration-300">
        <h2 className="text-sm font-medium font-display text-red-400 mb-3">Danger Zone</h2>
        {!confirmDelete ? (
          <button
            onClick={() => setConfirmDelete(true)}
            className="btn-danger text-sm flex items-center gap-2 group"
          >
            <HiOutlineTrash className="w-4 h-4 group-hover:scale-110 transition-transform duration-300" />
            Delete Webhook
          </button>
        ) : (
          <div className="flex items-center gap-3 animate-slide-up">
            <p className="text-sm text-dark-300">Are you sure? This cannot be undone.</p>
            <button onClick={handleDelete} disabled={deleting} className="btn-danger text-sm">
              {deleting ? 'Deleting...' : 'Yes, Delete'}
            </button>
            <button onClick={() => setConfirmDelete(false)} className="btn-secondary text-sm">
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
