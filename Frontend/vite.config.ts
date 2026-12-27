import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const LOCALHOST_HOSTNAMES = new Set([
  'localhost',
  '127.0.0.1',
  '::1',
  '[::1]',
  '0.0.0.0',
]);

function parseApiOrigin(rawUrl: string): { protocol: string; hostname: string } | null {
  const match = /^([a-zA-Z][a-zA-Z\d+\-.]*):\/\/([^/?#]+)(?:[/?#].*)?$/.exec(rawUrl);
  if (!match) {
    return null;
  }

  const protocol = `${match[1].toLowerCase()}:`;
  const authority = match[2];
  if (authority.includes('@') || /\s/.test(authority)) {
    return null;
  }

  let hostname: string;
  if (authority.startsWith('[')) {
    const endBracket = authority.indexOf(']');
    if (endBracket <= 1) {
      return null;
    }
    hostname = authority.slice(1, endBracket);
  } else {
    const colonIndex = authority.indexOf(':');
    hostname = colonIndex === -1 ? authority : authority.slice(0, colonIndex);
  }

  if (!hostname) {
    return null;
  }

  return { protocol, hostname };
}

function validateProductionApiUrl(envVarName: string, rawUrl: string | undefined): void {
  const trimmed = rawUrl?.trim();
  if (!trimmed) {
    throw new Error(
      `Missing required production environment variable ${envVarName}. Set ${envVarName} to a non-localhost HTTPS URL for production builds.`,
    );
  }

  const parsedUrl = parseApiOrigin(trimmed);
  if (!parsedUrl) {
    throw new Error(
      `Invalid URL configured for ${envVarName} in production build: "${trimmed}".`,
    );
  }

  if (parsedUrl.protocol !== 'https:') {
    throw new Error(
      `Production build requires ${envVarName} to use HTTPS (received "${parsedUrl.protocol}//...").`,
    );
  }

  const normalizedHost = parsedUrl.hostname.trim().toLowerCase();
  if (
    LOCALHOST_HOSTNAMES.has(normalizedHost) ||
    normalizedHost.endsWith('.localhost') ||
    normalizedHost.startsWith('127.')
  ) {
    throw new Error(
      `Production build rejected localhost/loopback host "${parsedUrl.hostname}" in ${envVarName}.`,
    );
  }
}

function productionApiEnvGuard(): Plugin {
  return {
    name: 'flicksy-production-api-env-guard',
    apply: 'build',
    configResolved(config) {
      if (config.mode !== 'production') {
        return;
      }

      validateProductionApiUrl('VITE_AUTH_API_BASE_URL', config.env.VITE_AUTH_API_BASE_URL);
      validateProductionApiUrl('VITE_MOVIES_API_BASE_URL', config.env.VITE_MOVIES_API_BASE_URL);
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), productionApiEnvGuard()],
  server: {
    port: 5173,
    strictPort: true,
    open: mode === 'open',
  },
  build: {
    rolldownOptions: {
      output: {
        manualChunks(id) {
          if (
            id.includes('node_modules/react/') ||
            id.includes('node_modules/react-dom/') ||
            id.includes('node_modules/react-router-dom/') ||
            id.includes('node_modules/react-router/')
          ) {
            return 'vendor-react';
          }
          if (id.includes('node_modules/framer-motion/')) {
            return 'vendor-motion';
          }
          if (
            id.includes('node_modules/@tanstack/react-query/') ||
            id.includes('node_modules/axios/')
          ) {
            return 'vendor-data';
          }
          return undefined;
        },
      },
    },
  },
}));
