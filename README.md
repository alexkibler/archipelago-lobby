# Archipelago Room Manager

A web tool for managing [Archipelago](https://archipelago.gg/) multiworld rooms. Lets room creators set up slots, and players submit their YAML game files — all in a terminal-dark UI backed by PocketBase.

---

## Prerequisites

- **Node.js 20+** (or any compatible runtime)
- **PocketBase binary** — download from [pocketbase.io](https://pocketbase.io/docs/)

---

## Local dev setup

```bash
# 1. Clone and install
git clone <repo-url>
cd archipelago-lobby
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env if your PocketBase runs on a different port

# 3. Start PocketBase (in a separate terminal)
./pocketbase serve

# 4. Start the dev server
npm run dev
```

The app will be available at `http://localhost:5173`.

---

## PocketBase schema setup

After starting PocketBase, open the admin UI at `http://127.0.0.1:8090/_/` and create the following collections manually.

### Collection: `rooms`

| Field | Type | Options |
|---|---|---|
| `name` | text | required |
| `url_slug` | text | unique, required |
| `creator` | relation → users | required |
| `description` | text | |
| `max_games_per_user` | number | required |
| `total_slots` | number | required |
| `closes_at` | date | required |
| `apworld_file` | file | single file |

**API rules:**
- List/View: *(leave empty — anyone can read)*
- Create: `@request.auth.id != ""`
- Update/Delete: `creator = @request.auth.id`

### Collection: `slots`

| Field | Type | Options |
|---|---|---|
| `room` | relation → rooms | required |
| `slot_number` | number | required |
| `slot_name` | text | required |
| `game_name` | text | required |
| `submitter` | relation → users | required |
| `yaml_file` | file | single file, required |

**API rules:**
- List/View: *(anyone can read)*
- Create: `@request.auth.id != ""`
- Update: `submitter = @request.auth.id`
- Delete: `submitter = @request.auth.id || @collection.rooms.creator ?= @request.auth.id`

> **Note:** The `max_games_per_user` limit is enforced client-side in `Room.tsx` before the create call. For a production deployment you should also add a PocketBase hook or server-side rule.

---

## Discord OAuth configuration

1. Go to [Discord Developer Portal](https://discord.com/developers/applications) → create an application
2. Under **OAuth2**, add redirect URI: `http://127.0.0.1:8090/api/oauth2-redirect`
3. Copy your **Client ID** and **Client Secret**
4. In PocketBase admin → **Settings → Auth providers → Discord**, paste those values and enable it
5. The app will use `pb.collection('users').authWithOAuth2({ provider: 'discord' })` — no extra config needed in the frontend

---

## Keyboard shortcuts

| Key | Action | Where |
|---|---|---|
| `N` | Open new room form | `/rooms` page |
| `Escape` | Close any open dialog | Anywhere |
| `↑` / `↓` | Move between slot table rows | Slot table |

---

## Accessibility

- All colors meet **WCAG AA** contrast (4.5:1 minimum for normal text)
- Full keyboard navigation — Tab, Shift+Tab, Enter, Space, Escape, Arrow keys
- `:focus-visible` rings on all interactive elements (mouse users see no outline)
- ARIA roles: `nav aria-label`, `role="list"`, `table aria-label`, `role="group"` on action sets, `role="alert"` for errors, `aria-live="polite"` for status
- Native `<dialog>` element for confirm modals (built-in focus trap)
- Focus is managed after delete (moves to next row), replace error (moves to error message), and login (moves to `<h1>`)
- Tested with VoiceOver (macOS) and NVDA (Windows)

---

## UI reference

Open `docs/mockup.html` in a browser to see the visual design reference before running the full app.

---

## Tech stack

- Vite + React 19 + TypeScript
- Tailwind CSS v4 (`@tailwindcss/vite` plugin)
- React Router v6
- PocketBase JS SDK
- js-yaml
- react-dropzone
