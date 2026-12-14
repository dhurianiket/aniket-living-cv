# Frontend & System Architecture — `aniket-living-cv`

Back to [`DEVELOPER_GUIDE.md`](../DEVELOPER_GUIDE.md).

---

## 1. Runtime Stack & Build Pipeline

- **Framework & Build:** React 19 (`react`, `react-dom`), TypeScript (`~5.8.2`), Vite 6 (`vite.config.ts`), Tailwind CSS v4 (`@tailwindcss/vite`).
- **Entry Chain:** `index.html` loads Google Fonts (`Inter`, `JetBrains Mono`, `Space Grotesk`), declares Open Graph / Twitter metadata for `https://aniket.aegishealthai.co.in`, and executes `/src/main.tsx`.
- **TypeScript Configuration (`tsconfig.json`):** `target: "ES2022"`, `module: "ESNext"`, `moduleResolution: "bundler"`, `jsx: "react-jsx"`, path alias `@/* -> ./*`, excludes `["workers", "dist", "node_modules"]`. Note that root `tsconfig.json` does **not** set `"strict": true` (whereas `workers/aniket-cv-edge/tsconfig.json` enables `"strict": true`).
- **Vite Code-Splitting (`vite.config.ts:19-24`):**
  - `vendor-react`: `react`, `react-dom`
  - `vendor-firebase`: `firebase/app`, `firebase/firestore`, `firebase/auth`
  - `vendor-ui`: `lucide-react`, `motion`, `motion/react`
  - `vendor-3d`: `three`
- **Dev API Proxy (`vite.config.ts:32-38`):** Proxies `/api` to `process.env.LOCAL_WORKER_URL || 'http://127.0.0.1:8787'` with `changeOrigin: true`. No secrets are injected via Vite `define`.

---

## 2. Component Hierarchy & Lazy-Loading Topology

```mermaid
flowchart TD
    Main["src/main.tsx (StrictMode)"] --> App["src/App.tsx"]
    App --> Provider["AppStateProvider (src/AppStateContext.tsx)"]
    Provider --> Content["AppContent"]

    subgraph Eager["Eagerly Loaded Shell"]
        Rail["ScrollProgressRail"]
        Header["Header (Nav, Mode Switcher, Cmd+K, Motion Toggle)"]
        Cmd["CommandPalette (native dialog closedby=any)"]
        Hero["Hero (#hero, Portrait / 3D Core toggle)"]
    end

    subgraph LazyOverlays["Lazy Overlays (Suspense fallback=null)"]
        Particles["BackgroundParticles (2D Canvas)"]
        Scan["ScanModal (Firestore scans logger)"]
        CaseStudy["CaseStudyModal (aegis / deoyani / anamika)"]
        Brain["ObsidianMiniBrain (AI Terminal + Local Commands)"]
        Ticker["AchievementTicker (Scroll-revealed Marquee)"]
    end

    subgraph LazySections["Lazy Main Sections (Suspense min-h-420px)"]
        Skills["SkillConstellation (#skills)"]
        About["About (#about)"]
        Milestones["FounderMilestones (#milestones)"]
        Exp["ExperienceTimeline (#experience)"]
        Certs["Certifications (#certifications)"]
        Projects["FeaturedProjects (#projects + ProjectMiniSandbox)"]
        Writing["SelectedWriting (#survival-guide)"]
        Hire["HireMe (#hire)"]
        Contact["ProofContact (#contact)"]
    end

    Content --> Eager
    Content --> LazyOverlays
    Content --> LazySections
    Hero -. "lazy" .-> HeroBg3D["HeroBackdrop3D (Three.js)"]
    Hero -. "lazy on Core tab" .-> HeroCore3D["HeroCanvas3D (Three.js)"]
    Skills -. "lazy when WebGL+motion" .-> Galaxy3D["SkillGalaxyCanvas (Three.js)"]
```

### Section Ordering (`src/App.tsx:44-62`)
1. `#hero` — `Hero` (eager)
2. `#skills` — `SkillConstellation` (lazy)
3. `#about` — `About` (lazy)
4. `#milestones` — `FounderMilestones` (lazy)
5. `#experience` — `ExperienceTimeline` (lazy)
6. `#certifications` — `Certifications` (lazy)
7. `#projects` — `FeaturedProjects` + `ProjectMiniSandbox` (lazy)
8. `#survival-guide` — `SelectedWriting` (lazy)
9. `#hire` — `HireMe` (lazy)
10. `#contact` — `ProofContact` (lazy)
11. Floating `AchievementTicker` (lazy) + inline `<footer>` (`App.tsx:64-135`).

