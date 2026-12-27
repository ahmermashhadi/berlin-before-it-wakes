// Runs the type check, unit tests and browser tests at the same time. Fails if any of them fails.
import { spawn } from 'node:child_process';

const run = (script: string) =>
  new Promise<boolean>((done) => {
    const child = spawn('npm', ['run', '--silent', script], { env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' } });
    let output = '';
    child.stdout.on('data', (chunk) => (output += chunk));
    child.stderr.on('data', (chunk) => (output += chunk));
    child.on('close', (code) => {
      const lines = output.trimEnd().split('\n');
      console.log(`\n${script}: ${code === 0 ? 'passed' : 'FAILED'}\n${(code === 0 ? lines.slice(-4) : lines).join('\n')}`);
      done(code === 0);
    });
  });

const results = await Promise.all(['check', 'test', 'budgets', 'e2e'].map(run));
console.log(results.every(Boolean) ? '\nall checks passed' : '\nsome checks failed');
process.exit(results.every(Boolean) ? 0 : 1);
