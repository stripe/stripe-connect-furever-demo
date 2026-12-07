import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {dirname, join} from 'node:path';

const require = createRequire(import.meta.url);
const optimizerPath = require.resolve('next/dist/server/image-optimizer');
const {getSharp} = require(optimizerPath);
const sharp = getSharp();
const next = require('next/package.json').version;
const [major, minor, patch] = sharp.versions.webp.split('.').map(Number);

assert(
  major > 1 || (major === 1 && (minor > 3 || (minor === 3 && patch >= 2))),
  `Unsafe libwebp version: ${sharp.versions.webp}; require at least 1.3.2`
);
assert(
  !readFileSync(optimizerPath, 'utf8').toLowerCase().includes('squoosh') &&
    !existsSync(join(dirname(optimizerPath), 'lib/squoosh')),
  'The image optimizer must not include the old Squoosh fallback'
);

console.log(
  `Image runtime: Next.js ${next}, Sharp ${sharp.versions.sharp}, libvips ${sharp.versions.vips}, libwebp ${sharp.versions.webp}; no Squoosh fallback`
);
