#!/usr/bin/env node

import path from 'node:path';

import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';

import { ROOT_PATH } from './paths.js';
import tableRouter from './tableRouter.js';

dotenv.config({
  path: path.join(ROOT_PATH, '.env'),
  quiet: true,
});

const app = express();

// Enable CORS, JSON parsing for incoming requests.
app.use(cors());
app.use(express.json());

const auth = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header) {
    res.sendStatus(401);
  }

  const [scheme, token] = header.split(' ');
  if (scheme.toLowerCase() !== 'bearer') {
    res.sendStatus(401);
  }

  if (token === process.env.TOKEN) {
    next();
  } else {
    res.sendStatus(401);
  }
};

// Secure CRUD table routes behind custom auth.xesdxsedzxesezx
app.use('/:table', auth, tableRouter);

// Catch-all handler for unknown routes (404).
app.use((_req, res) => {
  res.status(404).send('Not Found');
});

const PORT = process.env.PORT ?? 3000;
// Start the server.
app.listen(PORT, (err) => {
  if (err) {
    console.log(err.message);
  } else {
    console.log(`\nRun server on port ${PORT}\n\n\n`);
  }
});
