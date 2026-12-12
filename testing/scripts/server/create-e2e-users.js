/**
 * Crea/actualiza los usuarios E2E usados por la suite de Playwright.
 *
 * Uso (desde server/):
 *   node scripts/create-e2e-users.js
 *
 * Idempotente: si el email ya existe (incluso soft-deleted) lo reactiva y
 * sincroniza roles + asignaciones de módulo. No toca otros usuarios.
 */
const bcrypt = require('bcryptjs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const prisma = require('../utils/database');

const TEST_USERS_PATH = path.join(__dirname, '..', '..', 'e2e', 'test-users.json');

const syncUser = async (definition, password) => {
  const hashedPassword = await bcrypt.hash(password, 10);

  // Upsert: reactiva si estaba soft-deleted
  const user = await prisma.user.upsert({
    where: { email: definition.email },
    update: {
      password: hashedPassword,
      isActive: true,
      isDeleted: false,
      mustChangePassword: false,
    },
    create: {
      email: definition.email,
      password: hashedPassword,
      isActive: true,
      isDeleted: false,
      mustChangePassword: false,
      profile: {
        create: { fullName: definition.fullName },
      },
    },
  });

  // Sincronizar perfil
  await prisma.userProfile.update({
    where: { userId: user.id },
    data: { fullName: definition.fullName },
  });

  // Sincronizar roles
  await prisma.userRole.deleteMany({ where: { userId: user.id } });
  for (const roleName of definition.roles) {
    const role = await prisma.role.upsert({
      where: { name: roleName },
      update: {},
      create: { name: roleName },
    });
    await prisma.userRole.create({ data: { userId: user.id, roleId: role.id } });
  }

  // Sincronizar asignaciones de módulo (coordinator / subcoordinator / treasurer)
  await prisma.moduleCoordinator.deleteMany({ where: { userId: user.id } });
  await prisma.moduleSubCoordinator.deleteMany({ where: { userId: user.id } });
  await prisma.moduleTreasurer.deleteMany({ where: { userId: user.id } });

  const modules = definition.modules || {};
  for (const moduleName of modules.coordinating || []) {
    await prisma.moduleCoordinator.create({ data: { userId: user.id, moduleName } });
  }
  for (const moduleName of modules.subCoordinating || []) {
    await prisma.moduleSubCoordinator.create({ data: { userId: user.id, moduleName } });
  }
  for (const moduleName of modules.treasuring || []) {
    await prisma.moduleTreasurer.create({ data: { userId: user.id, moduleName } });
  }

  return { id: user.id, email: definition.email, roles: definition.roles };
};

const main = async () => {
  const { users, password } = require(TEST_USERS_PATH);

  const results = [];
  for (const definition of users) {
    const user = await syncUser(definition, password);
    results.push(user);
    console.log(`✅ ${definition.email.padEnd(42)} -> roles: [${definition.roles.join(', ')}] (id=${user.id})`);
  }
  console.log(`\nListos ${results.length} usuarios E2E. Contraseña común: ${password}`);
  await prisma.$disconnect();
};

if (require.main === module) {
  main().catch((error) => {
    console.error('❌ Error creando usuarios E2E:', error);
    prisma.$disconnect().finally(() => process.exit(1));
  });
}

module.exports = { syncUser };
