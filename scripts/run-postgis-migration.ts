import 'dotenv/config';
import pg from 'pg';
const { Pool } = pg;

async function runMigration() {
  // Get connection string from environment
  const databaseUrl = process.env.DATABASE_URL;
  
  if (!databaseUrl) {
    console.error('DATABASE_URL not found in environment');
    process.exit(1);
  }
  
  // Replace pooler port (6543) with direct connection port (5432)
  // This avoids the "prepared statement already exists" error
  const directUrl = databaseUrl.replace(':6543/', ':5432/');
  
  const pool = new Pool({
    connectionString: directUrl,
    ssl: { rejectUnauthorized: false }
  });

  try {
    console.log('Connecting to Supabase...');
    
    // First, let's check what tables exist
    console.log('Checking existing tables...');
    const tablesResult = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
    `);
    console.log('Existing tables:', tablesResult.rows.map(r => r.table_name).join(', '));
    
    // Enable PostGIS
    console.log('Creating PostGIS extension...');
    await pool.query('CREATE EXTENSION IF NOT EXISTS postgis');
    console.log('✓ PostGIS extension enabled');
    
    // Determine correct table name (case insensitive)
    const venueTableName = tablesResult.rows.find(r => 
      r.table_name.toLowerCase() === 'venue'
    )?.table_name || 'Venue';
    
    // Check if Venue table exists
    if (!tablesResult.rows.find(r => r.table_name.toLowerCase() === 'venue')) {
      console.log('Venue table does not exist. Creating it from Prisma schema...');
      
      // Create Venue table
      await pool.query(`
        CREATE TABLE "Venue" (
          id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
          "ownerId" TEXT NOT NULL,
          name TEXT NOT NULL,
          description TEXT,
          address TEXT,
          latitude FLOAT,
          longitude FLOAT,
          phone TEXT,
          whatsapp TEXT,
          "coverImage" TEXT,
          gallery TEXT[],
          "openingTime" TEXT,
          "closingTime" TEXT,
          "isVerified" BOOLEAN DEFAULT false,
          "isActive" BOOLEAN DEFAULT true,
          tier TEXT DEFAULT 'free',
          category TEXT,
          facilities TEXT[],
          "createdAt" TIMESTAMP(3) NOT NULL DEFAULT NOW(),
          "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT NOW()
        )
      `);
      console.log('✓ Venue table created');
      
      // Create VenueReview table
      if (!tablesResult.rows.find(r => r.table_name.toLowerCase() === 'venuereview')) {
        await pool.query(`
          CREATE TABLE "VenueReview" (
            id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
            "venueId" TEXT NOT NULL,
            "userId" TEXT NOT NULL,
            rating INTEGER NOT NULL,
            comment TEXT,
            photos TEXT[],
            "transactionId" TEXT,
            "isVerified" BOOLEAN DEFAULT false,
            "isHidden" BOOLEAN DEFAULT false,
            "reportedCount" INTEGER DEFAULT 0,
            "createdAt" TIMESTAMP(3) NOT NULL DEFAULT NOW(),
            "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT NOW(),
            UNIQUE("venueId", "userId")
          )
        `);
        console.log('✓ VenueReview table created');
      }
    }
    
    // Re-fetch table name after creation
    const finalTableName = tablesResult.rows.find(r => 
      r.table_name.toLowerCase() === 'venue'
    )?.table_name || 'Venue';
    
    // Add location column
    console.log(`Adding location column to ${finalTableName} table...`);
    await pool.query(`ALTER TABLE "${finalTableName}" ADD COLUMN IF NOT EXISTS location geography(Point, 4326)`);
    console.log('✓ Location column added');
    
    // Create GIST index
    console.log('Creating GIST index for spatial queries...');
    await pool.query(`CREATE INDEX IF NOT EXISTS venue_location_idx ON "${finalTableName}" USING GIST (location)`);
    console.log('✓ GIST index created');
    
    console.log('\n✅ Migration completed successfully!');
    
  } catch (error: any) {
    console.error('Migration failed:', error.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

runMigration();
