#!/usr/bin/env node
// Open Reveal's speaker view for a presentation and screenshot it.
// Usage: node screenshot-speaker-view.mjs <html-file> <output-png> [slide] [width] [height]
//
// <slide> is the 0-based horizontal index of the slide to show (default 0).

import { chromium } from 'playwright';
import path from 'path';

const [htmlFile, outputPath, slideArg, widthArg, heightArg] = process.argv.slice(2);

if (!htmlFile || !outputPath) {
  console.error('Usage: node screenshot-speaker-view.mjs <html-file> <output-png> [slide] [width] [height]');
  process.exit(1);
}

const slide = parseInt(slideArg) || 0;
const width = parseInt(widthArg) || 1920;
const height = parseInt(heightArg) || 1080;

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width, height } });
const page = await context.newPage();

await page.goto(`file://${path.resolve(htmlFile)}`, { waitUntil: 'networkidle' });
await page.waitForFunction(() => typeof Reveal !== 'undefined' && Reveal.isReady());
await page.evaluate((h) => Reveal.slide(h, 0), slide);

// Pressing S opens the speaker view in a new window
const [speaker] = await Promise.all([
  context.waitForEvent('page'),
  page.keyboard.press('s'),
]);
await speaker.setViewportSize({ width, height });
await speaker.waitForLoadState('networkidle');
await speaker.waitForTimeout(2000);

await speaker.screenshot({ path: outputPath });
console.log(`Saved ${outputPath}`);
await browser.close();
