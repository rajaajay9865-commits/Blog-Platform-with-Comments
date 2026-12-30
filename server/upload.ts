import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import multer from 'multer';

export const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    if (!fs.existsSync(UPLOADS_DIR)) {
      fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    }
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = MIME_TO_EXT[file.mimetype.toLowerCase()];
    if (!ext) {
      cb(new Error('Only JPEG, PNG, WebP, and GIF images are allowed.'), '');
      return;
    }
    const safeName = `${Date.now()}-${crypto.randomUUID()}${ext}`;
    cb(null, safeName);
  },
});

const fileFilter: multer.Options['fileFilter'] = (_req, file, cb) => {
  if (Object.prototype.hasOwnProperty.call(MIME_TO_EXT, file.mimetype.toLowerCase())) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Please upload a JPEG, PNG, WebP, or GIF image.'));
  }
};

export const imageUpload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
});

export function isUploadedFileUrl(urlPath: string): boolean {
  return typeof urlPath === 'string' && /^\/uploads\/[a-zA-Z0-9._-]+$/.test(urlPath);
}

export function safeDeleteUploadedFile(urlPath: string): void {
  if (!isUploadedFileUrl(urlPath)) {
    return;
  }
  const filename = path.basename(urlPath);
  const resolved = path.resolve(UPLOADS_DIR, filename);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep)) {
    return;
  }
  try {
    if (fs.existsSync(resolved)) {
      fs.unlinkSync(resolved);
    }
  } catch {
    // Ignore cleanup errors for missing/locked files
  }
}

export function countUploadedFiles(): number {
  try {
    if (!fs.existsSync(UPLOADS_DIR)) {
      return 0;
    }
    return fs.readdirSync(UPLOADS_DIR).filter((name) => !name.startsWith('.')).length;
  } catch {
    return 0;
  }
}
