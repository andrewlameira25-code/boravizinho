'use client';

import { useEffect, useState } from 'react';
import Cropper, { type Area } from 'react-easy-crop';
import { X, ZoomIn } from 'lucide-react';

interface ImageCropModalProps {
  file: File;
  aspect: number;
  cropShape?: 'rect' | 'round';
  title?: string;
  onCancel: () => void;
  onConfirm: (croppedFile: File) => void | Promise<void>;
}

async function createCroppedFile(imageSrc: string, pixelCrop: Area, originalName: string): Promise<File> {
  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Falha ao carregar imagem para recorte.'));
    img.src = imageSrc;
  });

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(pixelCrop.width));
  canvas.height = Math.max(1, Math.round(pixelCrop.height));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas indisponível.');

  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    canvas.width,
    canvas.height,
  );

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Erro ao gerar imagem recortada.'))),
      'image/jpeg',
      0.92,
    );
  });

  const baseName = originalName.replace(/\.[^.]+$/, '') || 'imagem';
  return new File([blob], `${baseName}.jpg`, { type: 'image/jpeg' });
}

export function ImageCropModal({
  file,
  aspect,
  cropShape = 'rect',
  title = 'Ajustar e recortar foto',
  onCancel,
  onConfirm,
}: ImageCropModalProps) {
  const [imageUrl, setImageUrl] = useState<string>('');
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    const objectUrl = URL.createObjectURL(file);
    setImageUrl(objectUrl);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && !processing) onCancel();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onCancel, processing]);

  async function handleConfirm() {
    if (!imageUrl || !croppedAreaPixels || processing) return;
    setProcessing(true);
    try {
      const croppedFile = await createCroppedFile(imageUrl, croppedAreaPixels, file.name);
      await onConfirm(croppedFile);
    } finally {
      setProcessing(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[60] bg-black/70 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="crop-modal-title"
    >
      <div className="bg-white rounded-card max-w-md w-full p-5 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 id="crop-modal-title" className="font-bold text-base text-ink">
            {title}
          </h3>
          <button
            type="button"
            disabled={processing}
            onClick={onCancel}
            aria-label="Cancelar recorte"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center text-gray-500 hover:text-ink"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="relative h-72 sm:h-80 w-full bg-gray-900 rounded-lg overflow-hidden">
          {imageUrl && (
            <Cropper
              image={imageUrl}
              crop={crop}
              zoom={zoom}
              aspect={aspect}
              cropShape={cropShape}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={(_area, areaPixels) => setCroppedAreaPixels(areaPixels)}
            />
          )}
        </div>

        <div className="flex items-center gap-3">
          <ZoomIn className="w-4 h-4 text-gray-500 shrink-0" aria-hidden="true" />
          <label htmlFor="crop-zoom" className="sr-only">
            Zoom da imagem
          </label>
          <input
            id="crop-zoom"
            type="range"
            min={1}
            max={3}
            step={0.05}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="w-full accent-brand-green"
          />
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            disabled={processing}
            onClick={onCancel}
            className="min-h-[44px] px-4 rounded-btn border border-gray-300 text-sm font-semibold"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={processing}
            onClick={handleConfirm}
            className="flex-1 min-h-[44px] rounded-btn bg-brand-green text-white text-sm font-bold disabled:opacity-60"
          >
            {processing ? 'Enviando...' : 'Recortar e enviar'}
          </button>
        </div>
      </div>
    </div>
  );
}
