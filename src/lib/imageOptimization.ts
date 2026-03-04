/**
 * Image Optimization Utilities
 * Automatically converts images to WebP format for better performance
 * 
 * In production, this would use:
 * - Cloudinary (cloudinary.com)
 * - ImageKit (imagekit.io)
 * - AWS S3 + Lambda
 * - Vercel Blob
 */

export interface ImageUploadResult {
  success: boolean;
  url?: string;
  error?: string;
}

/**
 * Convert any image URL to WebP format using Cloudinary URL transformation
 * This is a client-side ready URL transformation
 */
export function getOptimizedImageUrl(
  url: string,
  options: {
    width?: number;
    height?: number;
    quality?: number;
    format?: 'webp' | 'avif' | 'jpg' | 'png';
  } = {}
): string {
  const { width, height, quality = 80, format = 'webp' } = options;

  // If using Cloudinary, transform the URL
  if (url.includes('cloudinary.com')) {
    const transformations: string[] = [];
    
    if (width) transformations.push(`w_${width}`);
    if (height) transformations.push(`h_${height}`);
    transformations.push(`c_fill`); // crop to fill
    transformations.push(`q_${quality}`);
    transformations.push(`f_${format}`);
    
    // Insert transformation in URL
    const uploadIndex = url.indexOf('/upload/');
    if (uploadIndex !== -1) {
      return url.slice(0, uploadIndex + 8) + 
             transformations.join(',') + '/' + 
             url.slice(uploadIndex + 8);
    }
  }

  // For other providers or direct URLs, return original
  // In production, you'd use a proxy service
  return url;
}

/**
 * Check if an image URL is already in WebP format
 */
export function isWebP(url: string): boolean {
  return url.toLowerCase().includes('.webp');
}

/**
 * Generate responsive image srcSet for optimal loading
 */
export function generateSrcSet(
  baseUrl: string,
  widths: number[] = [320, 640, 768, 1024, 1280, 1920]
): string {
  return widths
    .map(w => `${getOptimizedImageUrl(baseUrl, { width: w })} ${w}w`)
    .join(', ');
}

/**
 * Generate blur placeholder for lazy loading
 * Returns a tiny base64 encoded version
 */
export function getBlurPlaceholder(width: number = 20): string {
  // In production, this would be a real blurred thumbnail
  // For now, return a placeholder
  return `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${width}' height='${width}'%3E%3Crect fill='%23121212' width='${width}' height='${width}'/%3E%3C/svg%3E`;
}

/**
 * Mock function to optimize image on upload
 * In production, integrate with Cloudinary/ImageKit
 */
export async function optimizeImageOnUpload(
  file: File
): Promise<ImageUploadResult> {
  try {
    // Check file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      return { success: false, error: 'File size exceeds 10MB limit' };
    }

    // Check file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
      return { success: false, error: 'Invalid file type. Allowed: JPEG, PNG, WebP, GIF' };
    }

    // In production, upload to Cloudinary/ImageKit and get optimized URL
    // For now, we'll use the file's object URL
    const objectUrl = URL.createObjectURL(file);
    
    return {
      success: true,
      url: objectUrl
    };
  } catch (error) {
    console.error('Error optimizing image:', error);
    return { success: false, error: 'Failed to optimize image' };
  }
}

/**
 * Image configuration for different use cases
 */
export const imageConfig = {
  avatar: {
    width: 200,
    height: 200,
    quality: 85,
  },
  post: {
    width: 1080,
    height: 1350, // 4:5 ratio for Instagram-like
    quality: 80,
  },
  story: {
    width: 1080,
    height: 1920, // 9:16 ratio
    quality: 85,
  },
  cover: {
    width: 1920,
    height: 1080,
    quality: 75,
  },
  thumbnail: {
    width: 320,
    height: 320,
    quality: 70,
  },
} as const;

/**
 * Get optimized image URL based on use case
 */
export function getImageForUseCase(
  url: string,
  useCase: keyof typeof imageConfig
): string {
  const config = imageConfig[useCase];
  return getOptimizedImageUrl(url, config);
}
