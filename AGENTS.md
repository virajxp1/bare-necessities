# Next.js

This repo runs a newer Next.js (16) than your training data may cover, and some APIs, conventions and file layouts have changed. Before writing Next.js code, read the relevant guide in `node_modules/next/dist/docs/` (run `npm install` if it is missing) and follow its deprecation notices.

# Design

`app/globals.css` (the `.li-*` styles) and `.impeccable.md` describe the current design. The visual specs in `docs/design/` predate the May 2026 redesign.

# Resume

The real resume is `resume/resume.typ`; build it with `resume/build.sh`. Read `resume/README.md` before editing.

- Keep `resume.typ` as the only resume source. An older `resume.yaml` draft was deleted because nothing built from it.
- Leave `resume/out/` and `public/resume.pdf` uncommitted: they are build output.
- Keep `resume/career-profile.yaml` uncommitted: it is a private fact sheet with internal names, and this repo is public.
