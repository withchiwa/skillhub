import inertia from '@inertiajs/vite';
import react from '@vitejs/plugin-react';
import laravel from 'laravel-vite-plugin';
import { defineConfig, lazyPlugins } from 'vite-plus';

// Set when a proxy serves the site at this address, and Vite at `vite.` in front of it...
const domain = process.env.DEV_DOMAIN;

export default defineConfig(({ command }) => ({
    lint: {
        ignorePatterns: ['public/**', 'storage/**', 'target/**'],
        options: { denyWarnings: true, typeAware: true, typeCheck: true },
    },
    fmt: {
        printWidth: 120,
        tabWidth: 4,
        singleQuote: true,
        ignorePatterns: ['**/*.md', 'resources/views/**', 'public/**', 'resources/campuses.json'],
    },
    // While developing, the styles come from Vite, and so do the fonts and pictures in them. A build leaves those alone.
    publicDir: command === 'serve' ? 'public' : false,
    plugins: lazyPlugins(() => [
        laravel({
            input: ['resources/js/app.tsx', 'resources/css/welcome.css', 'resources/js/welcome.ts'],
            refresh: ['resources/views/**'],
            detectTls: false,
        }),
        inertia({ ssr: false }),
        react(),
    ]),
    server: {
        watch: { ignored: ['**/storage/**', '**/target/**'] },
        ...(domain
            ? {
                  host: '127.0.0.1',
                  port: 5199,
                  strictPort: true,
                  origin: `https://vite.${domain}`,
                  cors: { origin: `https://${domain}` },
                  allowedHosts: [`vite.${domain}`],
                  hmr: { protocol: 'wss', host: `vite.${domain}`, clientPort: 443, overlay: false },
              }
            : { host: 'localhost', hmr: { overlay: false } }),
    },
}));
