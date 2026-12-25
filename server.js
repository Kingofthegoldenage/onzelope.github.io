// Stores encrypted secrets and gives each one out a single time.

import http from 'node:http';
import fs from 'node:fs';
import { randomBytes } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

const PORT = process.env.PORT ?? 8787;
const HOST = process.env.HOST ?? '127.0.0.1'; // set to 0.0.0.0 when online
const MAX_SIZE = 200_000; // characters in one request
const MAX_SECRETS = 500; // stored at one time
const MAX_PER_MINUTE = 30;
const HOUR = 60 * 60 * 1000;

const db = new DatabaseSync(process.env.DB_PATH ?? 'secrets.db');
db.exec(`
  PRAGMA secure_delete = ON;
  CREATE TABLE IF NOT EXISTS secrets (
    id TEXT PRIMARY KEY,
    iv TEXT,
    encrypted TEXT,
    expires INTEGER
  )
`);

const files = {
  '/': ['index.html', 'text/html'],
  '/app.js': ['app.js', 'text/javascript'],
  '/crypto.js': ['crypto.js', 'text/javascript'],
  '/style.css': ['style.css', 'text/css'],
  '/icon.svg': ['icon.svg', 'image/svg+xml'],
  '/background.svg': ['background.svg', 'image/svg+xml'],
};

// Limits stop someone from filling up the server
let savedThisMinute = 0;
setInterval(() => { savedThisMinute = 0; }, 60_000).unref();

function isFull() {
  const { total } = db.prepare('SELECT COUNT(*) AS total FROM secrets').get();
  return savedThisMinute >= MAX_PER_MINUTE || total >= MAX_SECRETS;
}

function saveSecret({ iv, encrypted, hours }) {
  const isHex = (value) => /^[0-9a-f]+$/.test(value);
  if (!isHex(iv) || !isHex(encrypted) || ![1, 24, 168].includes(hours)) return null;

  const id = randomBytes(16).toString('hex');
  db.prepare('INSERT INTO secrets VALUES (?, ?, ?, ?)').run(id, iv, encrypted, Date.now() + hours * HOUR);
  savedThisMinute += 1;
  return { id };
}

// Reading and deleting happen in one step, so two people can't both get it
function openSecret(id) {
  return db.prepare('DELETE FROM secrets WHERE id = ? AND expires > ? RETURNING iv, encrypted').get(id, Date.now());
}

function deleteExpired() {
  db.prepare('DELETE FROM secrets WHERE expires <= ?').run(Date.now());
}

async function readBody(request) {
  let body = '';
  for await (const chunk of request) {
    body += chunk;
    if (body.length > MAX_SIZE) throw new Error('Too big');
  }
  return JSON.parse(body);
}

function sendJson(response, status, data) {
  response.writeHead(status, { 'Content-Type': 'application/json' });
  response.end(JSON.stringify(data));
}

export const server = http.createServer(async (request, response) => {
  // Only run our own scripts, and don't let browsers keep copies
  response.setHeader('Content-Security-Policy', "default-src 'self'; frame-ancestors 'none'");
  response.setHeader('Cache-Control', 'no-store');

  const { method, url } = request;
  const file = files[url];
  const openMatch = url.match(/^\/api\/secrets\/([0-9a-f]{32})\/open$/);

  try {
    if (method === 'GET' && file) {
      const [name, type] = file;
      response.writeHead(200, { 'Content-Type': type });
      response.end(fs.readFileSync(new URL(`public/${name}`, import.meta.url)));
    } else if (method === 'POST' && url === '/api/secrets') {
      if (isFull()) return sendJson(response, 429, { error: 'Too many secrets' });
      const saved = saveSecret(await readBody(request));
      sendJson(response, saved ? 200 : 400, saved ?? { error: 'Bad request' });
    } else if (method === 'POST' && openMatch) {
      const secret = openSecret(openMatch[1]);
      sendJson(response, secret ? 200 : 404, secret ?? { error: 'Not found' });
    } else {
      sendJson(response, 404, { error: 'Not found' });
    }
  } catch {
    sendJson(response, 400, { error: 'Bad request' });
  }
});

deleteExpired();
setInterval(deleteExpired, 60_000).unref();

server.listen(PORT, HOST, () => {
  console.log(`Onzelope is running at http://localhost:${server.address().port}`);
});
