# AfterNightID - Master Development Roadmap

> **Versi Dokumen:** 1.0  
> **Tanggal:** Maret 2026  
> **Tech Stack:** Next.js 14, Tailwind CSS, TypeScript, Prisma ORM, PostgreSQL, NextAuth, AWS S3/Cloudinary, Midtrans/Xendit  
> **UI Theme:** Luxury Midnight Gold  

---

## 📋 Executive Summary

AfterNightID adalah platform discovery dan booking untuk nightlife venues di Indonesia. Dokumen ini berfungsi sebagai blueprint utama untuk pengembangan aplikasi web dari fase Foundation hingga Launch.

**Target Users:**
- Venue Owners (Club, Bar, Karaoke, Beach Club)
- Marketing/PR Professionals
- Party Enthusiasts & Nightlife Seekers

---

## 🎨 Design System: Luxury Midnight Gold

### Color Palette

| Name | Hex Code | Usage |
|------|----------|-------|
| Deep Black | `#050505` | Primary Background |
| Obsidian | `#121212` | Card/Surface Background |
| Metallic Gold | `#D4AF37` | Primary Accent, CTAs |
| Soft White | `#F5F5F5` | Primary Text |
| Gold Gradient | `#D4AF37 → #FFD700 → #D4AF37` | Premium Elements |

### Typography
- **Headings:** Bold/ExtraBold, tracking-tight
- **Body:** Sans-serif (Geist), tracking-[-0.01em]
- **Accent:** Metallic Gold for emphasis

### UI Components
- Glassmorphism cards with gold borders
- Gold glow effects on hover
- Shimmer animations for premium feel

---

## 🚀 Fase Eksekusi

### FASE 1: Foundation & UI/UX
**Durasi:** Minggu 1-2  
**Focus:** Setup Project, UI Components, Landing Page

#### 1.1 Inisialisasi Proyek
- [ ] Setup Next.js 14 dengan TypeScript
- [ ] Konfigurasi Tailwind CSS dengan theme Midnight Gold
- [ ] Setup project structure (src/app, src/components, src/lib)
- [ ] Install dependencies: lucide-react, framer-motion, clsx, tailwind-merge

#### 1.2 Design System Implementation
- [ ] Definisikan custom colors di `tailwind.config.js`
- [ ] Buat utility classes untuk glassmorphism
- [ ] Buat animation keyframes (shimmer, gold-gleam, pulse)
- [ ] Setup global CSS variables

#### 1.3 Navigation Components
- [ ] **Navbar:** Logo, Navigation links, Auth buttons, Mobile menu
- [ ] **Footer:** Links, Social media, Copyright, Legal pages
- [ ] Responsive breakpoints (mobile, tablet, desktop)

#### 1.4 Landing Page (Pre-login)
- [ ] **Hero Section:** Headline, Subheadline, CTA buttons
- [ ] **Search Bar:** Location, Category, Date filters
- [ ] **Category Filters:** Club, Bar, Karaoke, Beach Club, Lounge
- [ ] **Featured Venues Section:** Grid of venue cards
- [ ] **How It Works:** 3-step explanation
- [ ] **Testimonials/Social Proof:** Venue owner quotes

#### 1.5 Public Pages
- [ ] `/pricing` - Pricing cards (SILVER, GOLD, PLATINUM)
- [ ] `/terms-of-service` - Terms of Service page
- [ ] `/privacy-policy` - Privacy Policy page
- [ ] `/about` - About AfterNightID

#### 1.6 Deliverables FASE 1
- ✅ Working Next.js project dengan Midnight Gold theme
- ✅ Responsive Navbar & Footer
- ✅ Complete Landing Page
- ✅ Public legal pages

---

### FASE 2: Database, Authentication, & Profiles
**Durasi:** Minggu 3-4  
**Focus:** Prisma Schema, NextAuth, User Profiles, Dashboards

#### 2.1 Database Setup
- [ ] Setup PostgreSQL database (Supabase/AWS)
- [ ] Configure Prisma ORM
- [ ] Create Prisma Schema:

```prisma
// Core Models
model User {
  id            String    @id @default(cuid())
  name          String?
  email         String    @unique
  image         String?
  username      String?   @unique
  bio           String?
  address       String?
  phoneNumber   String?
  role          Role      @default(USER)
  subscription  SubscriptionStatus @default(FREE)
  createdAt     DateTime  @default(now())
}

enum Role {
  USER
  MARKETING
  OWNER
  ADMIN
}

enum SubscriptionStatus {
  FREE
  SILVER
  GOLD
  PLATINUM
}

model Post {
  id        String   @id @default(cuid())
  userId    String
  imageUrl  String
  caption   String?
  type      PostType @default(FEED)
  createdAt DateTime @default(now())
}

enum PostType {
  FEED
  STORY
}

model Subscription {
  id        String   @id @default(cuid())
  userId    String
  planType  SubscriptionStatus
  startDate DateTime @default(now())
  endDate   DateTime
}
```

