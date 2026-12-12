const { test, expect } = require('@playwright/test');

test('redirects unauthenticated users to the login page', async ({ page }) => {
    await page.goto('/ganar');
    await expect(page).toHaveURL(/\/login$/);
});

test('renders the login form with a submit button', async ({ page }) => {
    await page.goto('/login');
    await expect(page.getByRole('button', { name: 'Iniciar Sesión' })).toBeVisible();
});
