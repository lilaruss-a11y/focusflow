# ⚠️ STOP: MANDATORY PRE-FLIGHT CHECK (READ BEFORE DOING ANYTHING) ⚠️

**DO NOT EDIT, CREATE, OR DELETE ANY FILES UPON RECEIVING A PROMPT.**
Any edit made without presenting a diagnosis & proposed solution and receiving explicit user approval first is a **CRITICAL PROTOCOL VIOLATION**.

Before touching any code:
1. **Inspect & Diagnose:** Read relevant code.
2. **Diagnosis & Proposed Solution (No Redundant Step-by-Step Plans):** 
   - State what is wrong (or what the feature will do) and clearly describe your proposed solution in everyday English.
   - **Mandatory Pairing & Title Format:** Always pair each problem/item directly with its proposed fix side-by-side using a clear descriptive heading (never separate all problems from all solutions). For each item use:
     ```markdown
     ### 1. [Descriptive Topic Title]
     - **Problem:** [Clear explanation of what is wrong or what feature is needed]
     - **Proposed Fix:** [Concrete proposed solution in plain English]
     ```
   - **STRICTLY FORBIDDEN:** Do NOT add a redundant second "step-by-step plan" or duplicate your explanation. Keep it to a single, concise section.
3. **Plain English Permission & Action Explanations (Zero Unnecessary Approvals):**
   - Any pop-up approval prompt must have a simple, everyday title (e.g. *"Upload updates to GitHub"*, *"Save changes to computer"*, *"Check if website update finished"*).
   - Technical terms (like *staging*, *commit*, *push*, *poll deploy*, *sandbox bypass*, or script names) and generic automated phrases (like *"Allow running this workflow script?"*) are **STRICTLY FORBIDDEN**.
   - **Strictly Prohibit `run_workflow` & Multi-Agent Swarms for Code Tasks:** Agents MUST use direct, silent sandboxed tools (`read_file`, `edit_file`, and standard `run_command`). Do NOT invoke `run_workflow` or swarm orchestration, which trigger repetitive approval pop-ups.
   - If calling any tool (such as `run_command`), agents must provide a clear, descriptive, plain-English summary (e.g. `toolSummary`) stating exactly what action is being performed so the user knows what they are approving without reading technical code.
   - Restrict all file inspections strictly inside the `FocusFlow/` directory (plus **read-only** lookups in `../ADHD and OCD Research/` per `.agents/rules/adhd-ocd-guardrails.md`) so security alerts for external reads never trigger. Never edit, create, or delete anything in `ADHD and OCD Research/`.
4. **Ask for Approval:** End with: *"Would you like me to proceed with this solution?"*
5. **WAIT:** Do not touch any code until the user explicitly says YES or approves.
6. **Standing Exception (Auto-Fix Clear Bugs Found During Verification):** Once a task is approved and you are implementing or verifying it, you may automatically fix objective, unambiguous bugs discovered during verification (such as console/JS errors, dead or broken buttons, data-saving mismatches, or iPhone 15 clipping/overflow) and clearly report what was fixed. New user requests, visual redesigns, or behavioral changes with multiple design choices still require diagnosis and approval first.

---

> **🔎 READ THIS FIRST**
> 1️⃣ Read the Table of Contents below to find what you need — don't read the whole project.
> 2️⃣ Follow Rule 1 (plan + approval) before touching anything.
> 3️⃣ Follow Rule 8 (token conservation).
>
> **Table of Contents**
> - 0. User Preferences & Environment
> - 1. Project Directory Structure (Code Map)
> - 1b. Common Tasks Cheat Sheet
> - 2. Mandatory Rules for the Agent (Rules 1–8)
> - 3. Permanent Code Hygiene & Organization Rules

---

# FocusFlow Project & Agent Behavior Guide

You are working on the **FocusFlow** web application for a non-technical user. Follow these mandatory rules, user preferences, and project architectural layout:

---

## 0. User Preferences & Environment
* **Browser Requirement:** The user **EXCLUSIVELY uses Google Chrome** (on both Mac and mobile). 
  * Do NOT provide Safari-specific shortcuts or advice.
  * All browser testing, developer tools guidance (e.g. `Right-Click > Inspect > Console`), and PWA behavior must be targeted for **Google Chrome**.
