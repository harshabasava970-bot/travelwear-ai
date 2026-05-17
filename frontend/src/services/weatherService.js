/**
 * Weather Service – Updated to support date-based forecast queries
 */
import api from './api';

// ── Fetch weather for a city, optionally for a specific date ──────────────────
export const fetchCurrentWeather = async (city, date = null) => {
  const params = new URLSearchParams({ city });
  if (date) params.append('date', date);
  const { data } = await api.get(`/weather/current?${params.toString()}`);
  return { ...data.weather, isLive: data.isLive, isForecast: data.isForecast, isEstimate: data.isEstimate, estimateNote: data.estimateNote };
};

// ── Fetch 5-day forecast starting from a given date ───────────────────────────
export const fetchForecast = async (city, date = null) => {
  const params = new URLSearchParams({ city });
  if (date) params.append('date', date);
  const { data } = await api.get(`/weather/forecast?${params.toString()}`);
  return data;
};

// ── Fetch weather alerts ──────────────────────────────────────────────────────
export const fetchAlerts = async (city) => {
  const { data } = await api.get(`/weather/alerts?city=${encodeURIComponent(city)}`);
  return data;
};

// ── Map weather condition to emoji ────────────────────────────────────────────
export const getWeatherEmoji = (condition) => {
  const map = {
    Clear: '☀️', Sunny: '☀️', Clouds: '☁️', Rain: '🌧️',
    Drizzle: '🌦️', Thunderstorm: '⛈️', Snow: '❄️',
    Mist: '🌫️', Fog: '🌫️', Haze: '🌫️', Smoke: '🌫️',
    Dust: '🌪️', Sand: '🌪️', Tornado: '🌪️',
  };
  return map[condition] || '🌤️';
};

// ── Map condition to CSS class ────────────────────────────────────────────────
export const getWeatherClass = (condition) => {
  if (!condition) return 'weather-clear';
  const c = condition.toLowerCase();
  if (c.includes('clear') || c.includes('sunny')) return 'weather-sunny';
  if (c.includes('cloud')) return 'weather-cloudy';
  if (c.includes('rain') || c.includes('drizzle')) return 'weather-rainy';
  if (c.includes('snow')) return 'weather-snowy';
  if (c.includes('storm') || c.includes('thunder')) return 'weather-stormy';
  return 'weather-clear';
};

// ── Get UV index label ────────────────────────────────────────────────────────
export const getUVLabel = (uv) => {
  if (uv <= 2) return { label: 'Low', color: 'text-green-400' };
  if (uv <= 5) return { label: 'Moderate', color: 'text-yellow-400' };
  if (uv <= 7) return { label: 'High', color: 'text-orange-400' };
  if (uv <= 10) return { label: 'Very High', color: 'text-red-400' };
  return { label: 'Extreme', color: 'text-purple-400' };
};
