// ============================================
// /api/traceroute.ts - Network Traceroute (Vercel Serverless)
// ============================================

import type { VercelRequest, VercelResponse } from '@vercel/node';
import Traceroute, { HopEvent } from 'nodejs-traceroute';

interface TracerouteHop {
  hop: number;
  ip: string;
  hostname: string;
  time: string; // RTT in ms or '*'
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();

  try {
    // Parse request body safely
    let body = req.body;
    if (typeof body === 'string') {
      try { body = JSON.parse(body); } catch { body = {}; }
    }

    const { host } = body as { host?: string };
    if (!host) return res.status(400).json({ error: 'Host required' });

    const sanitizedHost = host.trim().replace(/[^a-zA-Z0-9.-]/g, '');
    if (!sanitizedHost) return res.status(400).json({ error: 'Invalid host' });

    const hops: TracerouteHop[] = [];

    try {
      const tracer = new Traceroute();

      // Event for each hop
      tracer.on('hop', (hop: HopEvent) => {
        const times: number[] = [hop.rtt1, hop.rtt2, hop.rtt3].filter(Boolean) as number[];
        const avgTime = times.length
          ? Math.round(times.reduce((a, b) => a + b, 0) / times.length)
          : 0;

        hops.push({
          hop: hop.hop,
          ip: hop.ip || '*',
          hostname: hop.ip || '*',
          time: times.length ? `${avgTime}ms` : '*',
        });
      });

      // Event when tracing is done
      tracer.on('close', () => {
        res.json({ result: { host: sanitizedHost, hops } });
      });

      tracer.trace(sanitizedHost);

    } catch (traceErr: any) {
      return res.status(500).json({ error: traceErr.message || 'Traceroute failed' });
    }

  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Traceroute failed' });
  }
}