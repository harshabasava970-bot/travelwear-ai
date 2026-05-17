/**
 * Weather Page – Redesigned with proper spacing, date picker, and full layout
 */
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Wind, Droplets, Eye, Sun, AlertTriangle, ArrowRight, MapPin, Calendar, Thermometer } from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchCurrentWeather, fetchForecast, fetchAlerts, getWeatherEmoji, getWeatherClass, getUVLabel } from '../services/weatherService';

const popularCities = [
  { name: 'Mumbai',    emoji: '🏙️', type: 'City',     temp: '28-35°C', best: 'Oct–Feb', info: 'Financial capital, beaches, Bollywood' },
  { name: 'Goa',       emoji: '🏖️', type: 'Beach',    temp: '25-32°C', best: 'Nov–Mar', info: 'Beaches, nightlife, Portuguese heritage' },
  { name: 'Manali',    emoji: '🏔️', type: 'Mountain', temp: '5-20°C',  best: 'Mar–Jun', info: 'Snow peaks, adventure sports, Rohtang Pass' },
  { name: 'Ooty',      emoji: '🌿', type: 'Hill',     temp: '10-20°C', best: 'Apr–Jun', info: 'Tea gardens, Nilgiri hills, toy train' },
  { name: 'Jaipur',    emoji: '🏰', type: 'Heritage', temp: '20-35°C', best: 'Oct–Mar', info: 'Pink City, forts, Rajasthani culture' },
  { name: 'Dubai',     emoji: '🌆', type: 'Desert',   temp: '25-40°C', best: 'Nov–Mar', info: 'Burj Khalifa, shopping, desert safari' },
  { name: 'Bali',      emoji: '🌴', type: 'Beach',    temp: '26-32°C', best: 'Apr–Oct', info: 'Temples, rice terraces, surf beaches' },
  { name: 'Paris',     emoji: '🗼', type: 'City',     temp: '5-25°C',  best: 'Apr–Oct', info: 'Eiffel Tower, art, fashion capital' },
  { name: 'Shimla',    emoji: '❄️', type: 'Hill',     temp: '2-15°C',  best: 'Dec–Feb', info: 'Snow, colonial architecture, Mall Road' },
  { name: 'Kerala',    emoji: '🌊', type: 'Beach',    temp: '24-32°C', best: 'Sep–Mar', info: 'Backwaters, Ayurveda, spice gardens' },
  { name: 'Darjeeling',emoji: '🍵', type: 'Hill',     temp: '8-18°C',  best: 'Mar–May', info: 'Tea estates, Himalayan views, toy train' },
  { name: 'Varanasi',  emoji: '🕌', type: 'Heritage', temp: '15-35°C', best: 'Oct–Mar', info: 'Ghats, Ganga Aarti, spiritual capital' },
  { name: 'Leh',       emoji: '🏜️', type: 'Mountain', temp: '-5-25°C', best: 'Jun–Sep', info: 'Ladakh, monasteries, high altitude desert' },
  { name: 'Andaman',   emoji: '🐠', type: 'Beach',    temp: '23-30°C', best: 'Oct–May', info: 'Crystal waters, coral reefs, scuba diving' },
  { name: 'Rishikesh', emoji: '🧘', type: 'Nature',   temp: '15-35°C', best: 'Sep–Jun', info: 'Yoga capital, river rafting, Ganges' },
  { name: 'Mysore',    emoji: '🏯', type: 'Heritage', temp: '20-30°C', best: 'Oct–Feb', info: 'Mysore Palace, Dasara festival, silk' },
  { name: 'Agra',      emoji: '🕌', type: 'Heritage', temp: '15-40°C', best: 'Oct–Mar', info: 'Taj Mahal, Agra Fort, Mughal history' },
  { name: 'Singapore', emoji: '🦁', type: 'City',     temp: '25-32°C', best: 'Feb–Apr', info: 'Gardens by Bay, Marina Bay, food paradise' },
  { name: 'Bangkok',   emoji: '🛕', type: 'City',     temp: '28-35°C', best: 'Nov–Feb', info: 'Temples, street food, vibrant nightlife' },
  { name: 'Maldives',  emoji: '🏝️', type: 'Beach',    temp: '26-30°C', best: 'Nov–Apr', info: 'Overwater bungalows, coral reefs, luxury' },
];

