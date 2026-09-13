---
title: WanciOS Desktop Personal Site - Plan
type: feat
date: 2026-09-12
topic: wancios-desktop
artifact_contract: ce-unified-plan/v1
artifact_readiness: implementation-ready
product_contract_source: ce-brainstorm
execution: code
---

# WanciOS Desktop Personal Site - Plan

## Goal Capsule

- **Objective:** Replace the current single-card personal site with a 90s-inspired desktop OS experience (WanciOS) that acts as Juan's portfolio playground and, later, a garage-sale Store with shareable item URLs.
- **Product authority:** Product Contract (below) owns WHAT. Planning Contract + Implementation Units own HOW. Do not reopen session-settled product decisions.
- **Product Contract preservation:** restructured, no scope change: clarified Search phasing (R14/R17/KTD9), standardized `/store/[slug]`, locked Store data module (KTD4); Outstanding Questions resolved into Planning Contract defaults.
- **Execution profile:** code; static Astro SSG on GitHub Pages; Phase A is first shippable milestone.
- **Stop conditions:** Stop and ask if checkout/payments, free-form browsing, or a mobile OS shell are requested; those contradict product identity.
- **Open blockers:** None product-blocking. **U1 build hygiene is a hard prerequisite:** remove/fix broken `src/pages/rss.xml.js` and set `astro.config.mjs` `site` before U2+; CI must stay green.
- **Tail ownership:** Implementer removes abandoned experiments before done; CI must stay green (`astro check && astro build`).

---

## Product Contract

### Summary

Rebuild juanabbona.com as a Platinum Classic–styled desktop OS with brand orange/sand accents: menu bar, dock, window manager, Mac-like home folders, Photos, Document Viewer, Terminal easter eggs, and desktop LinkedIn/GitHub shortcuts. Ship in waves — desktop shell first, then Store catalog + inquire + shareable URLs, then Search fun commands and leftover polish. Small viewports get a short “best on a computer” screen only.

### Problem Frame

The current site is a static bio card. Juan wants a memorable, fully interactive personal presence that feels like using an old Mac/GNOME desktop, while still supporting a real garage sale through a catalog Store without building payment infrastructure.

### Key Decisions

- **Visual system: Platinum Classic chrome + brand orange/sand accents** — nostalgic OS chrome, brand warmth from existing tokens (`#f58549`, sands). (session-settled: user-directed — chosen over pure Platinum / CRT / GNOME: keep chrome classic and brand yours) Governs R2.
- **Store commerce: catalog + Available/Sold + Telegram or email inquire** — no checkout. (session-settled: user-directed — chosen over inquiry-only or Stripe: garage sale without payment plumbing) Governs R12, R13.
- **Mobile: desktop-only interstitial** — no simplified mobile shell. (session-settled: user-directed — chosen over full mobile OS or simplified shell: protect the OS fantasy) Governs R3.
- **Browser app: curated bookmarks** — fake browser chrome; no free URL browsing. (session-settled: user-directed — chosen over iframe browsing or portfolio-only sites: reliable and on-brand) Governs R9.
- **Search: apps + files + store + fun commands** — full capability after Store; Phase A ships basic apps+files launch per KTD9. (session-settled: user-directed — chosen over launch-only or apps+files only) Governs R14.
- **Delivery: Phase A → Phase B → leftovers** — shell before commerce before fun layer. (session-settled: user-directed — chosen over full WanciOS day one) Governs R16.
- **Information architecture: desktop home + shareable Store URLs** — OS is primary; `/store` and `/store/[slug]` appear with Store wave. (session-settled: user-approved — chosen over pure shell or optional desktop mode: OS fantasy + shareable garage-sale links) Governs R12, R15.

### Actors

- A1. **Visitor (desktop)** — explores WanciOS, opens apps/files, may inquire about Store items.
- A2. **Visitor (mobile)** — sees the interstitial only; cannot use the desktop.
- A3. **Juan (site owner)** — maintains content (CV, photos, Store listings, Telegram/email) and fulfills sales offline.