#### 2.2 Authentication
- [ ] Setup NextAuth.js with Google Provider
- [ ] Create API route: `/api/auth/[...nextauth]`
- [ ] Implement session management
- [ ] Create ProtectedRoute component

#### 2.3 Onboarding Flow
- [ ] Create `/onboarding` page
- [ ] Step 1: Username selection
- [ ] Step 2: Role selection (User/Marketing/Owner)
- [ ] Step 3: Profile completion (Bio, Location, Profile Photo)
- [ ] Step 4: Preferences (Favorite venues, Music genres)

#### 2.4 Public Profile Page
- [ ] Create `/[username]` route
- [ ] Display user info (Name, Bio, Role badge)
- [ ] Display posts/feed grid
- [ ] Display stories (if any)
- [ ] WhatsApp booking button (for Owner/Marketing)

#### 2.5 Dashboard Layouts
- [ ] **User Dashboard:** `/dashboard/guest` - View favorite venues, history
- [ ] **Marketing Dashboard:** `/dashboard/marketing` - Analytics, promo tools
- [ ] **Owner Dashboard:** `/dashboard/owner` - Venue management, bookings
- [ ] **Admin Dashboard:** `/dashboard/admin` - User management, platform stats

#### 2.6 Deliverables FASE 2
- ✅ PostgreSQL database dengan Prisma
- ✅ NextAuth Google Login working
- ✅ Complete onboarding flow
- ✅ Public profile pages for all users
- ✅ Role-based dashboard layouts

---

### FASE 3: Core Features & Social Mechanics
**Durasi:** Minggu 5-7  
**Focus:** Feed, Stories, Media Storage, Filters

#### 3.1 Feed System
- [ ] Create post creation modal (9:16 aspect ratio)
- [ ] Image upload with preview
- [ ] Caption input with character limit
- [ ] Feed display grid (3 columns)
- [ ] Infinite scroll pagination

#### 3.2 Story System (Vibe Check)
- [ ] Full-screen story viewer
- [ ] 24-hour timer auto-delete
- [ ] Swipe navigation (left/right)
- [ ] Progress bar at top
- [ ] Story reply (optional)

#### 3.3 Access Restrictions (CRUCIAL)
Implementasi logic pembatasan:

```
FREE USER:
├── Feed Posts: Max 3 total
├── Stories: 1 per 24 jam
└── Discovery: Basic (no priority)

SILVER USER:
├── Feed Posts: Unlimited
├── Stories: Unlimited
└── Discovery: Boosted

GOLD USER:
├── Feed Posts: Unlimited
├── Stories: Unlimited
├── Discovery: Priority in search
└── WA Booking: Direct config

PLATINUM USER:
├── ALL Gold features
├── Hero Story Bar: Featured
├── Analytics: Advanced
└── Support: VIP 24/7
```

#### 3.4 Media Storage (Cloudinary/S3)
- [ ] Setup Cloudinary account
- [ ] Create upload API endpoint
- [ ] Implement image compression
- [ ] Generate responsive image URLs
- [ ] Video support for stories (future)

#### 3.5 Smart Filters
- [ ] Filter by City (Jakarta, Bali, Bandung, dll)
- [ ] Filter by Genre (Hip-hop, EDM, Live Music, Karaoke)
- [ ] Filter by Facilities (VIP, Outdoor, Parking, Alcohol-free)
- [ ] Filter by Price Range
- [ ] Sort by: Popular, Recent, Rating

#### 3.6 WhatsApp Booking Integration
- [ ] Generate WhatsApp deep link
- [ ] Pre-filled message template
- [ ] Track booking clicks (analytics)

#### 3.7 Deliverables FASE 3
- ✅ Working Feed with image upload
- ✅ Full Story system with 24h timer
- ✅ Access restrictions implemented correctly
- ✅ Cloudinary media storage
- ✅ Smart filter system
- ✅ WhatsApp booking integration

---

### FASE 4: Monetization, Security, & Launch
**Durasi:** Minggu 8-10  
**Focus:** Payments, Webhooks, QA, Deployment

