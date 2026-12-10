#!/usr/bin/env node
// Screenshot each slide of a revealjs presentation.
// Usage: node screenshot-slides.mjs <html-file> <output-prefix> [width] [height]
//
// Outputs: <output-prefix>-slide-1.png, <output-prefix>-slide-2.png, etc.

import { chromium } from 'playwright';
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';
import http from 'http';

// Serve `dir` over HTTP on a free local port. Returns the server and base URL.
// Used only for presentations that use `axe`: Quarto loads axe-check.js as an
// ES module, which Chrome blocks on file://, so the report slide never appears.
const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.gif': 'image/gif', '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf',
};
function serveDir(dir) {
  const server = http.createServer((req, res) => {
    const file = path.join(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (!file.startsWith(dir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404); res.end(); return;
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve({ server, base: `http://127.0.0.1:${server.address().port}` }));
  });
}

const [htmlFile, outputPrefix, widthArg, heightArg] = process.argv.slice(2);

if (!htmlFile || !outputPrefix) {
  console.error('Usage: node screenshot-slides.mjs <html-file> <output-prefix> [width] [height]');
  process.exit(1);
}

const width = parseInt(widthArg) || 1920;
const height = parseInt(heightArg) || 1080;

async function screenshotSlides() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setViewportSize({ width, height });

  // A presentation that uses `axe` adds a report slide after it loads
  const usesAxe = !htmlFile.startsWith('http') &&
    fs.readFileSync(htmlFile, 'utf8').includes('quarto-axe');

  // Convert to file:// URL if it's a local path (HTTP for `axe`, see serveDir)
  let server = null;
  let url;
  if (htmlFile.startsWith('http')) {
    url = htmlFile;
  } else if (usesAxe) {
    const abs = path.resolve(htmlFile);
    const served = await serveDir(path.dirname(abs));
    server = served.server;
    url = `${served.base}/${encodeURIComponent(path.basename(abs))}`;
  } else {
    url = `file://${path.resolve(htmlFile)}`;
  }

  await page.goto(url, { waitUntil: 'networkidle' });

  // Wait for Reveal.js to initialize
  await page.waitForFunction(() => typeof Reveal !== 'undefined' && Reveal.isReady());

  // Wait for axe to add its report slide, so it is counted below
  if (usesAxe) {
    await page.waitForSelector('.quarto-axe-report-slide', { state: 'attached', timeout: 30000 });
  }

  // Get all slide indices (RevealJS uses h/v coordinates for horizontal/vertical navigation)
  const slideIndices = await page.evaluate(() => {
    return Reveal.getSlides().map(slide => Reveal.getIndices(slide));
  });

  console.log(`Found ${slideIndices.length} slides`);

  // Screenshot each slide
  for (let i = 0; i < slideIndices.length; i++) {
    const { h, v } = slideIndices[i];

    // Navigate to slide using horizontal/vertical indices
    await page.evaluate(({ h, v }) => {
      Reveal.slide(h, v);
    }, { h, v });

    // Wait for any transitions/animations
    await page.waitForTimeout(300);

    const outputPath = `${outputPrefix}-slide-${i + 1}.png`;
    await page.screenshot({ path: outputPath });
    console.log(`Saved ${outputPath} (h=${h}, v=${v})`);
  }

  await browser.close();
  if (server) server.close();
  console.log(`Screenshotted ${slideIndices.length} slides`);
}

screenshotSlides().catch((err) => {
  console.error('Error:', err.message);
  process.exit(1);
});
