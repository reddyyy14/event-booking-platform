const { Pool } = require('pg');
const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');
require('dotenv').config();

let dbType = 'sqlite';
let pgPool = null;
let sqliteDb = null;

// Initialize Database connection
async function initDatabase() {
  const usePostgres = process.env.DB_HOST || process.env.DATABASE_URL;

  if (usePostgres) {
    console.log('🔌 Attempting to connect to PostgreSQL...');
    try {
      const config = process.env.DATABASE_URL 
        ? { connectionString: process.env.DATABASE_URL }
        : {
            host: process.env.DB_HOST,
            port: process.env.DB_PORT || 5432,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME,
            ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false
          };
      
      pgPool = new Pool(config);
      // Test the connection
      await pgPool.query('SELECT NOW()');
      dbType = 'postgres';
      console.log('✅ Connected to PostgreSQL successfully!');
      
      // Initialize Postgres tables if not exist
      await runSchemaMigration();
      return;
    } catch (err) {
      console.warn('⚠️ PostgreSQL connection failed:', err.message);
      console.warn('⚡ Falling back to local SQLite database...');
    }
  } else {
    console.log('⚡ No PostgreSQL credentials found in .env. Using local SQLite database...');
  }

  // Fallback to SQLite
  dbType = 'sqlite';
  const dbPath = path.join(__dirname, 'database.sqlite');
  console.log(`📁 Local SQLite Database Path: ${dbPath}`);
  
  sqliteDb = new sqlite3.Database(dbPath, (err) => {
    if (err) {
      console.error('❌ Failed to open SQLite database:', err.message);
    } else {
      console.log('✅ SQLite database opened successfully!');
      // Enable foreign keys
      sqliteDb.run('PRAGMA foreign_keys = ON;');
    }
  });

  await runSchemaMigration();
}

// Convert PostgreSQL schema.sql to SQLite syntax and migrate tables
async function runSchemaMigration() {
  try {
    const schemaPath = path.join(__dirname, 'schema.sql');
    if (!fs.existsSync(schemaPath)) {
      console.error('❌ Schema file schema.sql not found!');
      return;
    }

    let schemaSql = fs.readFileSync(schemaPath, 'utf8');

    if (dbType === 'postgres') {
      // Execute directly on PostgreSQL
      await pgPool.query(schemaSql);
      console.log('🚀 PostgreSQL schema verified/created successfully!');
    } else {
      // Convert Postgres SQL to SQLite-friendly syntax
      // 1. SERIAL -> INTEGER PRIMARY KEY AUTOINCREMENT
      // 2. Remove references inline or keep them (SQLite supports REFERENCES)
      // 3. Remove standard SERIAL keyword
      let sqliteSql = schemaSql
        .replace(/id\s+SERIAL\s+PRIMARY\s+KEY/gi, 'id INTEGER PRIMARY KEY AUTOINCREMENT')
        .replace(/DECIMAL\(\d+,\s*\d+\)/gi, 'NUMERIC')
        .replace(/TIMESTAMP\s+DEFAULT\s+CURRENT_TIMESTAMP/gi, 'DATETIME DEFAULT CURRENT_TIMESTAMP');

      // Execute on SQLite
      // SQLite exec runs multiple queries separated by semicolons
      return new Promise((resolve, reject) => {
        sqliteDb.exec(sqliteSql, (err) => {
          if (err) {
            console.error('❌ SQLite migration failed:', err.message);
            reject(err);
          } else {
            console.log('🚀 SQLite schema verified/created successfully!');
            resolve();
          }
        });
      });
    }
  } catch (err) {
    console.error('❌ Schema migration failed:', err.message);
  }
}

/**
 * Executes a database query supporting both Postgres and SQLite.
 * Maps $1, $2 params to SQLite format (?1, ?2 or just ?)
 */
function query(text, params = []) {
  // If params is not an array (e.g. empty or object), make it empty
  const queryParams = Array.isArray(params) ? params : [params];

  if (dbType === 'postgres') {
    return pgPool.query(text, queryParams);
  } else {
    // SQLite uses '?' instead of '$1, $2, ...'
    // Let's replace $1, $2 with ?
    let sqliteText = text;
    // Replace $1, $2, $10 etc with ?
    sqliteText = sqliteText.replace(/\$\d+/g, '?');

    // SQLite doesn't always support standard "RETURNING *" in older libraries,
    // though recent SQLite engine does. Let's support both.
    const isReturning = /RETURNING\s+\*/i.test(sqliteText);
    const cleanSqliteText = sqliteText.replace(/\s+RETURNING\s+\*/gi, '');

    return new Promise((resolve, reject) => {
      // Determine if it is a SELECT or read-only query
      const isSelect = /^\s*SELECT/i.test(cleanSqliteText);

      if (isSelect) {
        sqliteDb.all(cleanSqliteText, queryParams, (err, rows) => {
          if (err) {
            console.error(`❌ SQLite Query Error: ${cleanSqliteText}`, err.message);
            return reject(err);
          }
          resolve({ rows, rowCount: rows.length });
        });
      } else {
        // INSERT, UPDATE, DELETE
        sqliteDb.run(cleanSqliteText, queryParams, function (err) {
          if (err) {
            console.error(`❌ SQLite Exec Error: ${cleanSqliteText}`, err.message);
            return reject(err);
          }

          // If it was an INSERT and we wanted RETURNING *, fetch the inserted row
          if (isReturning && /^\s*INSERT/i.test(cleanSqliteText)) {
            const insertId = this.lastID;
            // Guess table name from INSERT INTO <table>
            const match = cleanSqliteText.match(/INSERT\s+INTO\s+(\w+)/i);
            const tableName = match ? match[1] : null;

            if (tableName) {
              sqliteDb.all(`SELECT * FROM ${tableName} WHERE id = ?`, [insertId], (selErr, rows) => {
                if (selErr) {
                  return reject(selErr);
                }
                resolve({ rows, rowCount: rows.length });
              });
              return;
            }
          }

          // For UPDATE/DELETE with RETURNING *, we can fetch the modified rows if needed.
          // For simplicity, return rows with lastID or affected rows
          resolve({ 
            rows: [{ id: this.lastID, affectedRows: this.changes }], 
            rowCount: this.changes 
          });
        });
      }
    });
  }
}

module.exports = {
  initDatabase,
  query,
  getDbType: () => dbType
};
