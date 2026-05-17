/**
 * Weather Routes
 * Fetches current weather, date-based forecast, and 5-day forecast from OpenWeatherMap API
 */

const express = require('express');
const router = express.Router();
const axios = require('axios');

const OWM_BASE = 'https://api.openweathermap.org/data/2.5';
const OWM_KEY = () => process.env.OPENWEATHER_API_KEY;

// ─── Helper: Infer travel type from city name ─────────────────────────────────
const inferTravelType = (city) => {
  const lower = city.toLowerCase();
  const beach = ['goa', 'miami', 'bali', 'phuket', 'maldives', 'cancun', 'puri', 'kovalam', 'varkala'];
  const mountain = ['manali', 'shimla', 'darjeeling', 'aspen', 'innsbruck', 'queenstown', 'ooty', 'munnar', 'kodaikanal', 'mussoorie', 'nainital'];
  const desert = ['dubai', 'jaisalmer', 'cairo', 'phoenix', 'las vegas', 'jodhpur', 'bikaner'];
  if (beach.some((c) => lower.includes(c))) return 'beach';
  if (mountain.some((c) => lower.includes(c))) return 'mountain';
  if (desert.some((c) => lower.includes(c))) return 'desert';
  return 'city';
};

// ─── Helper: Build standard weather object from OWM current-weather data ──────
const buildWeatherObject = (data, uvIndex = 0) => ({
  city: data.name,
  country: data.sys.country,
  coordinates: data.coord,
  temperature: Math.round(data.main.temp),
  feelsLike: Math.round(data.main.feels_like),
  tempMin: Math.round(data.main.temp_min),
  tempMax: Math.round(data.main.temp_max),
  humidity: data.main.humidity,
  pressure: data.main.pressure,
  windSpeed: data.wind.speed,
  windDirection: data.wind.deg,
  visibility: data.visibility,
  cloudiness: data.clouds.all,
  rainfall: data.rain ? data.rain['1h'] || 0 : 0,
  snowfall: data.snow ? data.snow['1h'] || 0 : 0,
  condition: data.weather[0].main,
  description: data.weather[0].description,
  icon: data.weather[0].icon,
  uvIndex,
  sunrise: new Date(data.sys.sunrise * 1000).toISOString(),
  sunset: new Date(data.sys.sunset * 1000).toISOString(),
  timezone: data.timezone,
  travelType: inferTravelType(data.name),
});

