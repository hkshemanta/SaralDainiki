// ============================================
// /api/headers.ts - HTTP Headers Checker (Vercel Serverless)
// ============================================

import type { VercelRequest, VercelResponse } from '@vercel/node';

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
    
    const { url } = body as { url?: string };
    if (!url) {
      return res.status(400).json({ error: 'URL required' });
    }

    const response = await fetch(url, {
      method: 'HEAD',
      redirect: 'follow',
    });

    const headers: Record<string, string> = {};
    response.headers.forEach((value, key) => {
      headers[key] = value;
    });

    res.json({
      result: {
        statusCode: response.status,
        statusText: response.statusText,
        headers,
      }
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Headers check failed' });
  }
}
