import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig, type Plugin } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function copyStaticDirectoriesPlugin(): Plugin {
  return {
    name: 'copy-static-directories',
    closeBundle() {
      const distDir = path.resolve(__dirname, 'dist');
      const copyRecursive = (src: string, dest: string, skipFiles: Set<string> = new Set()) => {
        if (!fs.existsSync(src)) return;
        const stat = fs.statSync(src);
        if (stat.isDirectory()) {
          fs.mkdirSync(dest, { recursive: true });
          for (const entry of fs.readdirSync(src)) {
            if (skipFiles.has(entry)) continue;
            copyRecursive(path.join(src, entry), path.join(dest, entry));
          }
        } else {
          fs.mkdirSync(path.dirname(dest), { recursive: true });
          fs.copyFileSync(src, dest);
        }
      };

      copyRecursive(path.resolve(__dirname, 'admin'), path.join(distDir, 'admin'));
      copyRecursive(path.resolve(__dirname, 'pages'), path.join(distDir, 'pages'));
      copyRecursive(
        path.resolve(__dirname, 'assets'),
        path.join(distDir, 'assets'),
        new Set(['app.js', 'app.css'])
      );
      for (const file of ['.nojekyll', 'logo.png', 'wsms-icon.png', '404.html', 'robots.txt', 'sitemap.xml']) {
        const srcFile = path.resolve(__dirname, file);
        if (fs.existsSync(srcFile)) {
          fs.copyFileSync(srcFile, path.join(distDir, file));
        }
      }

      // Sync compiled bundle into /assets/app.js & /assets/app.css and mirror dist -> /docs
      // so GitHub Pages branch deployments (/(root) or /docs) serve the latest build cleanly.
      const distAssetsDir = path.join(distDir, 'assets');
      if (fs.existsSync(distAssetsDir)) {
        const assetEntries = fs.readdirSync(distAssetsDir);
        const mainJs = assetEntries.find((f) => /^main-.*\.js$/.test(f));
        const mainCss = assetEntries.find((f) => /^main-.*\.css$/.test(f));
        if (mainJs) {
          fs.copyFileSync(
            path.join(distAssetsDir, mainJs),
            path.resolve(__dirname, 'assets', 'app.js')
          );
        }
        if (mainCss) {
          fs.copyFileSync(
            path.join(distAssetsDir, mainCss),
            path.resolve(__dirname, 'assets', 'app.css')
          );
        }
      }

      const docsDir = path.resolve(__dirname, 'docs');
      if (fs.existsSync(docsDir)) {
        fs.rmSync(docsDir, { recursive: true, force: true });
      }
      copyRecursive(distDir, docsDir);
    },
  };
}

function superRouteMiddleware(): Plugin {
  const rewrite = (req: { url?: string }, next: () => void) => {
    if (req.url) {
      const [pathname, query] = req.url.split('?');
      if (pathname === '/super.html/' || pathname === '/super' || pathname === '/super/') {
        req.url = '/super.html' + (query ? `?${query}` : '');
      }
    }
    next();
  };
  return {
    name: 'super-route-rewrite',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => rewrite(req, next));
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, _res, next) => rewrite(req, next));
    },
  };
}

export default defineConfig(() => {
  return {
    base: './',
    publicDir: false as const,
    plugins: [react(), tailwindcss(), superRouteMiddleware(), copyStaticDirectoriesPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      chunkSizeWarningLimit: 3000,
      rollupOptions: {
        input: {
          main: path.resolve(__dirname, 'index.html'),
          super: path.resolve(__dirname, 'super.html'),
        },
      },
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true as const,
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
