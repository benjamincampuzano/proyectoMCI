/**
 * Soft-delete de los usuarios E2E creados por create-e2e-users.js.
 * Los desactiva y marca isDeleted=true (seguro: conserva referencias FK).
 *
 * Uso (desde server/):
 *   node scripts/delete-e2e-users.js
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const prisma = require('../utils/database');

const TEST_USERS_PATH = path.join(__dirname, '..', '..', 'e2e', 'test-users.json');

const main = async () => {
  const { users } = require(TEST_USERS_PATH);
  const emails = users.map((u) => u.email);

  const found = await prisma.user.findMany({ where: { email: { in: emails } } });
  if (found.length === 0) {
    console.log('ℹ️  No hay usuarios E2E que limpiar.');
    await prisma.$disconnect();
    return;
  }

  for (const user of found) {
    await prisma.user.update({
      where: { id: user.id },
      data: { isActive: false, isDeleted: true },
    });
    await prisma.refreshToken.updateMany({
      where: { userId: user.id, isRevoked: false },
      data: { isRevoked: true },
    });
    console.log(`🗑️  ${user.email} marcado como eliminado (soft-delete)`);
  }

  await prisma.$disconnect();
};

if (require.main === module) {
  main().catch((error) => {
    console.error('❌ Error limpiando usuarios E2E:', error);
    prisma.$disconnect().finally(() => process.exit(1));
  });
}

module.exports = { main };
