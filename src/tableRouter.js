import { Router } from 'express';
import db, { getFields, getSelectAllQuery } from './db.js';

/**
 * Router for handling CRUD and metadata operations for dynamic SQL tables.
 * mergeParams: true → allows access to parent route params (e.g., :table)
 */
const router = Router({ mergeParams: true });

/**
 * GET /:table/get
 * Fetches all records from the given table.
 *
 * Query Params:
 * - offset (number | null)
 * - limit (number | null)
 */
router.get('/get', (req, res) => {
  /*
    CONTRACT
      REQUEST  - none
      RESPONSE - array with objects representing row in the table
  */

  // Pull table name from URL params.
  const { table } = req.params;
  const { offset = null, limit = null } = req.query;

  try {
    // Build SELECT query and execute it.
    const selectAllQuery = getSelectAllQuery(table, offset, limit);
    const allRecords = selectAllQuery.all();
    res.json(allRecords);
  } catch (e) {
    res.statusMessage = e.message;
    res.statusCode = 500;
    res.end();
  }
});

/**
 * POST /:table/post
 * Inserts a new row into the given table.
 *
 * Expects JSON body containing all fields.
 */
router.post('/post', (req, res) => {
  /*
    CONTRACT
      REQUEST  - object representing new row in a table, where keys - column names, values - value for each column
      RESPONSE - object representing created row including generated primary key
  */

  const { table } = req.params;

  // Extract primary key + other fields.
  const [pkField, ...restFields] = getFields(table);

  const bodyFields = Object.keys(req.body);

  const returnFields = restFields.join(', ');

  const fields = bodyFields.join(', ');
  const values = Array(bodyFields.length).fill('?').join(', ');
  const insertArgs = bodyFields.map((key) => req.body[key]);

  try {
    // INSERT ... RETURNING pattern.
    const query = `INSERT INTO ${table} (${fields}) VALUES (${values}) RETURNING ${pkField}, ${returnFields};`;
    const insertQuery = db.prepare(query);

    const result = insertQuery.get(...insertArgs);
    res.json(result);
  } catch (e) {
    res.statusMessage = e.message;
    res.statusCode = 500;
    res.end();
  }
});

/**
 * PUT /:table/put
 * Updates an existing row by primary key.
 *
 * Expects JSON body containing all fields.
 */
router.put('/put', (req, res) => {
  /*
    CONTRACT
      REQUEST  - object with fields to update in a row
      RESPONSE - object representing updated row with all fields
  */

  const { table } = req.params;

  // Extract primary key + other fields.
  const [pkField, ...restFields] = getFields(table);

  const bodyFields = Object.keys(req.body).filter((key) => key !== pkField);

  const returnFields = restFields.join(', ');

  const updateArgs = bodyFields.map((key) => req.body[key]).concat(req.body[pkField]);
  const querySet = bodyFields.map((f) => `${f} = ?`).join(', ');

  try {
    const query = `UPDATE ${table} SET ${querySet} WHERE ${pkField} = ? RETURNING ${pkField}, ${returnFields};`;
    const updateQuery = db.prepare(query);

    const result = updateQuery.get(...updateArgs);
    res.json(result);
  } catch (e) {
    res.statusMessage = e.message;
    res.statusCode = 500;
    res.end();
  }
});

/**
 * DELETE /:table/delete
 * Deletes one or multiple rows from the table.
 *
 * Expects body to be an array of objects, each containing the PK field.
 */
router.delete('/delete', (req, res) => {
  /*
    CONTRACT
      REQUEST  - array with objects with primary key field
      RESPONSE - empty object
  */
  const { table } = req.params;

  const [pkField] = getFields(table);

  try {
    const query = `DELETE FROM ${table} WHERE ${pkField}=?`;
    const deleteQuery = db.prepare(query);
    const rowsToDelete = req.body;

    rowsToDelete.forEach((row) => {
      deleteQuery.run(row[pkField]);
    });

    res.status(200).send({});
  } catch (e) {
    res.statusMessage = e.message;
    res.statusCode = 500;
    res.end();
  }
});

/**
 * POST /:table/batch
 * Performs batch insert/update/delete operations.
 *
 * Body structure:
 * [
 *   { type: 'insert' | 'update' | 'delete', dataItem: {...}, oldDataItem?: {...} }
 * ]
 */
router.post('/batch', (req, res) => {
  /*
    CONTRACT
      REQUEST  - array with operation object
        Operation contains operation type and dataItem (representing row).
      RESPONSE - array with objects, containing succeed field, and data in case of insert operation
  */

  const { table } = req.params;

  const operations = req.body;

  const [pkField, ...restFields] = getFields(table);
  const returnFields = restFields.join(', ');

  // Prepared SQL statements reused in loop for performance
  const deleteQuery = db.prepare(`DELETE FROM ${table} WHERE ${pkField}=?`);

  const result = [];

  // Execute each operation independently
  operations.forEach((operation) => {
    try {
      const body = operation.dataItem;

      switch (operation.type) {
        case 'delete': {
          deleteQuery.run(body[pkField]);
          result.push({ succeed: true });
          break;
        }
        case 'update': {
          const bodyFields = Object.keys(body).filter((key) => key !== pkField);
          const updateArgs = bodyFields.map((key) => body[key]).concat(body[pkField]);
          const querySet = bodyFields.map((f) => `${f} = ?`).join(', ');
          const updateQuery = db.prepare(
            `UPDATE ${table} SET ${querySet} WHERE ${pkField} = ? RETURNING ${pkField}, ${returnFields};`,
          );

          updateQuery.run(...updateArgs);
          result.push({ succeed: true });
          break;
        }
        case 'insert': {
          const bodyFields = Object.keys(body);
          const insertFields = bodyFields.join(', ');
          const values = Array(bodyFields.length).fill('?').join(', ');
          const insertArgs = bodyFields.map((key) => body[key]);
          const insertQuery = db.prepare(
            `INSERT INTO ${table} (${insertFields}) VALUES (${values}) RETURNING ${pkField}, ${returnFields};`,
          );

          const insertResult = insertQuery.get(...insertArgs);
          result.push({ succeed: true, data: insertResult });
          break;
        }
      }
    } catch (_e) {
      result.push({ succeed: false });
    }
  });

  res.json(result);
});

/**
 * Mapping of common SQL data types → JS types.
 */
const SQL_TO_JS_TYPE = {
  TEXT: 'string',
  INTEGER: 'number',
  REAL: 'number',
};

/**
 * GET /:table/columns
 * Returns metadata for table columns, mapped to an easy-to-use descriptor format.
 */
router.get('/columns', (req, res) => {
  const { table } = req.params;

  const pragmaTableInfoQuery = db.prepare(`SELECT * FROM pragma_table_info('${table}')`);
  const resultRows = pragmaTableInfoQuery.all();

  // Convert SQLite pragma info into structured JSON need for extension
  const result = resultRows.map((field) => ({
    field: field.name,
    dataType: SQL_TO_JS_TYPE[field.type],
    isPrimaryKey: Boolean(field.pk),
    required: Boolean(field.notnull),
  }));

  res.json(result);

  /*
    raw sqlite pragma record example:
    {
      name: 'CustomerId',
      type: 'TEXT',
      notnull: 0,
      dflt_value: null,
      pk: 0
    }
  */
});

export default router;
