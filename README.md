# Capricorn Drapery website

The public website for Capricorn Drapery, Barbados (capricorndrapery.com).
The client portal is being built in this repository.

## What is here

| Folder | What it is |
|---|---|
| `src/` | The website (React, Vite, Tailwind) |
| `public/` | Files copied to the site as they are (robots.txt, sitemap, icons) |
| `docs/` | Plain-English notes: change log and runbook |

## Working on it

You need [Bun](https://bun.sh) installed.

```bash
bun install --frozen-lockfile   # install the exact package versions
bun run dev                     # preview on http://localhost:8080
bun run build                   # build the site into dist/
```

## Publishing

Publishing is done from GitHub, never by copying files by hand. A change goes to
the test address first; the live site is updated only after someone has checked
the test address and approved it. See `docs/RUNBOOK.md`.

## Contact form

Enquiries are sent through Web3Forms to the company inbox. No copy is kept elsewhere.