### Requirements

**Shell and chrome**

- R1. The primary desktop experience presents a full-bleed desktop with a top menu bar (macOS-like) and a bottom dock.
- R2. Visual language is Platinum Classic window chrome combined with existing brand orange/sand as primary accents (desktop warmth, highlights, selection).
- R3. Viewports below a planning-chosen desktop breakpoint show only a short “best on a computer” message for the WanciOS desktop shell; the OS UI does not attempt to run there. Shareable Store pages (`/store`, `/store/[slug]`) remain readable on small viewports (garage-sale links must work on phones).
- R4. Windows support drag move, minimize, restore, close, and double-click title bar (or equivalent) to toggle fullscreen/zoom, with stacking focus like a real window manager.
- R5. Desktop shows two shortcuts that open LinkedIn and GitHub (external profiles) in a new tab or via the Browser app’s bookmark behavior — consistent and obvious.
- R6. Dock includes: Files (file explorer), Store, Terminal, Browser, Search. Photos and Document Viewer are launchable from Files (and later Search) but are not dock icons.

**Files, Photos, Documents**

- R7. Files presents a Mac-like home folder tree (at least Desktop, Documents, Images, and other standard home folders as empty or lightly populated placeholders where content is absent).
- R8. Images contains dog photos; opening them uses the Photos app. Documents contains the CV; opening it uses the Document Viewer app (read-only view of the CV).
- R9. Browser is a curated-bookmarks experience with OS-styled browser chrome (home/site, LinkedIn, GitHub, and later Store entry points).

**Terminal and delight**

- R10. Terminal accepts typed commands and includes easter eggs (at minimum: identity/`whoami`, fake system fetch, polite refusal of destructive jokes, and at least one dog-themed or site-themed joke). Exact command list may expand in leftovers.
- R11. Phase A includes a small Terminal easter-egg set; deeper eggs and wallpaper/sound polish may wait for leftovers.

**Store (Phase B)**

- R12. Store has an index of items and a per-item detail view, each with Available or Sold status.
- R13. Inquire actions open a Telegram deep link and/or `mailto:hey@juanabbona.com` with enough context (item name) for Juan to reply.
- R14. Search searches apps, desktop shortcuts, files, and Store items, and supports fun/easter-egg queries; Search’s full fun layer may ship after Phase B if needed, but the capability is in-product.
- R15. When Store ships, `/store` and `/store/[slug]` are shareable URLs that present the listing (opening into the Store experience or a platinum-styled item view that can enter the desktop). Phase A has no requirement to expose these routes.

**Delivery waves**

- R16. Phase A ships R1–R11 (shell, Files, Photos, Document Viewer, Browser bookmarks, Terminal eggs, mobile interstitial, desktop shortcuts) without Store or full Search fun.
- R17. Phase B ships R12–R13 and R15 (catalog + status + inquire + shareable URLs) and extends Search with Store-item search (R14). Basic Search apps+files launch/find must already ship in Phase A (KTD9); Phase B does not defer that work.
- R18. Leftovers ship remaining polish: full Search fun commands, richer Terminal eggs, icon/boot polish, and any deferred menu-bar niceties.

### Key Flows

- F1. First desktop visit
  - **Trigger:** A1 loads the site on a desktop viewport.
  - **Actors:** A1
  - **Steps:** Desktop appears with menu bar, dock, and LinkedIn/GitHub shortcuts; A1 can open dock apps and move windows.
  - **Outcome:** Site reads as an OS, not a bio card.
  - **Covered by:** R1, R2, R4, R5, R6

- F2. Mobile visit
  - **Trigger:** A2 loads the site on a small viewport.
  - **Actors:** A2
  - **Steps:** Interstitial explains the site is best on a computer; OS chrome is not interactive.
  - **Outcome:** No broken miniature desktop.
  - **Covered by:** R3

