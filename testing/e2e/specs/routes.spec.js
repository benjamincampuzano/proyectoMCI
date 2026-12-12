const { test, expect } = require('@playwright/test');
const { signIn } = require('../fixtures');
const { USER_IDS, ROUTE_MATRIX } = require('../utils/matrix');

const BASE_URL = process.env.E2E_BASE_URL || 'http://localhost:5173';

for (const roleKey of USER_IDS) {
    for (const [route, allowed] of Object.entries(ROUTE_MATRIX[roleKey])) {
        test(`${roleKey} ${allowed ? 'puede acceder' : 'no puede acceder'} a ${route}`, async ({ page }) => {
            await signIn(page, roleKey, route);

            const expectedUrl = allowed ? `${BASE_URL}${route}` : `${BASE_URL}/`;
            await expect(page, `${roleKey} -> ${route} (esperado: ${expectedUrl})`).toHaveURL(expectedUrl);
        });
    }
}
