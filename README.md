# White Caves Real Estate LLC — Global Digital Asset Ecosystem (AEGIS V6.1)

[![CI](https://github.com/arslan9024/White-Caves/actions/workflows/ci.yml/badge.svg)](https://github.com/arslan9024/White-Caves/actions/workflows/ci.yml)
[![Version](https://img.shields.io/badge/Version-v2.0.28-emerald.svg)](RELEASE_NOTES_v2.0.27.md)
[![DET](https://img.shields.io/badge/DET_License-1388443-red.svg)](https://whitecaves.com)
[![RERA](https://img.shields.io/badge/RERA_ORN-44483-blue.svg)](https://whitecaves.com)
[![Formula](https://img.shields.io/badge/Staff-1--12--108-0F172A.svg)](.agents/AGENTS.md)
[![Agents](https://img.shields.io/badge/Agents-235_Sovereign_Mesh-EF4444.svg)](.agents/AGENTS.md)

---

## Sovereign Governance & AEGIS V6.1 Architecture

| Rule                   | Detail                                                                                                                                                                    |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Sovereign Mesh**     | **7** Executive Council · **108** Track 1 Engineering Nodes (12×9) · **120** Track 2 Zoe Business Assistants (12×10) = **235 Agents**                                     |
| **Statutory Rules**    | **46 Rules (`AEG-001`–`AEG-046`)** across Protocol Matrices + **SUPREME LAW #0 (`TURING-LAW-000`)**                                                                       |
| **Single-Purpose Law** | Every source file strictly `< 350` lines (`AEG-042`)                                                                                                                      |
| **12-Context Cap**     | **12-Context Sovereign Cap (4 Active / 8 Open)**: `ThemeContext`, `LanguageContext`, `CurrencyContext`, `AuthSessionContext` (`AEG-003`/`AEG-041`); Zero Server-Data Rule |
| **Public Privacy Law** | Strict privacy masking on unit, plot, dewa, and owner contacts (`AEG-043-P`)                                                                                              |
| **Canonical Ports**    | Locked: Server `:5000`                                                                                                                                                    | Frontend `:5173` / `:3000` | Web `:3001` | Studio `:5555` |
| **AIAMS Hub**          | Unified AI Assistants Management System (`AIAMS`) at `/dashboard/aiams` with full CRUD & 1-12-108 Organogram                                                              |
| **Mobile & PWA**       | Installable PWA (`manifest.json`), `viewport-fit=cover` safe-area support, iOS splash screens, and mobile-first CRM navigation (`MobileNav`)                              |

---

## Quick Commands

```bash
npm ci                     # Clean install dependencies from lockfile
npm run dev                # Start client + server concurrently
npm run typecheck          # Strict TypeScript compilation check (0 errors)
npm test                   # Run Vitest unit, integration, stress & fuzz suites
npm run build              # Production Vite build
npm run aegis:health       # AEGIS V6.0 governance & protocol health check
npm run aegis:compliance   # Export statutory AEG-001..AEG-046 compliance report
```

To select another local backend port in PowerShell, run
`$env:API_PORT = '5002'; $env:VITE_API_URL = '/api'; npm run dev`.
The relative browser URL uses Vite's same-origin proxy instead of an absolute
`VITE_API_URL` from the local environment that may still point to port 5000.
The launcher and Vite REST/Socket.io
proxies share this shell variable (default: 5000, per `ports.manifest.json`). A busy port is never
reclaimed automatically; a failed dev process stops its sibling launched by
the same command.

`npm run aegis:WatchdogLoop` now runs one local verification cycle by default.
Use `-- --cycles N` for an explicit positive finite count. It stops on the first
failed check, never stages/commits/pushes, and never relocates or deletes root
documents. Concurrent runs are refused; after an interrupted run, inspect the
PID in `.agents/orchestrator/logs/WatchdogLoop.lock` before manually removing a stale
lock. `--skip-test` reports tests as skipped, not passed. Generated research and
implementation claims are no longer emitted.

`npm run check:limits` is a strict non-test source-file limit audit and exits
nonzero while oversized files remain. Its co-location summary is filename
inventory, not proof of architecture compliance or test coverage. The separate
`npm run validate:structure` technical-debt ratchet is unchanged.

---

## Mobile & PWA Readiness

1. **PWA & Safe-Area Support**: [index.html](index.html) configures `viewport-fit=cover`, `theme-color`, `mobile-web-app-capable`, and iOS splash screens backed by [public/manifest.json](public/manifest.json).
2. **Touch-First Ergonomics**: [src/styles/mobile.css](src/styles/mobile.css) enforces `touch-action: manipulation`, `44x44px` `.touch-target` sizing, `overscroll-behavior-y: contain`, `.mobile-bottom-sheet`, `.mobile-bottom-nav`, and `.mobile-table-stack`.
3. **RTL Mobile Navigation**: [src/components/MobileNav.css](src/components/MobileNav.css) mirrors drawer transitions for `[dir="rtl"]` (Arabic) and respects `env(safe-area-inset-top)`.

---

## Contact

- **Managing Director:** Arslan Malik Bashir Ahmad · `arslanmalikgoraha@gmail.com`
- **Portal:** [whitecaves.com](https://whitecaves.com) · **WhatsApp:** +971 50 576 0056
- **HQ:** Office D-72, El Shaye - 4 Building, Dubai, UAE

<!-- AEGIS:METRICS:START -->

**AEGIS V6.1 Live Telemetry** (generated `2026-12-31T16:49:54.257Z`)

- **Symbols Indexed:** 17335 across 7256 files
- **Architecture:** 837 OOP classes | 1999 FP functions | 2544 React components | 151 Prisma models
- **AI Actors:** 1688 total (12 Directors, 134 Subagents, 1542 Zoe Business Assistants)
- **RUP Triads:** 522 actions | 0 domain objects | 522 linked symbols

<!-- AEGIS:METRICS:END -->
