# Setu - Backend API

These are serverless API functions for the network tools in Setu.

## Setup (Vercel)

1. Create a new Vercel project
2. Copy all `.ts` files into the `/api/` directory
3. Install dependencies:

```bash
npm install whois-json ping @vercel/node
npm install -D typescript @types/node
```

4. Add `tsconfig.json`:
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "outDir": "dist"
  }
}
```

5. Deploy to Vercel

## API Endpoints

| File | Endpoint | Description |
|------|----------|-------------|
| `whois.ts` | POST `/api/whois` | WHOIS domain lookup |
| `ping.ts` | POST `/api/ping` | ICMP ping test |
| `traceroute.ts` | POST `/api/traceroute` | Network traceroute |
| `headers.ts` | POST `/api/headers` | HTTP headers checker |
| `subdomain.ts` | POST `/api/subdomain` | Subdomain scanner |
| `scan.ts` | POST `/api/scan` | Port scanner |
| `ssl.ts` | POST `/api/ssl` | SSL certificate checker |

## Notification JSON

Host this at `https://api.hemantaphuyal.com/api/notification.json`:

```json
{
  "notifications": [
    {
      "id": "1",
      "type": "update",
      "title": "New Update Available",
      "content": "Version 2.0 is now live with new tools!",
      "link": "https://play.google.com/store/apps/details?id=com.saraldainiki",
      "date": "2026-03-08",
      "timestamp": 1741392000000
    },
    {
      "id": "2",
      "type": "new-tool",
      "title": "DNS Lookup Tool Added",
      "content": "Query A, AAAA, MX, TXT records instantly.",
      "link": "",
      "date": "2026-03-07",
      "timestamp": 1741305600000
    }
  ]
}
```

### Notification Fields

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Unique ID (for read tracking) |
| `type` | string | `update`, `new-tool`, or `info` |
| `title` | string | Notification title |
| `content` | string | Notification body text |
| `link` | string | URL to open when tapped (optional) |
| `date` | string | Display date |
| `timestamp` | number | Unix timestamp in ms (for sorting) |

## CORS

All endpoints include CORS headers. If deploying on a custom domain, update `Access-Control-Allow-Origin` accordingly.

## Notes

- `traceroute.js` uses `child_process` and may not work on all serverless platforms. Consider using a VPS if traceroute is needed.
- `ping.js` requires the `ping` npm package.
- `whois.js` requires the `whois-json` npm package.
- All other endpoints use Node.js built-in modules.
