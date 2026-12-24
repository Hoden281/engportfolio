# Engineering Portfolio

Portfolio site for a sophomore Mechanical Engineering student at Iowa State. Audience: recruiters at large engineering companies. Goal: show projects through Apple-style, scroll-driven product walkthroughs.

@AGENTS.md

## Stack and commands
- Astro 7 (static site) + GSAP ScrollTrigger for scroll animations. three.js only for the home page printer intro, loaded after first paint. No UI framework unless asked.
- `npm run dev`: local preview at http://localhost:4321 (see AGENTS.md for background mode)
- `npm run build`: production build into `dist/`. Must pass before every commit.
- `npm run preview`: serve the built site

## Folder map (planned; keep to it)
- `src/layouts/Base.astro`: page shell, nav (Home, Projects, Experience, Resume button), footer (Email, LinkedIn, GitHub)
- `src/styles/global.css`: design tokens. Use the tokens; don't hard-code colors or sizes in components.
- `src/pages/index.astro`: home (printer intro, about, featured project, project cards, experience)
- `src/components/PrinterIntro.astro` + `src/scripts/printerScene.ts`: the home page opening (see Printer intro)
- `src/pages/projects/[slug].astro`: the one template every project page uses
- `src/content/projects/<slug>.md`: one file per project (content collection)
- `src/components/ScrollSequence.astro`: canvas image-sequence player tied to scroll
- `src/components/Experience.astro`: home page experience section (jobs + skill tags). Content is `src/data/experience.ts`: add a job by copying a block, newest first. A stylised top-down 9RX tractor (no Deere logo) drives down it on scroll, leaving tread marks; the path adapts to any number of jobs.
- `src/pages/experience.astro`: John Deere internship detail, linked from that job's `link`. The nav's Experience link goes to the home section.
- `public/resume.pdf`: resume (the nav button links here)
- `public/media/<project-slug>/`: web-ready images, frame sequences, video

## Design rules
- Dark, cinematic, like Apple's Pro product pages: dark backgrounds, large bold headlines, generous spacing, one accent color, restrained motion.
- Color schemes: each theme is a `[data-theme]` block in `global.css` plus an entry in `src/data/themes.ts`. `site.theme` picks the live one; `?theme=<id>` previews another (`?theme=default` resets). `npm run dev` shows a theme switcher in the corner (not in the build).
- Home opens with the printer intro, then the about text. Below that, the featured project (`site.featuredProject`) fills the screen: its `heroVideo` (silent loop), else `cover`. The header always shows name + degree.
- Each project page tells a story while scrolling: hero render → problem → exploded view (scroll-driven) → working animation → build/competition media → results and lessons.
- Motion must respect `prefers-reduced-motion` (show static frames instead).
- Mobile matters: recruiters open links on phones. Check narrow widths.

## Printer intro (home page)
- Live 3D: a stylised Bambu Lab X2D (no Bambu logo) prints the real SO-100 follower-arm parts by scroll, then they assemble on top of the printer and the arm follows the pointer beside the about text. Everything depends on scroll position, so it runs backwards too.
- Words live in `site.ts` (`hello`, `arm`, `about`). Filament color is the theme's `--accent`.
- Timeline, camera shots (`SHOTS_WIDE`, `SHOTS_TALL` for phones), plate layout and arm poses are the constants at the top of `printerScene.ts`.
- The arm is TheRobotStudio's open-source design (Apache-2.0). Keep the on-page credit and `public/media/so100/LICENSE.txt` + `NOTICE.txt`. `arm.bin` is made from the STLs in `raw-media/so100/` by `node scripts/pack-so100.mjs`.
- Reduced motion, no JS or no WebGL shows stills (`public/media/so100/hello*.webp`, `arm*.webp`, transparent, 1600×900 and 800×1700 `-tall`). Re-render them if the printer, arm or accent color changes.

## Adding a project
1. Add `src/content/projects/<slug>.md` with frontmatter (title, summary, order, hero image, sequence folder + frame count, tools, role, date).
2. Put media in `public/media/<slug>/`.
3. Set `status`. Only `status: complete` projects appear in the build (home cards and pages); `in-progress` and `planned` ones show only in `npm run dev`.
4. The template page renders it; don't make one-off project pages unless a project truly needs a custom section.

## Media pipeline
- Exploded views and animations come from Fusion 360 or SolidWorks as numbered frames (`frame_0001.png` …), 60–120 frames, dark or transparent background, same camera for the whole sequence. MP4 is a fallback.
- FEA results (the `fea:` block in a project file, rendered by `src/components/FeaStudy.astro`): one Fusion 360 results screenshot per design, saved to `raw-media/<slug>/fea-<name>.png`. Cut the plot out with OpenCV (keep saturated pixels: the stress colors and load arrow; drop the grey background, grid and UI) into a transparent WebP in `public/media/<slug>/`. Type the legend min/max (and units) into the project file; the page draws the legend. The page reveals the real peak-load plot while scrolling; never fake intermediate load states. Same legend min/max in both studies makes the colors comparable; otherwise the page notes that each plot has its own scale. Every number must come from the real study.
- Home hero video (`heroVideo` + `heroPoster` in a project file): render on **pure black**, no ground plane/shadow, camera above the object, exactly 360° so it loops. Process with FFmpeg (installed via winget): crop to the object's orbit area, 30 fps, ~1600px wide, H.264 yuv420p, no audio, `-movflags +faststart`, CRF ~26 (target 3–5 MB). Hide any loop seam by crossfading the last ~0.6 s into the first (`xfade`). Poster = first frame as WebP.
- Still renders (`cover`): export from Fusion at 4K with a **transparent background** (a light background can't be keyed out from the silver chassis), robot filling most of the frame. Trim to the robot, pad ~4%, save as WebP ~1800px wide.
- Convert frames to WebP (or AVIF), about 1600px wide, before committing. Keep any single file under 50 MB; GitHub rejects files over 100 MB.
- Raw CAD files and raw renders stay out of git (see .gitignore; use `raw-media/` locally).

## John Deere NDA rule
The internship section stays high-level: problem, role, tools, skills, and results. Never add proprietary images, CAD, drawings, part numbers, or internal data. The user cleared the figures on their resume (~8,000 XML items, ~10 hrs/week saved, 2,500 → 1,000 test cases, 60% less redundant coverage); don't add any figures beyond those unless the user says they're cleared. The user reviews this section before launch.

## Personal info
Show the email as a lightly obfuscated mailto link (assembled in script) to limit spam scraping. Don't add a phone number or home address.

## Working rules
- Commit after each working milestone with a clear message, and only after `npm run build` passes.
- Always ask the user before: pushing to GitHub, deploying, buying or connecting a domain, installing software, or publishing Deere content.
- Use placeholders for media the user hasn't sent; mark them clearly so they're easy to find (`PLACEHOLDER` in alt text or filenames).

## Previewing and screenshots
- Hero (above-the-fold) elements use `data-intro` (CSS-only load animation). Everything below uses `data-reveal` (GSAP on scroll).
- Add `?seq=0.7` to a project URL to freeze the exploded view at that point (0 = assembled, 1 = fully exploded).
- `?print=0.4` freezes the home printer intro (0–1 hello, print, assembly; 1–2 about).
- `?fea=0.5` freezes the FEA section the same way and scrolls it into view (0.06–0.36 original revealed, 0.44–0.54 crossfade, 0.6–0.9 redesign revealed).
- Headless Edge screenshots: use `--force-prefers-reduced-motion` to see final states. Headless captures of `#anchor` URLs come out blank; don't rely on them.
