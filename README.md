# RESILIA — Digital Resilience Interactive Hub

An original, full-stack web application built for the **Digital Resilience** Web Development Competition, organized into strictly separated `frontend/` and `backend/` directories with class- and module-level encapsulation throughout.

## Project Structure

- `backend/` — Independent **Node.js + Express + TypeScript** REST API (`http://localhost:4000`)
  - `src/config/` — Encapsulated `ServerConfig`
  - `src/domain/` — Encapsulated domain entities (`DigitalCharter`, `KindnessPledge`, `ForensicCase`, `DetoxChallenge`) with `#private` fields and invariant checks
  - `src/repositories/` — Encapsulated atomic `JsonCollectionStore<T>` with write queuing & defensive cloning
  - `src/services/` — Business logic & scoring engines
  - `src/controllers/`, `src/middleware/`, `src/routes/` — HTTP request boundary, CORS, Helmet, and rate limiting
  - `tests/` — Automated domain & REST API integration tests (`node:test`)
- `frontend/` — Independent **Vite + React + TypeScript + CSS Modules** SPA (`http://localhost:5173`)
  - `src/core/` — Encapsulated `ApiClient`, `ResilienceApiService`, `ResilienceProgressStore`, `ThemeController`
  - `src/components/` — Scoped UI primitives (`PulseGauge`, `SurfaceCard`, `StatusBanner`)
  - `src/features/` — Self-contained interactive labs for all six Digital Resilience pillars:
    1. `digital-rules` — Staying Safe Online: My Digital Charter Builder
    2. `kindness-lab` — Be Kind Online: Upstander Simulator & Community Kindness Wall
    3. `screen-balance` — Balance Your Screen Time: 24-Hour Digital Rhythm Planner
    4. `scam-forensics` — Think Before You Click: Phishing & Misinformation Forensic Lab
    5. `password-vault` — Strong Passwords, Strong Defense: 100% Client-Side Zero-Knowledge Lab
    6. `digital-detox` — Digital Detox: Mindful Breathing Canvas & Analog Reset Deck

## Running Locally

### 1. Start the Backend API
```bash
cd backend
npm install
npm test
npm run dev
```

### 2. Start the Frontend SPA
```bash
cd frontend
npm install
npm run build
npm run dev
```
