const { spawn } = require('node:child_process');

const isWindows = process.platform === 'win32';
const args = process.argv.slice(2);
const pnpmPath = process.env.npm_execpath;
const pnpmIsExecutable = /\.exe$/i.test(pnpmPath || '');
const child = isWindows
    ? spawn(pnpmIsExecutable ? pnpmPath : process.execPath,
        [...(pnpmIsExecutable ? [] : [pnpmPath]), 'run', 'dev', ...args], {
        stdio: 'inherit',
    })
    : spawn('bash', [require('node:path').join(__dirname, 'start.sh'), ...args], {
        stdio: 'inherit',
    });

child.on('error', (error) => {
    console.error(`Cannot start development server: ${error.message}`);
    process.exitCode = 1;
});

child.on('exit', (code, signal) => {
    if (signal) {
        process.kill(process.pid, signal);
    } else {
        process.exitCode = code ?? 1;
    }
});
