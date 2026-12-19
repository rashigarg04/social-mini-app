const cloudinary = require('cloudinary').v2;

const PLACEHOLDERS = new Set([
  'your_cloud_name',
  'your_api_key',
  'your_api_secret',
]);

const isRealValue = (value) => {
  const trimmed = typeof value === 'string' ? value.trim() : '';
  return Boolean(trimmed && !PLACEHOLDERS.has(trimmed));
};

const isCloudinaryConfigured = () => {
  return (
    isRealValue(process.env.CLOUDINARY_CLOUD_NAME) &&
    isRealValue(process.env.CLOUDINARY_API_KEY) &&
    isRealValue(process.env.CLOUDINARY_API_SECRET)
  );
};

const configureCloudinary = () => {
  if (!isCloudinaryConfigured()) {
    console.warn(
      'Cloudinary credentials are not fully configured. Image uploads will return a configuration error until set in .env.'
    );
    return false;
  }

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });

  return true;
};

const uploadBufferToCloudinary = (buffer, folder = 'mini-social-app/posts') => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [{ quality: 'auto', fetch_format: 'auto' }],
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    stream.end(buffer);
  });
};

const deleteFromCloudinary = async (publicId) => {
  if (!publicId || !isCloudinaryConfigured()) return;
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (err) {
    console.error('Failed to delete image from Cloudinary:', err.message);
  }
};

const fileBufferToDataUrl = (file) => {
  const mimeType = file.mimetype || 'image/jpeg';
  const base64 = file.buffer.toString('base64');
  return `data:${mimeType};base64,${base64}`;
};

/**
 * Uploads an image to Cloudinary when credentials are configured,
 * otherwise stores it as a base64 Data URL in MongoDB so image posting
 * works out of the box without extra collections.
 */
const storeImage = async (file, folder = 'mini-social-app/posts') => {
  if (isCloudinaryConfigured()) {
    const uploadResult = await uploadBufferToCloudinary(file.buffer, folder);
    return {
      url: uploadResult.secure_url,
      publicId: uploadResult.public_id || '',
      storage: 'cloudinary',
    };
  }

  return {
    url: fileBufferToDataUrl(file),
    publicId: '',
    storage: 'mongodb',
  };
};

module.exports = {
  cloudinary,
  isCloudinaryConfigured,
  configureCloudinary,
  uploadBufferToCloudinary,
  deleteFromCloudinary,
  storeImage,
};
