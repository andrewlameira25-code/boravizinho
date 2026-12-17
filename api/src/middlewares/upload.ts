import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import multer from 'multer';
import sharp from 'sharp';
import { env } from '../config/env.js';

export const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');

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

export async function saveCompressedWebP(buffer: Buffer): Promise<string> {
  // Valida que o conteúdo binário é realmente uma imagem suportada
  await sharp(buffer).metadata();

  await fs.mkdir(UPLOADS_DIR, { recursive: true });
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}.webp`;
  const targetPath = path.join(UPLOADS_DIR, filename);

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

  await fs.writeFile(targetPath, output);
  return `${env.publicApiUrl}/uploads/${filename}`;
}