- F3. Browse photos and CV
  - **Trigger:** A1 opens Files → Images or Documents.
  - **Actors:** A1
  - **Steps:** Double-click (or equivalent) opens Photos or Document Viewer with the selected content.
  - **Outcome:** Content is viewable inside OS windows.
  - **Covered by:** R7, R8

- F4. Garage-sale inquire (Phase B)
  - **Trigger:** A1 opens a Store item and chooses inquire.
  - **Actors:** A1, A3
  - **Steps:** A1 sees status; inquire opens Telegram and/or email prefilled with item context; A3 fulfills offline.
  - **Outcome:** Lead reaches Juan without on-site payment.
  - **Covered by:** R12, R13

- F5. Shared item link (Phase B)
  - **Trigger:** Someone opens `/store/[slug]` from a shared URL.
  - **Actors:** A1
  - **Steps:** Item detail is shown in Store context (or platinum item view with path into desktop).
  - **Outcome:** Listing is reachable without hunting through the OS first.
  - **Covered by:** R15

```mermaid
flowchart TB
  subgraph desktop [Desktop viewport]
    MB[Menu bar]
    Desk[Desktop + LinkedIn/GitHub shortcuts]
    Dock[Dock: Files Store Terminal Browser Search]
    MB --> Desk --> Dock
    Files --> Photos
    Files --> DocViewer[Document Viewer]
    Store --> ItemURL["/store and /store/slug"]
  end
  subgraph mobile [Small viewport]
    Interstitial["Best on a computer"]
  end
```

### Acceptance Examples

- AE1. Desktop shell
  - **Covers:** R1, R4, R6
  - **Given:** A1 on desktop viewport
  - **When:** They open Terminal from the dock, drag it, minimize it, then restore it
  - **Then:** Window chrome behaves consistently and focus/stacking remain coherent

- AE2. Mobile gate
  - **Covers:** R3
  - **Given:** A2 on a phone-sized viewport
  - **When:** They load the home URL
  - **Then:** They see only the interstitial, not a usable dock/desktop
- AE2b. Mobile Store link
  - **Covers:** R3, R15
  - **Given:** A2 on a phone-sized viewport
  - **When:** They open `/store/[slug]` directly
  - **Then:** They can read the item detail and inquire; they do not need the desktop shell

- AE3. Content apps
  - **Covers:** R7, R8
  - **Given:** Dog photos in Images and a CV in Documents
  - **When:** A1 opens a photo and the CV from Files
  - **Then:** Photos and Document Viewer show the correct content; neither app appears as a dock icon

- AE4. Sold item inquire
  - **Covers:** R12, R13
  - **Given:** An item marked Sold
  - **When:** A1 views it in Store
  - **Then:** Status is clearly Sold; inquire remains available (status badge does not hide contact)

- AE5. Shareable listing
  - **Covers:** R15
  - **Given:** Phase B is live and an item slug exists
  - **When:** A1 opens `/store/[slug]` directly
  - **Then:** They see that item’s detail without needing to discover the Store icon first

### Success Criteria

- A cold desktop visitor understands within seconds that the site is an interactive OS and can open at least one app without instructions.
- Phase A feels like a real (if small) OS: windows and Files/Photos/CV/Terminal work; it does not feel like a static mock.
- Phase B lets Juan send a Store item URL and receive Telegram/email inquiries without building checkout.
- Visual system is recognizably Platinum + Juan’s orange, not a generic modern dark UI.

### Scope Boundaries

**In scope (full product across waves)**

- WanciOS desktop shell, dock apps listed above, Files/Photos/Document Viewer, Terminal eggs, curated Browser, Store catalog + inquire, shareable Store URLs, Search (including fun commands by leftovers), mobile interstitial.

**Deferred for later (within product, after Phase A/B as noted)**

- Full Search fun command set and deep Terminal egg catalog (leftovers).
- Boot animation, sound effects, wallpaper picker, richer Apple-menu contents (leftovers).
- Pixel-perfect icon set beyond a coherent first pass.

**Outside this product's identity**

- Real payment/checkout (Stripe etc.).
- Free-form web browsing / arbitrary iframe surfing.
- Full interactive OS on mobile.
- Rebuilding a conventional multi-page portfolio as the default home experience.

