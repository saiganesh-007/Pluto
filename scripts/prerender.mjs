import React from 'react';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createServer } from 'vite';
import { renderToString } from 'react-dom/server';

// Render the homepage into the built HTML so crawlers can read its content
// without waiting for client-side JavaScript execution.
const vite = await createServer({
  configFile: resolve(process.cwd(), 'vite.config.ts'),
  mode: 'production',
  server: {
    middlewareMode: true,
    hmr: false,
  },
  appType: 'custom',
});

try {
  const appModule = await vite.ssrLoadModule('/src/App.tsx');
  const App = appModule.default ?? appModule.App;

  if (!App) {
    throw new Error('Could not load the PLUTO App component for prerendering.');
  }

  const renderedApp = renderToString(React.createElement(App));
  const htmlPath = resolve(process.cwd(), 'dist/index.html');
  const html = await readFile(htmlPath, 'utf8');
  const rootMarkup = '<div id="root"></div>';

  if (!html.includes(rootMarkup)) {
    throw new Error('Expected empty #root mount point was not found in dist/index.html.');
  }

  await writeFile(htmlPath, html.replace(rootMarkup, `<div id="root">${renderedApp}</div>`), 'utf8');
  process.stdout.write('Prerendered PLUTO homepage into dist/index.html\n');
} finally {
  await vite.close();
}
