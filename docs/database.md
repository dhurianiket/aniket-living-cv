# Database Architecture (Cloud Firestore) — `aniket-living-cv`

Back to [`DEVELOPER_GUIDE.md`](../DEVELOPER_GUIDE.md).

---

## 1. Firebase SDK Topology (`src/lib/firebase.ts`)

- **Project ID:** `aegis-health-app-90697` (configured in `.firebaserc` and runtime `VITE_FIREBASE_PROJECT_ID`).
- **Initialization Guard (`src/lib/firebase.ts:16-20`):** `isFirebaseConfigured` evaluates to `true` only when `VITE_FIREBASE_PROJECT_ID` and `VITE_FIREBASE_API_KEY` are non-empty and `VITE_FIREBASE_API_KEY` does not start with `'YOUR_'`. When unconfigured, all hooks degrade gracefully without throwing runtime exceptions.
- **Initialized Services (`src/lib/firebase.ts:28-30`):**
  - `app = initializeApp(firebaseConfig)`
  - `db = getFirestore(initializedApp)` — actively used by `src/hooks/useFirebase.ts`
  - `auth = getAuth(initializedApp)` — initialized and exported, **not currently invoked** anywhere in `src/` (no anonymous or user login flows exist)
- **Not Configured:** Firebase App Check and the Firebase Analytics JS SDK are **not imported** (despite `VITE_FIREBASE_MEASUREMENT_ID` existing in `firebaseConfig`). Visitor events are logged directly to Firestore `analytics`.

---

## 2. Entity-Relationship & Access Model

All collections sit at the root of Cloud Firestore with **zero subcollections**. Public visitor collections are strictly **write-only (append-only)** so no browser client can enumerate, read, mutate, or delete visitor submissions or telemetry.

```mermaid
erDiagram
    featureFlags {
        string __docId__ PK "flagId"
        boolean enableMiniBrain "dynamic boolean flags"
        boolean enableScan "dynamic boolean flags"
    }

    analytics {
        string __docId__ PK "Auto-ID via addDoc"
        string event "1..80 chars non-empty"
        string userAgent "0..350 chars (client slices 300)"
        timestamp timestamp "MUST equal request.time"
        map metadata "Optional, max 10 keys"
    }

    contacts {
        string __docId__ PK "Auto-ID via addDoc"
        string email "5..200 chars RFC-like regex"
        string message "1..5000 chars non-empty"
        timestamp createdAt "MUST equal request.time"
    }

    scans {
        string __docId__ PK "Auto-ID via addDoc"
        string mode "default | recruiter | founder | creative"
        string scanResult "1..2000 chars JSON string"
        timestamp createdAt "MUST equal request.time"
    }
```

---

## 3. Collection Schemas & Client Access Call Sites

All Firestore access is centralized in `src/hooks/useFirebase.ts`. Errors pass through `handleFirestoreError()` (`useFirebase.ts:20-44`), which logs only `{ error, operationType, path }` (Firebase error code or first 160 chars) with zero PII.

### 3.1 `contacts` (Write-Only)
- **Hook:** `useContact().submitContact(email, message)` (`src/hooks/useFirebase.ts:75-122`)
- **Call Site:** `src/components/ProofContact.tsx:146` (runs in parallel with FormSubmit AJAX via `Promise.allSettled`). Note that `HireMe.tsx` does **not** write directly to Firestore; it dispatches `aniket:select-inquiry` to `ProofContact`.
- **Written Fields:**
  - `email`: `string` — trimmed, validated against `/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/`, 5..200 chars
  - `message`: `string` — trimmed, formatted as `[Topic: <topic>]\nName: <name>\n<body>`, truncated to 5000 chars
  - `createdAt`: `serverTimestamp()` — enforced by `firestore.rules` to equal `request.time`
- **Access:** `create` only. `read`, `update`, `delete` are denied for all clients; readable only via Firebase Console or Admin SDK.

