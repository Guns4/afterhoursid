-- =====================================================
-- AfterNightID Database Schema - PostgreSQL/SQL
-- Compatible with Supabase PostgreSQL
-- =====================================================

-- =====================================================
-- ENUMS
-- =====================================================

-- Role Enum
DO $$ BEGIN
    CREATE TYPE "Role" AS ENUM ('USER', 'MARKETING', 'OWNER', 'ADMIN');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- SubscriptionPlan Enum
DO $$ BEGIN
    CREATE TYPE "SubscriptionPlan" AS ENUM ('FREE', 'SILVER', 'GOLD', 'PLATINUM');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- PostType Enum
DO $$ BEGIN
    CREATE TYPE "PostType" AS ENUM ('STORY', 'FEED');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- PostStatus Enum
DO $$ BEGIN
    CREATE TYPE "PostStatus" AS ENUM ('ACTIVE', 'UNDER_REVIEW', 'FLAGGED');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- TransactionStatus Enum
DO $$ BEGIN
    CREATE TYPE "TransactionStatus" AS ENUM ('PENDING', 'SETTLEMENT', 'CAPTURE', 'DENIED', 'EXPIRED', 'CANCELLED');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- =====================================================
-- TABLE: Account (NextAuth.js)
-- =====================================================
CREATE TABLE IF NOT EXISTS "Account" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "providerAccountId" TEXT NOT NULL,
    "refresh_token" TEXT,
    "access_token" TEXT,
    "expires_at" INTEGER,
    "token_type" TEXT,
    "scope" TEXT,
    "id_token" TEXT,
    "session_state" TEXT
);

-- =====================================================
-- TABLE: Session (NextAuth.js)
-- =====================================================
CREATE TABLE IF NOT EXISTS "Session" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "sessionToken" TEXT NOT NULL UNIQUE,
    "userId" TEXT NOT NULL,
    "expires" TIMESTAMP(3) NOT NULL
);

-- =====================================================
-- TABLE: VerificationToken (NextAuth.js)
-- =====================================================
CREATE TABLE IF NOT EXISTS "VerificationToken" (
    "identifier" TEXT NOT NULL,
    "token" TEXT NOT NULL UNIQUE,
    "expires" TIMESTAMP(3) NOT NULL,
    PRIMARY KEY ("identifier", "token")
);

-- =====================================================
-- TABLE: User
-- =====================================================
CREATE TABLE IF NOT EXISTS "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT,
    "email" TEXT UNIQUE,
    "emailVerified" TIMESTAMP(3),
    "image" TEXT,
    "password" TEXT,
    "isDeleted" BOOLEAN NOT NULL DEFAULT false,
    "deletedAt" TIMESTAMP(3),
    "username" TEXT UNIQUE,
    "bio" TEXT,
    "address" TEXT,
    "website" TEXT,
    "jobTitle" TEXT,
    "phoneNumber" TEXT,
    "city" TEXT,
    "showPhoneOnProfile" BOOLEAN NOT NULL DEFAULT false,
    "role" "Role" NOT NULL DEFAULT 'USER',
    "subscriptionStatus" "SubscriptionPlan" NOT NULL DEFAULT 'FREE',
    "lastStoryAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- TABLE: Post
-- =====================================================
CREATE TABLE IF NOT EXISTS "Post" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL,
    "caption" TEXT,
    "type" "PostType" NOT NULL DEFAULT 'FEED',
    "status" "PostStatus" NOT NULL DEFAULT 'ACTIVE',
    "isLive" BOOLEAN NOT NULL DEFAULT false,
    "liveStartedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "videoPublicId" TEXT,
    "videoVersion" TEXT,
    "videoUrl" TEXT,
    "thumbnailGif" TEXT,
    "isDeleted" BOOLEAN NOT NULL DEFAULT false,
    "deletedAt" TIMESTAMP(3),
    "reportCount" INTEGER NOT NULL DEFAULT 0,
    "views" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3)
);

-- =====================================================
-- TABLE: Subscription
-- =====================================================
CREATE TABLE IF NOT EXISTS "Subscription" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "planType" "SubscriptionPlan" NOT NULL,
    "startDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "endDate" TIMESTAMP(3) NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "externalId" TEXT UNIQUE,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- TABLE: LeadClick
-- =====================================================
CREATE TABLE IF NOT EXISTS "LeadClick" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT,
    "venueId" TEXT NOT NULL,
    "venueUserId" TEXT NOT NULL,
    "source" TEXT NOT NULL DEFAULT 'profile',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "clickData" JSONB
);

-- =====================================================
-- TABLE: Transaction
-- =====================================================
CREATE TABLE IF NOT EXISTS "Transaction" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "subscriptionId" TEXT,
    "orderId" TEXT NOT NULL UNIQUE,
    "externalId" TEXT,
    "amount" DOUBLE PRECISION NOT NULL,
    "paymentMethod" TEXT,
    "paymentType" TEXT,
    "status" "TransactionStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- TABLE: LiveSession (NEW - Live Streaming)
