# saimangipudi.dev

Astro 6 portfolio. Run `npm install` once, then `npm run dev` (http://localhost:4321) or `npm run build`.

## Swapping in real images and clips

Every placeholder cover and empty media slot can be filled with one command. You don't have to touch the Markdown.

```bash
npm run media -- list                                   # what's still missing, with the exact command for each
npm run media -- cover   thieving-cooks ~/shot.png --alt "Battle map with the forecast open"
npm run media -- preview thieving-cooks ~/clip.mp4 --start 12   # 4s card hover clip + page hero (needs ffmpeg)
npm run media -- add     thieving-cooks ~/hub.png studio-hub    # fills <!-- MEDIA: studio-hub… --> with its caption
```

- **Images:** any png/jpg/webp/gif. They're converted to webp (max 1920 wide) and saved next to the project's `index.md`. Animated gifs stay animated.
- **Videos:** encoded to webm + mp4 under `public/projects/<project>/`, with `--start` / `--seconds` to trim.
- **Captions:** come from the slot (`<!-- MEDIA: file - Caption. [capture: note to self] -->`). Override with `--caption "…"`.
- **Re-running:** just replaces the file.
- **Site images:** the hero mango and the About photo live in `src/assets/site/` (`blankHead.png`, `profilePic4.png`). Overwrite them with the same name. The small mango bullets are `public/mango.png`.

## Content

- `src/content/projects/<project>/index.md`: one per project (frontmatter = card + Quick Facts, body = deep dive).
- `src/content/experience/*.md`: Work section.
- `src/data/site.ts`: hero, About, contact.
- `resume/resume.html`: the resume. `node resume/build-resume.mjs` prints the PDF.
