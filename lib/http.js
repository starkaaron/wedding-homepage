import { hasValidSession } from './auth.js';

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function isForeignOrigin(req) {
  const { origin, host } = req.headers;
  if (!origin) return false;
  try {
    return new URL(origin).host !== host;
  } catch {
    return true;
  }
}

function readJsonBody(req) {
  let body;
  try {
    // Vercel parses the body lazily: this getter throws on invalid JSON.
    body = req.body;
  } catch {
    throw new HttpError(400, 'Ungültiges JSON.');
  }
  const isJson = (req.headers['content-type'] ?? '').startsWith('application/json');
  if (!isJson || typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new HttpError(400, 'Ungültige Anfrage.');
  }
  return body;
}

// Wraps an endpoint with the checks and error handling all routes share.
export function createHandler({ method, requiresSession = true }, action) {
  return async function handler(req, res) {
    res.setHeader('Cache-Control', 'no-store');
    try {
      if (req.method !== method) {
        res.setHeader('Allow', method);
        throw new HttpError(405, 'Methode nicht erlaubt.');
      }
      if (method === 'POST' && isForeignOrigin(req)) {
        throw new HttpError(403, 'Anfrage von einer fremden Seite abgelehnt.');
      }
      if (requiresSession && !hasValidSession(req)) {
        throw new HttpError(401, 'Bitte melde dich erneut an.');
      }
      await action(req, res, method === 'POST' ? readJsonBody(req) : undefined);
    } catch (error) {
      if (error instanceof HttpError) {
        return res.status(error.status).json({ error: error.message });
      }
      // Log the message only: database error details can contain guest data.
      console.error(`${req.method} ${req.url}: ${error.message}`);
      return res.status(500).json({ error: 'Serverfehler. Bitte versuche es später erneut.' });
    }
  };
}
