/**
 * Free ports 3000 and 5000 before starting dev servers (Windows-friendly).
 */
const { execSync } = require('child_process');

const PORTS = [3000, 5000];

function killPort(port) {
  try {
    const out = execSync(`netstat -ano | findstr :${port}`, { encoding: 'utf8' });
    const pids = new Set();
    for (const line of out.split('\n')) {
      if (!line.includes('LISTENING')) continue;
      const parts = line.trim().split(/\s+/);
      const pid = parts[parts.length - 1];
      if (pid && /^\d+$/.test(pid) && pid !== '0') pids.add(pid);
    }
    for (const pid of pids) {
      try {
        execSync(`taskkill /PID ${pid} /F`, { stdio: 'ignore' });
        console.log(`Freed port ${port} (PID ${pid})`);
      } catch {
        /* process may have already exited */
      }
    }
  } catch {
    /* no process on port */
  }
}

for (const port of PORTS) {
  killPort(port);
}