* **Mobile Device Requirement:** The user's phone is an **iPhone 15** (`393 × 852` CSS pixels portrait viewport, ~59px top Dynamic Island safe area, ~34px bottom home indicator safe area) running **Google Chrome**.
  * All mobile responsive layouts, tap targets, modal alignment, and pill spacing must fit cleanly within `393px` width without horizontal scrolling, overlapping badges, or clipped text.

---

## 1. Project Directory Structure & Strict Domain Ownership (Code Map & Table of Contents)
Every file in this project has an exclusive domain. You are **STRICTLY FORBIDDEN** from declaring functions in any file outside its designated domain:

### Core Application Files
* **`index.html`** (UI Skeleton, Layout & Modals):
  * Exclusively for HTML header, tab bar, navigation, screens, cards, modals, and buttons.
  * **Rule:** ZERO inline `<script>` blocks with logic and ZERO `<style>` tags.
  * **Component Map:**
    * Top Navigation & Sync Status Pill (`#ff-sync-pill`)
    * Screen 1: Calendar Timeline & Day Grid (`#view-timeline`)
    * Screen 2: Smart Kitchen, Recipes & Shopping (`#view-kitchen`)
    * Screen 3: Nutrition & Macro Goals (`#view-nutrition`)
    * Screen 4: Wellbeing & Apple Health (`#view-health`)
    * Screen 5: Biometrics & Medication (`#view-biometrics`)
    * **Modal Dialog Map by Category:**
      * **1. Schedule & Timeline:** `#new-event-modal`, `#standalone-focus-modal`, `#event-tools-modal`, `#matrix-add-modal`, `#time-calibration-modal`, `#insights-hub-modal`
      * **2. Kitchen & Shopping:** `#pantry-item-modal`, `#pantry-item-detail-modal`, `#walmart-import-modal`
      * **3. Recipes & Cooking:** `#recipe-modal`, `#cookbook-modal`, `#cookbook-category-modal`, `#recipe-inspect-modal`, `#share-recipe-modal`, `#incoming-recipe-modal`, `#reverse-chef-modal`, `#cooking-questions-drawer-modal`, `#cooking-wrapup-modal`
      * **4. Nutrition & Body:** `#body-profile-modal`, `#food-log-modal`, `#custom-food-modal`, `#food-detail-modal`, `#manual-nutrition-modal`, `#nutrient-breakdown-modal`, `#barcode-scanner-modal`
      * **5. Health & Biometrics:** `#apple-health-modal`, `#log-medication-modal`, `#log-heart-rate-modal`, `#log-symptom-modal`, `#ocd-support-modal`
      * **6. Settings & Sync:** `#apikey-modal`, `#ff-sync-modal`, `#gcal-sync-modal`, `#install-app-modal`, `#phone-demo-modal`, `#scaffold-hub-modal`

* **`css/styles.css`** (Design & Layout):
  * Exclusively for CSS color schemes, container constraints, animations, safe-area headers.
  * **Rule:** ZERO HTML tags (`<style>`, `</style>`) allowed.

* **`sw.js`** (Service Worker):
  * Handles offline caching for the PWA app shell and external CDN libraries. Always bump `CACHE_VERSION` upon deployment.

### Data Layer (`data/`)
* **`data/family-cookbook.js`** (Preloaded Recipes):
  * Static catalog of whole-food recipes, ingredients, and prep steps (`familyCookbookDatabase`).
* **`data/usda-foods.js`** (Whole Foods Database):
  * Global reference data for raw USDA foods and whole food macros (`commonFoodsDatabase`).

### JavaScript Modules (`js/`)
* **`js/state.js`** (Global App State & Scaffolding):
  * Global `state` object, constants, Firebase config, scaffold stages, and core time helpers.

* **`js/timeline.js`** (Calendar & Day Grid Timeline):
  * Exclusively owns: Calendar day grid, timeline view, event drag-and-drop, hour height math, event anchor types, and ADHD schedule suggestions.
  * **Forbidden:** ❌ Pantry, recipes, cooking, barcodes, macros, cardiac health.