-- =====================================================
CREATE TABLE IF NOT EXISTS "LiveSession" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "postId" TEXT NOT NULL UNIQUE,
    "streamKey" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT false,
    "startedAt" TIMESTAMP(3),
    "endedAt" TIMESTAMP(3),
    "viewerCount" INTEGER NOT NULL DEFAULT 0,
    "likeCount" INTEGER NOT NULL DEFAULT 0,
    "isModerated" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- TABLE: LiveComment (NEW - Live Chat)
-- =====================================================
CREATE TABLE IF NOT EXISTS "LiveComment" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "sessionId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "isHidden" BOOLEAN NOT NULL DEFAULT false,
    "isDeleted" BOOLEAN NOT NULL DEFAULT false,
    "hiddenBy" TEXT,
    "likeCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- INDEXES
-- =====================================================

-- User indexes
CREATE INDEX IF NOT EXISTS "User_username_idx" ON "User"("username");
CREATE INDEX IF NOT EXISTS "User_email_idx" ON "User"("email");
CREATE INDEX IF NOT EXISTS "User_city_idx" ON "User"("city");

-- Post indexes
CREATE INDEX IF NOT EXISTS "Post_userId_idx" ON "Post"("userId");
CREATE INDEX IF NOT EXISTS "Post_status_idx" ON "Post"("status");
CREATE INDEX IF NOT EXISTS "Post_isLive_idx" ON "Post"("isLive");

-- Subscription indexes
CREATE INDEX IF NOT EXISTS "Subscription_userId_idx" ON "Subscription"("userId");

-- LeadClick indexes
CREATE INDEX IF NOT EXISTS "LeadClick_venueUserId_idx" ON "LeadClick"("venueUserId");
CREATE INDEX IF NOT EXISTS "LeadClick_createdAt_idx" ON "LeadClick"("createdAt");
CREATE INDEX IF NOT EXISTS "LeadClick_userId_idx" ON "LeadClick"("userId");

-- Transaction indexes
CREATE INDEX IF NOT EXISTS "Transaction_userId_idx" ON "Transaction"("userId");
CREATE INDEX IF NOT EXISTS "Transaction_status_idx" ON "Transaction"("status");
CREATE INDEX IF NOT EXISTS "Transaction_createdAt_idx" ON "Transaction"("createdAt");
CREATE INDEX IF NOT EXISTS "Transaction_orderId_idx" ON "Transaction"("orderId");

-- LiveSession indexes
CREATE INDEX IF NOT EXISTS "LiveSession_postId_idx" ON "LiveSession"("postId");
CREATE INDEX IF NOT EXISTS "LiveSession_isActive_idx" ON "LiveSession"("isActive");

-- LiveComment indexes
CREATE INDEX IF NOT EXISTS "LiveComment_sessionId_idx" ON "LiveComment"("sessionId");
CREATE INDEX IF NOT EXISTS "LiveComment_userId_idx" ON "LiveComment"("userId");
CREATE INDEX IF NOT EXISTS "LiveComment_createdAt_idx" ON "LiveComment"("createdAt");

-- =====================================================
-- FOREIGN KEYS
-- =====================================================

-- Account -> User
ALTER TABLE "Account" ADD CONSTRAINT "Account_userId_fkey" 
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE;

-- Session -> User
ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey" 
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE;

-- Post -> User
ALTER TABLE "Post" ADD CONSTRAINT "Post_userId_fkey" 
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE;

-- Subscription -> User
ALTER TABLE "Subscription" ADD CONSTRAINT "Subscription_userId_fkey" 
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE;

-- Transaction -> User
ALTER TABLE "Transaction" ADD CONSTRAINT "Transaction_userId_fkey" 
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE;

-- Transaction -> Subscription
ALTER TABLE "Transaction" ADD CONSTRAINT "Transaction_subscriptionId_fkey" 
    FOREIGN KEY ("subscriptionId") REFERENCES "Subscription"("id") ON DELETE SET NULL;

-- LiveSession -> Post
ALTER TABLE "LiveSession" ADD CONSTRAINT "LiveSession_postId_fkey" 
    FOREIGN KEY ("postId") REFERENCES "Post"("id") ON DELETE CASCADE;

-- LiveComment -> LiveSession
ALTER TABLE "LiveComment" ADD CONSTRAINT "LiveComment_sessionId_fkey" 
    FOREIGN KEY ("sessionId") REFERENCES "LiveSession"("id") ON DELETE CASCADE;

-- LiveComment -> User
ALTER TABLE "LiveComment" ADD CONSTRAINT "LiveComment_userId_fkey" 
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE;

-- =====================================================
-- ENABLE REALTIME FOR LIVE TABLES (Supabase)
-- =====================================================

-- Enable Realtime for LiveSession
ALTER PUBLICATION supabase_realtime ADD TABLE "LiveSession";

-- Enable Realtime for LiveComment
ALTER PUBLICATION supabase_realtime ADD TABLE "LiveComment";

-- =====================================================
-- COMPLETE!
-- =====================================================
