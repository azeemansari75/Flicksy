import { spawn, execFileSync } from 'node:child_process';
import http from 'node:http';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendDir = path.resolve(__dirname, '..');
const repoRoot = path.resolve(frontendDir, '..');

const orchestrateBackends = process.env.FLICKSY_ORCHESTRATE_BACKENDS === 'true';
const startupTimeoutMs = 90_000;
const pollIntervalMs = 400;
const frontendUrl = 'http://localhost:5173';

const managedChildren = [];
let shuttingDown = false;

function isPortListeningOnHost(port, host) {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    socket.setTimeout(500);
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('timeout', () => {
      socket.destroy();
      resolve(false);
    });
    socket.once('error', () => {
      socket.destroy();
      resolve(false);
    });
    socket.connect(port, host);
  });
}

async function isPortInUse(port) {
  const [v4, v6] = await Promise.all([
    isPortListeningOnHost(port, '127.0.0.1'),
    isPortListeningOnHost(port, '::1'),
  ]);
  return v4 || v6;
}

function probeHttpOnce(port, host, requestPath) {
  return new Promise((resolve) => {
    const req = http.request(
      {
        host,
        port,
        path: requestPath,
        method: 'GET',
        timeout: 5000,
      },
      (res) => {
        res.resume();
        resolve(res.statusCode ?? 0);
      },
    );
    req.once('timeout', () => {
      req.destroy();
      resolve(0);
    });
    req.once('error', () => {
      resolve(0);
    });
    req.end();
  });
}

async function isEndpointReady(port, requestPath, require200 = false) {
  const [s4, s6] = await Promise.all([
    probeHttpOnce(port, '127.0.0.1', requestPath),
    probeHttpOnce(port, '::1', requestPath),
  ]);
  const status = Math.max(s4, s6);
  if (require200) {
    return status === 200;
  }
  return status >= 100;
}

function prefixOutput(stream, tag, writer) {
  if (!stream) return;
  let buffer = '';
  stream.on('data', (chunk) => {
    buffer += chunk.toString();
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      if (line.length > 0) {
        writer(`${tag} ${line}\n`);
      }
    }
  });
  stream.on('end', () => {
    if (buffer.length > 0) {
      writer(`${tag} ${buffer}\n`);
      buffer = '';
    }
  });
}

