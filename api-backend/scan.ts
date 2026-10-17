// api/scan.ts
import type { VercelRequest, VercelResponse } from '@vercel/node';
import net from 'net';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Add CORS headers so your Android App can talk to Vercel
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { host, port } = req.body;
  if (!host) return res.status(400).json({ error: 'Host is required' });

  const cleanHost = host.replace(/(^\w+:|^)\/\//, '').split('/')[0];
  const portsToScan = port ? [parseInt(port)] : [21, 22, 23, 25, 53, 80, 110, 443, 3306, 8080];
  
  const results = await Promise.all(portsToScan.map(async (p) => {
    const status = await new Promise((resolve) => {
      const socket = new net.Socket();
      socket.setTimeout(3000);
      socket.on('connect', () => { socket.destroy(); resolve('open'); });
      socket.on('timeout', () => { socket.destroy(); resolve('closed'); });
      socket.on('error', () => { socket.destroy(); resolve('closed'); });
      socket.connect(p, cleanHost);
    });
    return { port: p, status };
  }));

  return res.status(200).json({ host: cleanHost, results });
}