const { Pool } = require('pg');

// Create connection pool
let pool = null;

function getPool() {
  if (!pool) {
    const connectionString = process.env.POSTGRES_URL || process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error('No database connection string found. Set POSTGRES_URL or DATABASE_URL.');
    }
    pool = new Pool({
      connectionString,
      ssl: { rejectUnauthorized: false }
    });
  }
  return pool;
}

// Helper to run queries and return all results
async function queryAll(query, params = []) {
  const p = getPool();
  const result = await p.query(query, params);
  return result.rows;
}

// Helper to run queries and return first result
async function queryOne(query, params = []) {
  const p = getPool();
  const result = await p.query(query, params);
  return result.rows[0] || null;
}

// Helper to run insert/update/delete
async function runQuery(query, params = []) {
  const p = getPool();
  const result = await p.query(query, params);
  return result;
}

module.exports = { getPool, queryAll, queryOne, runQuery };
