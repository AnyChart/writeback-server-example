import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

import { ROOT_PATH } from './paths.js';

/**
 * In-memory SQLite instance used only to check SQLite version.
 * Not used for actual data storage.
 */
const memory_db = new DatabaseSync(':memory:');

// Log SQLite version for debugging/diagnostics.
const version = memory_db.prepare('SELECT sqlite_version() AS v').get().v;
console.log('SQLite version:', version);

try {
  // Remove existing persistent database file if it exists on each start of server.
  fs.unlinkSync(path.join(ROOT_PATH, 'db.sqlite'));
} catch (_e) {
  // Ignore error: file simply didn't exist.
}

/**
 * Primary SQLite persistent database.
 */
const db = new DatabaseSync('db.sqlite');

/**
 * Load and execute seed SQL files on startup.
 * Seeds are stored in the /seeds directory.
 */
const SEEDS_PATH = path.join(ROOT_PATH, 'seeds');
const SEED_FILES = fs.readdirSync(SEEDS_PATH);

if (SEED_FILES.length) {
  console.log('FOUND', SEED_FILES.length, 'SEEDS in', SEEDS_PATH);

  SEED_FILES.forEach((fileName) => {
    const filePath = path.resolve(SEEDS_PATH, fileName);
    console.log('  APPLYING:', filePath);

    try {
      const sqlContent = fs.readFileSync(filePath, 'utf-8');
      db.exec(sqlContent); // Execute seed SQL
    } catch (e) {
      console.error('    ERROR:', e.message);
    }
  });
}

/**
 * Returns a prepared SELECT query for retrieving all rows in a table.
 *
 * @param {string} table - Table name.
 * @param {number|null} offset - Number of records to skip.
 * @param {number|null} limit - Max number of records to return.
 * @returns {import('node:sqlite').StatementSync} Prepared SQLite statement.
 */
export const getSelectAllQuery = (table, offset, limit) => {
  // Optional LIMIT and OFFSET SQL fragments
  const LIMIT = limit && !Number.isNaN(+limit) ? ` LIMIT ${limit}` : '';
  const OFFSET = offset && !Number.isNaN(+offset) ? ` OFFSET ${offset}` : '';

  return db.prepare(`SELECT * FROM ${table} ORDER BY rowid${LIMIT}${OFFSET}`);
};

/**
 * Returns an array of table field names.
 * Primary key (pk = 1) is always placed first in the returned array.
 *
 * @param {string} table - Table name.
 * @returns {string[]} Ordered list of field names (PK first).
 */
export const getFields = (table) => {
  const pragmaTableInfoQuery = db.prepare(`SELECT * FROM pragma_table_info('${table}')`);
  const rows = pragmaTableInfoQuery.all();

  const fields = [];

  // Ensure primary key field is placed first
  rows.forEach((row) => {
    if (row.pk) {
      fields.unshift(row.name); // PK at front
    } else {
      fields.push(row.name);
    }
  });

  return fields;
};

/**
 * Default export: SQLite database instance for use throughout the app.
 */
export default db;
