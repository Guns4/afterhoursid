/**
 * Image SEO Utility
 * Automated alt tags, WebP conversion, and Core Web Vitals optimization
 */

import { v2 as cloudinary } from "cloudinary";

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 * Generate SEO-friendly alt text for venue images
 * @param venueName - Name of the venue
 * @param imageType - Type of image (cover, interior, menu, etc.)
 * @param city - City location
 * @returns Optimized alt text
 */
export function generateImageAlt(
  venueName: string,
  imageType: string,
  city?: string
): string {
  const typeLabels: Record<string, string> = {
    cover: "Tampilan Utama",
    interior: "Interior",
    exterior: "Tampilan Luar",
    menu: "Menu",
    event: "Acara",
    vip: "Area VIP",
    bar: "Bar",
    stage: "Panggung",
    outdoor: "Area Outdoor",
    facility: "Fasilitas",
  };

  const label = typeLabels[imageType.toLowerCase()] || imageType;
  const cityPart = city ? ` ${city}` : "";

  return `${label} ${venueName}${cityPart} - AfterNightID`;
}

/**
 * Generate multiple alt texts for a venue
 */
export function generateVenueAltTexts(
  venueName: string,
  city?: string
): Record<string, string> {
  return {
    cover: generateImageAlt(venueName, "cover", city),
    interior: generateImageAlt(venueName, "interior", city),
    exterior: generateImageAlt(venueName, "exterior", city),
    menu: generateImageAlt(venueName, "menu", city),
    event: generateImageAlt(venueName, "event", city),
    vip: generateImageAlt(venueName, "vip", city),
    bar: generateImageAlt(venueName, "bar", city),
  };
}

/**
 * Cloudinary transformation presets for optimization
 */
export const IMAGE_TRANSFORMATIONS = {
  // Thumbnail for cards (Core Web Vitals optimized)
  thumbnail: {
    width: 400,
    height: 300,
    crop: "fill",
    gravity: "auto",
    quality: "auto",
    fetch_format: "auto",
    format: "webp",
  },

  // Medium for preview
  medium: {
    width: 800,
    height: 600,
    crop: "fill",
    gravity: "auto",
    quality: "auto:good",
    fetch_format: "auto",
    format: "webp",
  },

  // Large for full display
  large: {
    width: 1200,
    height: 800,
    crop: "fill",
    gravity: "auto",
    quality: "auto:best",
    fetch_format: "auto",
    format: "webp",
  },

  // Original for download
  original: {
    quality: "auto",
    fetch_format: "auto",
  },

  // Avatar/Profile
  avatar: {
    width: 200,
    height: 200,
    crop: "fill",
    gravity: "face",
    quality: "auto",
    fetch_format: "auto",
    format: "webp",
    radius: "max",
  },

  // Story format (9:16)
  story: {
    width: 1080,
    height: 1920,
    crop: "fill",
    gravity: "auto",
    quality: "auto",
    fetch_format: "auto",
    format: "webp",
  },
} as const;

/**
 * Get optimized Cloudinary URL
 */
export function getOptimizedImageUrl(
  publicId: string,
  transformation: keyof typeof IMAGE_TRANSFORMATIONS = "medium"
): string {
  const options = IMAGE_TRANSFORMATIONS[transformation];
  
  return cloudinary.url(publicId, {
    ...options,
    secure: true,
  });
}

/**
 * Generate responsive image srcset
 */
export function generateSrcSet(publicId: string): string {
  const widths = [400, 800, 1200, 1600];
  
  return widths
    .map((w) => {
      const url = cloudinary.url(publicId, {
        width: w,
        crop: "scale",
        quality: "auto",
        fetch_format: "auto",
        format: "webp",
        secure: true,
      });
      return `${url} ${w}w`;
    })
    .join(", ");
}

/**
 * Upload image with SEO optimization
 */
export async function uploadImage(
  file: string | Buffer,
  options?: {
    folder?: string;
    publicId?: string;
    alt?: string;
  }
): Promise<{
  publicId: string;
  url: string;
  secureUrl: string;
  width: number;
  height: number;
  format: string;
}> {
  const result = await cloudinary.uploader.upload(
    typeof file === "string" ? file : `data:image/jpeg;base64,${file.toString("base64")}`,
    {
      folder: options?.folder || "afternightid",
      public_id: options?.publicId,
      resource_type: "image",
      transformation: [
        { quality: "auto", fetch_format: "auto" },
      ],
      context: options?.alt ? { alt: options.alt } : undefined,
    }
  );

  return {
    publicId: result.public_id,
    url: result.url,
    secureUrl: result.secure_url,
    width: result.width,
    height: result.height,
    format: result.format,
  };
}

/**
 * Delete image from Cloudinary
 */
export async function deleteImage(publicId: string): Promise<boolean> {
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    return result.result === "ok";
  } catch (error) {
    console.error("Error deleting image:", error);
    return false;
  }
}

/**
 * Generate LCP-optimized image URL
 * Use this for hero images to improve Core Web Vitals
 */
export function getLCPOptimizedUrl(publicId: string): string {
  return cloudinary.url(publicId, {
    width: 1200,
    height: 800,
    crop: "fill",
    gravity: "auto",
    quality: "auto:best",
    fetch_format: "auto",
    format: "webp",
    secure: true,
    // Preload hint for browser
    preload: true,
  });
}

/**
 * Generate blur placeholder for lazy loading
 */
export async function generateBlurPlaceholder(publicId: string): Promise<string> {
  // Generate a tiny base64 blurred version
  const result = await cloudinary.url(publicId, {
    width: 20,
    quality: "auto:low",
    effect: "blur:1000",
    fetch_format: "auto",
    format: "webp",
  });
  
  return result;
}
