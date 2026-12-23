/**
 * Packaging tests
 * The CommonJS entry points (main and ./core) must load with require() in Node.
 */

import { describe, test, expect } from 'bun:test';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';

const root = resolve(import.meta.dir, '..');

function run(cmd: string, args: string[], cwd: string, env: NodeJS.ProcessEnv = process.env) {
  const res = spawnSync(cmd, args, { cwd, env, encoding: 'utf8' });
  return { status: res.status, stdout: res.stdout ?? '', stderr: res.stderr ?? '' };
}

describe('CommonJS entry points', () => {
  test('require() of the package and ./core works in Node', () => {
    // Build the bundles the way prepack does (the type declarations are not needed here).
    for (const script of ['build:full', 'build:core', 'postbuild']) {
      // Make the `bun build` calls inside the scripts use the same Bun binary as the test runner.
      const env = { ...process.env, PATH: `${dirname(process.execPath)}:${process.env.PATH ?? ''}` };
      const res = run(process.execPath, ['run', script], root, env);
      expect(res.status).toBe(0);
    }

    // Install the package the way npm would: package.json, dist, README, LICENSE.
    const dir = mkdtempSync(join(tmpdir(), 'volt-rrule-pack-'));
    try {
      const pkgDir = join(dir, 'node_modules', '@volt-package', 'rrule');
      mkdirSync(pkgDir, { recursive: true });
      for (const file of ['package.json', 'README.md', 'LICENSE']) {
        cpSync(join(root, file), join(pkgDir, file));
      }
      cpSync(join(root, 'dist'), join(pkgDir, 'dist'), { recursive: true });

      const repro = join(dir, 'repro.cjs');
      writeFileSync(
        repro,
        [
          "const full = require('@volt-package/rrule');",
          "const core = require('@volt-package/rrule/core');",
          "if (typeof full.RRule !== 'function') throw new Error('RRule missing from main entry');",
          "if (typeof core.RRule !== 'function') throw new Error('RRule missing from ./core entry');",
          "if (new full.RRule('FREQ=DAILY;COUNT=2').all().length !== 2) throw new Error('unexpected main result');",
          "if (new core.RRule('FREQ=DAILY;COUNT=2').all().length !== 2) throw new Error('unexpected core result');",
          "console.log('cjs-ok');",
        ].join('\n')
      );

      const res = run('node', [repro], dir);
      expect(res.status).toBe(0);
      expect(res.stdout.trim()).toBe('cjs-ok');
    } finally {
      rmSync(dir, { recursive: true, force: true });
      rmSync(join(root, 'dist'), { recursive: true, force: true });
    }
  }, 30000);
});
