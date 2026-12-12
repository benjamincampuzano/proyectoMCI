const fs = require('fs');
const path = require('path');
const { TOKENS_FILE, ensureFreshToken, writeCachedTokens } = require('./utils/api');

const USERS_FILE = path.join(__dirname, 'test-users.json');

module.exports = async () => {
    const { users } = JSON.parse(fs.readFileSync(USERS_FILE, 'utf8'));
    fs.mkdirSync(path.dirname(TOKENS_FILE), { recursive: true });

    const result = {};
    let refreshed = 0;

    for (const user of users) {
        const fresh = await ensureFreshToken(user.id);
        result[user.id] = fresh;
        refreshed += 1;
    }

    writeCachedTokens(result);
    console.log(`[global-setup] ${refreshed} session(s) ensured fresh.`);
};
