import { FIELD_LIMITS } from '../types/tournament';

/**
 * Resizes an uploaded image file to fit safely under Firestore document limits
 * and returns a compact JPEG data URL.
 */
export function resizeImageToDataUrl(
  file: File,
  maxWidth = 720,
  quality = 0.78,
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please select a valid image file.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image data.'));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / Math.max(img.width, 1));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Image processing is not supported.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);

        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        if (dataUrl.length > FIELD_LIMITS.imageDataMaxChars) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.55);
        }
        if (dataUrl.length > FIELD_LIMITS.imageDataMaxChars) {
          const smaller = document.createElement('canvas');
          smaller.width = Math.round(width * 0.65);
          smaller.height = Math.round(height * 0.65);
          const sCtx = smaller.getContext('2d');
          if (sCtx) {
            sCtx.drawImage(canvas, 0, 0, smaller.width, smaller.height);
            dataUrl = smaller.toDataURL('image/jpeg', 0.52);
          }
        }

        if (dataUrl.length > FIELD_LIMITS.imageDataMaxChars) {
          reject(
            new Error(
              'Image is still too large after compression. Choose a simpler image.',
            ),
          );
          return;
        }
        resolve(dataUrl);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