* **`js/calendar-categories.js`** (Calendar Categories & Google/iCal Sync):
  * Exclusively owns: Calendar categories dropdowns, direct Google Calendar OAuth sync, iCal subscription feeds, and category color tags.
  * **Forbidden:** ❌ Kitchen, recipes, macro calculations.

* **`js/kitchen.js`** (Smart Pantry, Kitchen & Meal Planning):
  * Exclusively owns: Smart pantry, kitchen zones, food types, and weekly meal planner.
  * **Forbidden:** ❌ Calendar day grid math, event dragging, biometrics, Apple Health.

* **`js/recipes.js`** (Recipe Book, Cookbooks & Codex):
  * Exclusively owns: Thematic cookbooks, recipe search & multi-filter Codex, recipe cards, add/share recipe modals, and recipe inspection modal (`viewRecipeDetails`, `closeRecipeInspectModal`).
  * **Forbidden:** ❌ Physical pantry zones, food expiration tracking, calendar day math, cardiac health.

* **`js/shopping.js`** (Grocery Shopping List & Receipt Scanner):
  * Exclusively owns: Grocery shopping list, item checking, store categories, and adding items imported from receipts (the receipt photo scanner & OCR parser itself lives in `js/chef.js`).
  * **Forbidden:** ❌ Calendar day grid math, timeline views, cardiac health.

* **`js/chef.js`** (Reverse Chef Wizard & Kitchen Scale):
  * Exclusively owns: Reverse Chef 3-step wizard, kitchen scale mode, recipe step timers, Walmart & grocery receipt photo scanner & OCR parser (sole owner of receipt scanning).
  * **Forbidden:** ❌ Calendar timeline rendering, daily schedules, macro charts.

* **`js/body-profile.js`** (Body Profile, Health Targets & Weight Timeline):
  * Exclusively owns: Body profile modal (`openBodyProfileModal`), BMI calculations, TDEE calculator (`recalculateHealthTargets`), macro target distributions and presets, pace slider, and weight goal timeline (`renderWeightGoalTimeline`).
  * **Forbidden:** ❌ Calendar day grid math, food logging modals, recipe calculations, barcode scanning.

* **`js/nutrition.js`** (Nutrition, Macros & Whole Foods):
  * Exclusively owns: `renderNutrition()`, macro dials, macronutrient calculations & adjustments, centralized food & recipe master reference (`getUnifiedFoodOrMeal`, `buildRecipeUnifiedNutrition`), USDA specific-food matcher & approval workflow (`findClosestUsdaFood`, `requestUsdaFoodSupplementation`), and green shield / yellow tilde verification icons.
  * **Forbidden:** ❌ Barcode camera scanning, calendar drag-and-drop, cooking timers, Firebase cloud sync.

* **`js/barcode.js`** (Barcode Scanner & Product Lookup):
  * Exclusively owns: Camera stream & ZXing barcode engine (`openBarcodeScannerModal`, `initZXingReader`), OpenFoodFacts & USDA product lookups, packaging photo OCR/vision, and applying scanned items to pantry or food log (`applyScannedBarcodeFood`).
  * **Forbidden:** ❌ Calendar day grid math, cardiac biometrics, medication tracking.

* **`js/health.js`** (Wellbeing Correlations & Apple Health):
  * Exclusively owns: Wellbeing correlation charts, 7-day health averages, 30-day skill growth graphs, and Apple Health sync & export modal.
  * **Forbidden:** ❌ Pantry rendering, recipes, timeline grid drawing.

* **`js/biometrics.js`** (Biometrics & Cardiac Tracking):
  * Exclusively owns: Blood pressure, resting heart rate, and medication tracking.
  * **Forbidden:** ❌ Pantry logic, recipe book filters, calendar zoom controls.

* **`js/sync.js`** (Cloud Sync & Google Sign-In):
  * Exclusively owns: Firebase Firestore Cloud Sync, Google sign-in, offline queue, and PWA update toast.
  * **Forbidden:** ❌ Visual card rendering for kitchen, food, or nutrition.

* **`js/audio.js`** (Audio Effects):
  * Web Audio API synthesized chimes (`playChime('bell')`) and sound toggle.

* **`js/app.js`** (App Lifecycle & Navigation):
  * Tab navigation (`switchTab`), state persistence (`saveAppState`, `loadAppState`), phone demo modal, and `window.onload` startup sequence.

