const { test, expect } = require('@playwright/test');
const { apiAs } = require('../utils/api');
const { USER_IDS, API_CASES } = require('../utils/matrix');

for (const tc of API_CASES) {
    test(`${tc.method} ${tc.url}`, async () => {
        for (const roleKey of USER_IDS) {
            const expected = tc.expected(roleKey);
            if (expected === 'SKIP') continue;

            const res = await apiAs(roleKey, { method: tc.method, url: tc.url, body: tc.body });

            expect(res.status, `${roleKey}: ${tc.method} ${tc.url} debería responder ${expected}`).toBe(expected);

            if (tc.bodyAssert) {
                const expectedBody = tc.bodyAssert(roleKey);
                expect(res.data, `${roleKey}: ${tc.method} ${tc.url} body`).toHaveProperty(
                    'hasAccess',
                    expectedBody.hasAccess
                );
            }
        }
    });
}
