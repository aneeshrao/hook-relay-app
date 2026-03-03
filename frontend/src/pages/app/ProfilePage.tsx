import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../lib/api';
import { formatDate } from '../../lib/utils';
import toast from 'react-hot-toast';
import {
  HiOutlineUser,
  HiOutlineEnvelope,
  HiOutlineCalendar,
  HiOutlineLockClosed,
} from 'react-icons/hi2';

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [saving, setSaving] = useState(false);

  // Password change
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.patch('/api/auth/me/', { name });
      await refreshUser();
      toast.success('Profile updated');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setChangingPassword(true);
    try {
      await api.post('/api/auth/change-password/', {
        old_password: oldPassword,
        new_password: newPassword,
      });
      toast.success('Password changed successfully');
      setOldPassword('');
      setNewPassword('');
    } catch (err: any) {
      const detail = err.response?.data?.error?.detail;
      if (typeof detail === 'object') {
        const msg = Object.values(detail).flat().join(' ');
        toast.error(msg || 'Failed to change password');
      } else {
        toast.error('Failed to change password');
      }
    } finally {
      setChangingPassword(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold font-display text-white tracking-tight">Profile</h1>
        <p className="text-dark-400 text-sm mt-1">Manage your account settings</p>
      </div>

      {/* Account info */}
      <div className="card highlight-card">
        <div className="flex items-center gap-4 mb-6">
          <div className="relative">
            <div className="w-16 h-16 bg-gradient-to-br from-brand-500/20 to-accent-500/10 text-brand-400 rounded-2xl flex items-center justify-center text-2xl font-bold font-display border border-brand-500/10">
              {user?.name?.charAt(0)?.toUpperCase() || '?'}
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-emerald-500 rounded-full border-2 border-dark-900" />
          </div>
          <div>
            <p className="text-lg font-semibold font-display text-white">{user?.name}</p>
            <p className="text-dark-400 text-sm">{user?.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-2.5 text-dark-400">
            <div className="w-7 h-7 rounded-lg bg-dark-800/50 flex items-center justify-center">
              <HiOutlineCalendar className="w-3.5 h-3.5 text-dark-500" />
            </div>
            Joined {user?.created_at ? formatDate(user.created_at) : '—'}
          </div>
          <div className="flex items-center gap-2.5 text-dark-400">
            <div className="w-7 h-7 rounded-lg bg-dark-800/50 flex items-center justify-center">
              <HiOutlineUser className="w-3.5 h-3.5 text-dark-500" />
            </div>
            {user?.webhooks_count || 0} webhooks
          </div>
        </div>
      </div>

      {/* Update profile */}
      <div className="card">
        <h2 className="text-lg font-semibold font-display text-white mb-4 flex items-center gap-2">
          <HiOutlineUser className="w-5 h-5 text-brand-400" />
          Update Profile
        </h2>
        <form onSubmit={handleUpdateProfile} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-dark-200 mb-1.5">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-dark-200 mb-1.5">Email</label>
            <div className="flex items-center gap-2.5 mt-1">
              <div className="w-7 h-7 rounded-lg bg-dark-800/50 flex items-center justify-center">
                <HiOutlineEnvelope className="w-3.5 h-3.5 text-dark-500" />
              </div>
              <span className="text-dark-300 text-sm">{user?.email}</span>
            </div>
            <p className="text-xs text-dark-500 mt-1.5">Email cannot be changed</p>
          </div>
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>

      {/* Change password */}
      <div className="card">
        <h2 className="text-lg font-semibold font-display text-white mb-4 flex items-center gap-2">
          <HiOutlineLockClosed className="w-5 h-5 text-accent-400" />
          Change Password
        </h2>
        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-dark-200 mb-1.5">Current Password</label>
            <input
              type="password"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              className="input-field"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-dark-200 mb-1.5">New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="input-field"
              required
              minLength={8}
            />
          </div>
          <button type="submit" disabled={changingPassword} className="btn-primary">
            {changingPassword ? 'Changing...' : 'Change Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
