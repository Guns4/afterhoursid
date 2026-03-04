/**
 * Slug Utility for SEO-friendly URLs
 * Creates unique slugs based on Venue Name + City
 */

import slugify from "slugify";

/**
 * Generate a unique slug from venue name and city
 * @param name - Venue name
 * @param city - City name
 * @param uniqueId - Optional unique identifier (ID, timestamp, etc.)
 * @returns SEO-friendly slug
 */
export function generateVenueSlug(
  name: string,
  city: string,
  uniqueId?: string
): string {
  const baseSlug = slugify(`${name} ${city}`, {
    lower: true,
    strict: true,
    locale: "id", // Indonesian locale
  });

  // Add unique identifier if provided
  if (uniqueId) {
    return `${baseSlug}-${uniqueId}`;
  }

  return baseSlug;
}

/**
 * Extract venue name and city from slug
 * @param slug - The URL slug
 * @returns Object with name and city
 */
export function parseVenueSlug(slug: string): {
  name: string;
  city: string;
  uniqueId?: string;
} {
  const parts = slug.split("-");
  
  // Look for numeric ID at the end (common pattern)
  const idMatch = slug.match(/-(\d+)$/);
  
  if (idMatch) {
    const uniqueId = idMatch[1];
    const baseSlug = slug.replace(`-${uniqueId}`, "");
    
    // Assume last word is city (common pattern: venue-name-city)
    const nameParts = baseSlug.split("-");
    const city = nameParts.pop() || "";
    const name = nameParts.join(" ");
    
    return {
      name: formatSlugPart(name),
      city: formatSlugPart(city),
      uniqueId,
    };
  }
  
  // No ID, try to split name and city
  const nameParts = parts.slice(0, -1);
  const city = parts[parts.length - 1];
  
  return {
    name: formatSlugPart(nameParts.join(" ")),
    city: formatSlugPart(city),
  };
}

/**
 * Format a slug part back to readable text
 */
function formatSlugPart(text: string): string {
  return text
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

/**
 * Generate URL-friendly slug
 */
export function createSlug(text: string): string {
  return slugify(text, {
    lower: true,
    strict: true,
    locale: "id",
  });
}

/**
 * Check if slug is valid format
 */
export function isValidSlug(slug: string): boolean {
  // Allow alphanumeric, hyphens, and numbers at the end
  return /^[a-z0-9]+(?:-[a-z0-9]+)*(-\d+)?$/.test(slug);
}

/**
 * Indonesian cities list for validation/suggestions
 */
export const INDONESIAN_CITIES = [
  "jakarta",
  "bandung",
  "surabaya",
  "bali",
  "yogyakarta",
  "semarang",
  "medan",
  "makassar",
  "palembang",
  "tangerang",
  "depok",
  "bekasi",
  "bogor",
  "solo",
  "malang",
  "lombok",
  "batam",
  "jember",
  "sidoarjo",
  "denpasar",
] as const;

export type IndonesianCity = (typeof INDONESIAN_CITIES)[number];

/**
 * Check if a city is a valid Indonesian city
 */
export function isValidIndonesianCity(city: string): boolean {
  const normalizedCity = city.toLowerCase().trim();
  return INDONESIAN_CITIES.includes(normalizedCity as IndonesianCity);
}
