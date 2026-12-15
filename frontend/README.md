# Didar Hensel — Frontend

React 19 · Vite · Tailwind CSS 4 · React Router 7

This is an npm **workspace** of the repo root: install and run everything from the root (`npm ci`, `npm run dev`, `npm run build`). See the root README and DEPLOYMENT.md.

## Scripts

| Command           | What it does                    |
| ----------------- | ------------------------------- |
| `npm run dev`     | Dev server on :5173 (proxies `/api` to the local API on :3000) |
| `npm run build`   | Production build to `dist/`     |
| `npm run preview` | Serve the production build      |
| `npm run lint`    | Lint with oxlint                |

## Structure

```
src/
├── app/          App root, providers, route table
├── components/
│   ├── ui/       Design-system primitives (Button, Container, Section, SectionHeading, Logo, Ornament)
│   ├── layout/   Header, Footer, MainLayout
│   └── common/   Seo, PageLoader, RouteError, PagePlaceholder
├── config/       env.js (env access), site.js (brand + nav content)
├── constants/    routes.js (all URL paths)
├── hooks/        Shared hooks
├── lib/          Helpers (cn = class-name merge)
├── pages/        One file per route (lazy-loaded); currently placeholders
├── services/     apiClient + one service module per backend resource
└── styles/       index.css — Tailwind import + design tokens
```

Import with the `@/` alias, e.g. `import { Button } from '@/components/ui'`.

## Design system

All tokens live in `src/styles/index.css` under `@theme` and become Tailwind utilities:

- Colours: `terracotta`, `mustard`, `cream`, `forest`, `cocoa` (each with tints like `-50…-400` and `-dark`/`-darker`)
- Semantic aliases: `bg-surface`, `text-ink`, `bg-primary`, `bg-accent`, `bg-secondary`
- Fonts: `font-display` (serif headings), `font-sans` (body), `font-bengali`
- Shadows: `shadow-soft`, `shadow-lifted` · Animation: `animate-fade-up`

## Adding a page

1. Add the path to `src/constants/routes.js`
2. Create `src/pages/XPage.jsx` exporting `Component`
3. Add one line to `src/app/router.jsx`
