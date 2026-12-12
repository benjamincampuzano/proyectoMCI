const { test, expect } = require('@playwright/test');
const { signIn } = require('../fixtures');
const { USER_IDS, ALL_SIDEBAR_ITEMS, SIDEBAR_MATRIX } = require('../utils/matrix');

for (const roleKey of USER_IDS) {
    test(`sidebar items for ${roleKey}`, async ({ page }) => {
        await signIn(page, roleKey);

        const expected = SIDEBAR_MATRIX[roleKey];

        for (const href of expected) {
            await expect(
                page.locator(`aside nav a[href="${href}"]`),
                `${roleKey} debería ver "${href}" en el sidebar`
            ).toHaveCount(1);
        }

        const forbidden = ALL_SIDEBAR_ITEMS.filter((h) => !expected.includes(h));
        for (const href of forbidden) {
            await expect(
                page.locator(`aside nav a[href="${href}"]`),
                `${roleKey} NO debería ver "${href}" en el sidebar`
            ).toHaveCount(0);
        }
    });
}
