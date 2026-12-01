const ALLOWED_ORIGINS = new Set([
  'https://arpimc.zone.id',
  'https://arpimc-zone.vercel.app'
]);
const buckets = globalThis.__arpimcRateBuckets || (globalThis.__arpimcRateBuckets = new Map());

function securityHeaders(res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Security-Policy', "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com https://www.gstatic.com https://apis.google.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob: https:; media-src 'self' data: blob: https:; connect-src 'self' https://static.cloudflareinsights.com https://*.firebaseio.com https://*.googleapis.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com; frame-src 'self' https:; form-action 'self'; upgrade-insecure-requests");
}
function requestOrigin(req) {
  const origin = String(req.headers.origin || '').trim();
  if (origin) return origin.replace(/\/$/, '');
  const referer = String(req.headers.referer || '').trim();
  try { return referer ? new URL(referer).origin : ''; } catch { return ''; }
}
function allowedOrigin(req) {
  const origin = requestOrigin(req);
  return !origin || ALLOWED_ORIGINS.has(origin);
}
function requireAllowedOrigin(req, res) {
  securityHeaders(res);
  if (allowedOrigin(req)) return true;
  res.statusCode = 403;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify({ error: 'Origin tidak diizinkan.' }));
  return false;
}
function clientAddress(req) {
  const forwarded = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return forwarded || String(req.socket?.remoteAddress || 'unknown');
}
function rateLimit(req, res, name, limit = 30, windowMs = 60_000) {
  const now = Date.now();
  const key = `${name}:${clientAddress(req)}`;
  const current = buckets.get(key);
  if (!current || now - current.started >= windowMs) {
    buckets.set(key, { started: now, count: 1 });
    return true;
  }
  current.count += 1;
  if (current.count <= limit) return true;
  const retryAfter = Math.max(1, Math.ceil((current.started + windowMs - now) / 1000));
  securityHeaders(res);
  res.statusCode = 429;
  res.setHeader('Retry-After', String(retryAfter));
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify({ error: 'Terlalu banyak permintaan. Coba lagi nanti.' }));
  return false;
}
module.exports = { allowedOrigin, rateLimit, requireAllowedOrigin, securityHeaders };
