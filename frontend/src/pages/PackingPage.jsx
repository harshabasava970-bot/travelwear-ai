/**
 * Packing Page – Redesigned with proper spacing, date range picker, and better layout
 */
import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Package, Download, Check, MapPin, Calendar, Plane } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { fetchCurrentWeather } from '../services/weatherService';

const categoryIcons = {
  clothing: '👕', footwear: '👟', accessories: '🕶️',
  toiletries: '🧴', documents: '📄', electronics: '📱',
  health: '💊', miscellaneous: '🎒',
};

const categoryColors = {
  clothing: 'from-blue-500 to-indigo-500',
  footwear: 'from-orange-500 to-amber-500',
  accessories: 'from-purple-500 to-pink-500',
  toiletries: 'from-teal-500 to-cyan-500',
  documents: 'from-red-500 to-rose-500',
  electronics: 'from-green-500 to-emerald-500',
  health: 'from-yellow-500 to-orange-500',
  miscellaneous: 'from-slate-500 to-slate-400',
};

const PackingPage = () => {
  const location = useLocation();
  const [city, setCity] = useState(location.state?.city || '');
  const [weather, setWeather] = useState(location.state?.weather || null);
  const [departureDate, setDepartureDate] = useState(location.state?.travelDate || '');
  const [returnDate, setReturnDate] = useState('');
  const [duration, setDuration] = useState(7);
  const [travelType, setTravelType] = useState('general');
  const [gender, setGender] = useState('unisex');
  const [packingList, setPackingList] = useState(null);
  const [checkedItems, setCheckedItems] = useState({});
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const today = new Date().toISOString().split('T')[0];

  // Auto-calculate duration from dates
  useEffect(() => {
    if (departureDate && returnDate) {
      const dep = new Date(departureDate);
      const ret = new Date(returnDate);
      const diff = Math.ceil((ret - dep) / (1000 * 60 * 60 * 24));
      if (diff > 0) setDuration(diff);
    }
  }, [departureDate, returnDate]);

  useEffect(() => {
    if (weather && city) generateList(weather);
  }, []);

  const fetchAndGenerate = async () => {
    if (!city.trim()) return toast.error('Please enter a city name');
    setLoading(true);
    setPackingList(null);
    try {
      const weatherData = await fetchCurrentWeather(city, departureDate || null);
      setWeather(weatherData);
      await generateList(weatherData);
    } catch (err) {
      console.error('Packing fetch error:', err);
      toast.error(err.response?.data?.error || 'Failed to fetch weather. Please try again.');
      setLoading(false);
    }
  };

  const generateList = async (weatherData) => {
    setLoading(true);
    try {
      const { data } = await api.post('/packing/generate', {
        destination: city || weatherData.city,
        weather: weatherData, duration, travelType, gender,
      });
      setPackingList(data.packingList);
      setCheckedItems({});
    } catch { toast.error('Failed to generate packing list'); }
    finally { setLoading(false); }
  };

  const toggleItem = (category, index) => {
    const key = `${category}-${index}`;
    setCheckedItems((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const downloadPDF = async () => {
    if (!packingList) return;
    setDownloading(true);
    try {
      const response = await api.post('/packing/download-pdf', {
        destination: city || weather?.city, duration, packingList, weather,
      }, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `packing-list-${city || 'trip'}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Packing list downloaded! 📄');
    } catch { toast.error('Failed to download PDF'); }
    finally { setDownloading(false); }
  };

  const totalItems = packingList ? Object.values(packingList).flat().length : 0;
  const checkedCount = Object.values(checkedItems).filter(Boolean).length;
  const progress = totalItems > 0 ? Math.round((checkedCount / totalItems) * 100) : 0;

  return (
    <div className="min-h-screen bg-[#0a0f1e]">
      <div className="max-w-5xl mx-auto px-6 py-12">

        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-orange-500/10 border border-orange-500/20 rounded-full text-orange-400 text-sm font-medium mb-5">
            <Plane className="w-4 h-4" /> Smart Packing Intelligence
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4">🎒 Packing Assistant</h1>
          <p className="text-slate-400 text-lg">Smart packing checklists tailored to your destination, weather, and trip duration</p>
        </div>

        {/* Form Card */}
        <div className="bg-slate-900/70 border border-slate-700/50 rounded-3xl p-8 mb-10 shadow-2xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-5">
            {/* City */}
            <div className="relative">
              <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && fetchAndGenerate()}
                placeholder="Destination city"
                className="w-full pl-12 pr-4 py-4 bg-slate-800/80 border border-slate-600 rounded-2xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 text-base transition-all"
              />
            </div>
            {/* Departure Date */}
            <div className="relative">
              <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
              <input
                type="date"
                value={departureDate}
                onChange={(e) => setDepartureDate(e.target.value)}
                min={today}
                placeholder="Departure date"
                className="w-full pl-12 pr-4 py-4 bg-slate-800/80 border border-slate-600 rounded-2xl text-slate-100 focus:outline-none focus:border-indigo-500 text-base transition-all cursor-pointer"
                style={{ colorScheme: 'dark' }}
              />
            </div>
            {/* Return Date */}
            <div className="relative">
              <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
              <input
                type="date"
                value={returnDate}
                onChange={(e) => setReturnDate(e.target.value)}
                min={departureDate || today}
                placeholder="Return date"
                className="w-full pl-12 pr-4 py-4 bg-slate-800/80 border border-slate-600 rounded-2xl text-slate-100 focus:outline-none focus:border-indigo-500 text-base transition-all cursor-pointer"
                style={{ colorScheme: 'dark' }}
              />
            </div>
          </div>

          {/* Duration display */}
          {departureDate && returnDate && (
            <div className="mb-4 px-4 py-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl flex items-center gap-2">
              <Plane className="w-4 h-4 text-indigo-400" />
              <span className="text-indigo-300 text-sm">
                Trip duration: <strong>{duration} day{duration !== 1 ? 's' : ''}</strong>
                {departureDate && ` · Departing ${new Date(departureDate).toLocaleDateString('en', { day: 'numeric', month: 'short' })}`}
                {returnDate && ` · Returning ${new Date(returnDate).toLocaleDateString('en', { day: 'numeric', month: 'short' })}`}
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
            {/* Manual duration if no dates */}
            {!returnDate && (
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-medium">Days:</span>
                <input
                  type="number"
                  value={duration}
                  onChange={(e) => setDuration(Math.max(1, Math.min(30, parseInt(e.target.value) || 1)))}
                  min="1" max="30"
                  className="w-full pl-16 pr-4 py-4 bg-slate-800/80 border border-slate-600 rounded-2xl text-slate-100 focus:outline-none focus:border-indigo-500 text-base transition-all"
                />
              </div>
            )}
            <select value={travelType} onChange={(e) => setTravelType(e.target.value)}
              className="px-4 py-4 bg-slate-800/80 border border-slate-600 rounded-2xl text-slate-300 text-base focus:outline-none focus:border-indigo-500 transition-all">
              <option value="general">🌍 General Travel</option>
              <option value="beach">🏖️ Beach</option>
              <option value="mountain">🏔️ Mountain / Trek</option>
              <option value="city">🏙️ City Tour</option>
              <option value="desert">🏜️ Desert</option>
            </select>
            <select value={gender} onChange={(e) => setGender(e.target.value)}
              className="px-4 py-4 bg-slate-800/80 border border-slate-600 rounded-2xl text-slate-300 text-base focus:outline-none focus:border-indigo-500 transition-all">
              <option value="unisex">👤 Unisex</option>
              <option value="male">👨 Male</option>
              <option value="female">👩 Female</option>
            </select>
          </div>

          <button
            onClick={fetchAndGenerate}
            disabled={loading}
            className="w-full py-4 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 disabled:opacity-50 text-white font-bold text-lg rounded-2xl transition-all flex items-center justify-center gap-3 shadow-lg shadow-orange-500/25 hover:-translate-y-0.5"
          >
            {loading
              ? <><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> Generating List...</>
              : <><Package className="w-5 h-5" /> Generate Packing List</>
            }
          </button>
        </div>

        {/* Progress & Download */}
        {packingList && !loading && (
          <div className="bg-slate-900/70 border border-slate-700/50 rounded-2xl p-6 mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <span className="text-white font-bold text-lg">{checkedCount} / {totalItems} items packed</span>
                <span className="text-indigo-400 font-bold">{progress}%</span>
              </div>
              <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-3 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
              {progress === 100 && (
                <p className="text-green-400 text-sm mt-2 font-medium">✅ All packed! Have a great trip!</p>
              )}
            </div>
            <button
              onClick={downloadPDF}
              disabled={downloading}
              className="flex items-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-500 disabled:opacity-50 text-white font-bold rounded-xl transition-all shadow-lg shadow-green-500/25 flex-shrink-0"
            >
              <Download className="w-5 h-5" />
              {downloading ? 'Generating PDF...' : 'Download PDF'}
            </button>
          </div>
        )}

        {/* Packing List Grid */}
        {packingList && !loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {Object.entries(packingList).map(([category, items]) => {
              if (!items?.length) return null;
              const catChecked = items.filter((_, i) => checkedItems[`${category}-${i}`]).length;
              const catProgress = Math.round((catChecked / items.length) * 100);
              return (
                <div key={category} className="bg-slate-900/70 border border-slate-700/50 hover:border-indigo-500/30 rounded-2xl p-6 transition-all">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-white font-bold text-lg flex items-center gap-2">
                      <span className={`w-9 h-9 bg-gradient-to-br ${categoryColors[category] || 'from-slate-500 to-slate-400'} rounded-xl flex items-center justify-center text-base`}>
                        {categoryIcons[category] || '📦'}
                      </span>
                      <span className="capitalize">{category}</span>
                    </h3>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-400 text-sm">{catChecked}/{items.length}</span>
                      {catProgress === 100 && <span className="text-green-400 text-xs">✓</span>}
                    </div>
                  </div>
                  {/* Mini progress */}
                  <div className="w-full h-1.5 bg-slate-800 rounded-full mb-4 overflow-hidden">
                    <div className="h-1.5 bg-indigo-500 rounded-full transition-all" style={{ width: `${catProgress}%` }} />
                  </div>
                  <ul className="space-y-2.5">
                    {items.map((item, i) => {
                      const key = `${category}-${i}`;
                      const checked = checkedItems[key];
                      return (
                        <li key={i} onClick={() => toggleItem(category, i)}
                          className={`flex items-start gap-3 cursor-pointer group transition-all rounded-xl p-2 hover:bg-slate-800/50 ${checked ? 'opacity-50' : ''}`}>
                          <div className={`w-5 h-5 rounded-md border-2 flex-shrink-0 mt-0.5 flex items-center justify-center transition-all ${
                            checked ? 'bg-indigo-500 border-indigo-500' : 'border-slate-600 group-hover:border-indigo-400'
                          }`}>
                            {checked && <Check className="w-3 h-3 text-white" />}
                          </div>
                          <span className={`text-sm leading-relaxed ${checked ? 'line-through text-slate-500' : 'text-slate-300'}`}>
                            {item}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        )}

        {/* Empty State */}
        {!packingList && !loading && (
          <div className="text-center py-24">
            <div className="text-7xl mb-6">🎒</div>
            <h3 className="text-slate-200 text-2xl font-bold mb-3">Generate Your Packing List</h3>
            <p className="text-slate-500 text-lg">Enter your destination and trip dates to get a smart packing checklist.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PackingPage;