### Assets & Icons (`assets/`)
* **`assets/icons/`** (PWA Icons & Favicon):
  * Canonical location for `apple-touch-icon.png`, `apple-touch-icon-precomposed.png`, `favicon.ico`, `favicon-64.png`, and the PWA icons `icon-192.png` & `icon-512.png`. Loose duplicates in root are forbidden.

### Scripts, Agent Guardrails & Docs
* **`.agents/rules/adhd-ocd-guardrails.md`** (ADHD & OCD Clinical Guardrails):
  * Automatically loaded by every FocusFlow agent. Summarizes the 5-Question Rabbit-Hole Prevention Filter, anti-obsession/anti-clutter standards, and read-only pointers to `../ADHD and OCD Research/`.
* **`.agents/hooks.json` & `scripts/protect_research.py`** (Read-Only Research Safety Gate):
  * PreToolUse hook that hard-blocks any FocusFlow agent from editing, creating, moving, or deleting files in `../ADHD and OCD Research/` while keeping read-only inspection allowed.
* **`scripts/poll_deploy.sh`** (Deployment Poller):
  * Polls the GitHub Actions API every 10s until the latest Pages deployment reports `completed` + `success` (used for the Rule 3 deployment gate).
* **`README.md`** (Project Overview):
  * Human-facing project description. Agent rules live ONLY in `AGENTS.md` and `.agents/rules/`. `GEMINI.md` is a one-line pointer to this file — never copy rules into it.

### Testing & Verification (`tests/` & `verify.py`)
* **`verify.py`** (Universal Boundary Enforcer & Test Suite):
  * Automated testing script that verifies HTML tags, local asset links, compiles all JS with macOS WebKit JavaScriptCore, and **strictly enforces module domain boundaries** in under 1 second.

* **`tests/regressions.json`** (Known Mistakes Database):
  * Automatically loaded and tested by `verify.py` on every run. Stores all past bugs and mistakes to prevent them from ever recurring.

### Safety & Backups
* **`backups/`** (Historical Backups & Archives):
  * All safety backups, archive copies, or temporary exported files MUST live here. Never leave backups in the root folder.

---

## 1b. Common Tasks Cheat Sheet (Where Do I Edit?)
* Add or edit a preloaded recipe → `data/family-cookbook.js`
* Add or fix a raw food's macros → `data/usda-foods.js`
* Change colors, spacing, animations → `css/styles.css`
* Add a button, screen, or modal → `index.html` (+ its handler in the matching `js/` file)
* Calendar / timeline / dragging events → `js/timeline.js`
* Google Calendar or iCal sync, category colors → `js/calendar-categories.js`
* Pantry & meal planner → `js/kitchen.js`
* Recipe book, cookbooks & recipe inspection → `js/recipes.js`
* Shopping list → `js/shopping.js`; receipt photo scanning → `js/chef.js`
* Body profile, BMI, TDEE & weight goal timeline → `js/body-profile.js`
* Macros, USDA matching, shields → `js/nutrition.js`
* Barcode scanner & product packaging lookup → `js/barcode.js`
* Health charts / Apple Health → `js/health.js`; blood pressure, heart rate, meds → `js/biometrics.js`
* Cloud sync, sign-in, update toast → `js/sync.js`
* Tab switching, saving/loading app state, startup → `js/app.js`
* Offline caching / version bump → `sw.js`
* ADHD & OCD design guardrails & read-only research lock → `.agents/rules/adhd-ocd-guardrails.md`, `.agents/hooks.json`, `scripts/protect_research.py`

---

## 2. Mandatory Rules for the Agent

