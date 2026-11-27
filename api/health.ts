import type { IncomingMessage, ServerResponse } from 'node:http';

const UPSTREAM_PSI_ENDPOINT = 'https://api-open.data.gov.sg/v2/real-time/api/psi';

function sendJson(res: ServerResponse, statusCode: number, payload: unknown): void {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.statusCode = statusCode;
  res.end(JSON.stringify(payload));
}

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse
): Promise<void> {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    return;
  }

  sendJson(res, 200, {
    ok: true,
    status: 'healthy',
    service: 'sg-hazewatch-api',
    upstream: UPSTREAM_PSI_ENDPOINT,
    timestamp: new Date().toISOString(),
  });
}
