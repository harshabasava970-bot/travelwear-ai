/**
 * Clothing Recommendation Routes
 * Generates AI-powered outfit recommendations based on weather conditions
 */

const express = require('express');
const router = express.Router();
const { optionalAuth } = require('../middleware/auth');
const ClothingRecommendation = require('../models/ClothingRecommendation');

// ─── Rule-based clothing engine ───────────────────────────────────────────────
const getClothingRecommendation = (weather, gender = 'unisex', travelType = 'general', budget = 'mid-range') => {
  const { temperature, humidity, condition, rainfall, windSpeed, uvIndex } = weather;

  let topWear = [], bottomWear = [], footwear = [], accessories = [], essentials = [], colorPalette = [];

  // ── Temperature-based clothing ──────────────────────────────────────────────
  if (temperature <= 5) {
    // Very cold
    topWear = gender === 'female'
      ? ['Heavy winter coat', 'Thermal inner wear', 'Woolen sweater', 'Turtleneck']
      : ['Heavy parka jacket', 'Thermal base layer', 'Fleece hoodie', 'Woolen sweater'];
    bottomWear = ['Thermal leggings', 'Insulated pants', 'Woolen socks'];
    footwear = ['Insulated snow boots', 'Thick woolen socks'];
    accessories = ['Woolen scarf', 'Thermal gloves', 'Beanie hat', 'Ear muffs'];
    colorPalette = ['#2C3E50', '#7F8C8D', '#BDC3C7', '#E8D5B7', '#8B4513'];
  } else if (temperature <= 15) {
    // Cold
    topWear = gender === 'female'
      ? ['Warm jacket', 'Cardigan', 'Long-sleeve shirt', 'Light sweater']
      : ['Bomber jacket', 'Hoodie', 'Long-sleeve shirt', 'Light sweater'];
    bottomWear = ['Jeans', 'Chinos', 'Warm leggings'];
    footwear = ['Ankle boots', 'Sneakers with thick socks', 'Loafers'];
    accessories = ['Light scarf', 'Beanie', 'Gloves'];
    colorPalette = ['#2C3E50', '#8E44AD', '#2980B9', '#27AE60', '#E67E22'];
  } else if (temperature <= 25) {
    // Mild / comfortable
    topWear = gender === 'female'
      ? ['Light blouse', 'T-shirt', 'Casual dress', 'Denim jacket']
      : ['Polo shirt', 'Casual shirt', 'Light jacket', 'T-shirt'];
    bottomWear = ['Jeans', 'Chinos', 'Casual trousers', 'Midi skirt'];
    footwear = ['Sneakers', 'Loafers', 'Casual sandals'];
    accessories = ['Sunglasses', 'Light watch', 'Tote bag'];
    colorPalette = ['#3498DB', '#2ECC71', '#F39C12', '#E74C3C', '#9B59B6'];
  } else if (temperature <= 35) {
    // Hot
    topWear = gender === 'female'
      ? ['Cotton tank top', 'Sleeveless blouse', 'Light sundress', 'Linen shirt']
      : ['Cotton t-shirt', 'Linen shirt', 'Sleeveless shirt', 'Light polo'];
    bottomWear = ['Shorts', 'Light cotton trousers', 'Linen pants', 'Flowy skirt'];
    footwear = ['Sandals', 'Flip-flops', 'Breathable sneakers'];
    accessories = ['Sunglasses', 'Wide-brim hat', 'Sunscreen SPF 50+'];
    colorPalette = ['#F1C40F', '#E67E22', '#E74C3C', '#FFEAA7', '#DFE6E9'];
  } else {
    // Extreme heat
    topWear = gender === 'female'
      ? ['Loose cotton dress', 'Linen top', 'UV-protective shirt']
      : ['Loose linen shirt', 'UV-protective t-shirt', 'Moisture-wicking top'];
    bottomWear = ['Loose cotton shorts', 'Linen trousers', 'Breathable pants'];
    footwear = ['Open sandals', 'Breathable canvas shoes'];
    accessories = ['Wide-brim sun hat', 'UV-blocking sunglasses', 'Cooling towel'];
    colorPalette = ['#FFFFFF', '#F8F9FA', '#FFF3CD', '#D4EDDA', '#CCE5FF'];
  }

  // ── Rain adjustments ────────────────────────────────────────────────────────
  if (condition === 'Rain' || condition === 'Drizzle' || rainfall > 0) {
    topWear.unshift('Waterproof raincoat');
    footwear = ['Waterproof boots', 'Rain shoes', ...footwear.slice(0, 1)];
    accessories.push('Compact travel umbrella', 'Waterproof bag cover');
    essentials.push('Waterproof phone pouch', 'Quick-dry towel');
  }

  // ── Thunderstorm adjustments ────────────────────────────────────────────────
  if (condition === 'Thunderstorm') {
    topWear.unshift('Heavy waterproof jacket');
    essentials.push('Emergency poncho', 'Waterproof backpack');
  }

  // ── Snow adjustments ────────────────────────────────────────────────────────
  if (condition === 'Snow') {
    topWear.unshift('Waterproof snow jacket');
    footwear = ['Waterproof snow boots with grip', ...footwear.slice(0, 1)];
    accessories.push('Hand warmers', 'Waterproof gloves');
  }

  // ── High UV adjustments ─────────────────────────────────────────────────────
  if (uvIndex > 6) {
    accessories.push('SPF 50+ sunscreen', 'UV-protective clothing');
    essentials.push('Lip balm with SPF');
  }

  // ── High wind adjustments ───────────────────────────────────────────────────
  if (windSpeed > 10) {
    accessories.push('Windproof jacket', 'Secure hat with chin strap');
  }

  // ── Travel type adjustments ─────────────────────────────────────────────────
  if (travelType === 'beach') {
    topWear.push('Swimwear', 'Beach cover-up');
    footwear.push('Water shoes', 'Beach sandals');
    accessories.push('Beach bag', 'Waterproof sunscreen');
    essentials.push('Beach towel', 'Snorkeling gear (optional)');
  } else if (travelType === 'mountain') {
    topWear.push('Moisture-wicking base layer', 'Fleece mid-layer');
    footwear = ['Hiking boots', 'Trekking socks', ...footwear.slice(0, 1)];
    accessories.push('Trekking poles', 'Headlamp');
    essentials.push('First aid kit', 'Energy bars', 'Water bottle');
  } else if (travelType === 'desert') {
    topWear.push('Loose long-sleeve shirt (sun protection)');
    accessories.push('Keffiyeh or neck gaiter', 'Dust mask');
    essentials.push('Extra water bottles', 'Electrolyte sachets');
  }

  // ── Budget-based suggestions ────────────────────────────────────────────────
  const budgetNote =
    budget === 'budget' ? 'Look for affordable options at H&M, Zara, or local markets.'
    : budget === 'luxury' ? 'Consider premium brands like North Face, Patagonia, or designer labels.'
    : 'Mid-range brands like Uniqlo, Gap, or Marks & Spencer offer great value.';

  // ── Generate outfit description ─────────────────────────────────────────────
  const outfitDescription = `For ${temperature}°C ${condition.toLowerCase()} weather in ${travelType} destination, 
    we recommend ${topWear[0].toLowerCase()} paired with ${bottomWear[0]?.toLowerCase() || 'comfortable bottoms'}. 
    ${rainfall > 0 ? 'Rain protection is essential. ' : ''}
    ${uvIndex > 6 ? 'High UV – sun protection is critical. ' : ''}
    ${budgetNote}`;

  return {
    topWear: [...new Set(topWear)],
    bottomWear: [...new Set(bottomWear)],
    footwear: [...new Set(footwear)],
    accessories: [...new Set(accessories)],
    essentials: [...new Set(essentials)],
    colorPalette,
    outfitDescription,
  };
};

// ─── POST /api/clothing/recommend ─────────────────────────────────────────────
router.post('/recommend', optionalAuth, async (req, res) => {
  try {
    const { weather, destination, gender, travelType, budget } = req.body;

    if (!weather || !destination) {
      return res.status(400).json({ error: 'Weather data and destination are required' });
    }

    const recommendation = getClothingRecommendation(weather, gender, travelType, budget);

    // Save recommendation to DB
    const saved = await ClothingRecommendation.create({
      userId: req.user?._id || null,
      destination,
      weather,
      recommendation,
      travelType: travelType || 'general',
      budget: budget || 'mid-range',
      gender: gender || 'unisex',
    });

    res.json({ recommendation, id: saved._id });
  } catch (error) {
    console.error('Clothing recommendation error:', error.message);
    res.status(500).json({ error: 'Failed to generate clothing recommendation' });
  }
});

// ─── GET /api/clothing/history ─────────────────────────────────────────────────
router.get('/history', async (req, res) => {
  try {
    const { destination, limit = 10 } = req.query;
    const query = destination ? { destination: new RegExp(destination, 'i') } : {};
    const history = await ClothingRecommendation.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .select('-__v');
    res.json({ history });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch recommendation history' });
  }
});

module.exports = router;
