/**
 * Image Upload Routes
 * Handles user photo uploads for virtual try-on feature
 */

const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const sharp = require('sharp');
const upload = require('../middleware/upload');
const { optionalAuth } = require('../middleware/auth');

// ─── POST /api/upload/photo ────────────────────────────────────────────────────
router.post('/photo', optionalAuth, upload.single('photo'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }

    const originalPath = req.file.path;
    const filename = req.file.filename;
    const nameWithoutExt = path.parse(filename).name;

    // Process image with Sharp – resize and optimize
    const processedFilename = `processed-${nameWithoutExt}.webp`;
    const processedPath = path.join(path.dirname(originalPath), processedFilename);

    await sharp(originalPath)
      .resize(800, 1200, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 85 })
      .toFile(processedPath);

    // Get image metadata for body dimension estimation
    const metadata = await sharp(originalPath).metadata();

    // Clean up original file after processing
    fs.unlink(originalPath, () => {});

    const baseUrl = `${req.protocol}://${req.get('host')}`;

    res.json({
      message: 'Photo uploaded successfully',
      imageUrl: `${baseUrl}/uploads/${processedFilename}`,
      filename: processedFilename,
      dimensions: {
        width: metadata.width,
        height: metadata.height,
      },
      // Estimated body proportions for avatar generation
      bodyEstimate: {
        aspectRatio: (metadata.height / metadata.width).toFixed(2),
        orientation: metadata.height > metadata.width ? 'portrait' : 'landscape',
      },
    });
  } catch (error) {
    console.error('Upload error:', error.message);
    // Clean up file if processing failed
    if (req.file?.path && fs.existsSync(req.file.path)) {
      fs.unlink(req.file.path, () => {});
    }
    res.status(500).json({ error: 'Failed to process uploaded image' });
  }
});

// ─── DELETE /api/upload/photo/:filename ───────────────────────────────────────
router.delete('/photo/:filename', optionalAuth, (req, res) => {
  try {
    const { filename } = req.params;

    // Security: prevent path traversal
    const safeName = path.basename(filename);
    const filePath = path.join(__dirname, '../uploads', safeName);

    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      res.json({ message: 'File deleted successfully' });
    } else {
      res.status(404).json({ error: 'File not found' });
    }
  } catch (error) {
    console.error('Delete error:', error.message);
    res.status(500).json({ error: 'Failed to delete file' });
  }
});

module.exports = router;