### Dependencies / Assumptions

- Existing brand tokens in `src/styles/global.css` remain the orange/sand source of truth for accents.
- Contact email remains `hey@juanabbona.com` unless Juan changes it.
- LinkedIn `https://linkedin.com/in/juanabbona` and GitHub `https://github.com/juanabbona` remain desktop shortcut targets.
- Dog photos and CV assets will be supplied by Juan (not present in the repo today).
- Telegram inquire URL will be supplied by Juan before or during Phase B; until then inquire may ship email-only or with a placeholder.
- Site remains a static/GitHub Pages–friendly deploy unless planning finds a hard need otherwise for Store status updates (owner edits content in-repo is an acceptable v1 assumption).

### Outstanding Questions

**Deferred to Planning** — resolved in Planning Contract (see defaults below).

**Resolve Before Planning**

- None.

### Sources / Research

- Current site is an Astro 6 + Tailwind 4 single-card bio (`src/pages/index.astro`); no OS/desktop implementation or prior plans exist.
- Brand colors: `--color-brand-orange` `#f58549`, sands `#fdf8ec` / `#fbf2de` / `#f9eac8`, brown `#3d2c2e` in `src/styles/global.css`.
- Public assets today are tech icons only; no photos/CV yet under `public/`.
- CI: `.github/workflows/ci.yml` — Node 22, `npm ci`, `npm run build` (`astro check && astro build`), deploy `dist/` to GitHub Pages.
- Hazard: `src/pages/rss.xml.js` calls `getCollection('blog')` with no content collection — remove or fix before reliable builds.
- `astro.config.mjs` still has `site: "https://example.com"` — set to `https://juanabbona.com`.

---

## Planning Contract

### Key Technical Decisions

- KTD1. **React island for WanciOS shell** — Add `@astrojs/react` and mount one `client:load` desktop root from `src/pages/index.astro`. (session-settled: user-approved — chosen over vanilla Astro `<script>`-only: window focus/drag/app state is simpler in React) Covers R1, R4, R6.
- KTD2. **Custom window manager, no third-party WM library** — Small owned state model (id, appId, title, x/y/w/h, z, minimized, maximized). Prefer control and Platinum chrome fidelity over a desktop-environment kit.
- KTD3. **Virtual filesystem as typed static data** — Home-folder tree and file metadata live in `src/os/fs/` (or similar); binary assets under `public/os/` (images, CV). No real browser FS API.
- KTD4. **Store as typed module `src/os/store/items.ts`** — Single source imported by StoreApp and Astro `/store` pages (not a parallel content collection). Shareable `/store/[slug]` pages are standalone Platinum views with an optional “Open in WanciOS” link to `/?store=<slug>`. Covers R12, R15.
- KTD5. **One plan, three ship gates** — U1–U4 = Phase A; U5 = Phase B; U6 = leftovers. Do not block Phase A merge on Store assets. (session-settled: user-approved — chosen over Phase-A-only plan)
- KTD6. **Vitest for pure logic; no Playwright in v1** — Unit-test WM reducers, Terminal command table, VFS lookups, Store inquire URL builders. Visual OS behavior is verified manually + `astro check`/`build`. (session-settled: user-approved)
- KTD7. **Desktop breakpoint 768px; Store exempt** — Below `min-width: 768px`, the WanciOS shell shows interstitial only. `/store` routes stay usable on mobile. (session-settled: user-directed — chosen over blocking Store on phones too: garage-sale share links) Covers R3, R15.
- KTD8. **Sold items still allow inquire** — Status badge is visual; inquire stays available (resolves AE4).
- KTD9. **Search phases** — Phase A (U4): apps+files launch/find; Phase B (U5): + Store items; Leftovers (U6): fun/easter-egg queries. Partially covers R14 (phase slices); covers R16; clarifies R17.

### Assumptions

