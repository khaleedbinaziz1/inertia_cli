#!/usr/bin/env node
const path = require('node:path');
const fs = require('node:fs');
const cp = require('node:child_process');

const distEntry = path.join(__dirname, '..', 'dist', 'index.js');
const srcEntry = path.join(__dirname, '..', 'src', 'index.ts');

if (fs.existsSync(distEntry)) {
  require(distEntry);
} else {
  const res = cp.spawnSync('npx', ['tsx', srcEntry, ...process.argv.slice(2)], {
    stdio: 'inherit',
    env: process.env,
  });
  process.exit(res.status ?? 0);
}