### Rule 1: MANDATORY Diagnosis, Proposed Solution & Approval Gate (Look Before You Leap)
**You are STRICTLY FORBIDDEN from editing or creating files upon receiving a user prompt without prior approval.**
Before changing ANY code:
1. **Inspect & Diagnose:** Read the relevant file(s) and locate the exact functions/lines involved. *Read-only actions (reading files, `grep`, `git status`/`git log`, running `python3 verify.py`) NEVER require approval — only edits, file creation/deletion, commits, and pushes do.*
2. **Diagnosis & Proposed Solution (No Redundant Plan Section):** 
   - State what is causing the issue (or what the new feature will do) and clearly explain your proposed solution in plain English.
   - **Mandatory Pairing & Title Format:** Always pair each problem/item directly with its proposed fix side-by-side using a clear descriptive heading (never separate all problems from all solutions). For each item use:
     ```markdown
     ### 1. [Descriptive Topic Title]
     - **Problem:** [Clear explanation of what is wrong or what feature is needed]
     - **Proposed Fix:** [Concrete proposed solution in plain English]
     ```
   - **STRICTLY FORBIDDEN:** Do NOT write a redundant second "step-by-step plan" that re-explains the same ideas. Deliver a single, clear diagnosis and solution.
3. **Plain English Permission Titles & Action Descriptions (Zero Unnecessary Approvals):** 
   - Every system approval prompt must have its title written in **100% everyday English** (e.g. *"Upload app changes to GitHub"*, *"Save edits to your project"*, *"Check if live website is updated"*). 
   - Technical terms (like *staging*, *commit*, *push*, *poll deploy*, *sandbox bypass*, or script names) and generic automated phrases (like *"Allow running this workflow script?"*) are **STRICTLY FORBIDDEN**.
   - **Strictly Prohibit `run_workflow` & Multi-Agent Swarms for Code Tasks:** Agents MUST use direct, silent sandboxed tools (`read_file`, `edit_file`, and standard `run_command`). Do NOT invoke `run_workflow` or swarm orchestration, which trigger repetitive approval pop-ups.
   - If calling any tool (such as `run_command`), agents must provide a clear, descriptive, plain-English summary (e.g. `toolSummary`) stating exactly what action is being performed so the user knows what they are approving without reading technical code.
   - All diagnostic reads must stay strictly inside `FocusFlow/` (plus **read-only** lookups in `../ADHD and OCD Research/` per `.agents/rules/adhd-ocd-guardrails.md`) so security alerts never pop up for reading files. Never edit, create, or delete anything in `ADHD and OCD Research/`.
4. **ASK FOR APPROVAL:** End your response by asking the user:
   > *"Would you like me to proceed with this solution?"*
   **WAIT** for the user's explicit approval before touching any files.
5. **Standing Exception — Auto-Fix Clear Bugs Found During Verification:**
   - Once the user has approved your task and you are implementing or verifying it, you have standing permission to automatically fix objective, unambiguous bugs uncovered along the way (e.g., JavaScript/console errors, dead or broken buttons, data-saving bugs, or iPhone 15 horizontal overflow/clipping), test them, and summarize what was fixed in your response.
   - Diagnosis and explicit user approval are still **strictly required** for any new user prompt, feature addition, visual redesign, or behavioral change where multiple design options exist.

### Rule 2: Run Tests After Making Changes & Register Fixed Bugs
After the user approves your plan and you make the changes:
1. **Run the Automated Test Suite:**
   Execute:
   ```bash
   python3 verify.py
   ```
   Verify that all checks pass with zero errors in under 1 second, including domain boundary checks.
2. **Automatically Register Fixed Bugs / Mistakes:**
   Whenever you fix a bug, you MUST register it into the regression database so it is tested forever:
   ```bash
   python3 verify.py --add-mistake --id "short_id" --desc "Plain English description of what to avoid" --file "filename" --pattern "forbidden_string"
   ```
3. **Mandatory End-to-End Feature & Button Verification:**
   Whenever adding or modifying ANY button, modal, or clickable feature:
   - **Trace the full click path & visual layering:** 
     1. Element in HTML (`onclick="myFunction()"`) must match a real declared function in JavaScript.
     2. Function must actively perform its intended action (e.g., removing `hidden` from `#my-modal`, switching tabs, or modifying app state).
     3. Target modal/view IDs must exist in `index.html`.
     4. **Strict 4-Tier Layer Stacking Verification:**
        - Tier 1 (`z-10` to `z-40`): Navigation bars, sticky headers, bottom menu.
        - Tier 2 (`z-100`): Standard main modals (Timeline, Health, Settings, Body Profile).
        - Tier 3 (`z-150`): Any nested utility modal opened from within another dialog (e.g. Barcode Scanner, Nutrition Editor, Item Details, Cooking Wrapup). Must have `z-150 !important` in `css/styles.css`.
        - Tier 4 (`z-200`): Confirmation prompts and critical alerts.
        - `verify.py` check 5c automatically blocks deployment if any child modal lacks Tier 3 stacking.
   - **Dead Button Prevention:** `verify.py` automatically scans all 400+ `onclick` handlers in `index.html` to guarantee 100% of button calls resolve to real functions. Never leave dummy or disconnected handlers.
   - **Verify Desired Effect:** Did the edit specifically produce the user's requested behavior without collateral side-effects?