- Placeholder dog photos and a sample CV PDF/HTML may ship in Phase A if Juan has not supplied finals yet; swap assets without API changes.
- Telegram base URL lives in `src/consts.ts` (or `src/os/config.ts`); empty/null → email-only inquire.
- Menu bar Phase A minimum: Juan menu (About WanciOS), active app title, simple clock; richer menus are leftovers.
- Shareable Store pages use Platinum styling; on desktop widths they can deep-link into the OS Store app via query/hash when the shell is loaded from home, or stand alone as catalog pages — prefer standalone SSG pages that match OS chrome so sharing works without JS shell.

### High-Level Technical Design

```mermaid
flowchart LR
  index["index.astro"] --> gate{viewport >= 768?}
  gate -->|no| interstitial[MobileInterstitial]
  gate -->|yes| shell["WanciOS React root client:load"]
  shell --> WM[WindowManager]
  shell --> Dock
  shell --> MenuBar
  shell --> DesktopIcons
  WM --> Apps[Files Photos DocViewer Terminal Browser Store Search]
  Apps --> FS[os/fs data]
  Apps --> StoreData[os/store data]
  storePages["/store + /store/slug"] --> StoreData
```

**Replace:** card layout in `src/pages/index.astro`, unused `Tools.astro` usage, broken `rss.xml.js` if it blocks build.  
**Reuse:** `BaseHead.astro`, brand tokens in `global.css`, contact URLs/email, CI → `dist/` pipeline.  
**Add:** `@astrojs/react`, `react`, `react-dom`, `vitest` (+ scripts).

### Sequencing

1. U1 scaffold → U2 WM chrome → U3 Files/Photos/Docs → U4 Terminal/Browser/shortcuts (**Phase A ship**)
2. U5 Store + routes (**Phase B ship**)
3. U6 Search fun + polish (**leftovers**)

### Implementation Constraints

- Remain static-hostable (no server runtime, no Stripe).
- Prefer pixel/8-bit icons as static assets; coherent first pass over perfect sprite sheets.
- Do not expand mobile into a second UI shell.
- Keep TypeScript strict; `astro check` must pass.
- **A11y minimum (shell):** visible focus rings, Tab order across menu/dock/windows, Esc closes focused window or Search, Search arrow keys + Enter to launch, labeled window controls, honor `prefers-reduced-motion`.
- **CI:** when Vitest is added in U1, `.github/workflows/ci.yml` runs `npm test` before `npm run build`.
- **Mobile JS:** interstitial path must not mount the WanciOS React root (no full OS chunk required for AE2).

### Risks & Dependencies

- **Asset lag:** Missing dog photos/CV/Telegram slows polish, not architecture — use placeholders.
- **RSS/build break:** Remove or fix `src/pages/rss.xml.js` early in U1.
- **Wrong `site` URL:** Fix `astro.config.mjs` so sitemap/canonicals are correct.
- **WM complexity creep:** Cap Phase A at move/minimize/restore/close/zoom; resize handles optional leftovers.
- **iframe bookmark previews:** Do not embed third-party sites; links open externally or show a simple bookmark landing inside Browser chrome.

---

## Implementation Units

### U1. Scaffold, theme, mobile gate, build hygiene

- **Goal:** Astro+React foundation, Platinum+orange tokens, mobile interstitial, fix deploy blockers.
- **Requirements:** R2, R3
- **Dependencies:** none
- **Files:** `package.json`, `astro.config.mjs`, `.github/workflows/ci.yml`, `src/pages/index.astro`, `src/styles/global.css`, `src/styles/os.css` (new), `src/components/os/MobileInterstitial.astro` (or React), `src/consts.ts`, `src/env.d.ts`, remove/fix `src/pages/rss.xml.js`, drop dead `Tools` import; retire conflicting `PageLoader`/card/worldmap/`pageLoadAnimation` hooks; `vitest.config.ts`, `src/os/**` stubs
- **Approach:** Add `@astrojs/react` to integrations plus `react`/`react-dom`/`@types/*`; set `site` to `https://juanabbona.com`; extend `@theme` with Platinum chrome vars (title-bar blue, platinum gray, bevel borders) while keeping brand orange/sand; index chooses interstitial vs desktop mount with CSS-first interstitial (no JS required for the gate) and mount `WanciOS` only on desktop viewports (no OS React root on mobile); remove/replace card-era `PageLoader`/worldmap/`pageLoadAnimation` hooks that conflict with the OS; add `npm test` via Vitest and wire it into CI before build. **First U1 commit must restore a green `npm run build`.**
- **Test scenarios:**
  - Theme tokens export expected CSS variable names used by chrome.
  - Breakpoint helper treats width &lt; 768 as mobile.
  - `astro check` / build succeed after RSS removal/fix.
