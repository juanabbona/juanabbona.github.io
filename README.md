# Personal Page

Personal website built as **WanciOS** — a 90s-inspired desktop OS (Astro + React + Tailwind).

View at [juanabbona.com](https://juanabbona.com).

```bash
npm install
npm run dev    # local preview
npm test       # unit tests
npm run build  # production
```

Phase A (desktop shell) and Phase B (Store catalog + inquire + `/store` URLs) live in this repo. See `docs/plans/2026-09-12-001-feat-wancios-desktop-plan.md`.

Store listings: edit `src/os/store/items.ts`. Set `TELEGRAM_URL` in `src/consts.ts` for Telegram inquire (email-only until set).
