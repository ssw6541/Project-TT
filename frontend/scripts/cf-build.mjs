import { spawnSync } from 'node:child_process';
// Mark only the Cloudflare build as a non-indexable validation deployment.
const result = spawnSync('npx', ['--no-install', 'opennextjs-cloudflare', 'build'], {
  stdio: 'inherit', shell: process.platform === 'win32', env: { ...process.env, TT_CLOUDFLARE_PREVIEW: '1' },
});
if (result.error) throw result.error;
process.exit(result.status ?? 1);
