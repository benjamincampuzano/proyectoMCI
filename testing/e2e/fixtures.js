const { ensureFreshToken } = require('./utils/api');

function localDateString() {
    const d = new Date();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${month}-${day}`;
}

/**
 * Inicia sesión en el navegador.
 *
 * El access token ya no vive en localStorage: se mantiene sólo en memoria
 * (módulo `utils/api` del cliente). La suite E2E lo inyecta por el hook de
 * desarrollo `window.__E2E_ACCESS_TOKEN__`, que Vite elimina del bundle de
 * producción. Así se evita repetir el login (limitado por tasa) en cada
 * contexto de navegador y se mantiene el refresh token de un solo uso.
 */
async function signIn(page, roleKey, target = '/') {
    const session = await ensureFreshToken(roleKey);

    await page.addInitScript(
        ({ token, userId, today }) => {
            window.__E2E_ACCESS_TOKEN__ = token;
            localStorage.setItem(`selfAttendance_${userId}_${today}`, 'true');
        },
        { token: session.token, userId: session.user.id, today: localDateString() }
    );

    await page.goto(target);
    await page.locator('aside nav').waitFor({ state: 'visible', timeout: 30_000 });
}

module.exports = { signIn };
