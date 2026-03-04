/**
 * JWT RSA256 Authentication
 * Migrates from HS256 to RSA256 for enterprise security
 */

import jwt from "jsonwebtoken";
import { randomBytes, createCipheriv, createDecipheriv } from "crypto";

// Generate RSA key pair (run once in production)
export function generateKeyPair() {
  const { publicKey, privateKey } = require("crypto").generateKeyPairSync("rsa", {
    modulusLength: 2048,
    publicKeyEncoding: {
      type: "spki",
      format: "pem",
    },
    privateKeyEncoding: {
      type: "pkcs8",
      format: "pem",
    },
  });

  return { publicKey, privateKey };
}

// Sign token with private key
export function signToken(
  payload: object,
  options?: {
    expiresIn?: string;
    issuer?: string;
  }
): string {
  const privateKey = process.env.JWT_PRIVATE_KEY;
  
  if (!privateKey) {
    throw new Error("JWT_PRIVATE_KEY not configured");
  }

  return jwt.sign(payload, privateKey, {
    algorithm: "RS256",
    expiresIn: options?.expiresIn || "7d",
    issuer: options?.issuer || "afternightid",
  } as jwt.SignOptions);
}

// Verify token with public key
export function verifyToken(token: string): jwt.JwtPayload {
  const publicKey = process.env.JWT_PUBLIC_KEY;
  
  if (!publicKey) {
    throw new Error("JWT_PUBLIC_KEY not configured");
  }

  return jwt.verify(token, publicKey, {
    algorithms: ["RS256"],
    issuer: "afternightid",
  }) as jwt.JwtPayload;
}

// Generate encrypted refresh token
export function generateRefreshToken(userId: string): string {
  const encryptionKey = process.env.REFRESH_TOKEN_KEY;
  
  if (!encryptionKey) {
    throw new Error("REFRESH_TOKEN_KEY not configured");
  }

  const iv = randomBytes(16);
  const cipher = createCipheriv(
    "aes-256-cbc",
    Buffer.from(encryptionKey.slice(0, 32)),
    iv
  );

  const payload = JSON.stringify({
    userId,
    createdAt: Date.now(),
    expiresAt: Date.now() + 30 * 24 * 60 * 60 * 1000, // 30 days
  });

  let encrypted = cipher.update(payload, "utf8", "hex");
  encrypted += cipher.final("hex");

  return `${iv.toString("hex")}:${encrypted}`;
}

// Decrypt refresh token
export function decryptRefreshToken(token: string): { userId: string } | null {
  try {
    const encryptionKey = process.env.REFRESH_TOKEN_KEY;
    
    if (!encryptionKey) {
      return null;
    }

    const [ivHex, encryptedData] = token.split(":");
    const iv = Buffer.from(ivHex, "hex");

    const decipher = createDecipheriv(
      "aes-256-cbc",
      Buffer.from(encryptionKey.slice(0, 32)),
      iv
    );

    let decrypted = decipher.update(encryptedData, "hex", "utf8");
    decrypted += decipher.final("utf8");

    const payload = JSON.parse(decrypted);

    // Check expiration
    if (payload.expiresAt < Date.now()) {
      return null;
    }

    return { userId: payload.userId };
  } catch (error) {
    return null;
  }
}

// =====================================================
// Environment Variables Required (add to .env.example)
// =====================================================

/*
# JWT RSA256 Keys
# Generate with: openssl genrsa -out private.pem 2048
# Extract public: openssl rsa -in private.pem -pubout -out public.pem
JWT_PRIVATE_KEY="-----BEGIN RSA PRIVATE KEY-----\n...your private key...\n-----END RSA PRIVATE KEY-----"
JWT_PUBLIC_KEY="-----BEGIN PUBLIC KEY-----\n...your public key...\n-----END PUBLIC KEY-----"

# Refresh Token Encryption
# Generate with: openssl rand -hex 32
REFRESH_TOKEN_KEY="your-32-character-hex-key-here"
*/

export default {
  generateKeyPair,
  signToken,
  verifyToken,
  generateRefreshToken,
  decryptRefreshToken,
};
