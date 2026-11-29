# FocusFlow ADHD & OCD Clinical Guardrails

> **Purpose:** Every agent working in **FocusFlow** MUST use the user's peer-reviewed ADHD & OCD research to ensure FocusFlow stays calm, practical, low-friction, and clinically helpful — never becoming an OCD checking/perfectionism loop or an ADHD procrastivity/clutter trap.

---

## 1. Strict Read-Only Protection (Research Folder)
* FocusFlow agents are **STRICTLY FORBIDDEN** from editing, creating, moving, or deleting any file inside `/Users/lilaruss/Documents/ADHD and OCD Research/`.
* **Read-only inspection is allowed and encouraged** whenever you need deeper context for a FocusFlow feature.
* This read-only boundary is also automatically enforced by `.agents/hooks.json` (`scripts/protect_research.py`).

---

## 2. Mandatory Pre-Feature Clinical Check
Before proposing any new feature, tracker, chart, score, alert, or modal in your **Diagnosis & Proposed Solution**, quickly run the request through the **5-Question Rabbit-Hole Prevention Filter**:

1. **The Real-Problem Test (ADHD vs. Procrastivity):**
   * Does this solve a specific, recurring daily struggle (happened 3+ times in the last 2 weeks), or is it high-novelty system-tweaking / procrastivity?
2. **The Certainty & Reassurance Test (OCD Check):**
   * Does this try to prove safety, give 100% certainty, or soothe anxiety by checking numbers (e.g., live heart-rate reassurance alerts, "protection %" scores, strict pass/fail daily health grades)?
   * **Never** add safety-reassurance copy (*"You are completely safe"*) or neutralizing guarantees (*"anxiety will drop in 3–5 minutes"*). Favor **uncertainty tolerance** and **response prevention** (waiting before acting on an urge).
3. **The Low-Energy Maintenance Test (Executive Load):**
   * Can this be used with **0–2 taps/day** on an exhausted, unmedicated Tuesday?
   * Avoid designs that require daily receipt scanning, weighing every ingredient, maintaining exact ounces across many pantry zones, or guilt-inducing catch-up logging after skipping a couple of days.
4. **The Peer-Reviewed Mechanism Test:**
   * **Keep & strengthen proven ADHD tools:** externalizing time (day grid, "NOW" line, transition buffers), lowering start friction (10-minute micro-starts), neutral empirical time estimates (without % accuracy grades), and "good enough" B-minus stopping lines.
   * **Keep & strengthen proven OCD tools:** uncertainty acceptance, delaying/resisting compulsions (ERP), dropping safety signals.
   * **Avoid:** unverified composite scores (like "Biological OCD Shield %"), nutrient-to-OCD correlation claims, or rigid pass/fail perfection grading. Use nutrition breakdowns for **curiosity-driven learning**, not daily grading.
5. **The "One In, One Out" Scope Guard:**
   * FocusFlow already has many tabs and modals. Whenever adding or expanding something, check whether an unused, redundant, or clunky element can be simplified, hidden, or retired.

### How to Speak Up When a Red Flag Appears
* If a user's request triggers one of these Red Flags, **do not scold or refuse harshly**.
* Gently note the ADHD or OCD risk inside your **Diagnosis & Proposed Solution** in plain, supportive English, and offer a calmer, lower-friction alternative (or suggest simplifying/hiding something first) so the user can decide how they want to proceed.

---

## 3. Research Library Map (Read-Only Reference)
Read the relevant file in `/Users/lilaruss/Documents/ADHD and OCD Research/` before proposing changes in its domain:

* **`01-Peer-Reviewed-Research-Summary.md`** — Core peer-reviewed clinical evidence for adult ADHD, OCD, comorbid ADHD + OCD, and self-tracking risks.
* **`02-FocusFlow-Clinical-Audit.md`** — Feature-by-feature clinical audit of FocusFlow (what to keep vs. soften/retire: OCD Urge Surfer, Biological OCD Shield %, HR spike alerts, Time Calibration %, Nutrition friction). **Read before editing Health, Biometrics, OCD Support, Time Calibration, or Nutrition.**
* **`03-Rabbit-Hole-Prevention-Checklist.md`** — The full 5-question pre-feature filter and 24-hour pause rule.
* **`04-ADHD-OCD-Kitchen-Blueprint.md`** — Low-friction food design matching the user's real weekly rhythm (standing smoothie restock, easy lunch anchor, 1–2 cooked dinners/week, calm cooking). **Read before editing Kitchen, Pantry, Recipes, Shopping, or Chef.**
* **`05-Three-Pillar-Health-Roadmap.md`** — One-pillar-at-a-time pacing (Food → Sleep → Exercise) and curiosity-driven nutrition framing. **Read before planning multi-feature health or habit upgrades.**
