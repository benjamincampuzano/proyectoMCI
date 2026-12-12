const fs = require('fs');
const path = require('path');

const { users } = JSON.parse(
    fs.readFileSync(path.join(__dirname, '..', 'test-users.json'), 'utf8')
);
const USER_IDS = users.map((u) => u.id);

// ---------------------------------------------------------------------------
// Sidebar (client/src/layouts/Layout.jsx)
// Items shown to every role: Home, Ganar, Consolidar, Discipular, Enviar,
// Artes, Encuentros, Convenciones. Kids depends on check-access response.
// ---------------------------------------------------------------------------
const BASE_ITEMS = [
    '/',
    '/ganar',
    '/consolidar',
    '/discipular',
    '/enviar',
    '/escuela-de-artes',
    '/encuentros',
    '/convenciones',
];

const SIDEBAR_EXTRA = {
    admin: ['/metas', '/kids', '/usuarios', '/auditoria'],
    pastor: ['/metas', '/kids', '/usuarios'],
    liderDoce: ['/metas', '/usuarios'],
    coordinadorKids: ['/kids'],
};

const ALL_SIDEBAR_ITEMS = [...BASE_ITEMS, '/metas', '/kids', '/usuarios', '/auditoria'];

const SIDEBAR_MATRIX = {};
for (const u of users) {
    SIDEBAR_MATRIX[u.id] = [...BASE_ITEMS, ...(SIDEBAR_EXTRA[u.id] || [])];
}

// ---------------------------------------------------------------------------
// Routes (client/src/App.jsx)
// Only /usuarios, /auditoria and /kids have frontend route guards. All other
// module routes render for any authenticated user (permission filtering
// happens inside each page).
// ---------------------------------------------------------------------------
const OPEN_ROUTES = [
    '/',
    '/metas',
    '/ganar',
    '/consolidar',
    '/discipular',
    '/enviar',
    '/encuentros',
    '/escuela-de-artes',
    '/convenciones',
    '/network',
];

const ROUTE_GATES = {
    '/kids': ['admin', 'pastor', 'liderDoce', 'coordinadorKids'],
    '/usuarios': ['admin', 'pastor', 'liderDoce', 'liderCelula'],
    '/auditoria': ['admin'],
};

const ROUTE_MATRIX = {};
for (const u of users) {
    ROUTE_MATRIX[u.id] = {};
    for (const route of OPEN_ROUTES) {
        ROUTE_MATRIX[u.id][route] = true;
    }
    for (const [route, allowedIds] of Object.entries(ROUTE_GATES)) {
        ROUTE_MATRIX[u.id][route] = allowedIds.includes(u.id);
    }
}

// ---------------------------------------------------------------------------
// API matrix (server)
// Safe assertions only: GET endpoints, and POST endpoints that validate the
// body BEFORE writing (so an empty/partial body yields 400 for allowed roles
// without creating records). Destructive endpoints are only asserted for
// DENIED roles (middleware rejects with 403 before the controller runs).
// ---------------------------------------------------------------------------
const API_CASES = [
    {
        method: 'GET',
        url: '/api/metas',
        allowed: ['admin', 'pastor', 'liderDoce'],
        expected: (role) => (['admin', 'pastor', 'liderDoce'].includes(role) ? 200 : 403),
    },
    {
        method: 'POST',
        url: '/api/metas',
        body: {},
        allowed: ['admin', 'pastor'],
        expected: (role) => (['admin', 'pastor'].includes(role) ? 400 : 403),
    },
    {
        method: 'POST',
        url: '/api/users',
        body: {},
        allowed: ['admin', 'pastor', 'liderDoce'],
        expected: (role) => (['admin', 'pastor', 'liderDoce'].includes(role) ? 400 : 403),
    },
    {
        method: 'GET',
        url: '/api/audit/logs',
        allowed: ['admin', 'pastor'],
        expected: (role) => (['admin', 'pastor'].includes(role) ? 200 : 403),
    },
    {
        method: 'GET',
        url: '/api/kids/students/check-access',
        expected: () => 200,
        bodyAssert: (role) => ({
            hasAccess: ['admin', 'pastor', 'coordinadorKids'].includes(role),
        }),
    },
    // Destructive endpoints: assert 403 only for denied roles. Allowed roles
    // are skipped to avoid mutating production data.
    {
        method: 'DELETE',
        url: '/api/users/1',
        allowed: ['admin'],
        expected: (role) => (role === 'admin' ? 'SKIP' : 403),
    },
    {
        method: 'POST',
        url: '/api/coordinators/module/ganar',
        body: {},
        allowed: ['admin', 'pastor'],
        expected: (role) => (['admin', 'pastor'].includes(role) ? 'SKIP' : 403),
    },
    {
        method: 'POST',
        url: '/api/arts/classes',
        body: {},
        allowed: ['admin', 'pastor', 'liderDoce', 'coordinadorArtes', 'subcoordinadorArtes', 'tesoreroArtes'],
        expected: (role) =>
            ['admin', 'pastor', 'liderDoce', 'coordinadorArtes', 'subcoordinadorArtes', 'tesoreroArtes'].includes(role)
                ? 'SKIP'
                : 403,
    },
];

module.exports = {
    USER_IDS,
    ALL_SIDEBAR_ITEMS,
    SIDEBAR_MATRIX,
    ROUTE_MATRIX,
    API_CASES,
};
