import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
    // Relative assets support both repository Pages and a future custom domain.
    base: './',
    server: {
      port: 3027,
      host: '0.0.0.0',
      // Složka crm/ je samostatná aplikace s vlastními závislostmi: web ji nesleduje.
      watch: { ignored: ['**/crm/**', '**/output/**', '**/tmp/**'] },
    },
    // Bez tohoto by vývojový server prohledal i crm/index.html a načetl druhou kopii Reactu.
    optimizeDeps: { entries: ['index.html'] },
    plugins: [react()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      }
    }
});