// ─── GET /api/weather/current?city=X&date=YYYY-MM-DD ─────────────────────────
// • No date / today  → live weather
// • Within 5 days    → forecast data for that exact date
// • Beyond 5 days    → current weather + estimate note
router.get('/current', async (req, res) => {
  try {
    const { city, lat, lon, date } = req.query;
    if (!city && (!lat || !lon)) {
      return res.status(400).json({ error: 'City name or coordinates are required' });
    }

    const params = { appid: OWM_KEY(), units: 'metric' };
    if (city) params.q = city;
    else { params.lat = lat; params.lon = lon; }

    // Determine if a future date was requested
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const requestedDate = date ? new Date(date) : null;
    const isFutureDate = requestedDate && requestedDate > today;
    const daysDiff = requestedDate
      ? Math.ceil((requestedDate - today) / (1000 * 60 * 60 * 24))
      : 0;

    // Always fetch current weather (needed for coords + city name)
    const weatherRes = await axios.get(`${OWM_BASE}/weather`, { params });
    const currentData = weatherRes.data;

    // Try to get UV index (non-critical)
    let uvIndex = 0;
    try {
      const uvRes = await axios.get(`${OWM_BASE}/uvi`, {
        params: { appid: OWM_KEY(), lat: currentData.coord.lat, lon: currentData.coord.lon },
      });
      uvIndex = uvRes.data.value;
    } catch { /* ignore */ }

    // ── No date or today → return live weather ────────────────────────────────
    if (!isFutureDate) {
      return res.json({ weather: buildWeatherObject(currentData, uvIndex), isLive: true });
    }

    // ── Within 5 days → pull from forecast API ────────────────────────────────
    if (daysDiff <= 5) {
      try {
        const forecastRes = await axios.get(`${OWM_BASE}/forecast`, {
          params: { ...params, cnt: 40, units: 'metric' },
        });

        const targetDateStr = requestedDate.toISOString().split('T')[0];
        const dayItems = forecastRes.data.list.filter((item) =>
          item.dt_txt.startsWith(targetDateStr)
        );

        if (dayItems.length > 0) {
          const middayItem = dayItems.find((i) => i.dt_txt.includes('12:00')) || dayItems[0];
          const temps = dayItems.map((i) => i.main.temp);
          const conditions = dayItems.map((i) => i.weather[0].main);
          const rainfall = dayItems.reduce((sum, i) => sum + (i.rain?.['3h'] || 0), 0);

          const forecastWeather = {
            city: forecastRes.data.city.name,
            country: forecastRes.data.city.country,
            coordinates: currentData.coord,
            temperature: Math.round(middayItem.main.temp),
            feelsLike: Math.round(middayItem.main.feels_like),
            tempMin: Math.round(Math.min(...temps)),
            tempMax: Math.round(Math.max(...temps)),
            humidity: Math.round(dayItems.reduce((s, i) => s + i.main.humidity, 0) / dayItems.length),
            pressure: middayItem.main.pressure,
            windSpeed: Math.round(dayItems.reduce((s, i) => s + i.wind.speed, 0) / dayItems.length),
            windDirection: middayItem.wind.deg,
            visibility: middayItem.visibility || 10000,
            cloudiness: middayItem.clouds.all,
            rainfall: Math.round(rainfall * 10) / 10,
            snowfall: dayItems.reduce((sum, i) => sum + (i.snow?.['3h'] || 0), 0),
            condition: conditions[Math.floor(conditions.length / 2)],
            description: middayItem.weather[0].description,
            icon: middayItem.weather[0].icon,
            uvIndex,
            sunrise: new Date(currentData.sys.sunrise * 1000).toISOString(),
            sunset: new Date(currentData.sys.sunset * 1000).toISOString(),
            timezone: currentData.timezone,
            travelType: inferTravelType(forecastRes.data.city.name),
            forecastDate: targetDateStr,
            isForecast: true,
          };

          return res.json({
            weather: forecastWeather,
            isLive: false,
            isForecast: true,
            forecastDate: targetDateStr,
          });
        }
      } catch (forecastErr) {
        console.error('Forecast date lookup failed, falling back:', forecastErr.message);
      }
    }

    // ── Beyond 5 days → current weather + estimate note ──────────────────────
    const weather = buildWeatherObject(currentData, uvIndex);
    weather.isEstimate = true;
    weather.estimateNote = `Exact forecast not available for ${date} (beyond 5-day range). Showing current conditions as reference.`;
    return res.json({ weather, isLive: false, isEstimate: true });

  } catch (error) {
    if (error.response?.status === 404) {
      return res.status(404).json({ error: 'City not found. Please check the city name.' });
    }
    if (error.response?.status === 401) {
      return res.status(500).json({ error: 'Weather API key is invalid or missing.' });
    }
    console.error('Weather fetch error:', error.message);
    res.status(500).json({ error: 'Failed to fetch weather data' });
  }
});

