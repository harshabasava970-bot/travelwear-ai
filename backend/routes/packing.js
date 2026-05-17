/**
 * Packing Assistant Routes
 * Generates smart packing checklists and exports them as PDF
 */

const express = require('express');
const router = express.Router();
const PDFDocument = require('pdfkit');

// ─── Generate packing list based on trip details ──────────────────────────────
const generatePackingList = (destination, weather, duration, travelType, gender) => {
  const { temperature, condition, rainfall, uvIndex } = weather;
  const days = parseInt(duration) || 7;

  const list = {
    clothing: [],
    footwear: [],
    accessories: [],
    toiletries: [],
    documents: [],
    electronics: [],
    health: [],
    miscellaneous: [],
  };

  // ── Clothing based on weather ───────────────────────────────────────────────
  if (temperature <= 10) {
    list.clothing.push(
      `${Math.ceil(days * 1.2)} Thermal inner wear sets`,
      `${Math.ceil(days / 2)} Woolen sweaters`,
      `${Math.ceil(days / 3)} Heavy jackets/parkas`,
      `${days} Warm socks`,
      `${Math.ceil(days / 2)} Long-sleeve shirts`,
      `${Math.ceil(days / 2)} Warm trousers/jeans`
    );
  } else if (temperature <= 20) {
    list.clothing.push(
      `${days} T-shirts or casual shirts`,
      `${Math.ceil(days / 2)} Light jackets or cardigans`,
      `${Math.ceil(days / 2)} Jeans or chinos`,
      `${days} Socks`,
      `1 Formal outfit (if needed)`
    );
  } else {
    list.clothing.push(
      `${days} Light cotton/linen shirts`,
      `${Math.ceil(days / 2)} Shorts or light trousers`,
      `${days} Breathable socks`,
      `${Math.ceil(days / 3)} Casual dresses/kurtas`
    );
  }

  if (gender === 'female') {
    list.clothing.push('Scarves/dupatta (versatile for sun/cold/modesty)', 'Comfortable innerwear sets');
  }

  if (condition === 'Rain' || rainfall > 0) {
    list.clothing.push('Waterproof raincoat or poncho', 'Quick-dry clothing (2-3 sets)');
  }

  if (travelType === 'beach') {
    list.clothing.push(`${Math.ceil(days / 3)} Swimwear sets`, 'Beach cover-up or sarong', 'Rash guard (UV protection)');
  }

  if (travelType === 'mountain') {
    list.clothing.push('Moisture-wicking base layers (2 sets)', 'Fleece mid-layer', 'Windproof outer shell');
  }

  // ── Footwear ────────────────────────────────────────────────────────────────
  list.footwear.push('Comfortable walking shoes/sneakers');
  if (temperature <= 10) list.footwear.push('Insulated boots', 'Thick woolen socks (extra pair)');
  if (condition === 'Rain' || rainfall > 0) list.footwear.push('Waterproof boots or rain shoes');
  if (travelType === 'beach') list.footwear.push('Flip-flops or sandals', 'Water shoes');
  if (travelType === 'mountain') list.footwear.push('Hiking boots with ankle support', 'Trekking socks');
  list.footwear.push('1 Pair formal/smart casual shoes');

  // ── Accessories ─────────────────────────────────────────────────────────────
  if (temperature > 25 || uvIndex > 5) {
    list.accessories.push('Sunglasses (UV400 protection)', 'Wide-brim hat or cap', 'SPF 50+ sunscreen');
  }
  if (temperature <= 15) {
    list.accessories.push('Warm scarf', 'Gloves', 'Beanie or warm hat');
  }
  if (condition === 'Rain' || rainfall > 0) {
    list.accessories.push('Compact travel umbrella', 'Waterproof bag cover');
  }
  list.accessories.push('Belt', 'Watch or fitness tracker', 'Sunglasses case');

  // ── Toiletries ──────────────────────────────────────────────────────────────
  list.toiletries.push(
    'Toothbrush & toothpaste',
    'Shampoo & conditioner (travel size)',
    'Body wash/soap',
    'Deodorant',
    'Moisturizer/lotion',
    'Lip balm',
    'Razor & shaving kit',
    'Nail clippers',
    'Hair brush/comb',
    'Feminine hygiene products (if needed)'
  );
  if (uvIndex > 5) list.toiletries.push('After-sun lotion', 'SPF lip balm');

  // ── Documents ───────────────────────────────────────────────────────────────
  list.documents.push(
    'Passport / National ID',
    'Visa documents (if required)',
    'Travel insurance documents',
    'Hotel booking confirmations',
    'Flight/train tickets',
    'Emergency contact list',
    'Photocopies of all documents',
    'Travel itinerary'
  );

  // ── Electronics ─────────────────────────────────────────────────────────────
  list.electronics.push(
    'Smartphone & charger',
    'Portable power bank',
    'Universal travel adapter',
    'Earphones/headphones',
    'Camera (optional)',
    'Laptop/tablet (if needed)',
    'E-reader (optional)'
  );

  // ── Health & Safety ─────────────────────────────────────────────────────────
  list.health.push(
    'Personal medications',
    'Basic first aid kit',
    'Pain relievers (paracetamol/ibuprofen)',
    'Antacids & digestive aids',
    'Antiseptic cream & bandages',
    'Insect repellent',
    'Hand sanitizer',
    'Face masks'
  );
  if (travelType === 'mountain') list.health.push('Altitude sickness medication', 'Blister plasters');
  if (temperature > 35) list.health.push('Oral rehydration salts', 'Cooling spray');

  // ── Miscellaneous ───────────────────────────────────────────────────────────
  list.miscellaneous.push(
    'Reusable water bottle',
    'Travel pillow',
    'Eye mask & earplugs',
    'Snacks for journey',
    'Small backpack/daypack',
    'Luggage locks',
    'Laundry bag',
    'Ziplock bags (various sizes)',
    'Travel-size laundry detergent'
  );
  if (travelType === 'mountain') list.miscellaneous.push('Trekking poles', 'Headlamp with extra batteries');
  if (travelType === 'beach') list.miscellaneous.push('Beach bag', 'Waterproof phone pouch');

  return list;
};

