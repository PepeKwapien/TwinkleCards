// Runs the production build and the tests in parallel.
// Usage: node .harness/scripts/check.mjs [build] [test]
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const ng = 'node_modules/@angular/cli/bin/ng.js';
const checks = {
    build: ['build'],
    test: ['test', '--watch=false', '--browsers=ChromeHeadless']
};

const requested = process.argv.slice(2);
const unknown = requested.filter((name) => !Object.hasOwn(checks, name));
if (unknown.length > 0) {
    console.error(`Unknown check: ${unknown.join(', ')}. Available: ${Object.keys(checks).join(', ')}`);
    process.exit(2);
}

function run(name) {
    return new Promise((resolve) => {
        let output = '';
        const child = spawn(process.execPath, [ng, ...checks[name]], {
            cwd: root,
            env: { ...process.env, NG_CLI_ANALYTICS: 'false' },
            stdio: ['ignore', 'pipe', 'pipe']
        });
        child.stdout.on('data', (data) => (output += data));
        child.stderr.on('data', (data) => (output += data));
        child.on('error', (error) => resolve({ name, ok: false, output: String(error) }));
        child.on('close', (code) => resolve({ name, ok: code === 0, output }));
    });
}

const results = await Promise.all((requested.length > 0 ? requested : Object.keys(checks)).map(run));

for (const { name, output } of results) {
    console.log(`\n===== ${name} =====\n${output.trim()}`);
}
console.log('\n===== summary =====');
for (const { name, ok } of results) {
    console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`);
}
process.exitCode = results.every(({ ok }) => ok) ? 0 : 1;
