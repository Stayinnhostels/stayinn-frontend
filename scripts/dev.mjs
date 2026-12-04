// Starts `next dev` on the first free port from 3001 upward (3001, 3002, …).
import net from 'node:net';
import { spawn } from 'node:child_process';

const START = Number(process.env.PORT) || 3001;
const MAX_TRIES = 10;

function isFree(port) {
  return new Promise((resolve) => {
    const srv = net.createServer();
    srv.once('error', () => resolve(false));
    srv.once('listening', () => srv.close(() => resolve(true)));
    srv.listen(port, '::');
  });
}

let port = START;
while (!(await isFree(port))) {
  console.log(`[dev] port ${port} in use, trying ${port + 1}`);
  port += 1;
  if (port >= START + MAX_TRIES) {
    console.error(`[dev] no free port between ${START} and ${port - 1}`);
    process.exit(1);
  }
}

const child = spawn('npx', ['next', 'dev', '-p', String(port), ...process.argv.slice(2)], {
  stdio: 'inherit',
  shell: process.platform === 'win32',
});
child.on('exit', (code) => process.exit(code ?? 0));
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => child.kill(sig));
