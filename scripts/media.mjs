#!/usr/bin/env node
// Swap real captures into the site: one command per image or clip.
//
//   npm run media -- list                                 what's still a placeholder or an empty MEDIA slot
//   npm run media -- cover   <project> <image> [--alt "text"]
//   npm run media -- preview <project> <video>  [--start 3.5]   (hover clip on the card + hero on the page)
//   npm run media -- add     <project> <file> <slot-name> [--caption "text"]  (fills the <!-- MEDIA: slot-name… --> slot)
//
// <project> is the folder name in src/content/projects (e.g. thieving-cooks).
// Images: png / jpg / webp / gif (animated gifs stay animated). Videos need ffmpeg on your PATH.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const projectsDir = path.join(root, 'src/content/projects');
const IMAGE = /\.(png|jpe?g|webp|gif|avif|tiff?)$/i;
const VIDEO = /\.(mp4|mov|mkv|webm|avi|m4v)$/i;

const [cmd, ...rest] = process.argv.slice(2);
const flags = {};
const args = [];
for (let i = 0; i < rest.length; i++) {
  if (rest[i].startsWith('--')) flags[rest[i].slice(2)] = rest[++i];
  else args.push(rest[i]);
}

const die = (msg) => {
  console.error(`\n✗ ${msg}\n`);
  process.exit(1);
};
const ok = (msg) => console.log(`✓ ${msg}`);

function project(slug) {
  if (!slug) die('Name the project folder, e.g. thieving-cooks. Run `npm run media -- list` to see them.');
  const dir = path.join(projectsDir, slug);
  if (!fs.existsSync(path.join(dir, 'index.md'))) {
    const all = fs.readdirSync(projectsDir).join(', ');
    die(`No project "${slug}". Projects: ${all}`);
  }
  return { dir, md: path.join(dir, 'index.md') };
}

function input(file) {
  if (!file) die('Give the path to your image or video.');
  const p = path.resolve(file.replace(/^~(?=\/)/, process.env.HOME));
  if (!fs.existsSync(p)) die(`Can't find ${p}`);
  return p;
}

// --- frontmatter helpers (plain line edits; keeps your formatting and comments) ---
function setField(text, key, value) {
  const end = text.indexOf('\n---', 3);
  let fm = text.slice(0, end);
  const body = text.slice(end);
  const line = new RegExp(`^${key}:.*$`, 'm');
  fm = line.test(fm) ? fm.replace(line, `${key}: ${value}`) : `${fm}\n${key}: ${value}`;
  return fm + body;
}
function setBlock(text, key, lines) {
  const end = text.indexOf('\n---', 3);
  let fm = text.slice(0, end);
  const body = text.slice(end);
  fm = fm.replace(new RegExp(`^${key}:.*\\n(?:[ \\t]+.*\\n?)*`, 'm'), '').replace(/\n+$/, '');
  return `${fm}\n${key}:\n${lines.map((l) => `  ${l}`).join('\n')}` + body;
}
// Remove/replace a <!-- MEDIA: ... --> marker whose filename part matches `name`
function markerFor(text, name) {
  const re = new RegExp(`^<!-- MEDIA: (\\S*?\\b${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\.(\\w+)) - (.*?) -->[ \\t]*$`, 'm');
  const m = text.match(re);
  return m && { full: m[0], file: m[1], ext: m[2], caption: m[3] };
}
// Marker format: <!-- MEDIA: file.ext - Caption shown to readers. [capture: notes for you] -->
const cleanCaption = (c) => c.replace(/\[capture:.*?\]\s*$/, '').trim();
const captureNote = (c) => (c.match(/\[capture:\s*(.*?)\]\s*$/) || [, c])[1];

async function toWebp(src, dest, maxWidth = 1920) {
  const animated = /\.gif$/i.test(src) || /\.webp$/i.test(src);
  const img = sharp(src, { animated, pages: animated ? -1 : 1 });
  const meta = await img.metadata();
  await img.resize({ width: Math.min(maxWidth, meta.width), withoutEnlargement: true }).webp({ quality: 85, effort: 5 }).toFile(dest + '.tmp');
  fs.renameSync(dest + '.tmp', dest);
  const h = meta.pageHeight ?? meta.height;
  return { width: meta.width, height: h, ratio: meta.width / h };
}

