import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

const COOKIE_NAME = 'wedding_session';
const SESSION_SECONDS = 60 * 60 * 24 * 30;
const MIN_SECRET_LENGTH = 32;

function sign(value) {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < MIN_SECRET_LENGTH) {
    throw new Error(`SESSION_SECRET must be set and at least ${MIN_SECRET_LENGTH} characters long`);
  }
  return createHmac('sha256', secret).update(value).digest('base64url');
}

// Hashing first gives both buffers the same length, which timingSafeEqual requires.
function safeEqual(a, b) {
  const hash = (value) => createHash('sha256').update(value).digest();
  return timingSafeEqual(hash(a), hash(b));
}

export function isCorrectPassword(password) {
  const expected = process.env.SITE_PASSWORD;
  if (!expected) throw new Error('SITE_PASSWORD is not set');
  return safeEqual(password, expected);
}

export function createSessionCookie() {
  const expiresAt = String(Math.floor(Date.now() / 1000) + SESSION_SECONDS);
  const token = `${expiresAt}.${sign(expiresAt)}`;
  return `${COOKIE_NAME}=${token}; Path=/; Max-Age=${SESSION_SECONDS}; HttpOnly; Secure; SameSite=Strict`;
}

export function hasValidSession(req) {
  const prefix = `${COOKIE_NAME}=`;
  const cookie = (req.headers.cookie ?? '')
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(prefix));
  if (!cookie) return false;

  const [expiresAt, signature] = cookie.slice(prefix.length).split('.');
  if (!expiresAt || !signature) return false;

  return safeEqual(signature, sign(expiresAt)) && Number(expiresAt) > Date.now() / 1000;
}