---

## 3. State Management, Modals & Event Bus

### `AppStateContext` (`src/AppStateContext.tsx:1-82`)
| State Key | Type | Default | Responsibilities |
| --- | --- | --- | --- |
| `mode` | `"default" \| "recruiter" \| "founder" \| "creative"` | `"default"` | Reorders `FeaturedProjects` and `HireMe` cards via `.toSorted()`, adjusts `HeroBackdrop3D` palette, and shapes `ScanModal` payloads |
| `isScanModalOpen` | `boolean` | `false` | Controls `ScanModal` visibility |
| `isCaseStudyOpen` | `boolean` | `false` | Controls `CaseStudyModal` visibility |
| `caseStudyTopic` | `"aegis" \| "deoyani" \| "anamika"` | `"deoyani"` | Active blueprint/playbook topic inside `CaseStudyModal` |
| `isMiniBrainOpen` | `boolean` | `false` | Controls `ObsidianMiniBrain` terminal modal |
| `isCommandPaletteOpen` | `boolean` | `false` | Controls `CommandPalette`; globally toggled by `Cmd+K` / `Ctrl+K` listener (`AppStateContext.tsx:43-52`) |
| `reduceMotion` | `boolean` | OS `prefers-reduced-motion: reduce` | Synced with `matchMedia` change events; disables 3D canvases and scan timers |

### Custom DOM Event Bus
- **`aniket:select-inquiry`**: Dispatched by `HireMe.tsx:105` with `{ detail: { topic } }` when a visitor clicks a project engagement card. Consumed by `ProofContact.tsx:59-71`, which pre-selects the inquiry topic and focuses the email input after 350ms.

### Modal Architecture Summary
- **`CommandPalette`** (`src/components/CommandPalette.tsx`): Uses native `<dialog closedby="any">` via `showModal()` with Escape/backdrop-click fallback and 18 searchable commands across 4 groups (`Actions`, `Projects & Blueprints`, `Sections`, `Persona Modes`).
- **`ObsidianMiniBrain`** (`src/components/ObsidianMiniBrain.tsx`): Lifted outside `<main>` paint containment (`App.tsx:41`) with solid opaque surfaces, locked body/html scroll while open, 22 instant client-side keyword/phrase commands, `/api/health` readiness probe, and safe Markdown renderer (`isSafeHref()` URL whitelist, zero `dangerouslySetInnerHTML`).
- **`CaseStudyModal`** (`src/components/CaseStudyModal.tsx`): Renders `product` blueprint and interactive `playbook` pipeline topology simulator for `aegis`, `deoyani`, and `anamika`.
- **`ScanModal`** (`src/components/ScanModal.tsx`): Runs a 2000ms (0ms under `reduceMotion`) persona-tailored scan animation and persists the payload to Firestore `scans`.
- **DEV-Only Firebase Config HUD** (`Header.tsx:273-325`): Displayed strictly when `import.meta.env.DEV && !configStatus.isConfigured`.

---

## 4. 3D WebGL Pipeline & Graceful Degradation

All 3D components share a single capability and lifecycle helper in `src/lib/webgl.ts`:

```mermaid
flowchart LR
    Mount["Component Mount"] --> MotionCheck{"reduceMotion == true?"}
    MotionCheck -- "Yes" --> Fallback["Static CSS / 2D Grid Fallback (Zero WebGL)"]
    MotionCheck -- "No" --> Probe["hasWebGLSupport() (failIfMajorPerformanceCaveat: true)"]
    Probe -- "Unsupported / Software" --> Fallback
    Probe -- "Hardware WebGL OK" --> LazyThree["Lazy-load Three.js Scene (vendor-3d chunk)"]
    LazyThree --> VisGate["subscribeRenderVisibility() (document.hidden + content-visibility / IntersectionObserver)"]
    VisGate -- "Visible" --> RAF["Run requestAnimationFrame Loop (DPR capped 1.5-2.0)"]
    VisGate -- "Hidden / Offscreen" --> Pause["Cancel rAF (0% GPU idle)"]
    RAF --> Unmount["Unmount -> Dispose Geometries, Materials, Renderer"]
```

