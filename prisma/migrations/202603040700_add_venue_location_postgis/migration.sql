-- Enable PostGIS extension for geospatial queries
CREATE EXTENSION IF NOT EXISTS postgis;

-- Add location column to Venue table (geography Point with SRID 4326)
ALTER TABLE "Venue" ADD COLUMN IF NOT EXISTS location geography(Point, 4326);

-- Create GIST index for fast spatial queries on thousands of venues
CREATE INDEX IF NOT EXISTS "venue_location_idx" ON "Venue" USING GIST (location);
