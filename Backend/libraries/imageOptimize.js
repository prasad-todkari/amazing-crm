const sharp = require('sharp');
const fs = require('fs').promises;
const path = require('path');

const optimizeImage = async (originalPath, optimizedPath) => {
  try {
    // Validate input paths
    if (!originalPath || !optimizedPath) {
      throw new Error('Invalid input or output path');
    }

    // Check if input file exists
    await fs.access(originalPath, fs.constants.R_OK);

    // Get input file extension to preserve format (e.g., PNG, JPEG)
    const ext = path.extname(originalPath).toLowerCase();
    const supportedFormats = ['.jpg', '.jpeg', '.png'];
    if (!supportedFormats.includes(ext)) {
      throw new Error(`Unsupported image format: ${ext}`);
    }

    // Configure sharp pipeline
    const sharpInstance = sharp(originalPath)
      .resize({
        width: 1024,
        height: 1024, // Add max height
        fit: 'inside', // Scale down to fit within 1024x1024, preserving aspect ratio
        withoutEnlargement: true // Prevent upscaling smaller images
      })
      .withMetadata(); // Preserve metadata (optional, remove if not needed)

    // Preserve format: JPEG or PNG
    if (ext === '.png') {
      await sharpInstance
        .png({ quality: 80, compressionLevel: 8 }) // PNG compression
        .toFile(optimizedPath);
    } else {
      await sharpInstance
        .jpeg({ quality: 80, progressive: true }) // Progressive JPEG for faster rendering
        .toFile(optimizedPath);
    }

    // Verify output file was created
    await fs.access(optimizedPath, fs.constants.R_OK);
  } catch (error) {
    console.error(`Failed to optimize image ${originalPath}:`, error.message);
    throw new Error(`Image optimization failed: ${error.message}`);
  }
};

module.exports = { optimizeImage };