### 3.2 `analytics` (Write-Only)
- **Hook:** `useAnalytics().recordEvent(event, metadata?)` (`src/hooks/useFirebase.ts:47-72`)
- **Call Site:** `src/components/ObsidianMiniBrain.tsx:255` (`recordEvent("open_minibrain")`)
- **Written Fields:**
  - `event`: `string` — 1..80 chars non-empty
  - `userAgent`: `string` — `navigator.userAgent.substring(0, 300)` (rules allow 0..350)
  - `timestamp`: `serverTimestamp()` — enforced to equal `request.time`
  - `metadata` *(optional)*: `map` with at most 10 keys (only included if truthy; omitted in current call site)
- **Access:** `create` only. `read`, `update`, `delete` denied.

### 3.3 `scans` (Write-Only)
- **Hook:** `useScanLog().recordScan(mode, scanResult)` (`src/hooks/useFirebase.ts:150-166`)
- **Call Site:** `src/components/ScanModal.tsx:41` (triggered on modal open)
- **Written Fields:**
  - `mode`: `ViewMode` (`"default" | "recruiter" | "founder" | "creative"`)
  - `scanResult`: `string` — `JSON.stringify(scanData[mode]).substring(0, 2000)`
  - `createdAt`: `serverTimestamp()` — enforced to equal `request.time`
- **Access:** `create` only. `read`, `update`, `delete` denied.

### 3.4 `featureFlags` (Public Read-Only, Currently Unused)
- **Hook:** `useFeatureFlags()` (`src/hooks/useFirebase.ts:125-148`) — executes `getDocs(query(collection(db, 'featureFlags'), limit(1)))` with default fallback `{ enableMiniBrain: true, enableScan: true }`.
- **Call Site:** Defined and exported, **not currently consumed by any component**.
- **Access:** `read: if true`; `write: if false` (managed strictly via Firebase Console / Admin SDK).

---

## 4. Security Rules & Indexes (Auto-Synced)

`firestore.rules` uses `rules_version = '2'` with a mandatory global default-deny catch-all (`match /{document=**} { allow read, write: if false; }`).

<!-- AUTO-SYNC:START:firestore-rules-matrix -->
**Validator Helper Functions (`firestore.rules`):** `hasRequiredFields(data, fields)`, `hasOnlyAllowedFields(data, fields)`, `hasExactFields(data, fields)`, `validStringLength(value, minLen, maxLen)`, `validNonEmptyString(value, minLen, maxLen)`, `isValidEmail(email)`, `isServerTimestamp(ts)`, `isValidOptionalMetadata(data)`, `isValidScanMode(mode)`, `isValidAnalyticsEvent(data)`, `isValidContact(data)`, `isValidScan(data)`

| Firestore Match Path | Access Policy |
| --- | --- |
| `/{document=**}` | `read, write`: `false` |
| `/featureFlags/{flagId}` | `read`: `true` ; `write`: `false` |
| `/analytics/{docId}` | `read`: `false` ; `create`: `isValidAnalyticsEvent(request.resource.data)` ; `update, delete`: `false` |
| `/contacts/{contactId}` | `read`: `false` ; `create`: `isValidContact(request.resource.data)` ; `update, delete`: `false` |
| `/scans/{scanId}` | `read`: `false` ; `create`: `isValidScan(request.resource.data)` ; `update, delete`: `false` |

**Composite Indexes (`firestore.indexes.json`):** 0 composite index(es), 0 field override(s).
<!-- AUTO-SYNC:END:firestore-rules-matrix -->

### Rule Invariants Checklist
- Every append-only collection enforces exact/allowlisted field keys (`hasExactFields` / `hasRequiredFields` + `hasOnlyAllowedFields`) to block arbitrary schema injection.
- Every timestamp field requires `ts is timestamp && ts == request.time`, blocking backdated/forged timestamps.
- No PII (`contacts`) or telemetry (`analytics`, `scans`) can ever be read, updated, or deleted from the client SDK.
- **Note on `analytics.metadata`:** `firestore.rules` limits `metadata` to `<= 10` keys, but does not constrain individual map value types or sizes beyond Firestore's 1 MiB document limit.