- **Verification:** `npm test` (U1-related) && `npm run build`

### U2. Menu bar, dock, window manager

- **Goal:** Interactive desktop chrome with real window behaviors.
- **Requirements:** R1, R4, R6 (dock shell; apps may be stubs)
- **Dependencies:** U1
- **Files:** `src/os/wm/state.ts` (pure reducer), `src/os/wm/*`, `src/components/os/WanciOS.tsx`, `MenuBar.tsx`, `Dock.tsx`, `Window.tsx`, `Desktop.tsx`
- **Approach:** Extract pure WM reducer/state module (testable without DOM) plus React bindings: open/focus/minimize/restore/close/maximize; drag via pointer events on title bar; double-click title bar toggles maximize; z-order on focus; dock click restores minimized window of that app. Store/Search may open stub windows until U5/U6 (title + 1–2 lines of copy, full chrome, close/minimize work — no fake empty catalog).
- **Test scenarios:**
  - Opening an app creates a window with unique id and top z-index.
  - Minimize then restore returns prior bounds.
  - Maximize toggles and restore returns prior bounds.
  - Focusing a background window raises z-index.
  - Close removes window from state.
- **Verification:** Vitest WM tests + manual drag/minimize on desktop viewport

### U3. Virtual FS, Files, Photos, Document Viewer

- **Goal:** Mac-like home folders with Photos and CV viewing.
- **Requirements:** R7, R8
- **Dependencies:** U2
- **Files:** `src/os/fs/home.ts`, `public/os/images/*`, `public/os/documents/*`, `src/components/os/apps/FilesApp.tsx`, `PhotosApp.tsx`, `DocumentViewerApp.tsx`
- **Approach:** Typed tree: Desktop, Documents, Downloads, Images, Music, Movies, Public (empty placeholders OK). Images open Photos; Documents CV opens Document Viewer (PDF iframe or HTML render). Apps not in dock. Double-click / Open semantics from Files.
- **Test scenarios:**
  - VFS lists expected top-level home folders.
  - Resolving an image path yields Photos launch payload.
  - Resolving CV path yields Document Viewer launch payload.
  - Unknown path returns a safe not-found result.
- **Verification:** Vitest FS tests + manual open photo/CV

### U4. Terminal, Browser, desktop shortcuts (Phase A complete)

- **Goal:** Finish Phase A interactive surface.
- **Requirements:** R5, R9, R10, R11, R16; Search launch-only per KTD9
- **Dependencies:** U3
- **Files:** `src/os/terminal/commands.ts`, `TerminalApp.tsx`, `BrowserApp.tsx`, `DesktopIcon.tsx`, `SearchApp.tsx` (basic), `src/consts.ts`
- **Approach:** Command table with `whoami`, `neofetch`/`fetch`, `sudo rm -rf /` refusal, dog/site joke, `open` helpers for apps; Browser shows curated bookmarks (LinkedIn, GitHub, About); desktop icons open those URLs in new tab consistently with Browser; basic Search filters apps+files and launches them.
- **Test scenarios:**
  - `whoami` returns expected identity string.
  - Destructive joke command refuses without side effects.
  - Unknown command returns a friendly error.
  - Bookmark list includes LinkedIn and GitHub.
  - Search query matches an app by name and returns launch action.
