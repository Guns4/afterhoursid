import { z } from "zod";

/**
 * Zod Validation Schemas for AfterNightID
 * Ensures all form inputs are properly validated before processing
 */

// Profile update validation schema
export const updateProfileSchema = z.object({
  name: z
    .string()
    .min(2, "Nama minimal 2 karakter")
    .max(50, "Nama maksimal 50 karakter")
    .optional()
    .or(z.literal("")),
  bio: z
    .string()
    .max(500, "Bio maksimal 500 karakter")
    .optional()
    .or(z.literal("")),
  jobTitle: z
    .string()
    .max(100, "Job title maksimal 100 karakter")
    .optional()
    .or(z.literal("")),
  phoneNumber: z
    .string()
    .regex(/^\+?[0-9\s-]{8,20}$/, "Nomor telepon tidak valid")
    .optional()
    .or(z.literal("")),
  address: z
    .string()
    .max(200, "Alamat maksimal 200 karakter")
    .optional()
    .or(z.literal("")),
  showPhoneOnProfile: z.boolean().optional(),
});

// Upload post validation schema
export const uploadPostSchema = z.object({
  type: z.enum(["STORY", "FEED"], {
    errorMap: () => ({ message: "Tipe post tidak valid" }),
  }),
  caption: z
    .string()
    .max(500, "Caption maksimal 500 karakter")
    .optional()
    .or(z.literal("")),
  imageUrl: z
    .string()
    .url("URL gambar tidak valid")
    .min(1, "URL gambar diperlukan"),
});

// Onboarding validation schema
export const onboardingSchema = z.object({
  name: z
    .string()
    .min(2, "Nama minimal 2 karakter")
    .max(50, "Nama maksimal 50 karakter"),
  username: z
    .string()
    .min(3, "Username minimal 3 karakter")
    .max(30, "Username maksimal 30 karakter")
    .regex(
      /^[a-zA-Z0-9_]+$/,
      "Username hanya boleh mengandung huruf, angka, dan underscore"
    ),
  email: z
    .string()
    .email("Email tidak valid")
    .min(1, "Email diperlukan"),
  role: z.enum(["USER", "OWNER", "MARKETING"], {
    errorMap: () => ({ message: "Role tidak valid" }),
  }),
});

// Type exports for use in components
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type UploadPostInput = z.infer<typeof uploadPostSchema>;
export type OnboardingInput = z.infer<typeof onboardingSchema>;

/**
 * Safe parse function with typed error messages
 */
export function validateInput<T>(
  schema: z.ZodSchema<T>,
  data: unknown
): { success: true; data: T } | { success: false; errors: Record<string, string> } {
  const result = schema.safeParse(data);
  
  if (result.success) {
    return { success: true, data: result.data };
  }
  
  const errors: Record<string, string> = {};
  result.error.issues.forEach((issue) => {
    const path = issue.path.join(".");
    if (!errors[path]) {
      errors[path] = issue.message;
    }
  });
  
  return { success: false, errors };
}
