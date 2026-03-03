import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import { formatDate, formatRelative } from '../../lib/utils';
import type { WebhookLog, Webhook } from '../../types';
import toast from 'react-hot-toast';
import {
  HiOutlineArrowLeft,
  HiOutlineCheckCircle,
  HiOutlineXCircle,
  HiOutlineFunnel,
  HiOutlineArrowRight,
} from 'react-icons/hi2';

export default function WebhookLogsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [logs, setLogs] = useState<WebhookLog[]>([]);
  const [webhook, setWebhook] = useState<Webhook | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'valid' | 'invalid'>('all');
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(false);

  useEffect(() => {
    fetchWebhook();
  }, [id]);

  useEffect(() => {
    fetchLogs();
  }, [id, filter, page]);

  async function fetchWebhook() {
    try {
      const { data } = await api.get(`/api/webhooks/${id}/`);
      setWebhook(data.data);
    } catch {
      navigate('/webhooks');
    }
  }

  async function fetchLogs() {
    try {
      let url = `/api/webhooks/${id}/logs/?page=${page}&page_size=20`;
      if (filter === 'valid') url += '&signature_valid=true';
      if (filter === 'invalid') url += '&signature_valid=false';

      const { data } = await api.get(url);
      setLogs(data.results || data.data || []);
      setHasNext(!!data.next);
    } catch {
      toast.error('Failed to load logs');
    } finally {
      setLoading(false);
    }
  }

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
      <button
        onClick={() => navigate(`/webhooks/${id}`)}
        className="flex items-center gap-2 text-dark-400 hover:text-white text-sm transition-all duration-300 group"
      >
        <HiOutlineArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
        Back to {webhook?.name || 'Webhook'}
      </button>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display text-white tracking-tight">Request Logs</h1>
          <p className="text-dark-400 text-sm mt-1">{webhook?.name}</p>
        </div>

        {/* Filter */}
        <div className="flex items-center gap-1 bg-dark-900/60 border border-dark-700/20 rounded-xl p-1 backdrop-blur-sm">
          <HiOutlineFunnel className="w-4 h-4 text-dark-500 ml-2" />
          {(['all', 'valid', 'invalid'] as const).map((f) => (
            <button
              key={f}
              onClick={() => { setFilter(f); setPage(1); }}
              className={`text-sm px-3.5 py-1.5 rounded-lg transition-all duration-300 font-medium ${
                filter === f
                  ? 'bg-brand-500/15 text-brand-400 shadow-sm'
                  : 'text-dark-400 hover:text-white'
              }`}
            >
              {f === 'all' ? 'All' : f === 'valid' ? 'Verified' : 'Failed'}
            </button>
          ))}
        </div>
      </div>

      {logs.length === 0 ? (
        <div className="card text-center py-16 border-glow">
          <p className="text-dark-300 font-display font-medium">No logs found{filter !== 'all' ? ' with this filter' : ''}.</p>
          <p className="text-dark-500 text-sm mt-1">
            Send a POST request to your webhook URL to see logs here.
          </p>
        </div>
      ) : (
        <>
          <div className="card overflow-hidden !p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-dark-700/20 bg-dark-900/40">
                    <th className="text-left text-xs font-medium font-display text-dark-500 uppercase tracking-wider px-4 py-3">Status</th>
                    <th className="text-left text-xs font-medium font-display text-dark-500 uppercase tracking-wider px-4 py-3">Method</th>
                    <th className="text-left text-xs font-medium font-display text-dark-500 uppercase tracking-wider px-4 py-3">Signature</th>
                    <th className="text-left text-xs font-medium font-display text-dark-500 uppercase tracking-wider px-4 py-3">IP Address</th>
                    <th className="text-left text-xs font-medium font-display text-dark-500 uppercase tracking-wider px-4 py-3">Time</th>
                    <th className="text-left text-xs font-medium font-display text-dark-500 uppercase tracking-wider px-4 py-3"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dark-700/10">
                  {logs.map((log) => (
                    <tr
                      key={log.id}
                      onClick={() => navigate(`/logs/${log.id}`)}
                      className="hover:bg-dark-800/30 cursor-pointer transition-all duration-200 group"
                    >
                      <td className="px-4 py-3.5">
                        <span className={`badge ${log.response_status === 200 ? 'badge-success' : 'badge-warning'}`}>
                          {log.response_status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="text-sm font-mono text-dark-200">{log.method}</span>
                      </td>
                      <td className="px-4 py-3.5">
                        {log.signature_valid ? (
                          <span className="flex items-center gap-1.5 text-emerald-400 text-sm">
                            <HiOutlineCheckCircle className="w-4 h-4" />
                            Valid
                          </span>
                        ) : (
                          <span className="flex items-center gap-1.5 text-red-400 text-sm">
                            <HiOutlineXCircle className="w-4 h-4" />
                            Invalid
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="text-sm text-dark-400 font-mono">{log.ip_address || '—'}</span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="text-sm text-dark-400" title={formatDate(log.created_at)}>
                          {formatRelative(log.created_at)}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <HiOutlineArrowRight className="w-4 h-4 text-dark-600 group-hover:text-dark-300 group-hover:translate-x-0.5 transition-all duration-300" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="btn-secondary text-sm disabled:opacity-30"
            >
              Previous
            </button>
            <span className="text-sm text-dark-400 font-mono">Page {page}</span>
            <button
              onClick={() => setPage((p) => p + 1)}
              disabled={!hasNext}
              className="btn-secondary text-sm disabled:opacity-30"
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}
