const multer = require('multer');
const path = require('path');
const fs = require('fs');
const sharp = require('sharp');

// Ensure upload directories exist
const uploadDirs = [
  path.join(__dirname, '../../uploads/images'),
  path.join(__dirname, '../../uploads/videos'),
  path.join(__dirname, '../../uploads/audio'),
  path.join(__dirname, '../../uploads/thumbnails')
];

uploadDirs.forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Helper to parse human-readable sizes, e.g., "50MB", "10mb", "1048576"
function parseFileSize(input, fallbackBytes) {
  if (!input) return fallbackBytes;
  if (typeof input === 'number') return input;
  const trimmed = String(input).trim();
  const mbMatch = trimmed.match(/^(\d+)\s*mb?$/i);
  const kbMatch = trimmed.match(/^(\d+)\s*kb?$/i);
  const gbMatch = trimmed.match(/^(\d+)\s*gb?$/i);
  if (mbMatch) return parseInt(mbMatch[1], 10) * 1024 * 1024;
  if (kbMatch) return parseInt(kbMatch[1], 10) * 1024;
  if (gbMatch) return parseInt(gbMatch[1], 10) * 1024 * 1024 * 1024;
  const numeric = parseInt(trimmed, 10);
  if (!isNaN(numeric)) return numeric;
  return fallbackBytes;
}

const DEFAULT_MAX_FILE_BYTES = 50 * 1024 * 1024; // 50MB

// Configure multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let uploadPath = '';
    
    if (file.mimetype.startsWith('image/')) {
      uploadPath = path.join(__dirname, '../../uploads/images');
    } else if (file.mimetype.startsWith('video/')) {
      uploadPath = path.join(__dirname, '../../uploads/videos');
    } else if (file.mimetype.startsWith('audio/')) {
      uploadPath = path.join(__dirname, '../../uploads/audio');
    } else {
      return cb(new Error('Invalid file type'), false);
    }
    
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  }
});

// File filter
const fileFilter = (req, file, cb) => {
  const allowedImageTypes = process.env.ALLOWED_IMAGE_TYPES?.split(',') || ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  const allowedVideoTypes = process.env.ALLOWED_VIDEO_TYPES?.split(',') || ['video/mp4', 'video/webm', 'video/ogg'];
  const allowedAudioTypes = process.env.ALLOWED_AUDIO_TYPES?.split(',') || ['audio/mp3', 'audio/wav', 'audio/ogg', 'audio/m4a'];
  
  const allAllowedTypes = [...allowedImageTypes, ...allowedVideoTypes, ...allowedAudioTypes];
  
  if (allAllowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`File type ${file.mimetype} not allowed`), false);
  }
};

// Configure multer
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: parseFileSize(process.env.MAX_FILE_SIZE, DEFAULT_MAX_FILE_BYTES),
    files: 1
  }
});

// Middleware to generate thumbnails for images
const generateThumbnail = async (req, res, next) => {
  if (req.file && req.file.mimetype.startsWith('image/')) {
    try {
      const thumbnailPath = path.join(__dirname, '../../uploads/thumbnails', 'thumb-' + req.file.filename);
      
      await sharp(req.file.path)
        .resize(300, 300, { fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality: 80 })
        .toFile(thumbnailPath);
      
      req.thumbnailPath = thumbnailPath.replace(/\\/g, '/');
      req.thumbnailUrl = '/uploads/thumbnails/' + 'thumb-' + req.file.filename;
    } catch (error) {
      console.error('Thumbnail generation error:', error);
      // Continue without thumbnail
    }
  }
  next();
};

// Middleware to get file dimensions for images
const getFileDimensions = async (req, res, next) => {
  if (req.file && req.file.mimetype.startsWith('image/')) {
    try {
      const metadata = await sharp(req.file.path).metadata();
      req.fileDimensions = {
        width: metadata.width,
        height: metadata.height
      };
    } catch (error) {
      console.error('Dimension extraction error:', error);
    }
  }
  next();
};

module.exports = {
  upload,
  generateThumbnail,
  getFileDimensions
};
