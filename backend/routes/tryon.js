/**
 * Virtual Try-On Route
 * Uses Replicate IDM-VTON — correct model version and input format
 */

const express = require('express');
const router = express.Router();
const axios = require('axios');

const REPLICATE_KEY = () => process.env.REPLICATE_API_KEY;
const REPLICATE_API = 'https://api.replicate.com/v1';

// ── Correct IDM-VTON model version on Replicate ───────────────────────────────
// Model: cuuupid/idm-vton — latest working version
const MODEL = 'cuuupid/idm-vton';

// ── Outfit catalog — clean product shots (no person in image) ────────────────
const OUTFITS = {
  casual_tee:    { name: 'Casual T-Shirt',  url: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=512&q=85', desc: 'Light cotton t-shirt, upper body', weather: 'Hot / Sunny' },
  winter_jacket: { name: 'Winter Jacket',   url: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=512&q=85', desc: 'Heavy insulated jacket, upper body', weather: 'Cold / Snow' },
  beach_shirt:   { name: 'Beach Shirt',     url: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=512&q=85', desc: 'Floral beach shirt, upper body', weather: 'Beach / Humid' },
  raincoat:      { name: 'Raincoat',        url: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=512&q=85', desc: 'Waterproof rain jacket, upper body', weather: 'Rainy' },
  formal_shirt:  { name: 'Formal Shirt',    url: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=512&q=85', desc: 'Smart casual formal shirt, upper body', weather: 'Mild / City' },
  hoodie:        { name: 'Hoodie',          url: 'https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=512&q=85', desc: 'Comfortable pullover hoodie, upper body', weather: 'Cool / Cloudy' },
  summer_dress:  { name: 'Summer Dress',    url: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=512&q=85', desc: 'Light flowy summer dress, full body', weather: 'Hot / Sunny' },
  linen_shirt:   { name: 'Linen Shirt',     url: 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=512&q=85', desc: 'Breathable linen shirt, upper body', weather: 'Desert / Hot' },
};

// ── GET /api/tryon/outfits ────────────────────────────────────────────────────
router.get('/outfits', (req, res) => {
  res.json({
    outfits: Object.entries(OUTFITS).map(([id, v]) => ({
      id, name: v.name, imageUrl: v.url, desc: v.desc, weather: v.weather,
    })),
  });
});

// ── Helper: get latest model version from Replicate ───────────────────────────
const getLatestVersion = async () => {
  const res = await axios.get(`${REPLICATE_API}/models/${MODEL}/versions`, {
    headers: { Authorization: `Bearer ${REPLICATE_KEY()}` },
    timeout: 10000,
  });
  return res.data.results[0].id;
};

// ── POST /api/tryon/generate ──────────────────────────────────────────────────
router.post('/generate', async (req, res) => {
  try {
    const { userImageBase64, outfitId } = req.body;

    if (!userImageBase64) return res.status(400).json({ error: 'User image is required' });
    if (!outfitId || !OUTFITS[outfitId]) return res.status(400).json({ error: 'Valid outfit ID is required' });
    if (!REPLICATE_KEY()) return res.status(500).json({ error: 'Replicate API key not configured' });

    const outfit = OUTFITS[outfitId];
    console.log(`[TryOn] Starting: ${outfit.name}`);

    // Get latest model version
    let version;
    try {
      version = await getLatestVersion();
      console.log(`[TryOn] Using version: ${version.substring(0, 16)}...`);
    } catch (e) {
      console.error('[TryOn] Could not fetch version:', e.message);
      // Fallback to known working version
      version = 'c871bb9b046607b680449ecbae55fd8c6d945e0a1948644bf2361b3d021d3ff4';
    }

    // Create prediction — human_img must be the actual user's photo as data URL
    const predictionRes = await axios.post(
      `${REPLICATE_API}/predictions`,
      {
        version,
        input: {
          human_img: userImageBase64,   // ← user's actual photo (base64 data URL)
          garm_img: outfit.url,         // ← garment image URL
          garment_des: outfit.desc,
          is_checked: true,
          is_checked_crop: false,
          denoise_steps: 30,
          seed: 42,
          category: 'upper_body',
        },
      },
      {
        headers: {
          Authorization: `Bearer ${REPLICATE_KEY()}`,
          'Content-Type': 'application/json',
          Prefer: 'wait=60',
        },
        timeout: 120000,
      }
    );

    const prediction = predictionRes.data;
    console.log(`[TryOn] Prediction: ${prediction.id}, status: ${prediction.status}`);

    // Immediate success
    if (prediction.status === 'succeeded' && prediction.output) {
      const out = Array.isArray(prediction.output) ? prediction.output[0] : prediction.output;
      return res.json({ success: true, generatedImage: out, outfitName: outfit.name });
    }
    if (prediction.status === 'failed') {
      throw new Error(prediction.error || 'Prediction failed');
    }

    // Poll for result
    const id = prediction.id;
    for (let i = 0; i < 40; i++) {
      await new Promise((r) => setTimeout(r, 2000));
      const poll = await axios.get(`${REPLICATE_API}/predictions/${id}`, {
        headers: { Authorization: `Bearer ${REPLICATE_KEY()}` },
        timeout: 10000,
      });
      const { status, output, error } = poll.data;
      console.log(`[TryOn] Poll ${i + 1}: ${status}`);
      if (status === 'succeeded' && output) {
        const out = Array.isArray(output) ? output[0] : output;
        return res.json({ success: true, generatedImage: out, outfitName: outfit.name });
      }
      if (status === 'failed') throw new Error(error || 'Failed');
    }

    res.status(408).json({ error: 'Timed out. Please try again.' });

  } catch (error) {
    console.error('[TryOn] Error:', error.response?.data || error.message);
    if (error.response?.status === 401) return res.status(401).json({ error: 'Invalid Replicate API key.' });
    if (error.response?.status === 402) return res.status(402).json({ error: 'Replicate credits exhausted.' });
    res.status(500).json({ error: error.response?.data?.detail || error.message || 'Generation failed.' });
  }
});

router.post('/generate-simple', (req, res) => res.status(503).json({ error: 'Use /generate' }));

module.exports = router;
