# Testing (scripts, pruebas y resultados)

Carpeta única para utilidades de desarrollo, pruebas automatizadas/manuales y artefactos de resultados.

## Estructura

```
testing/
├── scripts/
│   ├── dev/                  # utilidades de desarrollo (DB local, workflows)
│   │   ├── dev-db.sh
│   │   └── workflows/
│   ├── server/               # scripts de mantenimiento/importación (Node)
│   └── manual/                # scripts manuales puntuales (ej. verify-security-fixes.js)
├── unit/                     # tests unitarios (Vitest)
│   ├── client/               # frontend (jsdom + RTL)
│   └── server/               # backend (node)
├── e2e/                      # Playwright E2E
│   ├── specs/                # *.spec.js
│   ├── utils/
│   ├── playwright.config.js
│   ├── global-setup.js
│   └── test-users.json
├── manual/                   # pruebas/manuales legacy (no Vitest)
│   └── client-frontend/      # scripts manuales de frontend
└── results/                  # artefactos generados
    ├── playwright/           # last-run, traces/screenshots (generado)
    └── reports/              # reportes SAST y otros
```

## Comandos

Desde la raíz del repo:

```bash
# Unit tests (Vitest, cliente + servidor)
pnpm test
pnpm test:watch
pnpm test:coverage
pnpm test:ui
pnpm test:client
pnpm test:server

# E2E (Playwright)
pnpm test:e2e
pnpm test:e2e:ui

# SAST (reportes en testing/results/reports)
pnpm run sast
pnpm run sast:json
pnpm run sast:sarif

# Utilidades
pnpm run db:dev -- start|stop|status
pnpm run cleanup:tokens
pnpm run cleanup:audit
pnpm run cleanup:hierarchy
pnpm run import:users
```

## Notas

- Los tests unitarios se descubren por `vitest.config.js` (raíz) y apuntan a `testing/unit/client` y `testing/unit/server`.
- Playwright usa `testing/e2e/playwright.config.js` y los specs en `testing/e2e/specs/`.
- `testing/results/` es para salidas generadas; los reportes SAST se escriben en `testing/results/reports/`.
- `testing/manual/` contiene scripts/manual checks heredados (no forman parte del runner de Vitest).
