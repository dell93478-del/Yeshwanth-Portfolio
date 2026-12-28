import { existsSync } from 'node:fs';

// Puts the styles inside the page itself, so a browser can draw it as soon as the page arrives, without asking for a second file
const inlineStyles = {
  name: 'inline-styles', apply: 'build',
  transformIndexHtml: { order: 'post', handler: (html, { bundle }) => html.replace(/<link rel="stylesheet"[^>]*href="\.\/([^"]+\.css)">/g, (_, file) => {
    const css = String(bundle[file].source).replace(/url\(("?)\.\//g, 'url($1./assets/').replace(/(url\(|")\.\.\//g, '$1./'); // paths now start from the page
    delete bundle[file];
    return `<style>${css}</style>`;
  }) },
};

export default {
  base: './', plugins: [inlineStyles],
  build: { chunkSizeWarningLimit: 900, rolldownOptions: { input: ['index.html', 'cv.html'].filter(f => existsSync(new URL(f, import.meta.url))) } },
};