// ─── POST /api/packing/generate ───────────────────────────────────────────────
router.post('/generate', async (req, res) => {
  try {
    const { destination, weather, duration, travelType, gender } = req.body;

    if (!destination || !weather) {
      return res.status(400).json({ error: 'Destination and weather data are required' });
    }

    const packingList = generatePackingList(destination, weather, duration, travelType, gender);

    res.json({
      destination,
      duration: duration || 7,
      packingList,
      generatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Packing list error:', error.message);
    res.status(500).json({ error: 'Failed to generate packing list' });
  }
});

// ─── POST /api/packing/download-pdf ───────────────────────────────────────────
router.post('/download-pdf', async (req, res) => {
  try {
    const { destination, duration, packingList, weather } = req.body;

    if (!packingList) {
      return res.status(400).json({ error: 'Packing list data is required' });
    }

    // Create PDF document
    const doc = new PDFDocument({ margin: 50, size: 'A4' });

    // Set response headers for PDF download
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="packing-list-${destination?.replace(/\s+/g, '-') || 'trip'}.pdf"`);

    doc.pipe(res);

    // ── PDF Header ────────────────────────────────────────────────────────────
    doc.fontSize(24).fillColor('#2C3E50').text('✈ TravelWear AI', { align: 'center' });
    doc.fontSize(14).fillColor('#7F8C8D').text('Smart Packing Checklist', { align: 'center' });
    doc.moveDown(0.5);

    // ── Trip Details ──────────────────────────────────────────────────────────
    doc.roundedRect(50, doc.y, 495, 60, 8).fill('#EBF5FB');
    doc.moveUp(0.5);
    doc.fontSize(12).fillColor('#2C3E50');
    doc.text(`📍 Destination: ${destination || 'Your Trip'}`, 65, doc.y + 10);
    doc.text(`📅 Duration: ${duration || 7} days`, 65, doc.y + 5);
    if (weather) {
      doc.text(`🌡 Weather: ${weather.temperature}°C, ${weather.condition}`, 65, doc.y + 5);
    }
    doc.moveDown(2);

    // ── Packing Categories ────────────────────────────────────────────────────
    const categoryIcons = {
      clothing: '👕 Clothing',
      footwear: '👟 Footwear',
      accessories: '🕶 Accessories',
      toiletries: '🧴 Toiletries',
      documents: '📄 Documents',
      electronics: '📱 Electronics',
      health: '💊 Health & Safety',
      miscellaneous: '🎒 Miscellaneous',
    };

    const categoryColors = {
      clothing: '#3498DB',
      footwear: '#E67E22',
      accessories: '#9B59B6',
      toiletries: '#1ABC9C',
      documents: '#E74C3C',
      electronics: '#2ECC71',
      health: '#F39C12',
      miscellaneous: '#95A5A6',
    };

    Object.entries(packingList).forEach(([category, items]) => {
      if (!items || items.length === 0) return;

      // Check if we need a new page
      if (doc.y > 680) doc.addPage();

      // Category header
      const color = categoryColors[category] || '#2C3E50';
      doc.fontSize(13).fillColor(color).text(categoryIcons[category] || category.toUpperCase(), { underline: false });
      doc.moveDown(0.3);

      // Items with checkboxes
      items.forEach((item) => {
        if (doc.y > 720) doc.addPage();
        doc.fontSize(10).fillColor('#2C3E50');
        doc.rect(65, doc.y + 2, 10, 10).stroke('#BDC3C7');
        doc.text(`  ${item}`, 80, doc.y, { continued: false });
        doc.moveDown(0.2);
      });

      doc.moveDown(0.5);
    });

    // ── Footer ────────────────────────────────────────────────────────────────
    doc.moveDown(1);
    doc.fontSize(9).fillColor('#BDC3C7')
      .text(`Generated by TravelWear AI on ${new Date().toLocaleDateString()}`, { align: 'center' });
    doc.text('Have a safe and stylish journey! ✈', { align: 'center' });

    doc.end();
  } catch (error) {
    console.error('PDF generation error:', error.message);
    res.status(500).json({ error: 'Failed to generate PDF' });
  }
});

module.exports = router;
