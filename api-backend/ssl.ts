// api/ssl.ts
import type { VercelRequest, VercelResponse } from '@vercel/node';
import tls from 'tls';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // 1. Set CORS Headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { domain } = req.body;
  if (!domain) return res.status(400).json({ error: 'Domain is required' });

  // 2. Clean the domain
  const cleanDomain = domain.replace(/^(?:https?:\/\/)?/i, "").split('/')[0].split(':')[0];

  try {
    const info: any = await new Promise((resolve, reject) => {
      const socket = tls.connect({
        host: cleanDomain,
        port: 443,
        servername: cleanDomain, // Essential for SNI sites (Cloudflare, etc.)
        rejectUnauthorized: false, // Prevents crash on self-signed certs
      }, () => {
        const cert = socket.getPeerCertificate(true);
        socket.destroy(); // Always close socket
        if (!cert || Object.keys(cert).length === 0) {
          reject(new Error('No certificate found'));
        } else {
          resolve({ cert, protocol: socket.getProtocol(), cipher: socket.getCipher() });
        }
      });

      socket.on('error', (err) => {
        socket.destroy();
        reject(err);
      });

      socket.setTimeout(5000, () => {
        socket.destroy();
        reject(new Error('Connection timed out'));
      });
    });

    // 3. Format the result
    return res.status(200).json({
      result: {
        issuer: info.cert.issuer,
        valid_from: info.cert.valid_from,
        valid_till: info.cert.valid_to,
        protocol: info.protocol,
        cipher: info.cipher?.name,
        fingerprint: info.cert.fingerprint256,
        serial_number: info.cert.serialNumber,
        subject_alt_names: info.cert.subjectaltname?.split(', ').map((s: string) => s.replace('DNS:', '').trim()) || [],
      }
    });

  } catch (error: any) {
    console.error('SSL Check Error:', error.message);
    return res.status(500).json({ error: error.message || 'Failed to scan SSL' });
  }
}