#### 4.1 Payment Gateway Integration
- [ ] Setup Midtrans/Xendit account
- [ ] Create payment API endpoints
- [ ] Implement pricing tiers:

| Tier | Price | Ads Credit | Features |
|------|-------|------------|----------|
| SILVER | Rp 99rb/bulan | Rp 10rb | Basic listing, 5 photos, 1 story/24h |
| GOLD | Rp 249rb/bulan | Rp 50rb | Blue check, priority search, WA booking |
| PLATINUM | Rp 499rb/bulan | Rp 100rb | Top 1%, hero bar, VIP support, analytics |

#### 4.2 Webhook Handler
- [ ] Create `/api/webhooks/payment` endpoint
- [ ] Handle payment success → update user subscription
- [ ] Handle payment failure → notify user
- [ ] Handle refund → downgrade subscription

#### 4.3 Security Implementation
- [ ] Encrypt sensitive data (phone, address) using AES-256
- [ ] Implement rate limiting on API routes
- [ ] Add CSRF protection
- [ ] Setup security headers (CSP, X-Frame-Options)
- [ ] Implement input sanitization

#### 4.4 Quality Assurance
- [ ] **Posting Restrictions Test:**
  - [ ] Verify FREE users can only post 3 feed items
  - [ ] Verify FREE users can only post 1 story per 24h
  - [ ] Verify SILVER/GOLD/PLATINUM users have unlimited posts
- [ ] **WhatsApp Button Test:**
  - [ ] Verify deep link opens WhatsApp correctly
  - [ ] Verify message is pre-filled
- [ ] **Payment Flow Test:**
  - [ ] Test Midtrans payment simulation
  - [ ] Verify webhook updates subscription correctly
- [ ] **Responsive Test:** Mobile, Tablet, Desktop

#### 4.5 Performance Optimization
- [ ] Implement image lazy loading
- [ ] Add skeleton loading states
- [ ] Optimize bundle size
- [ ] Setup caching headers

#### 4.6 Deployment
- [ ] **Vercel Deployment:**
  - [ ] Connect GitHub repository
  - [ ] Configure environment variables
  - [ ] Setup custom domain
- [ ] **AWS Alternative:**
  - [ ] Setup EC2 instance
  - [ ] Configure RDS PostgreSQL
  - [ ] Setup S3 for media storage
  - [ ] Configure CloudFront CDN

#### 4.7 Post-Launch
- [ ] Monitor error logs (Sentry)
- [ ] Setup analytics (Google Analytics, Plausible)
- [ ] Create backup strategy
- [ ] Setup monitoring alerts

#### 4.8 Deliverables FASE 4
- ✅ Working payment gateway
- ✅ Automated subscription management via webhooks
- ✅ Secure data handling
- ✅ Complete QA passed
- ✅ Live deployment

---

## 📊 Milestone Summary

| Fase | Week | Deliverable | Status |
|------|------|-------------|--------|
| 1 | 1-2 | UI Foundation, Landing Page | - |
| 2 | 3-4 | Database, Auth, Profiles, Dashboards | - |
| 3 | 5-7 | Feed, Stories, Filters, Media Storage | - |
| 4 | 8-10 | Payments, Security, QA, Launch | - |

---

## 🔧 Technical Notes

### Environment Variables Required
```env
DATABASE_URL=postgresql://...
NEXTAUTH_SECRET=your-secret
NEXTAUTH_URL=http://localhost:3000
GOOGLE_CLIENT_ID=your-google-id
GOOGLE_CLIENT_SECRET=your-google-secret
CLOUDINARY_CLOUD_NAME=your-cloud
CLOUDINARY_API_KEY=your-key
CLOUDINARY_API_SECRET=your-secret
MIDTRANS_SERVER_KEY=your-key
MIDTRANS_CLIENT_KEY=your-key
```

### Key Dependencies
```json
{
  "next": "14.x",
  "react": "18.x",
  "typescript": "5.x",
  "tailwindcss": "3.x",
  "@prisma/client": "5.x",
  "prisma": "5.x",
  "next-auth": "4.x",
  "lucide-react": "latest",
  "framer-motion": "latest"
}
```

---

## 📝 Revision History

| Version | Date | Description | Author |
|---------|------|-------------|--------|
| 1.0 | Maret 2026 | Initial roadmap creation | AI Assistant |

---

> **Instructions for AI:** Jadikan dokumen ini sebagai referensi utama. Saat saya meminta Anda mengerjakan 'Fase 1', fokuslah HANYA pada tugas-tugas di Fase 1 sebelum melompat ke backend atau pembayaran.
