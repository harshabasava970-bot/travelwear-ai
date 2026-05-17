/**
 * Outfit Page – Redesigned with proper spacing, date picker, and better card layout
 */
import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Shirt, Package, Palette, Heart, MapPin, Search, Calendar, Footprints, Glasses, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { fetchCurrentWeather, getWeatherEmoji } from '../services/weatherService';
import { useAuth } from '../context/AuthContext';

const categoryConfig = [
  { key: 'topWear', label: 'Top Wear', emoji: '👕', color: 'from-blue-500 to-indigo-500' },
  { key: 'bottomWear', label: 'Bottom Wear', emoji: '👖', color: 'from-purple-500 to-pink-500' },
  { key: 'footwear', label: 'Footwear', emoji: '👟', color: 'from-orange-500 to-amber-500' },
  { key: 'accessories', label: 'Accessories', emoji: '🕶️', color: 'from-green-500 to-emerald-500' },
  { key: 'essentials', label: 'Travel Essentials', emoji: '🎒', color: 'from-red-500 to-rose-500' },
];

const OutfitPage = () => {
  const location = useLocation();
  const { user } = useAuth();
  const [city, setCity] = useState(location.state?.city || '');
  const [travelDate, setTravelDate] = useState(location.state?.travelDate || '');
  const [weather, setWeather] = useState(location.state?.weather || null);
  const [recommendation, setRecommendation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [gender, setGender] = useState(user?.gender || 'unisex');
  const [budget, setBudget] = useState(user?.preferences?.budget || 'mid-range');
  const [travelType, setTravelType] = useState(weather?.travelType || 'general');

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    if (weather && city) fetchRecommendation(weather);
  }, []);

  const fetchWeatherAndRecommend = async () => {
    if (!city.trim()) return toast.error('Please enter a city name');
    setLoading(true);
    setWeather(null);
    setRecommendation(null);
    try {
      const weatherData = await fetchCurrentWeather(city, travelDate || null);
      setWeather(weatherData);
      await fetchRecommendation(weatherData);
    } catch (err) {
      console.error('Outfit fetch error:', err);
      toast.error(err.response?.data?.error || 'Failed to fetch weather. Please try again.');
      setLoading(false);
    }
  };

  const fetchRecommendation = async (weatherData) => {
    setLoading(true);
    try {
      const { data } = await api.post('/clothing/recommend', {
        weather: weatherData,
        destination: city || weatherData.city,
        gender, travelType: travelType || weatherData.travelType, budget,
      });
      setRecommendation(data.recommendation);
    } catch {
      toast.error('Failed to generate recommendations');
    } finally {
      setLoading(false);
    }
  };

  const saveOutfit = async () => {
    if (!user) return toast.error('Please login to save outfits');
    setSaving(true);
    try {
      await api.post('/user/save-outfit', { destination: city || weather?.city, weather, outfit: recommendation });
      toast.success('Outfit saved! 💾');
    } catch { toast.error('Failed to save outfit'); }
    finally { setSaving(false); }
  };

  return (
    <div className="min-h-screen bg-[#0a0f1e]">
      <div className="max-w-5xl mx-auto px-6 py-12">

        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-purple-500/10 border border-purple-500/20 rounded-full text-purple-400 text-sm font-medium mb-5">
            <Sparkles className="w-4 h-4" /> AI-Powered Fashion Intelligence
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4">👗 Outfit Planner</h1>
          <p className="text-slate-400 text-lg">Get personalized clothing recommendations based on real-time weather</p>
        </div>

        {/* Search Card */}
        <div className="bg-slate-900/70 border border-slate-700/50 rounded-3xl p-8 mb-10 shadow-2xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
            {/* City */}
            <div className="lg:col-span-2 relative">
              <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && fetchWeatherAndRecommend()}
                placeholder="Enter destination city"
                className="w-full pl-12 pr-4 py-4 bg-slate-800/80 border border-slate-600 rounded-2xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 text-base transition-all"
              />
            </div>
            {/* Date */}
            <div className="relative">
              <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
              <input
                type="date"
                value={travelDate}
                onChange={(e) => setTravelDate(e.target.value)}
                min={today}
                className="w-full pl-12 pr-4 py-4 bg-slate-800/80 border border-slate-600 rounded-2xl text-slate-100 focus:outline-none focus:border-indigo-500 text-base transition-all cursor-pointer"
                style={{ colorScheme: 'dark' }}
              />
            </div>
            {/* Gender */}
            <select value={gender} onChange={(e) => setGender(e.target.value)}
              className="px-4 py-4 bg-slate-800/80 border border-slate-600 rounded-2xl text-slate-300 text-base focus:outline-none focus:border-indigo-500 transition-all">
              <option value="unisex">👤 Unisex</option>
              <option value="male">👨 Male</option>
              <option value="female">👩 Female</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
            <select value={budget} onChange={(e) => setBudget(e.target.value)}
              className="px-4 py-4 bg-slate-800/80 border border-slate-600 rounded-2xl text-slate-300 text-base focus:outline-none focus:border-indigo-500 transition-all">
              <option value="budget">💰 Budget-Friendly</option>
              <option value="mid-range">💳 Mid-Range</option>
              <option value="luxury">💎 Luxury</option>
            </select>
            <select value={travelType} onChange={(e) => setTravelType(e.target.value)}
              className="px-4 py-4 bg-slate-800/80 border border-slate-600 rounded-2xl text-slate-300 text-base focus:outline-none focus:border-indigo-500 transition-all">
              <option value="general">🌍 General Travel</option>
              <option value="beach">🏖️ Beach</option>
              <option value="mountain">🏔️ Mountain / Trek</option>
              <option value="city">🏙️ City Tour</option>
              <option value="desert">🏜️ Desert</option>
              <option value="forest">🌲 Forest / Nature</option>
            </select>
          </div>

          <button
            onClick={fetchWeatherAndRecommend}
            disabled={loading}
            className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 text-white font-bold text-lg rounded-2xl transition-all flex items-center justify-center gap-3 shadow-lg shadow-indigo-500/25 hover:-translate-y-0.5"
          >
            {loading
              ? <><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> Generating Recommendations...</>
              : <><Search className="w-5 h-5" /> Get Outfit Recommendations</>
            }
          </button>
        </div>

        {/* Weather Summary Bar */}
        {weather && !loading && (
          <div className="bg-slate-900/70 border border-slate-700/50 rounded-2xl p-5 mb-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <span className="text-4xl">{getWeatherEmoji(weather.condition)}</span>
              <div>
                <div className="text-white font-bold text-lg">{weather.city}, {weather.country}</div>
                <div className="text-slate-400">{weather.temperature}°C · {weather.condition} · Humidity {weather.humidity}%
                  {travelDate && <span className="ml-2 text-indigo-400">· 📅 {new Date(travelDate).toLocaleDateString('en', { day: 'numeric', month: 'short', year: 'numeric' })}</span>}
                </div>
              </div>
            </div>
            {recommendation && (
              <div className="flex gap-3">
                <button onClick={saveOutfit} disabled={saving}
                  className="flex items-center gap-2 px-5 py-2.5 bg-pink-500/15 hover:bg-pink-500/25 border border-pink-500/30 text-pink-400 font-medium rounded-xl transition-all">
                  <Heart className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Outfit'}
                </button>
                <Link to="/packing" state={{ weather, city: weather.city, travelDate }}
                  className="flex items-center gap-2 px-5 py-2.5 bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/30 text-indigo-400 font-medium rounded-xl transition-all">
                  <Package className="w-4 h-4" /> Packing List
                </Link>
              </div>
            )}
          </div>
        )}

        {/* Outfit Description */}
        {recommendation?.outfitDescription && !loading && (
          <div className="bg-indigo-500/8 border border-indigo-500/20 rounded-2xl p-5 mb-8">
            <p className="text-indigo-300 leading-relaxed">💡 {recommendation.outfitDescription}</p>
          </div>
        )}

        {/* Clothing Categories Grid */}
        {recommendation && !loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
            {categoryConfig.map(({ key, label, emoji, color }) => {
              const items = recommendation[key];
              if (!items?.length) return null;
              return (
                <div key={key} className="bg-slate-900/70 border border-slate-700/50 hover:border-indigo-500/30 rounded-2xl p-6 transition-all">
                  <div className="flex items-center gap-3 mb-5">
                    <div className={`w-11 h-11 bg-gradient-to-br ${color} rounded-xl flex items-center justify-center text-xl shadow-lg`}>
                      {emoji}
                    </div>
                    <h3 className="text-white font-bold text-lg">{label}</h3>
                  </div>
                  <ul className="space-y-2.5">
                    {items.map((item, i) => (
                      <li key={i} className="flex items-start gap-3 text-slate-300">
                        <span className="text-indigo-400 mt-1 flex-shrink-0">▸</span>
                        <span className="text-sm leading-relaxed">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}

            {/* Color Palette */}
            {recommendation.colorPalette?.length > 0 && (
              <div className="bg-slate-900/70 border border-slate-700/50 hover:border-pink-500/30 rounded-2xl p-6 transition-all">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-11 h-11 bg-gradient-to-br from-pink-500 to-rose-500 rounded-xl flex items-center justify-center text-xl shadow-lg">🎨</div>
                  <h3 className="text-white font-bold text-lg">Color Palette</h3>
                </div>
                <div className="flex flex-wrap gap-3 mb-3">
                  {recommendation.colorPalette.map((color, i) => (
                    <div key={i} className="flex flex-col items-center gap-1.5">
                      <div className="w-12 h-12 rounded-xl border-2 border-slate-700 shadow-lg" style={{ backgroundColor: color }} title={color} />
                      <span className="text-slate-500 text-xs font-mono">{color}</span>
                    </div>
                  ))}
                </div>
                <p className="text-slate-500 text-xs">Recommended colors for this weather & destination</p>
              </div>
            )}
          </div>
        )}

        {/* Empty State */}
        {!recommendation && !loading && (
          <div className="text-center py-24">
            <div className="text-7xl mb-6">👗</div>
            <h3 className="text-slate-200 text-2xl font-bold mb-3">Enter a Destination</h3>
            <p className="text-slate-500 text-lg">We'll generate personalized outfit recommendations based on real-time weather.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default OutfitPage;