function spawnManaged(label, command, args, cwd) {
  const child = spawn(command, args, {
    cwd,
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  prefixOutput(child.stdout, `[${label}]`, (msg) => process.stdout.write(msg));
  prefixOutput(child.stderr, `[${label}]`, (msg) => process.stderr.write(msg));
  managedChildren.push({ label, child });
  return child;
}

function killManagedChildrenSync() {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const entry of managedChildren) {
    const pid = entry.child.pid;
    if (!pid) continue;
    try {
      execFileSync('taskkill', ['/PID', String(pid), '/T', '/F'], {
        stdio: 'ignore',
        windowsHide: true,
      });
    } catch {
      // Child may already have exited.
    }
  }
}

function startParentExitWatchdog(parentPid, childPids) {
  if (childPids.length === 0) return;
  const script = [
    "const { execFileSync } = require('node:child_process');",
    `const parentPid = ${parentPid};`,
    `const childPids = ${JSON.stringify(childPids)};`,
    'const timer = setInterval(() => {',
    '  try { process.kill(parentPid, 0); } catch {',
    '    clearInterval(timer);',
    '    for (const pid of childPids) {',
    "      try { execFileSync('taskkill', ['/PID', String(pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true }); } catch {}",
    '    }',
    '    process.exit(0);',
    '  }',
    '}, 150);',
  ].join(' ');
  const watchdog = spawn(process.execPath, ['-e', script], {
    detached: true,
    windowsHide: true,
    stdio: 'ignore',
  });
  watchdog.unref();
}

function openBrowser(url) {
  const opener = spawn('cmd.exe', ['/c', 'start', '', url], {
    detached: true,
    windowsHide: true,
    stdio: 'ignore',
  });
  opener.unref();
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
  if (await isPortInUse(5173)) {
    console.error(
      '[Flicksy] Port 5173 is already in use by an existing process. Stop that process before starting Flicksy.',
    );
    process.exit(1);
  }

  let authChild = null;
  let moviesChild = null;

  if (orchestrateBackends) {
    const authDir = path.join(repoRoot, 'BackendServices', 'AuthService', 'Auth.API');
    const moviesDir = path.join(repoRoot, 'BackendServices', 'MoviesService', 'Movies.API');

    if (await isPortInUse(5246)) {
      console.log('[Flicksy] Auth.API is already listening on port 5246; reusing existing instance.');
    } else {
      console.log('[Flicksy] Starting Auth.API on http://localhost:5246...');
      authChild = spawnManaged(
        'Auth.API',
        'dotnet',
        ['run', '--launch-profile', 'http', '--project', path.join(authDir, 'Auth.API.csproj')],
        authDir,
      );
    }

    if (await isPortInUse(5098)) {
      console.log('[Flicksy] Movies.API is already listening on port 5098; reusing existing instance.');
    } else {
      console.log('[Flicksy] Starting Movies.API on http://localhost:5098...');
      moviesChild = spawnManaged(
        'Movies.API',
        'dotnet',
        ['run', '--launch-profile', 'http', '--project', path.join(moviesDir, 'Movies.API.csproj')],
        moviesDir,
      );
    }
  }

  console.log('[Flicksy] Starting Vite frontend via npm run dev on http://localhost:5173...');
  const frontendChild = spawnManaged(
    'Frontend',
    'cmd.exe',
    ['/c', 'npm', 'run', 'dev'],
    frontendDir,
  );

  const spawnedPids = managedChildren
    .map((entry) => entry.child.pid)
    .filter((pid) => typeof pid === 'number');

  // Visual Studio Stop Debugging terminates the debuggee directly on Windows without SIGINT;
  // this hidden watchdog ensures every process spawned by this session is killed when the launcher exits.
  startParentExitWatchdog(process.pid, spawnedPids);

  let earlyFailure = null;
  for (const { label, child } of managedChildren) {
    child.once('exit', (code, signal) => {
      if (!shuttingDown && label === 'Frontend') {
        earlyFailure = `${label} exited unexpectedly (code=${code ?? 'null'}, signal=${signal ?? 'null'}).`;
      } else if (!shuttingDown && orchestrateBackends) {
        earlyFailure = `${label} exited unexpectedly (code=${code ?? 'null'}, signal=${signal ?? 'null'}).`;
      }
    });
  }

  process.on('SIGINT', () => {
    killManagedChildrenSync();
    process.exit(0);
  });
  process.on('SIGTERM', () => {
    killManagedChildrenSync();
    process.exit(0);
  });
  process.on('exit', () => {
    killManagedChildrenSync();
  });

  const deadline = Date.now() + startupTimeoutMs;
  let authReady = false;
  let moviesReady = false;
  let frontendReady = false;

  while (Date.now() < deadline) {
    if (earlyFailure) {
      console.error(`[Flicksy] Startup aborted: ${earlyFailure}`);
      killManagedChildrenSync();
      process.exit(1);
    }

    if (!authReady) {
      authReady = await isEndpointReady(5246, '/', false);
    }
    if (!moviesReady) {
      moviesReady = await isEndpointReady(5098, '/', false);
    }
    if (!frontendReady) {
      frontendReady = await isEndpointReady(5173, '/', true);
    }

    if (authReady && moviesReady && frontendReady) {
      break;
    }

    await sleep(pollIntervalMs);
  }

  if (!(authReady && moviesReady && frontendReady)) {
    const missing = [
      !authReady ? 'Auth.API (http://localhost:5246)' : null,
      !moviesReady ? 'Movies.API (http://localhost:5098)' : null,
      !frontendReady ? 'Frontend (http://localhost:5173)' : null,
    ].filter(Boolean);
    console.error(`[Flicksy] Startup timed out waiting for: ${missing.join(', ')}`);
    killManagedChildrenSync();
    process.exit(1);
  }

  console.log(`[Flicksy] All services ready. Opening ${frontendUrl} in browser...`);
  openBrowser(frontendUrl);

  await new Promise((resolve) => {
    frontendChild.once('exit', () => {
      if (!shuttingDown) {
        console.log('[Flicksy] Frontend dev server exited.');
      }
      resolve();
    });
    if (authChild) {
      authChild.once('exit', () => {
        if (!shuttingDown) {
          console.error('[Flicksy] Auth.API exited unexpectedly.');
          killManagedChildrenSync();
          process.exit(1);
        }
      });
    }
    if (moviesChild) {
      moviesChild.once('exit', () => {
        if (!shuttingDown) {
          console.error('[Flicksy] Movies.API exited unexpectedly.');
          killManagedChildrenSync();
          process.exit(1);
        }
      });
    }
  });

  killManagedChildrenSync();
}

main().catch((err) => {
  console.error('[Flicksy] Launcher error:', err);
  killManagedChildrenSync();
  process.exit(1);
});