function ffmpeg(argv) {
  try {
    execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...argv], { stdio: 'inherit' });
  } catch (e) {
    if (e.code === 'ENOENT') die('ffmpeg is not installed. Install it (sudo apt install ffmpeg / brew install ffmpeg / winget install ffmpeg) and run this again.');
    throw e;
  }
}
function encodeClip(src, outBase, { start = 0, seconds = 4 } = {}) {
  fs.mkdirSync(path.dirname(outBase), { recursive: true });
  const common = ['-ss', String(start), '-t', String(seconds), '-i', src, '-an', '-vf', 'scale=1280:-2:flags=lanczos,fps=30'];
  ffmpeg([...common, '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '36', '-row-mt', '1', `${outBase}.webm`]);
  ffmpeg([...common, '-c:v', 'libx264', '-crf', '26', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', `${outBase}.mp4`]);
  const kb = (f) => Math.round(fs.statSync(f).size / 1024);
  return `${kb(`${outBase}.webm`)} KB webm, ${kb(`${outBase}.mp4`)} KB mp4`;
}

// ------------------------------------------------------------------- commands
async function cover(slug, file) {
  const { dir, md } = project(slug);
  const src = input(file);
  if (!IMAGE.test(src)) die('A cover must be an image (png, jpg, webp or gif).');
  const tmp = path.join(dir, '.new-cover.webp');
  const info = await toWebp(src, tmp);
  for (const f of fs.readdirSync(dir)) if (/^cover\.\w+$/.test(f)) fs.rmSync(path.join(dir, f));
  fs.renameSync(tmp, path.join(dir, 'cover.webp'));
  let text = fs.readFileSync(md, 'utf8');
  text = setField(text, 'cover', './cover.webp');
  text = setField(text, 'coverIsPlaceholder', 'false');
  if (flags.alt) text = setField(text, 'coverAlt', JSON.stringify(flags.alt));
  const m = markerFor(text, 'cover');
  if (m) text = text.replace(m.full + '\n', '').replace(m.full, '');
  fs.writeFileSync(md, text);
  ok(`${slug}: cover replaced (${info.width}×${info.height})`);
  if (Math.abs(info.ratio - 16 / 9) > 0.08) console.log(`  ! Not 16:9 (${info.ratio.toFixed(2)}:1). Cards crop to 16:9, so check the framing.`);
  if (!flags.alt) console.log(`  Tip: describe it for screen readers: --alt "what the image shows"`);
}

async function preview(slug, file) {
  const { md } = project(slug);
  const src = input(file);
  if (!VIDEO.test(src) && !/\.gif$/i.test(src)) die('A preview must be a video (mp4, mov, webm…) or a gif.');
  const outBase = path.join(root, 'public/projects', slug, 'preview');
  const sizes = encodeClip(src, outBase, { start: flags.start ?? 0, seconds: flags.seconds ?? 4 });
  let text = fs.readFileSync(md, 'utf8');
  text = setBlock(text, 'preview', [`webm: /projects/${slug}/preview.webm`, `mp4: /projects/${slug}/preview.mp4`]);
  const m = markerFor(text, 'preview');
  if (m) text = text.replace(m.full + '\n', '').replace(m.full, '');
  fs.writeFileSync(md, text);
  ok(`${slug}: preview clip set (${sizes}). It plays on card hover and as the page hero.`);
}

async function add(slug, file, slot) {
  const { dir, md } = project(slug);
  const src = input(file);
  if (!slot) die('Name the slot, e.g. studio-hub. `npm run media -- list` shows the open slots.');
  slot = slot.replace(/\.\w+$/, '');
  let text = fs.readFileSync(md, 'utf8');
  const m = markerFor(text, slot);
  const caption = flags.caption ?? (m ? cleanCaption(m.caption) : '');
  if (!m) console.log(`  (no MEDIA slot named "${slot}"; I'll add it at the end of the page, so move it where you want it)`);
  let snippet;
  if (VIDEO.test(src)) {
    const outBase = path.join(root, 'public/projects', slug, slot);
    const sizes = encodeClip(src, outBase, { start: flags.start ?? 0, seconds: flags.seconds ?? 6 });
    snippet = `<figure class="clip"><video autoplay muted loop playsinline controls preload="metadata"><source src="/projects/${slug}/${slot}.webm" type="video/webm" /><source src="/projects/${slug}/${slot}.mp4" type="video/mp4" /></video><figcaption>${caption}</figcaption></figure>`;
    ok(`${slug}: ${slot} clip encoded (${sizes})`);
  } else if (IMAGE.test(src)) {
    const info = await toWebp(src, path.join(dir, `${slot}.webp`));
    snippet = `![${caption.replace(/[[\]]/g, '')}](./${slot}.webp)`;
    ok(`${slug}: ${slot}.webp saved (${info.width}×${info.height})`);
  } else die('That file is neither an image nor a video.');
  text = m ? text.replace(m.full, snippet) : `${text.trimEnd()}\n\n${snippet}\n`;
  fs.writeFileSync(md, text);
  ok(`placed in ${path.relative(root, md)}${caption ? `, caption: "${caption}"` : ''}`);
}

function list() {
  let open = 0;
  for (const slug of fs.readdirSync(projectsDir).sort()) {
    const md = path.join(projectsDir, slug, 'index.md');
    if (!fs.existsSync(md)) continue;
    const text = fs.readFileSync(md, 'utf8');
    const placeholder = /^coverIsPlaceholder:\s*true/m.test(text);
    const markers = [...text.matchAll(/^<!-- MEDIA: (\S+) - (.*?) -->/gm)];
    if (!placeholder && !markers.length) continue;
    console.log(`\n${slug}${/deepDivePublic:\s*true/.test(text) ? '' : '  (card only)'}`);
    if (placeholder) { const c = markers.find(([, f]) => /(^|\/)cover\.\w+$/.test(f)); console.log(`  cover: ${c ? captureNote(c[2]) : 'stand-in title card'}\n      →  npm run media -- cover ${slug} <image> --alt "…"`); }
    for (const [, f, cap] of markers) {
      const name = path.basename(f).replace(/\.\w+$/, '');
      if (name === 'cover') continue;
      const cmd = name === 'preview' ? `preview ${slug} <video>` : `add ${slug} <file> ${name}`;
      const note = captureNote(cap);
      console.log(`  ${name}: ${note}\n      →  npm run media -- ${cmd}`);
      open++;
    }
  }
  console.log(`\n${open} open media slot(s). Run \`npm run dev\` to see changes live.\n`);
}

const usage = () => {
  const head = fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1, 10).map((l) => l.replace(/^\/\/ ?/, '')).join('\n');
  console.log(head);
};

if (cmd === 'cover') await cover(args[0], args[1]);
else if (cmd === 'preview') await preview(args[0], args[1]);
else if (cmd === 'add') await add(args[0], args[1], args[2]);
else if (cmd === 'list') list();
else usage();
