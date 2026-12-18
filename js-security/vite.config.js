import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

const OFFLINE_CSP =
  "default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; font-src 'none'; media-src 'none'; object-src 'none'; frame-src 'none'; worker-src blob:; base-uri 'none'; form-action 'none'";

function injectOfflineCsp() {
  return {
    name: 'inject-offline-csp',
    apply: 'build',
    transformIndexHtml(html) {
      return html.replace(
        '<meta charset="UTF-8">',
        `<meta charset="UTF-8">\n  <meta http-equiv="Content-Security-Policy" content="${OFFLINE_CSP}">`
      );
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [viteSingleFile(), injectOfflineCsp()],
  build: {
    target: 'es2020',
    assetsInlineLimit: 100000000,
    cssCodeSplit: false,
  },
});
