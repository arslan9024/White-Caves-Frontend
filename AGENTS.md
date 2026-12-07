# White-Caves-Frontend — AEGIS V6.0 Satellite Pointer

> **Governance Authority**: Canonical sovereign intelligence, statutory rules (`AEG-001`..`AEG-051`), and topological DAG orchestration reside in **`Aegis-Sterling`**.

- **Sovereign Brain**: `Aegis-Sterling`
- **Manifest**: `.agents/manifest.json` (Checksum: `2bb176e03b5498e8`)
- **Shared Contracts**: `shared/contracts/akoyaPmsCodec.fp.ts` & `shared/contracts/openapi.json`
- **Canonical Ports**: `ports.manifest.json`
- **AEG-047 (Atomic Typecheck-First Gate)**: Verify DTOs/contracts before writing; run `npm run typecheck` after every single `.ts`/`.tsx` file change; split `*.types.ts` first on `>= 350`-line files; zero `@ts-ignore`/`@ts-nocheck`/unsafe `any`.
- **AEG-051 (3-Tier Need-to-Know & Fail-Closed Allowlist Law)**: Every API endpoint/SSR loader declares `PUBLIC | INTERNAL | CONFIDENTIAL`, emits `X-Data-Classification`, and projects responses through fail-closed `*.fp.ts` allowlist DTOs. React Contexts (`AEG-003`/`AEG-041`) never gate restricted data.
- **AEG-052 (Persistent Shell & Atomic Leaf Re-Render Law)**: Root hierarchy flows `White Caves` → `White Caves HQ` / `AICC-Sanctum` → nested child routes. Keep `ExecutiveTopNavbar`, `ExecutiveVSCodeSidebar`, `ExecutiveAIVSCodeSidebar`, and `VSCodeBreadcrumbs` mounted at parent wildcard routes (`/server-status/*`, `/dashboard/*`) so child navigation never refreshes higher-level shells. Drive TSX views from pure TS (`*.fp.ts` / `*.logic.ts`), keep `useState` local to leaf components, use fine-grained Redux selectors, and wrap leaf views in `React.memo`.
- **AEG-053 (Logic-First Execution Order)**: Always solve `Database (Prisma) -> Pure FP Logic (*.fp.ts) -> Server API -> Frontend Hooks` first. Never spend cycles on UI/View styling until backend and logic gates pass.
- **AEG-054 (12 Locked Departments & Zero-Gap 5-Tier Hierarchy)**: Exactly 12 locked departments (`isLocked = true`) and zero-gap Levels `0–4` (`MANAGING_DIRECTOR` → `DEPARTMENT_DIRECTOR` → `MANAGER` → `ASSISTANT_MANAGER` → `SUPERVISOR`; `child.level === parent.level + 1`, same department for Levels `1–4`).
- **AEG-055 (Lean MongoDB & Google Workspace First Law)**: Keep MongoDB minimal (Auth, Org/12 Depts/13 Floors, public-safe `Property`, `Lead`, `Viewing`, `TenancyContract` summary). Keep Akoya PMS private vault fields in Google Sheets, landlord contacts in Google Contacts, and Tenancy/Ejari/Cheque/Invoice PDFs in Google Drive via pure TS functions.
- **AEG-056 (Zero Inline CSS/Style & Separate Stylesheet Law)**: NEVER use inline `style={{}}` or inline `<style>` in `.tsx` components (`react/forbid-dom-props` = 0 warnings). All styling MUST live in dedicated `.css`/`.scss` files or universal Tailwind/design-token classes, preserving 12-Way single-purpose file separation.
