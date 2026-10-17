// ============================================
// /api/subdomain.ts - Subdomain Scanner (Vercel Serverless)
// ============================================

import type { VercelRequest, VercelResponse } from '@vercel/node';
import dns from 'dns';
import { promisify } from 'util';

const resolveDns = promisify(dns.resolve);

const COMMON_SUBDOMAINS = [
  'www', 'mail', 'ftp', 'smtp', 'pop', 'imap', 'webmail',
  'admin', 'portal', 'blog', 'shop', 'store', 'api', 'dev',
  'staging', 'test', 'demo', 'app', 'mobile', 'm', 'cdn',
  'static', 'assets', 'img', 'images', 'media', 'files',
  'docs', 'help', 'support', 'status', 'vpn', 'remote',
  'secure', 'login', 'auth', 'sso', 'ns1', 'ns2', 'dns',
];

interface SubdomainResult {
  subdomain: string;
  found: boolean;
  ip?: string;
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
      try {
        body = JSON.parse(body);
      } catch {
        body = {};
      }
    }
    
    const domain = body?.domain as string | undefined;
    if (!domain) {
      return res.status(400).json({ error: 'Domain required' });
    }

    const results: SubdomainResult[] = [];
    
    const checks = COMMON_SUBDOMAINS.map(async (sub) => {
      const fullDomain = `${sub}.${domain}`;
      try {
        const addresses = await resolveDns(fullDomain);
        results.push({ 
          subdomain: fullDomain, 
          found: true, 
          ip: Array.isArray(addresses) ? addresses[0] : undefined 
        });
      } catch {
        // Subdomain doesn't exist or can't be resolved
      }
    });

    await Promise.all(checks);

    res.json({ 
      result: { 
        domain, 
        found: results.filter(r => r.found),
        total: results.filter(r => r.found).length,
      } 
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Subdomain scan failed' });
  }
}