const WeatherPage = () => {
  const [city, setCity] = useState('');
  const [travelDate, setTravelDate] = useState('');
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(false);

  const today = new Date().toISOString().split('T')[0];

  const handleSearch = async (searchCity) => {
    const target = searchCity || city;
    if (!target.trim()) return toast.error('Please enter a city name');
    setLoading(true);
    setWeather(null);
    setForecast(null);
    setAlerts([]);
    try {
      // Pass selected date to both weather and forecast calls
      const dateParam = travelDate || null;
      const [weatherData, forecastData, alertData] = await Promise.all([
        fetchCurrentWeather(target, dateParam),
        fetchForecast(target, dateParam),
        fetchAlerts(target).catch(() => ({ alerts: [] })),
      ]);
      setWeather(weatherData);
      setForecast(forecastData);
      setAlerts(alertData.alerts || []);
      if (searchCity) setCity(searchCity);
    } catch (err) {
      console.error('Weather search error:', err);
      toast.error(err.response?.data?.error || 'City not found or server error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const uvInfo = weather ? getUVLabel(weather.uvIndex) : null;

  return (
    <div className="min-h-screen bg-[#0a0f1e]">
      <div className="max-w-5xl mx-auto px-6 py-12">

        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500/10 border border-blue-500/20 rounded-full text-blue-400 text-sm font-medium mb-5">
            <Sun className="w-4 h-4" /> Real-Time Weather Intelligence
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4">🌤 Weather Forecast</h1>
          <p className="text-slate-400 text-lg">Search any destination to get live weather and smart outfit recommendations</p>
        </div>

        {/* Search Card */}
        <div className="bg-slate-900/70 border border-slate-700/50 rounded-3xl p-8 mb-8 shadow-2xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
            {/* City Input */}
            <div className="md:col-span-2 relative">
              <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="Search city or destination (e.g. Manali, Goa, Dubai...)"
                className="w-full pl-12 pr-4 py-4 bg-slate-800/80 border border-slate-600 rounded-2xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 text-base transition-all"
              />
            </div>
            {/* Date Picker */}
            <div className="relative">
              <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
              <input
                type="date"
                value={travelDate}
                onChange={(e) => setTravelDate(e.target.value)}
                min={today}
                className="w-full pl-12 pr-4 py-4 bg-slate-800/80 border border-slate-600 rounded-2xl text-slate-100 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 text-base transition-all cursor-pointer"
                style={{ colorScheme: 'dark' }}
              />
            </div>
          </div>

          {travelDate && (
            <div className="mb-4 px-4 py-2.5 bg-indigo-500/10 border border-indigo-500/20 rounded-xl flex items-center gap-2">
              <Calendar className="w-4 h-4 text-indigo-400" />
              <span className="text-indigo-300 text-sm">
                Travel date: <strong>{new Date(travelDate).toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</strong>
              </span>
            </div>
          )}

          <button
            onClick={() => handleSearch()}
            disabled={loading}
            className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 text-white font-bold text-lg rounded-2xl transition-all flex items-center justify-center gap-3 shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:-translate-y-0.5"
          >
            {loading
              ? <><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> Fetching weather...</>
              : <><Search className="w-5 h-5" /> Search Weather</>
            }
          </button>
        </div>

        {/* Popular Cities */}
        <div className="mb-10">
          <p className="text-slate-400 text-sm font-semibold mb-4 uppercase tracking-wider">🌍 Popular Destinations</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
            {popularCities.map(({ name, emoji, type, temp, best, info }) => (
              <button
                key={name}
                onClick={() => handleSearch(name)}
                className="group text-left p-3 bg-slate-800/60 hover:bg-slate-700/80 border border-slate-700 hover:border-indigo-500/50 rounded-2xl transition-all hover:-translate-y-0.5"
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xl">{emoji}</span>
                  <div>
                    <p className="text-white text-sm font-semibold leading-tight">{name}</p>
                    <span className="text-xs px-1.5 py-0.5 bg-indigo-500/15 text-indigo-400 rounded-md">{type}</span>
                  </div>
                </div>
                <p className="text-slate-400 text-xs leading-relaxed mb-1.5">{info}</p>
                <div className="flex flex-col gap-0.5">
                  <p className="text-slate-500 text-xs">🌡 {temp}</p>
                  <p className="text-slate-500 text-xs">📅 Best: {best}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Loading Skeleton */}
        {loading && (
          <div className="space-y-5">
            <div className="skeleton h-56 w-full rounded-3xl" />
            <div className="grid grid-cols-5 gap-3">
              {[...Array(5)].map((_, i) => <div key={i} className="skeleton h-36 rounded-2xl" />)}
            </div>
          </div>
        )}

        {/* Current Weather Card */}
        {weather && !loading && (
          <div className={`${getWeatherClass(weather.condition)} rounded-3xl p-8 mb-6 text-white shadow-2xl`}>

            {/* Forecast / Estimate badge */}
            {weather.isForecast && (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/20 rounded-full text-sm font-medium mb-4">
                📅 Forecast for {new Date(weather.forecastDate).toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              </div>
            )}
            {weather.isEstimate && (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-yellow-500/30 rounded-full text-sm font-medium mb-4">
                ⚠️ {weather.estimateNote}
              </div>
            )}
            {weather.isLive && (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-green-500/20 rounded-full text-sm font-medium mb-4">
                🟢 Live weather · {new Date().toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long' })}
              </div>
            )}
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div>
                <div className="flex items-center gap-2 mb-3 opacity-90">
                  <MapPin className="w-5 h-5" />
                  <span className="text-xl font-semibold">{weather.city}, {weather.country}</span>
                  {travelDate && (
                    <span className="ml-2 px-3 py-1 bg-white/20 rounded-full text-sm">
                      📅 {new Date(travelDate).toLocaleDateString('en', { day: 'numeric', month: 'short' })}
                    </span>
                  )}
                </div>
                <div className="flex items-end gap-4 mb-3">
                  <span className="text-8xl font-black">{weather.temperature}°</span>
                  <div>
                    <div className="text-5xl mb-1">{getWeatherEmoji(weather.condition)}</div>
                    <div className="text-white/80 text-lg capitalize">{weather.description}</div>
                  </div>
                </div>
                <div className="text-white/70 text-base">
                  Feels like {weather.feelsLike}°C &nbsp;·&nbsp; {weather.tempMin}° / {weather.tempMax}°
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 w-full lg:w-auto">
                {[
                  { icon: Droplets, label: 'Humidity', value: `${weather.humidity}%` },
                  { icon: Wind, label: 'Wind Speed', value: `${weather.windSpeed} m/s` },
                  { icon: Eye, label: 'Visibility', value: `${(weather.visibility / 1000).toFixed(1)} km` },
                  { icon: Sun, label: 'UV Index', value: `${weather.uvIndex} · ${uvInfo?.label}` },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="bg-white/15 backdrop-blur-sm rounded-2xl px-4 py-3 flex items-center gap-3 min-w-[140px]">
                    <Icon className="w-5 h-5 opacity-80 flex-shrink-0" />
                    <div>
                      <div className="text-white/60 text-xs">{label}</div>
                      <div className="font-semibold text-sm">{value}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-white/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="text-white/80">Travel type: <strong className="capitalize">{weather.travelType}</strong></span>
                {weather.rainfall > 0 && <span className="px-3 py-1 bg-blue-500/30 rounded-full text-sm">💧 Rain expected</span>}
              </div>
              <Link
                to="/outfit"
                state={{ weather, city: weather.city, travelDate }}
                className="flex items-center gap-2 px-6 py-3 bg-white/20 hover:bg-white/30 rounded-2xl font-semibold transition-all"
              >
                Get Outfit Recommendations <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}

        {/* Safety Alerts */}
        {alerts.length > 0 && !loading && (
          <div className="mb-6 space-y-3">
            <h3 className="text-white font-bold text-lg flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-yellow-400" /> Safety Alerts
            </h3>
            {alerts.map((alert, i) => (
              <div key={i} className={`rounded-2xl p-5 border ${
                alert.severity === 'high'
                  ? 'bg-red-500/10 border-red-500/30 text-red-300'
                  : 'bg-yellow-500/10 border-yellow-500/30 text-yellow-300'
              }`}>
                <div className="font-bold mb-1">⚠️ {alert.event}</div>
                <div className="text-sm opacity-80">{alert.description}</div>
              </div>
            ))}
          </div>
        )}

        {/* 5-Day Forecast */}
        {forecast && !loading && (
          <div>
            {/* Explain what dates are shown */}
            {travelDate && (() => {
              const selected = new Date(travelDate);
              const today = new Date();
              today.setHours(0,0,0,0);
              const daysDiff = Math.ceil((selected - today) / (1000 * 60 * 60 * 24));
              const firstForecastDate = forecast.forecast[0]?.date;
              const forecastStartsFromSelected = firstForecastDate === travelDate;

              return (
                <div className={`mb-4 px-4 py-3 rounded-xl border flex items-start gap-3 ${
                  forecastStartsFromSelected
                    ? 'bg-green-500/10 border-green-500/20'
                    : daysDiff > 5
                    ? 'bg-yellow-500/10 border-yellow-500/20'
                    : 'bg-indigo-500/10 border-indigo-500/20'
                }`}>
                  <span className="text-xl flex-shrink-0">
                    {forecastStartsFromSelected ? '✅' : daysDiff > 5 ? '⚠️' : 'ℹ️'}
                  </span>
                  <div>
                    {forecastStartsFromSelected ? (
                      <p className="text-green-300 text-sm font-medium">
                        Showing 5-day forecast starting from your travel date: <strong>{new Date(travelDate).toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long' })}</strong>
                      </p>
                    ) : daysDiff > 5 ? (
                      <>
                        <p className="text-yellow-300 text-sm font-medium">
                          Your travel date (<strong>{new Date(travelDate).toLocaleDateString('en', { day: 'numeric', month: 'long', year: 'numeric' })}</strong>) is beyond the 5-day forecast range.
                        </p>
                        <p className="text-yellow-200/60 text-xs mt-1">
                          OpenWeatherMap free tier only provides forecasts up to 5 days ahead. Showing the next available 5 days from today as reference.
                        </p>
                      </>
                    ) : (
                      <p className="text-indigo-300 text-sm">
                        Showing forecast from <strong>{new Date(forecast.forecast[0]?.date).toLocaleDateString('en', { day: 'numeric', month: 'short' })}</strong> — closest available data to your travel date.
                      </p>
                    )}
                  </div>
                </div>
              );
            })()}

            <h3 className="text-white font-bold text-xl mb-5">
              📅 {travelDate && new Date(travelDate) <= new Date(forecast.forecast[forecast.forecast.length-1]?.date)
                ? `5-Day Forecast from ${new Date(forecast.forecast[0]?.date).toLocaleDateString('en', { day: 'numeric', month: 'short' })}`
                : '5-Day Forecast (Next Available)'}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
              {forecast.forecast.map((day, idx) => (
                <div key={day.date} className={`rounded-2xl p-5 text-center transition-all border ${
                  travelDate && day.date === travelDate
                    ? 'bg-indigo-500/20 border-indigo-500/50 shadow-lg shadow-indigo-500/20'
                    : 'bg-slate-900/70 border-slate-700/50 hover:border-indigo-500/30'
                }`}>
                  {travelDate && day.date === travelDate && (
                    <div className="text-indigo-400 text-xs font-bold mb-1">YOUR DATE</div>
                  )}
                  <div className="text-slate-400 text-xs mb-3 font-medium">
                    {new Date(day.date + 'T12:00:00').toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' })}
                  </div>
                  <div className="text-4xl mb-3">{getWeatherEmoji(day.condition)}</div>
                  <div className="text-white font-bold text-lg">{day.tempMax}°</div>
                  <div className="text-slate-400 text-sm">{day.tempMin}°</div>
                  <div className="text-slate-500 text-xs mt-2 capitalize">{day.condition}</div>
                  {day.rainfall > 0 && <div className="text-blue-400 text-xs mt-1">💧 {day.rainfall}mm</div>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {!weather && !loading && (
          <div className="text-center py-24">
            <div className="text-7xl mb-6">🌍</div>
            <h3 className="text-slate-200 text-2xl font-bold mb-3">Search a Destination</h3>
            <p className="text-slate-500 text-lg">Enter any city name to get real-time weather data and outfit recommendations.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default WeatherPage;