- **Verification:** Vitest + manual Phase A walkthrough (AE1–AE3); **Phase A ship gate**

### U5. Store catalog, inquire, shareable routes (Phase B)

- **Goal:** Garage-sale catalog with status and shareable URLs.
- **Requirements:** R12, R13, R14 (Store item search only), R15, R17
- **Dependencies:** U4
- **Files:** `src/os/store/items.ts`, `StoreApp.tsx`, `src/pages/store/index.astro`, `src/pages/store/[slug].astro`, inquire URL helpers
- **Approach:** Item model: `slug`, `title`, `price`, `description`, `images[]`, `status: 'available' | 'sold'` in `items.ts` only. Index + detail in-app and as standalone Astro pages (optional “Open in WanciOS” → `/?store=<slug>`). Inquire builds `mailto:` and optional `t.me` links with item title; Sold still shows inquire (KTD8). Wire Store dock icon to real app; extend Search to include Store items.
- **Test scenarios:**
  - Available vs Sold status renders distinct labels from data.
  - Inquire mailto contains item title.
  - When Telegram configured, inquire URL contains slug/title; when unset, email-only path.
  - `[slug]` page 404s for unknown slug (Astro getStaticPaths).
- **Verification:** Vitest inquire helpers + `npm run build` includes store routes; manual AE4–AE5; **Phase B ship gate**

### U6. Search fun commands and leftover polish

- **Goal:** Complete R14 fun layer and deferred delight.
- **Requirements:** R14 (fun/easter-egg queries only), R18
- **Dependencies:** U5
- **Files:** Search command handlers, Terminal egg expansions, optional boot polish, pixel icons under `public/os/icons/`
- **Approach:** Fun Search queries (`matrix`, jokes) open Terminal or a result pane; expand Terminal eggs; improve icons/menu niceties; optional boot using MotionOne without blocking interactivity. Do not re-own Store search (U5).
- **Test scenarios:**
  - Fun Search query returns a defined action type.
  - New Terminal eggs are registered and non-throwing.
- **Verification:** Vitest + manual delight pass; **leftovers ship gate**

---

## Verification Contract

- **Unit tests:** `npm test` (Vitest) — required for U1–U6 logic listed in each unit.
- **Typecheck + build:** `npm run build` (`astro check && astro build`) — must pass before each ship gate; matches `.github/workflows/ci.yml`.
- **Manual (desktop ≥768px):** AE1 shell interactions; AE3 Files→Photos/CV; Terminal eggs; Browser bookmarks; desktop LinkedIn/GitHub.
- **Manual (mobile &lt;768px):** AE2 interstitial only.
- **Phase B manual:** AE4 status+inquire; AE5 open `/store/[slug]` directly.
- **Out of scope for v1 automation:** Playwright/E2E, visual regression, payment flows.

---

## Definition of Done

**Global**

- Product Contract R1–R18 satisfied per wave ship gates (A: R1–R11 + Search apps/files; B: R12–R13, R14 Store search, R15–R17; leftovers: R14 fun + R18).
- CI build green on main.
- Abandoned prototype code removed from the diff.
- Placeholders clearly marked if final dog photos/CV/Telegram still pending.

**Per unit**

- U1: React mounts; interstitial works; build green.
- U2: WM behaviors covered by tests + manual drag/minimize.
- U3: FS + Photos + Document Viewer usable.
- U4: Terminal/Browser/shortcuts/basic Search complete Phase A.
- U5: Store + shareable routes + inquire live.
- U6: Fun Search + agreed polish shipped or explicitly deferred in a follow-up note.

---

## Appendix

### Deferred planning defaults (from Product Outstanding Questions)

| Question | Default |
|----------|---------|
| Desktop breakpoint | 768px |
| Menu bar Phase A | Juan menu + app title + clock |
| Sold + inquire | Inquire remains |
| Store fields | slug, title, price, description, images, status |
| Shareable Store URLs | Standalone Platinum Astro pages from shared data |
| Telegram | Const stub; email fallback |
| Phase A Search | Apps+files launch only |