| Visual Module | Technology | DPR Cap | Lifecycle / Fallback |
| --- | --- | --- | --- |
| `HeroBackdrop3D` | Three.js wireframe plane (42×26) + 58 neural nodes + `FogExp2` | `1.75` | Pauses via `subscribeRenderVisibility`; falls back to radial CSS gradient |
| `HeroCanvas3D` | Three.js `TorusKnotGeometry` + `OctahedronGeometry` + dual gyro rings + 220-star halo + pointer inertia | `2.0` | Mounted **only** when user selects "3D Core" tab (`showcaseView === "core"`); static CSS emblem fallback |
| `SkillGalaxyCanvas` | Three.js 9-node Fibonacci sphere + raycaster + traveling synapse pulses + 9 direct-DOM-projected button markers (0 React re-renders/frame) | `2.0` | `SkillConstellation` defaults to `"grid"` when `!hasWebGLSupport()` and hides 3D toggle under `reduceMotion` |
| `BackgroundParticles` | HTML5 2D `<canvas>` starfield (54 desktop / 30 mobile / 26 static reduced-motion) | `1.5` | Pauses on `document.hidden` |

---

## 5. Styling, Domain Data & Static Assets

- **Tailwind CSS v4 (`src/index.css`):** Defines `@theme` palette tokens (`brand-black: #050510`, `brand-cyan: #00f0ff`, `brand-violet: #8a2be2`, `brand-green: #00ff66`, `brand-amber: #ffbf00`), progressive `oklab`/`oklch` gradients, `.glass-panel` (backdrop blur applied only `>= 768px` for mobile performance), `.canvas-visibility-gate` (`content-visibility: auto; contain-intrinsic-size: auto 440px`), CSS Scroll-Driven Animation hairline, and `:focus-visible` outlines.
  - *Known CSS Token Note:* `ObsidianMiniBrain.tsx` references `brand-gold` utilities, which are not declared in `@theme` inside `src/index.css` (other components use arbitrary `[#D4AF37]`).
- **Domain Data (`src/data.tsx`):** Single client source for `skillsData` (9 skills), `experienceData` (5 roles), `projectsData` (6 projects), `assistantPrompts` (11 quick chips), and `certificationsData` (8 certifications).
- **Public Assets (`public/`):**
  - `Aniket_Dhuri_Executive_Resume.pdf` (1.45 MB; 1-hour cache with `must-revalidate`)
  - `resume.html` (2-page A4 printable HTML source with inline base64 portrait; zero `<script>` tags; scanned by `check-client-env.mjs`)
  - `aniket-portrait.jpg` (608 KB; rendered in `Header`, `Hero`, `About`)
  - `favicon.svg` & `robots.txt`
  - `assets/aistudio/image_47f2a667.png` (present in `public/`, currently unreferenced in `src/`)

---

## 6. Auto-Synced Source, Dependency & Script Inventory

### Source Module Inventory
<!-- AUTO-SYNC:START:component-inventory -->
| Module Path | Lines | Exported Symbols |
| --- | --- | --- |
| `src/components/About.tsx` | 216 | `About` |
| `src/components/AchievementTicker.tsx` | 54 | `AchievementTicker` |
| `src/components/BackgroundParticles.tsx` | 140 | `BackgroundParticles` |
| `src/components/CaseStudyModal.tsx` | 1292 | `CaseStudyModal` |
| `src/components/Certifications.tsx` | 96 | `Certifications` |
| `src/components/CommandPalette.tsx` | 421 | `CommandPalette` |
| `src/components/ExperienceTimeline.tsx` | 162 | `ExperienceTimeline` |
| `src/components/FeaturedProjects.tsx` | 277 | `FeaturedProjects` |
| `src/components/FounderMilestones.tsx` | 158 | `FounderMilestones` |
| `src/components/Header.tsx` | 328 | `Header` |
| `src/components/Hero.tsx` | 501 | `Hero` |
| `src/components/HeroBackdrop3D.tsx` | 249 | `HeroBackdrop3D` |
| `src/components/HeroCanvas3D.tsx` | 355 | `HeroCanvas3D` |
| `src/components/HireMe.tsx` | 231 | `HireMe` |
| `src/components/ObsidianMiniBrain.tsx` | 1040 | `ObsidianMiniBrain` |
| `src/components/ProjectMiniSandbox.tsx` | 404 | `ProjectMiniSandbox` |
| `src/components/ProofContact.tsx` | 689 | `ProofContact` |
| `src/components/ScanModal.tsx` | 186 | `ScanModal` |
| `src/components/ScrollProgressRail.tsx` | 56 | `ScrollProgressRail` |
| `src/components/SelectedWriting.tsx` | 716 | `SelectedWriting` |
| `src/components/SkillConstellation.tsx` | 459 | `SkillConstellation` |
| `src/components/SkillGalaxyCanvas.tsx` | 634 | `SkillGalaxyCanvas` |
| `src/components/SkillVisuals.tsx` | 315 | `SkillVisual` |
| `src/components/SpotlightCard.tsx` | 97 | `SpotlightAccent`, `SpotlightCard` |
| `src/components/TechIcon.tsx` | 158 | `TechIcon`, `SkillNodeIcon`, `BrandProjectIcon` |
| `src/hooks/useFirebase.ts` | 167 | `OperationType`, `FirestoreErrorInfo`, `handleFirestoreError`, `useAnalytics`, `useContact`, +2 more |
| `src/lib/firebase.ts` | 50 | `isFirebaseConfigured`, `app`, `db`, `auth`, `getFirebaseConfigStatus` |
| `src/lib/webgl.ts` | 81 | `hasWebGLSupport`, `subscribeRenderVisibility` |
| `src/services/geminiService.ts` | 304 | `ChatMessage`, `MiniBrainResponse`, `EdgeHealthStatus`, `checkEdgeAiStatus`, `resolveGroundedLocalAnswer`, +1 more |
<!-- AUTO-SYNC:END:component-inventory -->

