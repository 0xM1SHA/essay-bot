import * as mariadb from 'mariadb';
import { config } from '../config';

export const pool = mariadb.createPool({
  host: config.db.host,
  port: config.db.port,
  user: config.db.user,
  password: config.db.password,
  database: config.db.database,
  connectionLimit: config.db.connectionLimit
});

export async function initDb() {
  try {
    const conn = await pool.getConnection();
    console.log('✅ MariaDB connected');
    conn.release();
  } catch (error) {
    console.error('❌ MariaDB connection failed:', error);
    process.exit(1);
  }
}

export async function query(sql: string, params?: any[]) {
  let conn;
  try {
    conn = await pool.getConnection();
    const result = await conn.query(sql, params);
    return result;
  } finally {
    if (conn) conn.release();
  }
}