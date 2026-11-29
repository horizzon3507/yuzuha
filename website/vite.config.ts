import { execSync } from 'node:child_process';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function lastCommit() {
  // Builds from a source archive have no Git history; the footer then omits the commit.
  try {
    return execSync('git rev-parse --short HEAD', { encoding: 'utf8' }).trim();
  } catch {
    return null;
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss()],
  define: {
    __LAST_COMMIT__: JSON.stringify(lastCommit()),
  },
});
