// Cross-platform replacement for the previous Unix-only `mkdir -p` / `cp -r` one-liner.
//
// With pnpm, the real `.prisma/client` output lives under
// `node_modules/.pnpm/@prisma+client@<version>/node_modules/.prisma/client`.
// It is copied here to `node_modules/.prisma/client` so electron-vite can resolve it
// and electron-builder can bundle it (see electron-builder.yml `asarUnpack`/`extraResources`).
//
// Uses fast-glob so it works identically on Windows, macOS and Linux.
const fs = require('fs')
const path = require('path')
const { globSync } = require('fast-glob')

const projectRoot = path.resolve(__dirname, '..')
const targetDir = path.join(projectRoot, 'node_modules', '.prisma')
const targetClientDir = path.join(targetDir, 'client')

const candidates = globSync(
  ['node_modules/.pnpm/@prisma+client@*/node_modules/.prisma/client', 'node_modules/.pnpm/@prisma+client@*_*/node_modules/.prisma/client'],
  {
    cwd: projectRoot,
    onlyDirectories: true,
    absolute: true,
    dot: true
  }
)

if (candidates.length === 0) {
  // Not fatal: `prisma generate` already ran, so plain (non-pnpm) installs have
  // node_modules/.prisma in place and there is nothing to copy.
  console.warn('[copy-prisma] No generated .prisma client found under node_modules/.pnpm - nothing to copy.')
  process.exit(0)
}

// Prefer the newest version if several @prisma/client versions are present
const sourceClientDir = candidates.sort().at(-1)

fs.mkdirSync(targetDir, { recursive: true })
fs.rmSync(targetClientDir, { recursive: true, force: true })
fs.cpSync(sourceClientDir, targetClientDir, { recursive: true })

console.log(`[copy-prisma] Copied Prisma client from ${path.relative(projectRoot, sourceClientDir)} to node_modules/.prisma/client`)
