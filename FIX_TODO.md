# Fix Build Errors TODO

## Step 1: Fix next.config.ts - Add turbopack config
- Add `turbopack: {}` to handle Next.js 16 Turbopack default

## Step 2: Fix admin layout.tsx - AdminSidebar import
- The file exists at ./AdminSidebar but has "use client"
- Need to use proper import path

## Step 3: Fix system-health/page.tsx - Multiple fixes
- Fix Redis import: Change from `{ default: redis }` to `{ redis }`
- Fix type assignment for error property

## Step 4: Fix AnalyticsClient.tsx - percent undefined
- Line 174: Add null check for percent parameter

## Step 5: Fix rating-aggregator.ts - implicit any types
- Add explicit types for parameters

## Step 6: Fix owner/analytics/page.tsx - implicit any types  
- Add explicit types for parameters

## Step 7: Fix api/promo/route.ts - implicit any type
- Add explicit type for promo parameter

