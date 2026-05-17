/**
 * User Profile Routes
 * Manages user preferences, travel history, and saved outfits
 */

const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const User = require('../models/User');

// ─── GET /api/user/profile ─────────────────────────────────────────────────────
router.get('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json({ user });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// ─── PUT /api/user/profile ─────────────────────────────────────────────────────
router.put('/profile', protect, async (req, res) => {
  try {
    const { name, gender, preferences, profileImage } = req.body;

    const updateData = {};
    if (name) updateData.name = name;
    if (gender) updateData.gender = gender;
    if (preferences) updateData.preferences = { ...req.user.preferences, ...preferences };
    if (profileImage) updateData.profileImage = profileImage;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select('-password');

    res.json({ message: 'Profile updated successfully', user });
  } catch (error) {
    console.error('Profile update error:', error.message);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// ─── POST /api/user/travel-history ────────────────────────────────────────────
router.post('/travel-history', protect, async (req, res) => {
  try {
    const { destination, weather } = req.body;

    if (!destination) {
      return res.status(400).json({ error: 'Destination is required' });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        $push: {
          travelHistory: {
            $each: [{ destination, weather, visitedAt: new Date() }],
            $slice: -20, // Keep last 20 entries
          },
        },
      },
      { new: true }
    ).select('travelHistory');

    res.json({ message: 'Travel history updated', travelHistory: user.travelHistory });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update travel history' });
  }
});

// ─── POST /api/user/save-outfit ────────────────────────────────────────────────
router.post('/save-outfit', protect, async (req, res) => {
  try {
    const { destination, weather, outfit } = req.body;

    if (!destination || !outfit) {
      return res.status(400).json({ error: 'Destination and outfit data are required' });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        $push: {
          savedOutfits: {
            $each: [{ destination, weather, outfit, savedAt: new Date() }],
            $slice: -50, // Keep last 50 saved outfits
          },
        },
      },
      { new: true }
    ).select('savedOutfits');

    res.json({ message: 'Outfit saved successfully', savedOutfits: user.savedOutfits });
  } catch (error) {
    res.status(500).json({ error: 'Failed to save outfit' });
  }
});

// ─── DELETE /api/user/saved-outfit/:index ─────────────────────────────────────
router.delete('/saved-outfit/:id', protect, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $pull: { savedOutfits: { _id: req.params.id } } },
      { new: true }
    ).select('savedOutfits');

    res.json({ message: 'Outfit removed', savedOutfits: user.savedOutfits });
  } catch (error) {
    res.status(500).json({ error: 'Failed to remove outfit' });
  }
});

// ─── GET /api/user/travel-history ─────────────────────────────────────────────
router.get('/travel-history', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('travelHistory');
    res.json({ travelHistory: user.travelHistory.reverse() });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch travel history' });
  }
});

// ─── GET /api/user/saved-outfits ──────────────────────────────────────────────
router.get('/saved-outfits', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('savedOutfits');
    res.json({ savedOutfits: user.savedOutfits.reverse() });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch saved outfits' });
  }
});

module.exports = router;
