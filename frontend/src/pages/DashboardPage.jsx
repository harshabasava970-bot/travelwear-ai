/**
 * Dashboard Page
 * Shows user's travel history, saved outfits, and quick actions
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Shirt, Package, MessageCircle, Clock, Heart, Trash2, Cloud } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getWeatherEmoji } from '../services/weatherService';

const DashboardPage = () => {
  const { user } = useAuth();
  const [travelHistory, setTravelHistory] = useState([]);
  const [savedOutfits, setSavedOutfits] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [historyRes, outfitsRes] = await Promise.all([
          api.get('/user/travel-history'),
          api.get('/user/saved-outfits'),
        ]);
        setTravelHistory(historyRes.data.travelHistory || []);
        setSavedOutfits(outfitsRes.data.savedOutfits || []);
      } catch {
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const removeOutfit = async (id) => {
    try {
      await api.delete(`/user/saved-outfit/${id}`);
      setSavedOutfits((prev) => prev.filter((o) => o._id !== id));
      toast.success('Outfit removed');
    } catch {
      toast.error('Failed to remove outfit');
    }
  };

  const quickActions = [
    { to: '/weather', icon: Cloud, label: 'Check Weather', color: 'from-blue-500 to-cyan-500' },
    { to: '/outfit', icon: Shirt, label: 'Plan Outfit', color: 'from-purple-500 to-pink-500' },
    { to: '/packing', icon: Package, label: 'Packing List', color: 'from-orange-500 to-amber-500' },
    { to: '/chatbot', icon: MessageCircle, label: 'AI Chat', color: 'from-green-500 to-emerald-500' },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">

      {/* ── Welcome Header ──────────────────────────────────────────────────── */}
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-white mb-1">
          Welcome back, {user?.name?.split(' ')[0]}! ✈️
        </h1>
        <p className="text-slate-400">Here's your travel wardrobe overview</p>
      </div>

      {/* ── Quick Actions ───────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
        {quickActions.map(({ to, icon: Icon, label, color }) => (
          <Link
            key={to}
            to={to}
            className="glass rounded-2xl p-5 flex flex-col items-center gap-3 hover:border-indigo-500/30 transition-all hover:-translate-y-1 group"
          >
            <div className={`w-12 h-12 bg-gradient-to-br ${color} rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
              <Icon className="w-6 h-6 text-white" />
            </div>
            <span className="text-slate-300 text-sm font-medium">{label}</span>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

        {/* ── Travel History ──────────────────────────────────────────────── */}
        <div>
          <h2 className="text-white font-semibold text-lg mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-indigo-400" /> Recent Destinations
          </h2>
          {loading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => <div key={i} className="skeleton h-16 rounded-xl" />)}
            </div>
          ) : travelHistory.length > 0 ? (
            <div className="space-y-3">
              {travelHistory.slice(0, 8).map((item, i) => (
                <div key={i} className="glass rounded-xl p-4 flex items-center gap-4">
                  <div className="text-2xl">
                    {item.weather ? getWeatherEmoji(item.weather.condition) : '📍'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-white font-medium truncate">{item.destination}</div>
                    <div className="text-slate-400 text-xs">
                      {new Date(item.visitedAt).toLocaleDateString('en', { day: 'numeric', month: 'short', year: 'numeric' })}
                      {item.weather && ` · ${item.weather.temperature}°C`}
                    </div>
                  </div>
                  <Link
                    to="/outfit"
                    state={{ city: item.destination }}
                    className="text-indigo-400 hover:text-indigo-300 text-xs"
                  >
                    Plan →
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <div className="glass rounded-xl p-8 text-center">
              <MapPin className="w-8 h-8 text-slate-600 mx-auto mb-3" />
              <p className="text-slate-400 text-sm">No travel history yet.</p>
              <Link to="/weather" className="text-indigo-400 text-sm hover:text-indigo-300 mt-1 inline-block">
                Search your first destination →
              </Link>
            </div>
          )}
        </div>

        {/* ── Saved Outfits ───────────────────────────────────────────────── */}
        <div>
          <h2 className="text-white font-semibold text-lg mb-4 flex items-center gap-2">
            <Heart className="w-5 h-5 text-pink-400" /> Saved Outfits
          </h2>
          {loading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => <div key={i} className="skeleton h-20 rounded-xl" />)}
            </div>
          ) : savedOutfits.length > 0 ? (
            <div className="space-y-3">
              {savedOutfits.slice(0, 6).map((item) => (
                <div key={item._id} className="glass rounded-xl p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="text-white font-medium text-sm">{item.destination}</div>
                      <div className="text-slate-400 text-xs mt-0.5">
                        {item.outfit?.topWear?.[0]} · {item.outfit?.footwear?.[0]}
                      </div>
                      <div className="text-slate-500 text-xs mt-1">
                        Saved {new Date(item.savedAt).toLocaleDateString()}
                      </div>
                    </div>
                    <button
                      onClick={() => removeOutfit(item._id)}
                      className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {item.outfit?.colorPalette?.length > 0 && (
                    <div className="flex gap-1.5 mt-2">
                      {item.outfit.colorPalette.slice(0, 5).map((c, i) => (
                        <div key={i} className="w-4 h-4 rounded-full border border-slate-700" style={{ backgroundColor: c }} />
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="glass rounded-xl p-8 text-center">
              <Shirt className="w-8 h-8 text-slate-600 mx-auto mb-3" />
              <p className="text-slate-400 text-sm">No saved outfits yet.</p>
              <Link to="/outfit" className="text-indigo-400 text-sm hover:text-indigo-300 mt-1 inline-block">
                Plan your first outfit →
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
