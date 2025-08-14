const { google } = require('googleapis');
const fs = require('fs'); // Import standard fs for createReadStream
const fsPromises = require('fs').promises; // Import fs.promises for async operations
const path = require('path');
require('dotenv').config();

// Load service account credentials
const auth = new google.auth.GoogleAuth({
  keyFile: path.resolve(__dirname, '../config/afoozo-driveapi.json'),
  scopes: ['https://www.googleapis.com/auth/drive.file'],
});

// Cache auth client for performance
let cachedClient = null;
async function getDriveClient() {
  if (!cachedClient) {
    cachedClient = await auth.getClient();
  }
  return cachedClient;
}

async function uploadToDrive(filePath, fileName) {
  try {
    // Validate inputs
    if (!filePath || !fileName) {
      throw new Error('Invalid file path or name');
    }
    if (!process.env.FOLDER_ID) {
      throw new Error('Google Drive folder ID not configured');
    }

    // Verify file exists
    await fsPromises.access(filePath, fsPromises.constants.R_OK);

    // Determine MIME type from extension
    const ext = path.extname(fileName).toLowerCase();
    const mimeType = ext === '.png' ? 'image/png' : 'image/jpeg';
    if (!['.jpg', '.jpeg', '.png'].includes(ext)) {
      throw new Error(`Unsupported file extension: ${ext}`);
    }

    const drive = google.drive({ version: 'v3', auth: await getDriveClient() });

    // Upload file
    const fileMetadata = {
      name: path.basename(fileName), // Sanitize filename
      parents: [process.env.FOLDER_ID],
    };
    const media = {
      mimeType,
      body: fs.createReadStream(filePath), // Use standard fs for createReadStream
    };

    const uploadRes = await drive.files.create({
      requestBody: fileMetadata,
      media,
      fields: 'id, webContentLink',
    });

    // Make file public
    await drive.permissions.create({
      fileId: uploadRes.data.id,
      requestBody: { role: 'reader', type: 'anyone' },
    });

    
    const link = uploadRes.data.webContentLink || `https://drive.google.com/uc?id=${uploadRes.data.id}&export=view`;

    return { id: uploadRes.data.id, webContentLink: link };
  } catch (error) {
    console.error(`Failed to upload ${fileName} to Google Drive:`, error.message);
    throw new Error(`Drive upload failed: ${error.message}`);
  }
}

module.exports = uploadToDrive;