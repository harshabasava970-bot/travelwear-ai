/**
 * Clothing Recommendation Model
 * Stores AI-generated outfit recommendations linked to weather conditions
 */

const mongoose = require('mongoose');

const clothingRecommendationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null, // Allow anonymous recommendations
    },
    destination: {
      type: String,
      required: true,
      trim: true,
    },
    weather: {
      temperature: Number,
      feelsLike: Number,
      humidity: Number,
      windSpeed: Number,
      uvIndex: Number,
      condition: String,
      description: String,
      rainfall: Number,
    },
    recommendation: {
      topWear: [String],
      bottomWear: [String],
      footwear: [String],
      accessories: [String],
      essentials: [String],
      colorPalette: [String],
      outfitDescription: String,
    },
    travelType: {
      type: String,
      enum: ['beach', 'mountain', 'city', 'desert', 'forest', 'general'],
      default: 'general',
    },
    budget: {
      type: String,
      enum: ['budget', 'mid-range', 'luxury'],
      default: 'mid-range',
    },
    gender: {
      type: String,
      enum: ['male', 'female', 'non-binary', 'unisex'],
      default: 'unisex',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ClothingRecommendation', clothingRecommendationSchema);
