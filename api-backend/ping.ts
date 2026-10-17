// ============================================
// /api/ping.ts - Ping Test (Vercel Serverless)
// ============================================
// npm install ping

import type { VercelRequest, VercelResponse } from '@vercel/node';
import ping from 'ping';

interface PingResult {
  seq: number;
  time: number;
  ttl: number;
  status: 'success' | 'timeout';
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    // Parse body - handle both string and object
    let body = req.body;
    if (typeof body === 'string') {
      try { body = JSON.parse(body); } catch { body = {}; }
    }
    
    const { host, count = 10 } = body as { host?: string; count?: number };
    if (!host) {
      return res.status(400).json({ error: 'Host required' });
    }

    const results: PingResult[] = [];
    let received = 0;
    const times: number[] = [];
    const pingCount = Math.min(count, 20);

    for (let i = 1; i <= pingCount; i++) {
      try {
        const r = await ping.promise.probe(host, { timeout: 5 });
        const time = typeof r.time === 'string' ? parseFloat(r.time) : r.time || 0;
        
        if (r.alive) {
          received++;
          times.push(time);
          results.push({ 
            seq: i, 
            time: Math.round(time), 
            ttl: parseInt(r.numeric_host as string) || 64, 
            status: 'success' 
          });
        } else {
          results.push({ seq: i, time: 0, ttl: 0, status: 'timeout' });
        }
      } catch {
        results.push({ seq: i, time: 0, ttl: 0, status: 'timeout' });
      }
    }

    const sent = results.length;
    const lostPct = Math.round(((sent - received) / sent) * 100);

    res.json({
      result: {
        host,
        sent,
        received,
        lost: lostPct,
        min: times.length ? Math.round(Math.min(...times)) : 0,
        max: times.length ? Math.round(Math.max(...times)) : 0,
        avg: times.length ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : 0,
        results,
      }
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Ping failed' });
  }
}
