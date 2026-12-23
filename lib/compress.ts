'use client';

/** Downscale + re-encode an image in the browser before upload. */
export async function compressImage(file: File, maxSide = 1500, quality = 0.82): Promise<File> {
  if (!file.type.startsWith('image/')) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    const w = Math.max(1, Math.round(bitmap.width * scale));
    const h = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bitmap, 0, 0, w, h);
    let q = quality;
    let blob: Blob | null = await new Promise((res) => canvas.toBlob((b) => res(b), 'image/jpeg', q));
    while (blob && blob.size > 1_100_000 && q > 0.5) {
      q -= 0.12;
      blob = await new Promise((res) => canvas.toBlob((b) => res(b), 'image/jpeg', q));
    }
    if (!blob) return file;
    return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' });
  } catch {
    return file;
  }
}
