// ============================================
// /api/whois.ts - WHOIS Domain Lookup (Vercel Serverless)
// ============================================
// npm install whois-json

import type { VercelRequest, VercelResponse } from '@vercel/node';
import whois from 'whois-json';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    const { domain } = req.body as { domain?: string };
    if (!domain) {
      return res.status(400).json({ error: 'Domain required' });
    }

    const result = await whois(domain) as Record<string, any>;
    
    res.json({
      result: {
        domainName: result.domainName,
        registrar: result.registrar,
        registrarUrl: result.registrarUrl || result.registrarWhoisServer,
        creationDate: result.creationDate,
        expirationDate: result.registrarRegistrationExpirationDate || result.registryExpiryDate,
        updatedDate: result.updatedDate,
        nameServers: Array.isArray(result.nameServer) 
          ? result.nameServer 
          : result.nameServer?.split(',').map((s: string) => s.trim()),
        status: Array.isArray(result.domainStatus) 
          ? result.domainStatus 
          : [result.domainStatus].filter(Boolean),
        registrant: {
          organization: result.registrantOrganization,
          country: result.registrantCountry,
          state: result.registrantStateProvince,
        },
        raw: JSON.stringify(result, null, 2),
      }
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'WHOIS lookup failed' });
  }
}
