import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import { formatDate } from '../../lib/utils';
import type { WebhookLog } from '../../types';
import toast from 'react-hot-toast';
import {
  HiOutlineArrowLeft,
  HiOutlineCheckCircle,
  HiOutlineXCircle,
  HiOutlineClipboard,
} from 'react-icons/hi2';
import { copyToClipboard } from '../../lib/utils';

export default function LogDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [log, setLog] = useState<WebhookLog | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'payload' | 'headers' | 'raw'>('payload');

  useEffect(() => {
    fetchLog();
  }, [id]);

  async function fetchLog() {
    try {
      const { data } = await api.get(`/api/logs/${id}/`);
      setLog(data.data);
    } catch {
      toast.error('Log not found');
      navigate(-1);
    } finally {
      setLoading(false);
    }
  }

  if (loading || !log) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="relative">
          <div className="w-12 h-12 border-2 border-brand-500/20 border-t-brand-500 rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'payload' as const, label: 'Payload' },
    { id: 'headers' as const, label: 'Headers' },
    { id: 'raw' as const, label: 'Raw' },
  ];

  return (
    <div className="space-y-6 max-w-4xl animate-fade-in">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-dark-400 hover:text-white text-sm transition-all duration-300 group"
      >
        <HiOutlineArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
        Back to Logs
      </button>

      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold font-display text-white tracking-tight">Request Details</h1>
        <div className="flex items-center gap-2">
          {log.signature_valid ? (
            <span className="badge-success flex items-center gap-1.5 px-3 py-1">
              <HiOutlineCheckCircle className="w-4 h-4" />
              Signature Valid
            </span>
          ) : (
            <span className="badge-danger flex items-center gap-1.5 px-3 py-1">
              <HiOutlineXCircle className="w-4 h-4" />
              Signature Invalid
            </span>
          )}
        </div>
      </div>

      {/* Metadata Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Method', value: log.method, color: 'text-brand-400', accent: '#f59e0b' },
          { label: 'Status', value: log.response_status, color: 'text-white', accent: '#06b6d4' },
          { label: 'IP Address', value: log.ip_address || '—', color: 'text-dark-200', accent: undefined },
          { label: 'Processing', value: log.processing_time_ms ? `${log.processing_time_ms}ms` : '—', color: 'text-white', accent: undefined },
        ].map((item) => (
          <div
            key={item.label}
            className="stat-card !p-4"
            style={item.accent ? { '--stat-accent': `linear-gradient(90deg, ${item.accent}, transparent)` } as React.CSSProperties : undefined}
          >
            <p className="text-xs text-dark-500 mb-1">{item.label}</p>
            <p className={`text-sm font-mono font-semibold ${item.color}`}>{item.value}</p>
          </div>
        ))}
      </div>

      {/* Extra details */}
      <div className="card">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-dark-500 mb-1">Content Type</p>
            <p className="text-dark-200 font-mono">{log.content_type || '—'}</p>
          </div>
          <div>
            <p className="text-dark-500 mb-1">User Agent</p>
            <p className="text-dark-200 font-mono text-xs truncate">{log.user_agent || '—'}</p>
          </div>
          <div>
            <p className="text-dark-500 mb-1">Received At</p>
            <p className="text-dark-200">{formatDate(log.created_at)}</p>
          </div>
          <div>
            <p className="text-dark-500 mb-1">Log ID</p>
            <p className="text-dark-200 font-mono text-xs">{log.id}</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div>
        <div className="flex items-center border-b border-dark-700/20 mb-4 gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-2.5 text-sm font-medium font-display border-b-2 transition-all duration-300 ${
                activeTab === tab.id
                  ? 'text-brand-400 border-brand-400'
                  : 'text-dark-400 border-transparent hover:text-white hover:border-dark-600'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="card !p-0 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-dark-700/20 bg-dark-900/50">
            <span className="text-xs text-dark-500 font-mono">
              {activeTab === 'payload' ? 'application/json' : activeTab === 'headers' ? 'headers' : 'raw'}
            </span>
            <button
              onClick={() => {
                const content = activeTab === 'payload'
                  ? JSON.stringify(log.payload_json || log.payload, null, 2)
                  : activeTab === 'headers'
                  ? JSON.stringify(log.headers, null, 2)
                  : log.payload;
                copyToClipboard(content);
                toast.success('Copied!');
              }}
              className="text-dark-400 hover:text-brand-400 transition-all duration-300 hover:scale-110"
            >
              <HiOutlineClipboard className="w-4 h-4" />
            </button>
          </div>

          <div className="p-5 max-h-[500px] overflow-auto">
            {activeTab === 'payload' && (
              <pre className="text-sm font-mono text-dark-200 whitespace-pre-wrap break-all leading-relaxed">
                {log.payload_json
                  ? JSON.stringify(log.payload_json, null, 2)
                  : log.payload || 'No payload'}
              </pre>
            )}
            {activeTab === 'headers' && (
              <pre className="text-sm font-mono text-dark-200 whitespace-pre-wrap leading-relaxed">
                {JSON.stringify(log.headers, null, 2)}
              </pre>
            )}
            {activeTab === 'raw' && (
              <pre className="text-sm font-mono text-dark-200 whitespace-pre-wrap break-all leading-relaxed">
                {log.payload || 'No payload'}
              </pre>
            )}
          </div>
        </div>
      </div>

      {/* Signature info */}
      {log.signature_header && (
        <div className="card">
          <h3 className="text-sm font-medium font-display text-dark-300 mb-2">Signature Header</h3>
          <code className="text-xs font-mono text-dark-300 bg-dark-800/50 px-3 py-2 rounded-lg block break-all border border-dark-700/20">
            {log.signature_header}
          </code>
        </div>
      )}
    </div>
  );
}
