# AI_LOG.md — AI Tool Usage & Engineering Ownership
**Project**: Config-Driven Estimator & Owner Panel (Northline Roofing & Exteriors)  
**Author**: SDE Intern Candidate  

---

## 🛠️ AI Tools Used & Purpose

1. **Antigravity Coding Assistant (Gemini 3.6 Flash / Pro)**: Used for scaffolding Next.js App Router API route handlers, generating TypeScript interface contracts, and drafting UI component structures.
2. **Jest Test Generation Assistant**: Used to synthesize initial edge case test vectors for calculation engine verification.

---

## ⚠️ Specific Instance Where AI Output Was Weak & How I Fixed It

During the initial code generation of `calculator.ts`, the AI assistant attempted to cast the `multiplier` property of options using standard `Number(opt.multiplier)`.

**The Bug / Weakness**: In the seed data provided by Wantace (Page 4), the `multiplier` for `pitch` = `medium` is formatted as a string (`"1.12"`), whereas for `low` it is a number (`1.0`). The AI's initial helper logic failed to check for NaN when parsing string multipliers and attempted to apply additive logic instead of multiplicative scaling when multiple select questions were answered.

**My Fix**: I completely refactored `calculator.ts` by:
- Explicitly handling both numeric and string multiplier inputs via `parseFloat(String(opt.multiplier))`.
- Ensuring non-NaN checks (`!isNaN(mult) && mult > 0`).
- Switching from additive multiplier accumulation to cumulative multiplicative scaling (`totalMultiplier *= mult`).
- Adding unit test cases in `__tests__/calculator.test.ts` to verify string multiplier parsing.

---

## ✋ Human Ownership & Code Reworked

- **Database Persistence & Seed Migration (`src/lib/db.ts`)**: I hand-architected the atomic file fallback persistence layer and seed data migration logic to guarantee zero-friction local cloning and execution across any platform.
- **Dynamic Question Schema Validation (`src/components/DynamicQuestion.tsx`)**: I wrote the step validation rules and state management for number range bounds and required selection guards.
- **Owner Panel Usability (`src/components/ConfigEditor.tsx`)**: I personally designed the UI layout and tooltips tailored for Marcus the bookkeeper, ensuring non-technical clarity and real-time live preview safety without downtime.
