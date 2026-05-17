/**
 * Profile Page
 * User settings, preferences, and account management
 */

import React, { useState } from 'react';
import { User, Mail, Settings, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    gender: user?.gender || 'prefer-not-to-say',
    budget: user?.preferences?.budget || 'mid-range',
    style: user?.preferences?.style || 'casual',
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/user/profile', {
        name: form.name,
        gender: form.gender,
        preferences: { budget: form.budget, style: form.style },
      });
      updateUser(data.user);
      toast.success('Profile updated successfully!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-1">Profile Settings</h1>
        <p className="text-slate-400">Manage your account and outfit preferences</p>
      </div>

      {/* ── Avatar ─────────────────────────────────────────────────────────── */}
      <div className="glass rounded-2xl p-6 mb-6 flex items-center gap-5">
        <div className="w-20 h-20 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center text-3xl font-bold text-white">
          {user?.name?.charAt(0).toUpperCase()}
        </div>
        <div>
          <div className="text-white font-semibold text-lg">{user?.name}</div>
          <div className="text-slate-400 text-sm flex items-center gap-1.5 mt-1">
            <Mail className="w-3.5 h-3.5" /> {user?.email}
          </div>
          <div className="text-slate-500 text-xs mt-1">
            Member since {new Date(user?.createdAt || Date.now()).toLocaleDateString('en', { month: 'long', year: 'numeric' })}
          </div>
        </div>
      </div>

      {/* ── Settings Form ───────────────────────────────────────────────────── */}
      <div className="glass rounded-2xl p-6">
        <h2 className="text-white font-semibold mb-5 flex items-center gap-2">
          <Settings className="w-4 h-4 text-indigo-400" /> Preferences
        </h2>

        <form onSubmit={handleSave} className="space-y-5">
          <div>
            <label className="block text-slate-300 text-sm font-medium mb-2">Display Name</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full pl-10 pr-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-slate-300 text-sm font-medium mb-2">Gender</label>
              <select
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
                className="w-full px-3 py-3 bg-slate-800 border border-slate-700 rounded-xl text-slate-300 focus:outline-none focus:border-indigo-500"
              >
                <option value="prefer-not-to-say">Prefer not to say</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="non-binary">Non-binary</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-300 text-sm font-medium mb-2">Budget Range</label>
              <select
                value={form.budget}
                onChange={(e) => setForm({ ...form, budget: e.target.value })}
                className="w-full px-3 py-3 bg-slate-800 border border-slate-700 rounded-xl text-slate-300 focus:outline-none focus:border-indigo-500"
              >
                <option value="budget">💰 Budget</option>
                <option value="mid-range">💳 Mid-Range</option>
                <option value="luxury">💎 Luxury</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-300 text-sm font-medium mb-2">Style Preference</label>
              <select
                value={form.style}
                onChange={(e) => setForm({ ...form, style: e.target.value })}
                className="w-full px-3 py-3 bg-slate-800 border border-slate-700 rounded-xl text-slate-300 focus:outline-none focus:border-indigo-500"
              >
                <option value="casual">Casual</option>
                <option value="formal">Formal</option>
                <option value="sporty">Sporty</option>
                <option value="bohemian">Bohemian</option>
                <option value="minimalist">Minimalist</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;
