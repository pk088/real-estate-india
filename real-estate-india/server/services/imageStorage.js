const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const cloudinary = require('cloudinary').v2;

const uploadsDir = path.join(__dirname, '..', 'uploads');
const EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

const cloudinaryEnabled = () =>
  Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);

if (cloudinaryEnabled()) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

/** Saves one multer file (memory buffer). Returns { url, publicId }. */
async function saveImage(file) {
  if (cloudinaryEnabled()) {
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: 'real-estate-india',
          resource_type: 'image',
          transformation: [{ width: 1600, height: 1200, crop: 'limit', quality: 'auto' }],
        },
        (err, result) => (err ? reject(err) : resolve({ url: result.secure_url, publicId: result.public_id }))
      );
      stream.end(file.buffer);
    });
  }
  // Local fallback for development when Cloudinary is not configured.
  fs.mkdirSync(uploadsDir, { recursive: true });
  const name = crypto.randomBytes(12).toString('hex') + (EXT[file.mimetype] || '.jpg');
  await fs.promises.writeFile(path.join(uploadsDir, name), file.buffer);
  const base = process.env.SERVER_URL || 'http://localhost:5000';
  return { url: `${base}/uploads/${name}`, publicId: `local:${name}` };
}

async function deleteImage(publicId) {
  if (!publicId || publicId.startsWith('seed:')) return;
  try {
    if (publicId.startsWith('local:')) {
      const file = path.basename(publicId.slice(6));
      await fs.promises.unlink(path.join(uploadsDir, file)).catch(() => {});
    } else if (cloudinaryEnabled()) {
      await cloudinary.uploader.destroy(publicId);
    }
  } catch (e) {
    console.warn('Could not delete image', publicId, e.message);
  }
}

module.exports = { saveImage, deleteImage };
