import 'dotenv/config';
import pg from 'pg';
const { Pool } = pg;

async function verifySetup() {
  const databaseUrl = process.env.DATABASE_URL;
  
  if (!databaseUrl) {
    console.error('DATABASE_URL not found');
    process.exit(1);
  }
  
  // Use direct connection
  const directUrl = databaseUrl.replace(':6543/', ':5432/');
  
  const pool = new Pool({
    connectionString: directUrl,
    ssl: { rejectUnauthorized: false }
  });

  try {
    console.log('Verifying PostGIS setup...\n');
    
    // Check PostGIS
    const postgisResult = await pool.query(`
      SELECT extname, extversion 
      FROM pg_extension 
      WHERE extname = 'postgis'
    `);
    console.log('✓ PostGIS extension:', postgisResult.rows[0] ? `v${postgisResult.rows[0].extversion}` : 'NOT INSTALLED');
    
    // Check Venue table columns
    const columnsResult = await pool.query(`
      SELECT column_name, data_type, udt_name
      FROM information_schema.columns
      WHERE table_name = 'Venue'
      ORDER BY ordinal_position
    `);
    console.log('\n✓ Venue table columns:');
    columnsResult.rows.forEach(col => {
      console.log(`  - ${col.column_name}: ${col.data_type}${col.udt_name !== col.data_type ? ` (${col.udt_name})` : ''}`);
    });
    
    // Check indexes
    const indexesResult = await pool.query(`
      SELECT indexname, indexdef
      FROM pg_indexes
      WHERE tablename = 'Venue'
    `);
    console.log('\n✓ Venue table indexes:');
    indexesResult.rows.forEach(idx => {
      console.log(`  - ${idx.indexname}`);
    });
    
    console.log('\n✅ Verification complete!');
    
  } catch (error: any) {
    console.error('Error:', error.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

verifySetup();
