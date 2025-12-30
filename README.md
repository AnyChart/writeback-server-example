# AnyChart Writeback Server for Spreadsheets Extensions

This is a sample writeback server implementation for the TableSheet writeback functionality in the AnyChart Spreadsheets extension, introduced in version 1.1.0 ([version history](https://qlik.anychart.com/extensions/spreadsheets/history/?version=1.1.0)). It is designed to work with the writeback mechanism described in the Spreadsheets documentation ([writeback documentation](https://qlik.anychart.com/extensions/spreadsheets/docs/#writeback)) and supports persisting user edits made in TableSheet back to an external data source. The server demonstrates the required API, request flow, and data handling patterns used by the extension.

## ⚠️ Disclaimer

This repository contains a sample writeback server implementation provided to demonstrate recommended architectural patterns, component responsibilities, and typical data flows involved in building a writeback service.

The purpose of this codebase is to serve as a reference example and accelerator for developers who want to understand how a writeback server can be structured and integrated.

Please note:

- This implementation is not intended to be deployed as-is in production.
- It may not include all security hardening, operational safeguards, or scalability measures required for real-world environments.
- Certain aspects may be simplified to keep the example focused on clarity and educational value.

Before using a writeback server in a production system, you are expected to design, implement, and validate a production-grade solution appropriate to your organisation’s requirements, including (but not limited to) security, authentication, monitoring, logging, backups, performance, and compliance.

This sample is provided without warranty of any kind. The authors assume no responsibility for issues arising from using this code beyond its intended educational and illustrative purpose.

AnyChart Writeback Server is a simple writeback server designed to work with the AnyChart Spreadsheets Qlik Extension.
The server is built with Node.js, uses SQLite3, and fully reinitializes the database on each startup by applying SQL seed files.

⸻

Features

- Data storage using SQLite
- Full database reinitialization at startup
- Universal CRUD routes
- Support for batch operations
- Retrieving table structure
- API protection via custom auth
- Simple configuration via .env

## Installation

```
git clone <repository-URL>
cd <project-folder>
npm install
```

## Environment Configuration

The environment is configured via a .env file (you must create it before running the server):

```env
PORT = 3333
TOKEN = YOUR_TOKEN
```

Where:

- PORT – the port on which the server will run
- TOKEN - token needed for custom auth

## Running the Server

```
node src/index.js
```

On startup the server:

- recreates the SQLite database,
- applies SQL seed files from the seeds directory,
- opens the API on the port specified in .env.

### Table Routes

(Protected by Custom Token Auth)

`:table` parameter is the name of the table in database.

#### Fetch records:

```
GET /:table/get?offset=0&limit=10
```

```
GET /:table/get
```

Will return all records.

#### Create a record:

```
POST /:table/post
```

#### Update a record:

```
PUT /:table/put
```

#### Batch operations:

Allows performing multiple operations at once: insert / update / delete.

```
POST /:table/batch
```

## Working with Seed Files

On startup the server recreate database and applies all .sql files from the directory:

```
/seeds
```

Each seed file is a SQL script that should include:

- DROP TABLE – remove a table if it already exists (to be able to recreate table)
- CREATE TABLE – create a new table
- INSERT INTO – populate the table with initial data
