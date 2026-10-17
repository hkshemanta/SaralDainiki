/**
 * Calendar Admin Local Server
 * 
 * Run this from inside a year folder (e.g., src/data/Calender/2082/)
 * to read/write bs-holidays.json, ad-holidays.json, tithi.json
 * 
 * SETUP:
 *   1. cd src/data/Calender/2082
 *   2. node calendar-admin-server.cjs
 *   3. Open the Calendar Admin page in your app
 * 
 * API Endpoints:
 *   GET  /api/health        - Health check
 *   GET  /api/data          - Get all 3 files
 *   POST /api/bs-holidays   - Save bs-holidays.json
 *   POST /api/ad-holidays   - Save ad-holidays.json
 *   POST /api/tithi         - Save tithi.json
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3002;
const DATA_DIR = __dirname;

const FILES = {
  'bs-holidays': 'bs-holidays.json',
  'ad-holidays': 'ad-holidays.json',
  'tithi': 'tithi.json',
};

function cors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function json(res, data, status = 200) {
  cors(res);
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data, null, 2));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      try { resolve(JSON.parse(body)); }
      catch (e) { reject(new Error('Invalid JSON body')); }
    });
    req.on('error', reject);
  });
}

function readFile(name) {
  const filePath = path.join(DATA_DIR, FILES[name]);
  if (!fs.existsSync(filePath)) return null;
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch {
    return null;
  }
}

function writeFile(name, data) {
  const filePath = path.join(DATA_DIR, FILES[name]);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

// Detect year from folder name
const folderName = path.basename(DATA_DIR);
const YEAR = folderName;

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const pathname = url.pathname;

  if (req.method === 'OPTIONS') {
    cors(res);
    res.writeHead(204);
    res.end();
    return;
  }

  try {
    // Health check
    if (req.method === 'GET' && pathname === '/api/health') {
      json(res, { status: 'ok', year: YEAR, dataDir: DATA_DIR });
      return;
    }

    // GET /api/data - return all files
    if (req.method === 'GET' && pathname === '/api/data') {
      const bsHolidays = readFile('bs-holidays') || {};
      const adHolidays = readFile('ad-holidays') || {};
      const tithi = readFile('tithi') || {};
      json(res, { year: YEAR, bsHolidays, adHolidays, tithi });
      return;
    }

    // POST /api/bs-holidays
    if (req.method === 'POST' && pathname === '/api/bs-holidays') {
      const data = await readBody(req);
      writeFile('bs-holidays', data);
      json(res, { success: true, message: 'Saved bs-holidays.json', timestamp: new Date().toISOString() });
      return;
    }

    // POST /api/ad-holidays
    if (req.method === 'POST' && pathname === '/api/ad-holidays') {
      const data = await readBody(req);
      writeFile('ad-holidays', data);
      json(res, { success: true, message: 'Saved ad-holidays.json', timestamp: new Date().toISOString() });
      return;
    }

    // POST /api/tithi
    if (req.method === 'POST' && pathname === '/api/tithi') {
      const data = await readBody(req);
      writeFile('tithi', data);
      json(res, { success: true, message: 'Saved tithi.json', timestamp: new Date().toISOString() });
      return;
    }

    json(res, { error: 'Not found' }, 404);
  } catch (err) {
    console.error('Server error:', err);
    json(res, { error: err.message }, 500);
  }
});

server.listen(PORT, () => {
  console.log(`\n📅 Calendar Admin Server running at http://localhost:${PORT}`);
  console.log(`📁 Year: ${YEAR}`);
  console.log(`📁 Data directory: ${DATA_DIR}`);
  console.log(`\nAvailable endpoints:`);
  console.log(`  GET  http://localhost:${PORT}/api/health`);
  console.log(`  GET  http://localhost:${PORT}/api/data`);
  console.log(`  POST http://localhost:${PORT}/api/bs-holidays`);
  console.log(`  POST http://localhost:${PORT}/api/ad-holidays`);
  console.log(`  POST http://localhost:${PORT}/api/tithi`);
  console.log(`\nOpen the Calendar Admin page in your app to connect.\n`);
});
