/**
 * Enterprise Image Compressor & Optimizer
 * Scales and compresses images via HTML5 Canvas to produce compact, ultra-fast
 * WebP / JPEG base64 data URLs (~10KB-30KB) or validates Cloudinary URLs.
 */

export interface CompressionOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  mimeType?: 'image/webp' | 'image/jpeg';
}

export const compressImageFile = (
  file: File,
  options: CompressionOptions = {}
): Promise<string> => {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      return reject(new Error('Selected file is not an image'));
    }

    const {
      maxWidth = 200,
      maxHeight = 200,
      quality = 0.8,
      mimeType = 'image/webp',
    } = options;

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = (readerEvent) => {
      const img = new Image();
      img.onerror = () => reject(new Error('Failed to decode image'));
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        // Maintain aspect ratio while constraining to bounds
        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          return reject(new Error('Could not get canvas context'));
        }

        // Smooth resampling
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);

        // Export as WebP if supported, fallback to JPEG
        let dataUrl = canvas.toDataURL(mimeType, quality);
        if (!dataUrl || dataUrl.startsWith('data:,')) {
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }

        resolve(dataUrl);
      };

      img.src = readerEvent.target?.result as string;
    };

    reader.readAsDataURL(file);
  });
};

/**
 * Curated Enterprise Profile Avatars (Cloudinary & Unsplash)
 */
export const PRESET_AVATARS = [
  'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_200/v1798301784/servicehub/catalog/photo-1534528741775-53994a69daeb.jpg',
  'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_200/v1798301775/servicehub/catalog/photo-1507003211169-0a1dd7228f2d.jpg',
  'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_200/v1798301768/servicehub/catalog/photo-1494790108377-be9c29b29330.jpg',
  'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_200/v1798301769/servicehub/catalog/photo-1500648767791-00dcc994a43e.jpg',
  'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_200/v1798301797/servicehub/catalog/photo-1573496359142-b8d87734a5a2.jpg',
  'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_200/v1798301794/servicehub/catalog/photo-1560250097-0b93528c311a.jpg',
];

/**
 * Curated Enterprise Cover Banners (Gradient & Architecture)
 */
export const PRESET_COVERS = [
  'linear-gradient(135deg, #0F172A 0%, #1E293B 50%, #334155 100%)', // Midnight Slate
  'linear-gradient(135deg, #E11D48 0%, #BE123C 50%, #881337 100%)', // Crimson Rose
  'linear-gradient(135deg, #2563EB 0%, #1D4ED8 50%, #1E3A8A 100%)', // Royal Blue
  'linear-gradient(135deg, #059669 0%, #047857 50%, #064E3B 100%)', // Emerald Luxury
  'linear-gradient(135deg, #7C3AED 0%, #6D28D9 50%, #4C1D95 100%)', // Purple Velvet
  'linear-gradient(135deg, #D97706 0%, #B45309 50%, #78350F 100%)', // Golden Amber
  'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_800/v1798301814/servicehub/catalog/photo-1618005182384-a83a8bd57fbe.jpg',
  'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_800/v1798301798/servicehub/catalog/photo-1579546929518-9e396f3cc809.jpg',
  'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_800/v1798301777/servicehub/catalog/photo-1507525428034-b723cf961d3e.jpg',
  'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_800/v1798301789/servicehub/catalog/photo-1557683316-973673baf926.jpg',
];

