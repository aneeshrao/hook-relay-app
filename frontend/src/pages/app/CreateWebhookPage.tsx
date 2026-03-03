import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import { HiOutlineArrowLeft, HiOutlineBolt } from 'react-icons/hi2';

export default function CreateWebhookPage() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/api/webhooks/', { name, description });
      toast.success('Webhook created!');
      navigate(`/webhooks/${data.data.id}`);
    } catch (err: any) {
      const detail = err.response?.data?.error?.detail;
      toast.error(typeof detail === 'string' ? detail : 'Failed to create webhook');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-dark-400 hover:text-white text-sm transition-all duration-300 group"
      >
        <HiOutlineArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
        Back
      </button>

      <div>
        <h1 className="text-2xl font-bold font-display text-white tracking-tight">Create Webhook</h1>
        <p className="text-dark-400 text-sm mt-1">Set up a new webhook endpoint to receive requests</p>
      </div>

      <div className="card highlight-card">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-dark-200 mb-1.5">
              Webhook Name <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field"
              placeholder="e.g., Stripe Payment Webhook"
              required
            />
            <p className="text-xs text-dark-500 mt-1.5">A descriptive name to identify this webhook</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-dark-200 mb-1.5">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="input-field min-h-[100px] resize-y"
              placeholder="What is this webhook for?"
              rows={3}
            />
          </div>

          <div className="bg-dark-800/20 rounded-xl p-4 border border-dark-700/20">
            <h3 className="text-sm font-medium font-display text-dark-300 mb-3 flex items-center gap-2">
              <HiOutlineBolt className="w-4 h-4 text-brand-400" />
              What happens next?
            </h3>
            <ul className="space-y-3 text-sm text-dark-400">
              <li className="flex items-start gap-3">
                <span className="w-5 h-5 rounded-lg bg-brand-500/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-400" />
                </span>
                A unique webhook URL will be generated for this endpoint
              </li>
              <li className="flex items-start gap-3">
                <span className="w-5 h-5 rounded-lg bg-accent-500/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent-400" />
                </span>
                A secret key will be created for HMAC-SHA256 signature verification
              </li>
              <li className="flex items-start gap-3">
                <span className="w-5 h-5 rounded-lg bg-emerald-500/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                </span>
                All incoming POST requests will be logged and inspectable
              </li>
            </ul>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? 'Creating...' : 'Create Webhook'}
            </button>
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="btn-secondary"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