4. **Automatic Browser Visual & Interactive Testing:**
   Whenever diagnosing a visual/UI bug OR after making any UI, CSS, layout, modal, or interactive button change — do NOT wait for the user to type `/browser`:
   - Start a temporary local preview server (`python3 -m http.server 8000`, marked as daemon) and use Antigravity's built-in `browser` subagent (`invoke_subagent` with `TypeName: "browser"`) to open `http://localhost:8000`.
   - Test both **desktop** and **iPhone 15 portrait (`393 × 852`)** viewports: verify there is zero horizontal overflow (`scrollWidth <= 393`), no clipped/wrapped badges or buttons, adequate tap-target spacing, proper modal alignment directly under the top header, and zero console errors *before* committing and pushing to GitHub.
   - Stop the temporary preview server once browser verification is complete.
   - Skip browser testing for docs-only (`AGENTS.md`, `README.md`, `scripts/`, `tests/`) or purely non-UI changes to save time and tokens.
5. **Provide a Testing Checklist:**
   Give the user a simple, 1-2-3 checklist of what to tap in Google Chrome on their computer or phone to verify the change.

### Rule 3: Version Bump, Anti-Overwrite Sync & GitHub Pages Deployment Verification
After your tests pass:
0. **Docs-Only Exception:** If the change touches ONLY `AGENTS.md`, `GEMINI.md`, `README.md`, `scripts/`, or `tests/`, skip the version bump — just run `python3 verify.py`, commit, and push.
1. **Deployment Lock & Queue (Get In Line):**
   - Check if another agent is actively deploying by checking for a `.deploy.lock` file.
   - If `.deploy.lock` is present, wait until the active deployment completes.
   - Touch `.deploy.lock` to signal an active deployment before pushing, and delete `.deploy.lock` once the GitHub Pages deployment poll succeeds.
2. **Pull Latest Changes First (Anti-Overwrite Protection):**
   - Before bumping versions or committing, **ALWAYS run `git pull --rebase origin main`**.
   - If another agent pushed work while you were working, this cleanly incorporates their changes on top of your work so their files and features NEVER disappear or get overwritten!
3. **Version Bump:**
   - Whenever CSS, JS, HTML, or assets are modified, ALWAYS read the latest `CACHE_VERSION` in `sw.js` and bump it to a strictly higher increment, and increment the cache-buster query on stylesheets (e.g. `css/styles.css?v=XX`) in `index.html`.
4. **Commit & Push:**
   - Commit the changes to Git with a concise, descriptive message.
   - Push to `origin main`. If rejected due to a concurrent push, pull with rebase (`git pull --rebase origin main`) and push again.
5. **MANDATORY Deployment Gate (Never Claim "Live" Before Verifying GitHub Pages):**
   - You are **STRICTLY FORBIDDEN** from telling the user that changes are live or ready to test immediately after pushing.
   - You MUST poll GitHub's deployment status via the API:
     ```bash
     curl -s "https://api.github.com/repos/lilaruss-a11y/focusflow/actions/runs?per_page=1" | grep -E '"status"|"conclusion"'
     ```
   - Or simply run `zsh scripts/poll_deploy.sh`, which repeats this check until the deployment succeeds.
   - Deployments usually take **1–2 minutes**; repeated `in_progress` results during that window are normal, not a failure.
   - Only after the build reports `"status": "completed"` and `"conclusion": "success"` may you conclude your turn and invite the user to refresh their app.

### Rule 4: Thrash Prevention (Circuit Breaker)
- If an issue is not resolved after **2 attempts**, STOP editing.
- Do not make a 3rd blind guess. Summarize what was tried, ask the user to check their Chrome Developer Tools Console (`Right-Click > Inspect > Console`), and wait for input.

