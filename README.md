# Portfolio Template

A static, dark-themed portfolio with glassmorphism project cards, subtle animations,
and a blue/green accent palette. Pure HTML/CSS/JS — no build step, works on GitHub Pages.

## Structure

```
index.html               all page content (edit this first)
css/style.css             all styling — colors are CSS variables at the top of the file
js/script.js              typing effect, scroll reveal, nav, card glow, copy-to-clipboard
projects/
  _template.html           copy this to add a new project detail page
  project-one.html          \
  project-two.html           |  example detail pages matching
  project-three.html         |  the 4 cards on the home page
  project-four.html         /
assets/
  resume.pdf               <- add your resume here (referenced by the "Resume" button)
  projects/                 <- put project screenshots here
```

Each project card on the home page is now a link to its own page
(`projects/project-one.html`, etc.) instead of just linking out to GitHub.
The GitHub link lives on the detail page instead.

## Things to customize

1. **Name & nickname** — in `index.html`, edit `#heroName` text and, in `js/script.js`,
   the `text` variable inside `typeNickname()`.
2. **Links** — replace every `yourusername`, `you@example.com`, and `yourhandle`
   placeholder (GitHub, email, Discord) across `index.html`.
3. **Resume** — drop a PDF at `assets/resume.pdf` (the download button already points there).
4. **About** — edit the paragraph(s) inside `#about`.
5. **Projects** — each card on the home page is one `<a class="project-card reveal">`
   block linking to a page in `/projects`. To add a project:
   1. Copy `projects/_template.html` to `projects/your-project-slug.html` and fill it in
      (title, status, tagline, tech stack, GitHub link, overview, features, what you learned).
   2. Copy a `<a class="project-card reveal">` block on the home page, point its `href` to
      `projects/your-project-slug.html`, and update the title/description/tech/status.
   3. Update the `prev`/`next` links at the bottom of each detail page so the chain stays
      connected (each page links to the one before and after it).

   To use real screenshots instead of the placeholder icon, on the detail page find its
   `.project-gallery` block and set `data-src="../assets/projects/your-image.png"` (and a
   `data-label` for alt text) on each `<button class="gallery-thumb">` — the gallery JS
   swaps the main image automatically when a thumbnail is clicked. Add or remove thumb
   buttons to change how many screenshots a project has. For the small card preview on the
   home page, replace the `<svg>...</svg><span>screenshot.png</span>` block inside
   `.project-thumb` with:
   ```html
   <img src="assets/projects/your-image.png" alt="Project name screenshot" style="width:100%;height:100%;object-fit:cover;border-radius:inherit;">
   ```

   Status classes available: `status-active`, `status-completed`, `status-paused`,
   `status-discontinued` — used for the small pill on both the card and the detail page.
6. **Skills** — edit the `.tag` spans inside each `.skill-category` in `#skills`.
7. **Achievements** — each entry is an `<li class="achv-item reveal">` inside `#achievements`.
8. **Contact** — the Discord card copies the handle to the clipboard on click; set it via
   the `data-discord="yourhandle"` attribute on `#discordCopy`.
9. **Boot intro terminal** — plays once per browser session before the homepage appears
   (see `#bootScreen` in `index.html`, edit the `lines` array inside `runBootSequence()`
   in `js/script.js` to change the text). There's a "Skip intro" button, and it won't
   replay if you navigate away and back within the same tab session. Delete the whole
   `#bootScreen` block from `index.html` (and the matching CSS/JS) if you'd rather not
   have it.
10. **Hero specialization + stats** — the roles line (`.hero-roles`) and the three stat
    counters (`.hero-stats`) sit right under the nickname on the home page; edit the text
    directly.
11. **About timeline** — `.about-timeline` under the About paragraphs; each entry is an
    `<li class="timeline-item">` with a year and a line of text. Duplicate to add more.
12. **Project dates** — each card and detail page has a `.project-meta` line (e.g.
    "Started Apr 26, 2026"); edit the text directly, no fixed format required.
13. **Roadmap** — each detail page has a `.roadmap-list` near the bottom of the write-up.
    Each `<li class="roadmap-item ...">` takes a status class: `is-done` (filled green
    dot), `is-active` (pulsing blue dot), or `is-planned` (empty dot).

## Colors

All colors live as CSS variables at the top of `css/style.css`:

```css
--blue:  #4c8dff
--green: #2fe8b0
--bg:    #0a0e17
```

Change these three and the whole palette (buttons, glow effects, status pills, gradients)
updates with it.

## Deploying to GitHub Pages

1. Push this folder to a GitHub repository (e.g. `yourusername.github.io`, or any repo
   name if you enable Pages on a `/docs` or branch).
2. In the repo, go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, pick `main` and
   `/ (root)`, then save.
4. Your site will be live at `https://yourusername.github.io/` (or
   `https://yourusername.github.io/repo-name/` if it's not the root repo).

## Notes

- Animations play for everyone by default. If you'd rather honor visitors' OS-level
  "reduce motion" accessibility setting, set `RESPECT_REDUCED_MOTION = true` at the top
  of `js/script.js`.
- No dependencies, no build tools, no frameworks — just open `index.html` in a browser
  to preview locally, or run `python3 -m http.server` in this folder.