### Package Scripts
<!-- AUTO-SYNC:START:scripts-table -->
| Package | Script | Command |
| --- | --- | --- |
| Root (`package.json`) | `npm run dev` | `vite --port=3000 --host=0.0.0.0` |
| Root (`package.json`) | `npm run prebuild` | `node scripts/check-client-env.mjs` |
| Root (`package.json`) | `npm run build` | `vite build` |
| Root (`package.json`) | `npm run postbuild` | `node scripts/check-client-env.mjs --dist` |
| Root (`package.json`) | `npm run preview` | `vite preview` |
| Root (`package.json`) | `npm run clean` | `rm -rf dist` |
| Root (`package.json`) | `npm run lint` | `tsc --noEmit` |
| Root (`package.json`) | `npm run check:secrets` | `node scripts/check-client-env.mjs --dist` |
| Root (`package.json`) | `npm run docs:sync` | `node scripts/sync-docs.mjs` |
| Root (`package.json`) | `npm run docs:check` | `node scripts/sync-docs.mjs --check` |
| Edge Worker (`workers/aniket-cv-edge/package.json`) | `npm run dev` | `wrangler dev` |
| Edge Worker (`workers/aniket-cv-edge/package.json`) | `npm run deploy` | `wrangler deploy` |
| Edge Worker (`workers/aniket-cv-edge/package.json`) | `npm run lint` | `tsc --noEmit` |
| Edge Worker (`workers/aniket-cv-edge/package.json`) | `npm run test` | `vitest run` |
<!-- AUTO-SYNC:END:scripts-table -->

### Dependencies
<!-- AUTO-SYNC:START:deps-table -->
| Package | Scope | Dependency | Version Spec |
| --- | --- | --- | --- |
| Root | dependency | `@tailwindcss/vite` | `^4.1.14` |
| Root | dependency | `@vitejs/plugin-react` | `^5.0.4` |
| Root | dependency | `firebase` | `^12.19.0` |
| Root | dependency | `lucide-react` | `^0.546.0` |
| Root | dependency | `motion` | `^12.23.24` |
| Root | dependency | `react` | `^19.0.1` |
| Root | dependency | `react-dom` | `^19.0.1` |
| Root | dependency | `react-icons` | `^5.6.0` |
| Root | dependency | `three` | `^0.187.0` |
| Root | dependency | `vite` | `^6.4.5` |
| Root | devDependency | `@types/node` | `^22.14.0` |
| Root | devDependency | `@types/react` | `^19.3.3` |
| Root | devDependency | `@types/react-dom` | `^19.3.0` |
| Root | devDependency | `@types/three` | `^0.187.0` |
| Root | devDependency | `esbuild` | `^0.28.1` |
| Root | devDependency | `tailwindcss` | `^4.1.14` |
| Root | devDependency | `typescript` | `~5.8.2` |
| Edge Worker | devDependency | `@cloudflare/workers-types` | `^5.20261119.1` |
| Edge Worker | devDependency | `@types/node` | `^22.15.3` |
| Edge Worker | devDependency | `typescript` | `~5.8.3` |
| Edge Worker | devDependency | `vitest` | `^5.1.1` |
| Edge Worker | devDependency | `wrangler` | `^4.166.0` |
<!-- AUTO-SYNC:END:deps-table -->
