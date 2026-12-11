export const SAFE_DATA_IMAGE_RE =
  /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i;

export const MAX_PRODUCT_DATA_URL_LENGTH = 450_000;
export const TARGET_PRODUCT_DATA_URL_LENGTH = 260_000;
export const MAX_PRODUCT_DATA_URL_SERVER_LENGTH = 950_000;

export function isDataImageUrl(value: string): boolean {
  return SAFE_DATA_IMAGE_RE.test(value.trim());
}

export function isValidProductImageSource(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (/^(blob:|javascript:|vbscript:|file:)/i.test(trimmed)) return false;

  if (trimmed.startsWith('data:')) {
    return (
      SAFE_DATA_IMAGE_RE.test(trimmed) &&
      trimmed.length <= MAX_PRODUCT_DATA_URL_SERVER_LENGTH
    );
  }

  // Relative path starting with single /
  if (trimmed.startsWith('/')) {
    return /^\/(?!\/)[^\s"'<>]+$/.test(trimmed) && trimmed.length <= 2048;
  }

  // Direct http(s) URL
  try {
    const parsed = new URL(trimmed);
    return (
      (parsed.protocol === 'https:' || parsed.protocol === 'http:') &&
      trimmed.length <= 2048 &&
      !/[\s"'<>]/.test(trimmed)
    );
  } catch {
    return false;
  }
}

export function estimateDataUrlKb(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  const base64Len = commaIdx >= 0 ? dataUrl.length - commaIdx - 1 : dataUrl.length;
  return Math.max(1, Math.round((base64Len * 0.75) / 1024));
}

export function compressProductImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const looksLikeImage =
      file.type.startsWith('image/') ||
      /\.(png|jpe?g|webp|gif|bmp|avif)$/i.test(file.name);
    if (!looksLikeImage) {
      reject(new Error('Please select a PNG, JPG, or WEBP image file.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected image file.'));
    reader.onload = () => {
      const rawDataUrl = String(reader.result || '');
      const img = new Image();
      img.onerror = () =>
        reject(new Error('Unsupported or corrupted image file. Use PNG, JPG, or WEBP.'));
      img.onload = () => {
        const attempts: Array<{ maxDim: number; quality: number }> = [
          { maxDim: 760, quality: 0.84 },
          { maxDim: 640, quality: 0.75 },
          { maxDim: 520, quality: 0.65 },
          { maxDim: 420, quality: 0.54 },
        ];

        let bestCandidate = '';

        for (const { maxDim, quality } of attempts) {
          const scale = Math.min(
            1,
            maxDim / Math.max(img.naturalWidth || img.width || 1, img.naturalHeight || img.height || 1)
          );
          const targetW = Math.max(
            1,
            Math.round((img.naturalWidth || img.width || 1) * scale)
          );
          const targetH = Math.max(
            1,
            Math.round((img.naturalHeight || img.height || 1) * scale)
          );

          const canvas = document.createElement('canvas');
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Image processing is unavailable in this browser.'));
            return;
          }

          // Try WebP first to preserve optional transparent packshot backgrounds compactly
          ctx.clearRect(0, 0, targetW, targetH);
          ctx.drawImage(img, 0, 0, targetW, targetH);
          const webpCandidate = canvas.toDataURL('image/webp', quality);
          if (
            webpCandidate.startsWith('data:image/webp;base64,') &&
            SAFE_DATA_IMAGE_RE.test(webpCandidate)
          ) {
            if (!bestCandidate || webpCandidate.length < bestCandidate.length) {
              bestCandidate = webpCandidate;
            }
            if (webpCandidate.length <= TARGET_PRODUCT_DATA_URL_LENGTH) {
              resolve(webpCandidate);
              return;
            }
          }

          // Fallback to crisp white-backed JPEG for maximum compatibility and compact size
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, targetW, targetH);
          ctx.drawImage(img, 0, 0, targetW, targetH);
          const jpegCandidate = canvas.toDataURL('image/jpeg', quality);
          if (SAFE_DATA_IMAGE_RE.test(jpegCandidate)) {
            if (!bestCandidate || jpegCandidate.length < bestCandidate.length) {
              bestCandidate = jpegCandidate;
            }
            if (jpegCandidate.length <= TARGET_PRODUCT_DATA_URL_LENGTH) {
              resolve(jpegCandidate);
              return;
            }
          }
        }

        if (
          !bestCandidate ||
          !SAFE_DATA_IMAGE_RE.test(bestCandidate) ||
          bestCandidate.length > MAX_PRODUCT_DATA_URL_LENGTH
        ) {
          reject(
            new Error(
              'Image is too large even after compression. Please use a smaller PNG, JPG, or WEBP file.'
            )
          );
          return;
        }

        resolve(bestCandidate);
      };
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  });
}
