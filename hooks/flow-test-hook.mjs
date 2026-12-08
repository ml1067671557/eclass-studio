import { spawnSync } from 'node:child_process';
const required = ['KEMAI_FLOW_STUDENT_USER', 'KEMAI_FLOW_STUDENT_PASSWORD', 'KEMAI_FLOW_ADMIN_USER', 'KEMAI_FLOW_ADMIN_PASSWORD'];
const missing = required.filter((key) => !process.env[key]);
if (missing.length) {
  console.log('[flow-test] skipped: missing ' + missing.join(', ') + '; configure env or run manually.');
  process.exit(0);
}
const result = spawnSync(process.execPath, ['hooks/flow-test.mjs'], { stdio: 'inherit', env: process.env });
process.exit(result.status == null ? 1 : result.status);
