const fs = require('fs');
const path = require('path');

const SERVER_URL = process.env.E2E_API_URL || 'http://localhost:5000';
const TOKENS_FILE = path.join(__dirname, '..', '.auth-state', 'tokens.json');
const USERS_FILE = path.join(__dirname, '..', 'test-users.json');

const REFRESH_THRESHOLD_MS = 10 * 60 * 1000;

function decodeJwtExp(token) {
    try {
        const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString('utf8'));
        return payload.exp ? payload.exp * 1000 : null;
    } catch {
        return null;
    }
}

function getCachedTokens() {
    if (!fs.existsSync(TOKENS_FILE)) {
        return {};
    }
    return JSON.parse(fs.readFileSync(TOKENS_FILE, 'utf8'));
}

function writeCachedTokens(tokens) {
    fs.writeFileSync(TOKENS_FILE, JSON.stringify(tokens, null, 2));
}

/** Convierte las cabeceras Set-Cookie en un objeto { nombre: valor }. */
function parseSetCookies(setCookieHeaders) {
    const cookies = {};
    for (const raw of setCookieHeaders || []) {
        const [pair] = String(raw).split(';');
        const separator = pair.indexOf('=');
        if (separator < 0) continue;
        const name = pair.slice(0, separator).trim();
        if (!name) continue;
        cookies[name] = pair.slice(separator + 1).trim();
    }
    return cookies;
}

/** Construye la cabecera Cookie a partir de un objeto de cookies. */
function buildCookieHeader(cookies) {
    const entries = Object.entries(cookies || {}).filter(([, value]) => value);
    if (!entries.length) return null;
    return entries.map(([name, value]) => `${name}=${value}`).join('; ');
}

function readSetCookies(response) {
    if (typeof response.headers.getSetCookie === 'function') {
        return response.headers.getSetCookie();
    }
    const single = response.headers.get('set-cookie');
    return single ? [single] : [];
}

/**
 * Inicia sesión contra la API. El refresh token NO viene en el cuerpo: llega en
 * una cookie HttpOnly que esta utilidad conserva para poder refrescar la sesión.
 */
async function loginUser(email, password) {
    const res = await fetch(`${SERVER_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
    });
    const text = await res.text();
    if (!res.ok) {
        throw new Error(`Login failed for ${email}: HTTP ${res.status} ${text}`);
    }
    const data = JSON.parse(text);
    return { ...data, cookies: parseSetCookies(readSetCookies(res)) };
}

/**
 * Refresca la sesión usando la cookie del refresh token (nunca el cuerpo).
 * Devuelve el access token nuevo y las cookies actualizadas.
 */
async function refreshSession(roleKey, session) {
    const cookies = session?.cookies || {};
    const cookieHeader = buildCookieHeader(cookies);
    if (!cookieHeader) return null;

    const res = await fetch(`${SERVER_URL}/api/auth/refresh-token`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Cookie: cookieHeader,
            ...(cookies.csrfToken ? { 'X-CSRF-Token': cookies.csrfToken } : {}),
        },
    });
    const text = await res.text();
    if (!res.ok) return null; // cookie caducada o revocada

    const data = JSON.parse(text);
    const rotated = parseSetCookies(readSetCookies(res));
    return { ...data, cookies: { ...cookies, ...rotated } };
}

function tokenNeedsRefresh(token) {
    const exp = decodeJwtExp(token);
    if (!exp) return true;
    return exp - Date.now() < REFRESH_THRESHOLD_MS;
}

/**
 * Returns a session (token, cookies, user) whose access token will stay
 * valid for the next ~20 minutes. Refreshes (rotating refresh tokens) when the
 * cached one is close to expiry; falls back to a fresh login only if the
 * refresh chain breaks. Results are written back to the cache file so re-runs
 * reuse them.
 */
async function ensureFreshToken(roleKey) {
    const users = JSON.parse(fs.readFileSync(USERS_FILE, 'utf8'));
    const userDef = users.users.find((u) => u.id === roleKey);
    if (!userDef) throw new Error(`No test user with id "${roleKey}"`);

    let tokens = getCachedTokens();
    let session = tokens[roleKey];
    if (!session || !session.token) {
        const login = await loginUser(userDef.email, users.password);
        const fresh = { token: login.token, cookies: login.cookies, user: login.user };
        const all = getCachedTokens();
        all[roleKey] = fresh;
        writeCachedTokens(all);
        return fresh;
    }

    if (!tokenNeedsRefresh(session.token)) {
        return session;
    }

    // Try to refresh. On failure the refresh token may have been rotated by
    // another worker — re-read the cache and try once more with the newest one.
    let refreshed = await refreshSession(roleKey, session);
    if (!refreshed) {
        tokens = getCachedTokens();
        session = tokens[roleKey];
        if (session && session.token && !tokenNeedsRefresh(session.token)) {
            return session;
        }
        if (session && session.cookies) {
            refreshed = await refreshSession(roleKey, session);
        }
    }

    let fresh;
    if (refreshed) {
        fresh = { token: refreshed.token, cookies: refreshed.cookies, user: session.user };
    } else {
        // Last resort: fresh login (POST /auth/login is rate-limited to 10/15min).
        const login = await loginUser(userDef.email, users.password);
        fresh = { token: login.token, cookies: login.cookies, user: login.user };
    }

    const all = getCachedTokens();
    all[roleKey] = fresh;
    writeCachedTokens(all);
    return fresh;
}

async function apiAs(roleKey, { method = 'GET', url, body }) {
    const session = await ensureFreshToken(roleKey);

    const res = await fetch(`${SERVER_URL}${url}`, {
        method,
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${session.token}`,
        },
        body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    const text = await res.text();
    let data = null;
    try {
        data = JSON.parse(text);
    } catch {
        // keep null for non-JSON bodies
    }
    return { status: res.status, ok: res.ok, data, text };
}

module.exports = {
    SERVER_URL,
    TOKENS_FILE,
    decodeJwtExp,
    getCachedTokens,
    writeCachedTokens,
    parseSetCookies,
    buildCookieHeader,
    loginUser,
    refreshSession,
    ensureFreshToken,
    apiAs,
};
