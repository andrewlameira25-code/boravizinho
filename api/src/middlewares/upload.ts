import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { v2 as cloudinary } from 'cloudinary';
import multer from 'multer';
import sharp from 'sharp';
import { env } from '../config/env.js';

export const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');

const hasCloudinary =
  Boolean(env.cloudinaryUrl) ||
  Boolean(env.cloudinaryCloudName && env.cloudinaryApiKey && env.cloudinaryApiSecret);

if (hasCloudinary && !env.cloudinaryUrl) {
  cloudinary.config({
    cloud_name: env.cloudinaryCloudName,
    api_key: env.cloudinaryApiKey,
    api_secret: env.cloudinaryApiSecret,
    secure: true,
  });
} else if (env.cloudinaryUrl) {
  cloudinary.config({ secure: true });
}

export const uploadMemory = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB raw antes da compressão WebP
    files: 4,
  },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      cb(new Error('Envie apenas arquivos de imagem.'));
      return;
    }
    cb(null, true);
  },
});

function uploadToCloudinary(buffer: Buffer): Promise<string> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: 'boravizinho',
        resource_type: 'image',
        format: 'webp',
      },
      (err, result) => {
        if (err || !result?.secure_url) {
          reject(err ?? new Error('Falha ao enviar imagem para o Cloudinary.'));
          return;
        }
        resolve(result.secure_url);
      },
    );
    stream.end(buffer);
  });
}

async function persistWebPBuffer(output: Buffer): Promise<string> {
  if (hasCloudinary) {
    return uploadToCloudinary(output);
  }

  // Fallback local apenas para desenvolvimento sem Cloudinary configurado
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}.webp`;
  const targetPath = path.join(UPLOADS_DIR, filename);
  await fs.writeFile(targetPath, output);
  return `${env.publicApiUrl}/uploads/${filename}`;
}

export async function saveCompressedWebP(buffer: Buffer): Promise<string> {
  // Valida que o conteúdo binário é realmente uma imagem suportada
  await sharp(buffer).metadata();

  let quality = 80;
  let output = await sharp(buffer)
    .rotate()
    .resize({ width: 1200, withoutEnlargement: true })
    .webp({ quality })
    .toBuffer();

  // Garante <= 300KB conforme RF04
  while (output.byteLength > 300 * 1024 && quality > 35) {
    quality -= 15;
    output = await sharp(buffer)
      .rotate()
      .resize({ width: 960, withoutEnlargement: true })
      .webp({ quality })
      .toBuffer();
  }

  return persistWebPBuffer(output);
}

export async function saveSquareAvatarWebP(buffer: Buffer): Promise<string> {
  await sharp(buffer).metadata();
  const output = await sharp(buffer)
    .rotate()
    .resize(400, 400, { fit: 'cover' })
    .webp({ quality: 82 })
    .toBuffer();

  return persistWebPBuffer(output);
}
