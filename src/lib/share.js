/* ------------------------------------------------------------------ */
/* Shareable Playground links.                                         */
/* The editor's code is UTF-8 encoded, then base64url-packed into the  */
/* query string:   /playground?c=<base64url>                           */
/* base64url ( - _ instead of + / , no padding ) keeps the code safe   */
/* for URLs; UTF-8 handling first so emoji / urdu text survive too.    */
/* Legacy links of the form #/playground?c=… (old hash router) are     */
/* still honoured as a fallback.                                       */
/* ------------------------------------------------------------------ */

export function encodeShareCode(str) {
  try {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    for (let i = 0; i < bytes.length; i += 1) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  } catch (e) {
    return null;
  }
}

export function decodeShareCode(param) {
  try {
    let b64 = String(param).replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  } catch (e) {
    return null;
  }
}

function codeFromParams(params) {
  const c = params.get('c');
  if (!c) return null;
  const code = decodeShareCode(c);
  return code && code.trim() ? code : null;
}

/* Read the shared snippet out of the current URL, if any:
   /playground?c=<base64url>  → code string | null (missing or broken)
   legacy #/playground?c=…    → also accepted                    */
export function readSharedCodeFromUrl() {
  if (typeof window === 'undefined') return null;
  /* new style — real query string */
  if (window.location.search) {
    try {
      const params = new URLSearchParams(window.location.search);
      const code = codeFromParams(params);
      if (code) return code;
    } catch (e) {
      /* fall through to legacy parsing */
    }
  }
  /* legacy style — query lived inside the hash */
  const raw = window.location.hash.replace(/^#\/?/, '');
  const qIndex = raw.indexOf('?');
  if (qIndex === -1) return null;
  try {
    const params = new URLSearchParams(raw.slice(qIndex + 1));
    return codeFromParams(params);
  } catch (e) {
    return null;
  }
}
