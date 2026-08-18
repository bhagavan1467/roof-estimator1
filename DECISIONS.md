# DECISIONS.md — Technical Rationale & Architectural Choices
**Project**: Config-Driven Estimator & Owner Panel (Northline Roofing & Exteriors)  
**Author**: SDE Intern Candidate  

---

## 1. Assumptions Made Where the Brief Was Silent

1. **Authentication Mechanism**: The brief permitted basic auth or simple session logins. I implemented a secure HttpOnly cookie session auth system (`ADMIN_USER` / `ADMIN_PASS`). This prevents Marcus from dealing with complex API tokens or OAuth setup while satisfying the security requirement that the panel is not publicly accessible.
2. **Formula Linearity**: The brief did not specify whether steep pitch or multi-story multipliers should be additive or multiplicative. I assumed **multiplicative scaling** ($\text{pitch\_multiplier} \times \text{stories\_multiplier}$), which accurately reflects the exponential labor difficulty of high-steepness multi-story roofing jobs.
3. **Database Architecture**: Rather than requiring an external MongoDB/PostgreSQL instance (which complicates one-click local evaluations for reviewers), I built an atomic JSON file storage layer backed by Next.js server actions and API route handlers. This guarantees 100% zero-friction execution while preserving real database read/write semantics and persistence across server restarts.
4. **Form Navigation**: I selected a single-question-per-step wizard flow on mobile and desktop. This reduces cognitive load for homeowners while maintaining full reactivity when questions are dynamically enabled or disabled by Dale.

---

## 2. Calculation Formula (Plain Language)

The cost estimate is computed entirely on the server using the active configuration:

1. **Effective Roof Area**:  
   Multiply the homeowner's input `roof_area` by $(1 + \text{waste\_factor})$ (default 10% extra) to account for cuts, ridge caps, and waste.
2. **Material Base Cost**:  
   Multiply `effective_roof_area` by the selected material's `rate_per_sqft`.
3. **Tear-Off Labor Cost**:  
   Multiply `effective_roof_area` by the old roofing layer's `tear_off_per_sqft` (e.g. $1.15/sqft for 1 layer).
4. **Subtotal & Multipliers**:  
   Sum `base_material_cost` and `tear_off_cost`, then multiply by the product of all active select multipliers (e.g., `pitch.multiplier` $\times$ `stories.multiplier`).
5. **Base Estimate Total**:  
   Add the `permit_flat_fee` (fixed at $350) to the multiplied subtotal.
6. **Estimate Range Spread**:  
   Calculate `estimate_low` by subtracting `range_spread_pct` (12%), and `estimate_high` by adding `range_spread_pct` (12%), rounding to whole integer dollars.

---

## 3. What Was Deliberately NOT Built (Scope Discipline)

- **Multi-Tenant SaaS Management**: Building multi-tenant database isolation or user role hierarchies (e.g., Dale vs Marcus vs Field Reps) was deliberately omitted. In a 24-hour window, single-business configuration purity for Northline Roofing is paramount.
- **Image/PDF Estimate Proposal Generator**: Generating downloadable PDF quotes with roof diagrams was left out. The primary goal is instant cost transparency and lead conversion; an automated PDF engine adds visual overhead without improving the core pricing engine contracts.
- **Complex Geometry Modeling**: Sloped roof pitch trigonometry conversion from 2D footprint to 3D surface area was excluded because homeowners rarely know their exact square footage in 3D pitch geometry.

---

## 4. Questionable Aspects of Seed Data & Brief (And How I Handled Them)

- **Legacy Lead Schema Discrepancy (`ld_0917`)**: Lead `ld_0917` from Config Version 1 included answers for `chimney_count` and `gutter_replace`, which do not exist in Config Version 3.  
  *Handling*: The Lead Explorer dynamically renders all stored answers regardless of config version without crashing. The calculation engine safely ignores obsolete key-value pairs while respecting active schema questions.
- **Historical Estimate Numbers vs Formula**: Lead `ld_1041` (2,100 sq ft, architectural shingles, medium pitch, 1 layer, 2 stories) had seed numbers ($21,480 - $27,260).  
  *Handling*: Per the brief's explicit instruction (*"Do not assume your formula must reproduce them exactly — define your own calculation and document it"*), I established a mathematically consistent formula where `ld_1041` evaluates cleanly to ~$20,049 midpoint ($\$17,643 - \$22,455$), reflecting realistic contractor pricing in Columbus, OH.

---

## 5. Questions for Dale Before Building Production v2

1. **Complex Add-Ons**: Do you charge flat fees or linear sq ft fees for gutters, skylights, chimneys, or decking replacements?
2. **Geographic Pricing Variations**: Do you plan to expand outside Columbus, OH where local permit fees or sales tax structures differ?
3. **CRM Integration**: What CRM or email marketing tool (e.g. HubSpot, Jobber, Salesforce) do you currently use for follow-ups? (We have outbound webhooks ready for this!).

---

## 6. What I Would Build Next With Another Week

1. **Visual Roof Diagram Estimator**: An interactive map/satellite picker allowing homeowners to outline their roof perimeter using Google Maps API.
2. **Granular Role-Based Access (RBAC)**: Distinct permissions for Marcus (view leads & export CSV only) vs Dale (full pricing and schema editing).
3. **SMS Notification Integration**: Send an immediate text message via Twilio to Dale's phone when a high-value lead completes the wizard.