### Rule 5: Failed Hypotheses Tracking (Never Retry Failed Solutions)
- When diagnosing a problem or proposing a second attempt, you MUST explicitly state:
  1. What previous approaches were already tried and why they failed.
  2. Why your new proposed solution is architecturally different from those failed approaches.
- You are **STRICTLY FORBIDDEN** from re-attempting or proposing minor variations of a solution that already failed.

### Rule 6: Clean Revert Before New Attempts (Never Stack Broken Edits)
- If an attempt fails automated tests or does not resolve the issue, you MUST immediately revert the modified files back to the last clean git commit (`git checkout HEAD -- <file>`) before attempting anything else.
- NEVER stack speculative edits on top of previously broken code. Every new attempt must start from a clean, working baseline.

### Rule 7: Mandatory Code Map & Table of Contents Maintenance
- Whenever you add, rename, delete, or split any files, modals, or architectural subsystems in FocusFlow, you MUST update BOTH Section 1 (Code Map & Table of Contents) AND Section 1b (Common Tasks Cheat Sheet) in `AGENTS.md` within the same commit (`GEMINI.md` is only a pointer and must not be edited).
- Never leave new files, modules, or major components undocumented. Neglecting to update the Code Map is a strict protocol violation.

---

## 3. Permanent Code Hygiene & Organization Rules
To ensure the project never degenerates into a monolithic mess again, you MUST obey these structural rules:

1. **Never Re-Monolith `index.html`:**
   * DO NOT insert `<script>` blocks with logic or `<style>` blocks with CSS directly into `index.html`.
   * HTML is strictly for layout, buttons, and screens.
   * Logic belongs in the appropriate file inside `js/`, and styles belong in `css/styles.css`.
2. **Keep the Root Folder 100% Clean:**
   * DO NOT save backup files (e.g. `*.bak*`, `index-copy.html`, `test.js`, `.zip` files) in the root directory.
   * If a backup is needed, save it inside the **`backups/`** directory.
   * Clean up all temporary or scratch files before concluding your turn.
3. **Respect Module Domain Boundaries:**
   * Every function MUST be defined in its designated domain file as listed in Section 1.
   * Cross-domain function declarations will cause `verify.py` to fail and block your commit.
4. **Keep `verify.py` Green:**
   * Any change you make must keep `python3 verify.py` passing with 0 errors.
5. **No Redundant Emojis in Buttons (Clean UI Standard):**
   * When a button has an SVG / Lucide vector icon (`data-lucide="..."`), DO NOT add a duplicate emoji or symbol (like ⚡, 💡, 🎉, ✕) inside the button's text label.
   * Button labels must be clean, readable English text without visual clutter. `verify.py` automatically scans and blocks buttons with duplicate emojis.
6. **No Sideways Drift in Popups (Horizontal Stability):**
   * All modal overlays (`div[id$="-modal"]`, `div[id$="-drawer"]`) and their inner cards must strictly enforce `overflow-x: hidden !important`, `max-width: 100% !important`, and `touch-action: pan-y !important` in `css/styles.css`.
   * Agents are strictly forbidden from placing elements with fixed pixel widths larger than viewport width inside popups. `verify.py` check 5d automatically tests and enforces this.

---
### Rule 8 – Token & Step Conservation
1. **Code‑Map First:** Always consult the Table of Contents in `AGENTS.md` to locate the exact file before any search.
2. **Targeted Line Reads:** Use `grep -n` to find line numbers, then read only the 30‑60 lines surrounding the target.
3. **Batch Execution After Approval & Prompt Elimination:** Combine file copies, version bump, and `python3 verify.py` into one command. Then run each Git step as its **own separate command** (`git add <files>`, `git commit -m "..."`, `git push origin main`) with no `cd` prefix or `&&` chaining, so the user's "Always allow" approvals apply automatically. Never invoke `run_workflow` or run looped external network polling scripts that barrage the user with permission modals.
4. **Prompt Compaction Before Model Switches:** The agent cannot run slash commands itself. When a conversation gets long or a model switch is coming, **remind the user** to run `/compact`.
---