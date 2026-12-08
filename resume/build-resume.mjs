// Prints resume/resume.html to public/ResumeGameDevelopment_SaiMangipudi.pdf with headless Chromium.
// Needs Playwright once:  npx -y playwright@1 install chromium   (then: node resume/build-resume.mjs)
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(process.env.PLAYWRIGHT_FROM ?? import.meta.url);
const { chromium } = require('playwright');

const out = path.join(here, '..', 'public', 'ResumeGameDevelopment_SaiMangipudi.pdf');
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(pathToFileURL(path.join(here, 'resume.html')).href, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
await page.pdf({ path: out, format: 'Letter', printBackground: true, preferCSSPageSize: true });
await browser.close();
console.log('wrote', out);
