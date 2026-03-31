import fs from 'fs';
import path from 'path';
import { pool } from './index';

async function migrate() {
  const sql = fs.readFileSync(
    path.join(__dirname, 'migrations', '001_init.sql'),
    'utf-8'
  );
  
  const statements = sql.split(';').filter(s => s.trim());
  
  for (const stmt of statements) {
    try {
      await pool.query(stmt);
      console.log('✓ Executed:', stmt.substring(0, 50) + '...');
    } catch (error) {
      console.error('✗ Error:', error);
    }
  }
  
  console.log('✅ Migration completed');
  process.exit(0);
}

migrate();