// ─── GET /api/weather/forecast?city=X&date=YYYY-MM-DD ────────────────────────
// Returns 5-day forecast starting from the given date (or today if no date)
router.get('/forecast', async (req, res) => {
  try {
    const { city, lat, lon, date } = req.query;
    if (!city && (!lat || !lon)) {
      return res.status(400).json({ error: 'City name or coordinates are required' });
    }

    const params = { appid: OWM_KEY(), units: 'metric', cnt: 40 };
    if (city) params.q = city;
    else { params.lat = lat; params.lon = lon; }

    const forecastRes = await axios.get(`${OWM_BASE}/forecast`, { params });
    const data = forecastRes.data;

    // Group 3-hourly readings into daily summaries
    const dailyMap = {};
    data.list.forEach((item) => {
      const d = item.dt_txt.split(' ')[0];
      if (!dailyMap[d]) {
        dailyMap[d] = { date: d, temps: [], humidity: [], conditions: [], icons: [], rainfall: 0, windSpeed: [] };
      }
      dailyMap[d].temps.push(item.main.temp);
      dailyMap[d].humidity.push(item.main.humidity);
      dailyMap[d].conditions.push(item.weather[0].main);
      dailyMap[d].icons.push(item.weather[0].icon);
      dailyMap[d].rainfall += item.rain ? item.rain['3h'] || 0 : 0;
      dailyMap[d].windSpeed.push(item.wind.speed);
    });

    const allDays = Object.values(dailyMap).map((day) => ({
      date: day.date,
      tempMin: Math.round(Math.min(...day.temps)),
      tempMax: Math.round(Math.max(...day.temps)),
      avgTemp: Math.round(day.temps.reduce((a, b) => a + b, 0) / day.temps.length),
      humidity: Math.round(day.humidity.reduce((a, b) => a + b, 0) / day.humidity.length),
      condition: day.conditions[Math.floor(day.conditions.length / 2)],
      icon: day.icons[Math.floor(day.icons.length / 2)],
      rainfall: Math.round(day.rainfall * 10) / 10,
      windSpeed: Math.round(day.windSpeed.reduce((a, b) => a + b, 0) / day.windSpeed.length),
    }));

    // Filter to start from requested date if provided
    let forecast = allDays;
    if (date) {
      const targetDate = new Date(date);
      targetDate.setHours(0, 0, 0, 0);
      const fromDate = allDays.filter((d) => new Date(d.date) >= targetDate);
      forecast = fromDate.length > 0 ? fromDate.slice(0, 5) : allDays.slice(0, 5);
    } else {
      forecast = allDays.slice(0, 5);
    }

    res.json({
      city: data.city.name,
      country: data.city.country,
      forecast,
      fromDate: date || null,
    });
  } catch (error) {
    if (error.response?.status === 404) {
      return res.status(404).json({ error: 'City not found' });
    }
    console.error('Forecast fetch error:', error.message);
    res.status(500).json({ error: 'Failed to fetch forecast data' });
  }
});

// ─── GET /api/weather/alerts?city=X ──────────────────────────────────────────
router.get('/alerts', async (req, res) => {
  try {
    const { city } = req.query;
    if (!city) return res.status(400).json({ error: 'City is required' });

    const geoRes = await axios.get(`${OWM_BASE}/weather`, {
      params: { q: city, appid: OWM_KEY(), units: 'metric' },
    });
    const { lat, lon } = geoRes.data.coord;

    let alerts = [];
    try {
      const oneCallRes = await axios.get('https://api.openweathermap.org/data/3.0/onecall', {
        params: { lat, lon, appid: OWM_KEY(), exclude: 'minutely,hourly,daily,current' },
      });
      alerts = oneCallRes.data.alerts || [];
    } catch {
      // Free tier fallback — generate rule-based alerts from current conditions
      const temp = geoRes.data.main.temp;
      const condition = geoRes.data.weather[0].main;
      const windSpeed = geoRes.data.wind.speed;
      if (temp > 40) alerts.push({ event: 'Heat Wave', description: 'Extreme heat. Stay hydrated and avoid direct sunlight.', severity: 'high' });
      if (temp < 0) alerts.push({ event: 'Freezing Temperatures', description: 'Sub-zero temperatures. Wear heavy insulation.', severity: 'high' });
      if (condition === 'Thunderstorm') alerts.push({ event: 'Thunderstorm Warning', description: 'Thunderstorms expected. Avoid open areas.', severity: 'high' });
      if (condition === 'Snow') alerts.push({ event: 'Snowfall Alert', description: 'Heavy snowfall possible. Wear waterproof gear.', severity: 'medium' });
      if (windSpeed > 15) alerts.push({ event: 'High Wind Warning', description: 'Strong winds. Secure loose clothing and accessories.', severity: 'medium' });
    }

    res.json({ city: geoRes.data.name, alerts });
  } catch (error) {
    console.error('Alerts fetch error:', error.message);
    res.status(500).json({ error: 'Failed to fetch weather alerts' });
  }
});

module.exports = router;
