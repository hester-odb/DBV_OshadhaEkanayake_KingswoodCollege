# RESILIA — Digital Resilience Interactive Hub

An original, full-stack web application built for the **Digital Resilience** Web Development Competition, organized into strictly separated `frontend/` and `backend/` directories with class- and module-level encapsulation throughout.

## Quick Start (2 Ways to Run Locally)

### Option 1: Instant Launch (Zero Server Setup)
Simply double-click or open **`frontend/index.html`** directly in any browser (`file:///.../frontend/index.html`).
- `frontend/index.html` loads the compiled universal bundle (`frontend/assets/resilia.js` & `frontend/assets/resilia.css`), which runs seamlessly on both `file://` and `http://` protocols.
- If the backend API is not running, RESILIA automatically switches to its encapsulated **Standalone Local Engine** (`OfflineResilienceEngine`) backed by `localStorage`, so all six interactive labs work immediately.

### Option 2: Full-Stack Live API Mode
1. **Start the Backend API (`http://localhost:4000`):**
   ```bash
   cd backend
   npm install
   npm test
   npm run build
   npm start
   ```
2. **Open `frontend/index.html`** directly in your browser (or serve `frontend/` via `npx vite --port 5173` / `python -m http.server 5173`). The top bar badge automatically switches to **Live API** and persists charters, pledges, and forensic checks to `backend/data/`.

To rebuild `frontend/assets/resilia.{js,css}` after editing TypeScript/CSS files in `frontend/src/`:
```bash
cd frontend
npm install
npm run build
```

## Project Structure

- `backend/` — Independent **Node.js + Express + TypeScript** REST API (`http://localhost:4000`)
  - `src/config/` — Encapsulated `ServerConfig`
  - `src/domain/` — Encapsulated domain entities (`DigitalCharter`, `KindnessPledge`, `ForensicCase`, `DetoxChallenge`) with `#private` fields and invariant checks
  - `src/repositories/` — Encapsulated atomic `JsonCollectionStore<T>` with write queuing & defensive cloning
  - `src/services/` — Business logic & scoring engines
  - `src/controllers/`, `src/middleware/`, `src/routes/` — HTTP request boundary, CORS (including `file://` support), Helmet, and rate limiting
  - `tests/` — Automated domain & REST API integration tests (`node:test`)
- `frontend/` — Independent **TypeScript + React + CSS Modules** SPA (`frontend/index.html`)
  - `assets/` — Compiled universal `resilia.js` and `resilia.css` loaded directly by `index.html`
  - `src/core/` — Encapsulated `ApiClient`, `ResilienceApiService`, `OfflineResilienceEngine`, `ResilienceProgressStore`, `ThemeController`
  - `src/components/` — Scoped UI primitives (`PulseGauge`, `SurfaceCard`, `StatusBanner`)
  - `src/features/` — Self-contained interactive labs for all six Digital Resilience pillars:
    1. `digital-rules` — Staying Safe Online: My Digital Charter Builder
    2. `kindness-lab` — Be Kind Online: Upstander Simulator & Community Kindness Wall
    3. `screen-balance` — Balance Your Screen Time: 24-Hour Digital Rhythm Planner
    4. `scam-forensics` — Think Before You Click: Phishing & Misinformation Forensic Lab
    5. `password-vault` — Strong Passwords, Strong Defense: 100% Client-Side Zero-Knowledge Lab
    6. `digital-detox` — Digital Detox: Mindful Breathing Canvas & Analog Reset Deck
