import crypto from "crypto";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 16;
const AUTH_TAG_LENGTH = 16;
const SALT_LENGTH = 64;
const KEY_LENGTH = 32;
const ITERATIONS = 100000;

/**
 * Get encryption key from environment variable
 * Must be 32 bytes (256 bits) for AES-256
 */
function getEncryptionKey(): Buffer {
  const key = process.env.ENCRYPTION_SECRET;
  if (!key) {
    throw new Error("ENCRYPTION_SECRET environment variable is not set");
  }
  // Hash the secret to ensure it's exactly 32 bytes
  return crypto.createHash("sha256").update(key).digest();
}

/**
 * Encrypt sensitive data (phone number, address)
 * Returns base64 encoded string with format: iv:salt:authTag:encryptedData
 */
export function encryptData(plaintext: string | null | undefined): string | null {
  if (!plaintext) return null;

  try {
    const key = getEncryptionKey();
    const iv = crypto.randomBytes(IV_LENGTH);
    const salt = crypto.randomBytes(SALT_LENGTH);

    // Derive key using PBKDF2
    const derivedKey = crypto.pbkdf2Sync(key, salt, ITERATIONS, KEY_LENGTH, "sha512");

    const cipher = crypto.createCipheriv(ALGORITHM, derivedKey, iv);
    
    let encrypted = cipher.update(plaintext, "utf8", "base64");
    encrypted += cipher.final("base64");
    
    const authTag = cipher.getAuthTag();

    // Combine: iv:salt:authTag:encrypted
    return `${iv.toString("base64")}:${salt.toString("base64")}:${authTag.toString("base64")}:${encrypted}`;
  } catch (error) {
    console.error("Encryption error:", error);
    throw new Error("Failed to encrypt data");
  }
}

/**
 * Decrypt sensitive data
 * Input format: iv:salt:authTag:encryptedData (base64)
 */
export function decryptData(encryptedData: string | null | undefined): string | null {
  if (!encryptedData) return null;

  try {
    const parts = encryptedData.split(":");
    if (parts.length !== 4) {
      throw new Error("Invalid encrypted data format");
    }

    const [ivB64, saltB64, authTagB64, encrypted] = parts;
    const key = getEncryptionKey();
    
    const iv = Buffer.from(ivB64, "base64");
    const salt = Buffer.from(saltB64, "base64");
    const authTag = Buffer.from(authTagB64, "base64");

    // Derive key using PBKDF2
    const derivedKey = crypto.pbkdf2Sync(key, salt, ITERATIONS, KEY_LENGTH, "sha512");

    const decipher = crypto.createDecipheriv(ALGORITHM, derivedKey, iv);
    decipher.setAuthTag(authTag);

    let decrypted = decipher.update(encrypted, "base64", "utf8");
    decrypted += decipher.final("utf8");

    return decrypted;
  } catch (error) {
    console.error("Decryption error:", error);
    throw new Error("Failed to decrypt data");
  }
}

/**
 * Hash data for comparison (one-way)
 * Used when you need to verify but not reveal the original value
 */
export function hashData(data: string | null | undefined): string | null {
  if (!data) return null;
  return crypto.createHash("sha256").update(data).digest("hex");
}
