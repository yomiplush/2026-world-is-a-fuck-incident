// Consolidate legacy hosts without changing paths, queries or asset responses.
// Fragments are preserved by browsers because Location introduces no fragment.
// In Cloudflare Pages Advanced Mode (_worker.js), _headers is not applied
// automatically to env.ASSETS.fetch responses, so security and cache headers
// are enforced here in lockstep with site/_headers.
const legacyHosts = new Set([
  'infosec-briefing.net',
  'infosec-briefing.yomiplush.dev',
  'www.infosec-briefing.yomiplush.dev',
  '2026-incident-briefing.pages.dev'
]);
const CSP = "default-src 'self'; base-uri 'none'; form-action 'none'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; media-src 'self'; frame-src 'none'; frame-ancestors 'none'";

function cacheControlFor(pathname) {
  if (pathname.startsWith('/probe/')) return 'no-store, max-age=0';
  if (pathname === '/assets/manifest.json') return 'no-cache';
  if (pathname.startsWith('/assets/')) return 'public, max-age=31536000, immutable';
  if (pathname.startsWith('/data/sectors/week/') || pathname.startsWith('/data/sectors/month/')) {
    return 'public, max-age=31536000, immutable';
  }
  return 'no-cache';
}

function applySecurityHeaders(response, pathname) {
  const headers = new Headers(response.headers);
  if (!headers.has('Strict-Transport-Security')) headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  if (!headers.has('X-Content-Type-Options')) headers.set('X-Content-Type-Options', 'nosniff');
  if (!headers.has('X-Frame-Options')) headers.set('X-Frame-Options', 'DENY');
  if (!headers.has('Referrer-Policy')) headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  if (!headers.has('Permissions-Policy')) headers.set('Permissions-Policy', 'geolocation=(), microphone=(), camera=(), payment=()');
  if (!headers.has('Content-Security-Policy')) headers.set('Content-Security-Policy', CSP);
  if (!headers.has('Cache-Control')) headers.set('Cache-Control', cacheControlFor(pathname));
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (legacyHosts.has(url.hostname) || (url.hostname === 'www.infosec-briefing.net' && url.protocol === 'http:')) {
      url.protocol = 'https:';
      url.hostname = 'www.infosec-briefing.net';
      url.port = '';
      return new Response(null, { status: 301, headers: {
        Location: url.href,
        'Cache-Control': 'public, max-age=3600',
        'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
        'X-Content-Type-Options': 'nosniff'
      }});
    }
    const response = await env.ASSETS.fetch(request);
    return applySecurityHeaders(response, url.pathname);
  }
};
