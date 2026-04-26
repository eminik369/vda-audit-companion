# VDA 6.5 Product Audit — Technical Research Dossier

**Scope of this research.** This document summarises the technical content of *VDA 6.5 Product Audit — Guideline / 3rd revised edition, March 2020* (German title: *VDA Band 6 Teil 5 — Produktaudit — Leitfaden, 3. überarbeitete Auflage, März 2020*) issued by VDA QMC (Qualitäts Management Center im Verband der Automobilindustrie e.V., Berlin). It is intended to seed a realistic automotive quality/audit software product; it is **not** a reproduction of the standard. The VDA 6.5 guideline itself is a copyrighted publication (ISBN not publicly indexed on free channels) sold at €35 net via the VDA QMC webshop [VDA QMC webshop volume 06 part 5, accessed 2026-04-17].

Inline citations use the form `[source short-name, accessed 2026-04-17]`. When a precise figure (e.g. exact page count) is only attributable to a paid publication, the source is marked **publicly-referenced in** so the caller can distinguish first-party quotes from second-hand summaries.

---

## 1. Edition lineage

| Edition | Date | Status | Notes |
|--------|------|--------|-------|
| 1st | 1998 | Superseded | Original Produktaudit-Leitfaden. Established the product audit as a VDA 6 family method alongside VDA 6.1 (QMS audit) and forerunners of VDA 6.3 (process audit). Referenced in VDA QMC catalogue histories. (publicly-referenced in [extabo.de, accessed 2026-04-17]; [marhelgroup.de, accessed 2026-04-17]) |
| 2nd | 2008 | Superseded | Remained the operative edition for 12 years; heavily integrated with ISO/TS 16949. It contained the now-removed sections 4.2 "Re-qualification" and 4.3 "CoP Special Audit" and the deprecated product-liability safeguard clause. [VDA QMC "Main changes compared to the previous version" sheet, accessed 2026-04-17] |
| **3rd** | **March 2020** | **Current** | 3. überarbeitete Auflage, published by VDA QMC. Explicitly "replaces the second edition from 2008" [VDA webshop EN page for Volume 06 Part 5_03/2020, accessed 2026-04-17]. Print launch accompanied the new VDA-QMC "Qualification for Product Auditors" training in May 2020 [VDA QMC white paper *VDA 6.5 — Assess and improve product quality*, p. 3, accessed 2026-04-17]. |

### What changed in 2020 (authoritative list)

The VDA QMC "Main changes compared to the previous version" sheet for *VDA 6.5 Product Audit, 3rd Revised Edition, March 2020* enumerates nine changes [VDA QMC change-summary PDF, accessed 2026-04-17]:

1. **Section 2 "Purpose and Scope"** — removal of the sentence *"The product audit serves as a safeguard against product and material defect liability cases"*. Reason: a sample-based product audit is **not statistically relevant** to discharge product-liability duties.
2. **Section 4.1 "Input criteria"** — updated and extended: product and process changes, legal and regulatory requirements are now explicit inputs into the audit-programme planning loop.
3. **Section 4.2 "Re-qualification" removed** — re-qualification is *not* part of the product audit. Table 1 of *VDA Volume 1* is now the anchor that differentiates "product audit" vs. "in-process audit" vs. "re-qualification audit".
4. **Section 4.3 "CoP Special Audit" removed** — Conformity of Production assurance belongs to type-approval processes and is an independent workflow.
5. **Section 4.5 "Scope of an Audit Program" added** — introduces risk-based target setting: the organization derives product audit frequency from target achievement (e.g. *frequency increase in the start-up phase*). This is the 2020 edition's headline philosophical change — the **end-customer expectation principle** now drives programme design, explicitly because "the expectations of end customers can no longer be expressed in specifications alone" [VDA webshop product page EN, accessed 2026-04-17].
6. **Section 5.2 "Test Equipment"** — removal of the obligation to prefer non-series test equipment (test-equipment management is treated as an independent QMS process).
7. **Section 5.3 "Parts Removal"** — clarifies that the **product auditor** performs the parts removal and that the production area must not know which product has been selected as the test part until after removal (independence & concealment principle).
8. **Action management** on deviations described more clearly. Explicit segregation of duties: *"The person responsible for the product audit is not responsible for remedying any deviations found, otherwise there is a conflict of objectives."*
9. **References updated** to ISO 19011, ISO 9000, ISO 9001, IATF 16949 and the current VDA standards (VDA 1, VDA 2, VDA 6.3, VDA 5, etc.).

These nine bullets are the only *authoritative* change list published by VDA QMC in open sources. All other change narratives in the reseller ecosystem trace back to this VDA QMC document.

---

## 2. Structure of the 2020 document

### Document identification

- **Title (DE)**: *VDA Band 6 Teil 5 — Produktaudit — Leitfaden*. 3. überarbeitete Auflage. März 2020.
- **Title (EN)**: *VDA 6.5 Product Audit — Guideline*. 3rd revised edition. March 2020.
- **Editor / Publisher**: VDA QMC (Qualitäts Management Center im Verband der Automobilindustrie e.V.), Behrenstraße 35, 10117 Berlin, `www.vda-qmc.de`.
- **Format**: Softcover, A5 broschiert. Approximately **40 pages**, monolingual, available in German and English editions. (publicly-referenced in [technormen.de, accessed 2026-04-17]; [austrian-standards.at, accessed 2026-04-17])
- **Distribution**: VDA QMC webshop (`webshop.vda.de/QMC/de/band-06-teil-05`), DIN Media (dinmedia.de pub 326527434), Austrian Standards, Beuth. List price **€35.00 net** at VDA webshop [VDA webshop EN page, accessed 2026-04-17].

### Top-level structure (reconstructed from open sources)

The 2020 edition is a thin guideline, not a full audit-catalog manual like VDA 6.3. It is organised as a sequential *process framework* (Sections 3–7) followed by references and annexes. The high-level part-structure used internally by consultants maps the text of the standard to two operational halves:

- **Part A — Process framework ("How to run a product-audit programme")**
  Corresponds to Sections 3 *Terms and definitions*, 4 *Audit programme* and 5 *Audit preparation* of the standard. It is the management-system layer: it defines inputs, risk-based planning, resource allocation, programme monitoring.

- **Part B — Audit execution and catalog ("What to check on a product")**
  Corresponds to Sections 6 *Audit execution / product examination* and 7 *Reporting, corrective actions, release* of the standard. It covers parts removal, test plan, the inspection categories that a product auditor actually executes, deviation classification and report contents.

- **Appendices / annexes**: examples (e.g. product-audit report template, audit plan sample, product-family grouping guidance). The 2020 edition also cross-references the Table 1 distinction matrix contained in **VDA Volume 1**.

The exact table-of-contents of the 2020 standard is behind the VDA paywall; the Sections 2, 4.1, 4.2, 4.3, 4.5, 5.2, 5.3 numbering cited above is **authoritative** (quoted from the VDA QMC change-summary) [VDA QMC change-summary PDF, accessed 2026-04-17]. The four-step lifecycle — *(1) Create an audit program → (2) Audit schedule / checklist for product testing → (3) How the audit is executed → (4) Evaluation and reporting* — is confirmed on the slide deck headings of the VDA QMC Basic Product Audit training [VDA QMC Basic Product Audit Training deck, accessed 2026-04-17].

---

## 3. Process framework (Part A)

The 2020 VDA 6.5 process framework is fully aligned with ISO 19011:2018 clause 5 (managing an audit programme) and clause 6 (conducting an audit) [ISO 19011:2018, publicly-referenced in [iso.org 70017, accessed 2026-04-17]; [preteshbiswas ISO 19011 clause 6, accessed 2026-04-17]]. The five operational steps below are what VDA QMC and its training partners (Plato AG, TQM GmbH, DGQ, IfaQM, Q-DAS, TÜV SÜD, Euro-Symbiose, topQM) consistently present as the VDA 6.5 lifecycle [Euro-Symbiose product 944-2, accessed 2026-04-17]; [vorest-ag.com Produktauditor VDA 6.5, accessed 2026-04-17].

### 3.1 Audit programme (§4 of the standard)

**Purpose.** A multi-year, risk-based plan covering *all* products/product-families manufactured or delivered by the site.

**Inputs (§4.1)** — updated in 2020 to explicitly include:
- Product and process changes (engineering changes, PPAP/PSW triggers).
- Legal and regulatory requirements (homologation, REACH, CLP, RoHS, ECE, FMVSS).
- Customer-specific requirements (OEM CSRs: VW Formel Q, Daimler MBST, BMW QPN, Ford Q1, Stellantis CSR).
- Previous audit results (internal / second-party / third-party), customer complaints, 0-km defects, warranty returns, field-failure reports.
- FMEA results (P-FMEA, D-FMEA), special characteristics.
- Strategic importance, product complexity, start-up phase status.

**Deliverables:**
- **Audit Programme Document**: list of audit subjects (product × family × plant), audit frequency target per subject, resource budget (auditor days, test-equipment hours, destructive-test parts), schedule, reporting cadence to management.
- **Risk-based frequency matrix**: decision matrix combining complaint frequency, FMEA severity, customer importance, new-launch flag, prior audit score. [marhelgroup.de, accessed 2026-04-17]
- **Scope statement of the audit programme (§4.5)**: risk-based targets for product quality and derivation of audit frequency. Explicit rule: *frequency increase in the start-up phase*. [VDA QMC change-summary PDF, accessed 2026-04-17]
- **Roles and competences**: programme owner, product auditors, action owners (kept separate per §5/§7 segregation).

### 3.2 Audit planning (§5 of the standard)

**Purpose.** Convert the programme into a specific, executable audit for one product/part/lot.

**Inputs:** product specification, engineering drawings, control plan, PFMEA, special-characteristics list, applicable laws, customer specifications, reference samples (Grenzmuster / boundary samples), previous audit report.

**Deliverables:**
- **Audit Plan** specifying: product and product variant, part number, audit date/place, sample selection criteria, sample size, auditor(s), required test equipment, test methods, reference documents, handling/labelling rules for the sample.
- **Inspection characteristics list** tied to the product drawing, control plan and customer-specific characteristics.
- **Test-equipment list (§5.2)**: gauges, fixtures, CMM programs, functional benches, environmental chambers, electrical testers. (Per 2020 change #6, the requirement to use only non-series test-equipment has been removed.)
- **Parts-removal plan (§5.3)**: the product auditor removes the parts directly from finished-goods ready-to-ship inventory or from ongoing production. *"The production area must not know which product is selected as a test part until after removal"* [VDA QMC change-summary PDF, accessed 2026-04-17]. Parts must have passed all process controls and be in a releasable/shippable condition [marhelgroup.de, accessed 2026-04-17].

### 3.3 Audit execution (§6 of the standard)

**Purpose.** Perform the physical examination of the sample against the audit plan.

**Steps:**
1. **Opening meeting / kick-off** with the responsible operational units (product manager, production, quality).
2. **Sample identification**: unique audit sample ID, marking that prevents mix-up, chain-of-custody record.
3. **Packaging inspection** (before unpacking): damage, customer-specified packaging, labelling, markings, barcode / DMC readability, desiccant / VCI presence if required.
4. **Visual inspection**: surface, colour, texture, gloss (vs. boundary samples), absence of cosmetic defects.
5. **Dimensional measurement**: per drawing, with CMM/gauges, with capability evidence (Cpk for process-controlled characteristics).
6. **Functional / performance test**: electrical parameters, torque, pull-out, leak, pressure, endurance as prescribed by the control plan/customer spec.
7. **Material & safety characteristics**: hardness, composition checks, material certificates, substance-ban compliance.
8. **Documentation check**: traceability records, lot coverage, FMEA, drawings, work instructions, material test certificates.
9. **Destructive tests** where applicable (end-of-life / endurance / crash-relevant).
10. **Recording of findings** with photographic evidence, measured values vs. tolerance, and severity classification.

**Deliverables:** evidence pack (photos, measurement reports, test logs), deviation list with severity (A/B/C), preliminary audit conclusion.

### 3.4 Reporting (§7 of the standard)

**Purpose.** Communicate results, findings and trends to management.

**Deliverables:**
- **Product Audit Report** — see §9 for structure.
- **Deviation list** with severity, evidence reference, responsible party (not the auditor per 2020 change #8), target date.
- **Trend dashboard** fed into the QMS management review (*"audit results constitute essential content of management review"* per ISO 9001:2015 / IATF 16949:2016 § 9.3.2) [quality.de Lexikon, accessed 2026-04-17].

### 3.5 Corrective-action management & follow-up (§7/§8 of the standard)

**Deliverables:**
- **CAPA records** linked to each A/B/C finding (8D preferred).
- **Verification of effectiveness**: re-audit, re-inspection, process capability re-run.
- **Closure criteria**: objective evidence that the deviation is corrected and the root cause eliminated.
- **Escalation rules**: who is notified for A-findings (usually plant manager and customer if the customer is affected).

Segregation-of-duties principle (2020 change #8): *"The person responsible for the product audit is not responsible for remedying any deviations found, otherwise there is a conflict of objectives"* [VDA QMC change-summary PDF, accessed 2026-04-17].

---

## 4. Audit catalog (Part B) — canonical product-audit check categories

VDA 6.5 is **not** a prescriptive question catalog in the manner of VDA 6.3 (which has the fixed P1–P7 seven process elements). VDA 6.5 provides a framework; the auditor builds the product-specific checklist from the control plan, drawing, special characteristics and customer requirements [automotivequal.com VDA 6.5, accessed 2026-04-17]; [quality.de Lexikon, accessed 2026-04-17]; [smct-management.de Produktaudit, accessed 2026-04-17]. The recurring checklist categories in industry practice — converged across Plato, IfaQM, DGQ, marhel group, smct-management, quality.de — are:

| # | Category | What is checked | Typical answer pattern |
|---|---------|-----------------|------------------------|
| 1 | **Identification / labelling / packaging** | Part number, revision, supplier code, barcode / DMC / RFID, ship-date, lot/batch, customer packaging spec, handling / damage marks, desiccant / VCI, label position and legibility | P / F / N.A. + photo |
| 2 | **Dimensional conformity** | Critical and functional dimensions per drawing, GD&T, form & position, Cpk for in-control characteristics (typical Cpk ≥ 1.33; Cpk ≥ 1.67 for special characteristics) | Measured value + tolerance + P/F |
| 3 | **Material / surface / appearance** | Material per spec (material test certificate EN 10204 2.1/2.2/3.1), surface finish (Ra/Rz), coating thickness, color ΔE, gloss, texture vs. boundary sample | P / F / N.A. |
| 4 | **Functional / performance tests** | Functional parameters per customer spec: torque, leak, pressure, pull-out force, actuation current/voltage, timing, software version/CRC; acoustic and haptic checks on customer-facing parts | Measured value + P/F |
| 5 | **Safety characteristics** | Designated safety-relevant features (often marked "S", "◇", "D/TLD" in Volkswagen terminology): crash-relevant welds, brake-related dimensions, airbag circuit integrity, seat-belt anchorages, functional safety per ISO 26262 | Measured value + P/F, zero tolerance for A-findings |
| 6 | **Traceability / documentation (records, lot coverage)** | Lot number on part vs. delivery note vs. shopfloor record, material batch tracking, FMEA presence, control plan revision, work instruction revision, MSA status, calibration status of gauges, records retention per customer CSR (15 years for VW D/TLD parts) [VW CSR Appendix P §4.0, accessed 2026-04-17] | P / F / N.A. |
| 7 | **Regulatory conformity** | ECE / FMVSS / GB / homologation reference, REACH SVHC declarations, RoHS (if automotive-electronics), conflict-mineral declaration, SCIP notification, country-of-origin label | P / F / N.A. |
| 8 | **Customer-specific characteristics** | CSR-mandated features per customer drawing (VW CSR, Daimler MBN, BMW QPN, Ford Q1, Stellantis CSR), special characteristics flagged as D/TLD (VW), S/C (Ford), ☆ (Daimler); additional OEM reporting templates (e.g. VW "Group Guideline for Product Audit Wire Harness" [VW CSR Appendix P §11.4, accessed 2026-04-17]) | P / F / N.A. |

### Question patterns (P / F / N.A.)

Industry-standard answer pattern for each checklist line, compatible with VDA 6.5 and with downstream ISO 2859 lot-acceptance logic:

- **P (Pass / i.O. / Konform)**: characteristic conforms to specification, evidence attached.
- **F (Fail / n.i.O. / Nicht konform)**: deviation identified, **severity A/B/C** must be recorded with evidence and an action assigned.
- **N.A. (Not Applicable)**: characteristic not present on the selected variant; must be justified.

A numeric 0–10 or 0–100 % score per question is *not* mandated by VDA 6.5 (unlike VDA 6.3 which uses 0/4/6/8/10), but many organisations adopt it for trending. [mobile2b.com VDA 6.3 vs VDA 6.5, accessed 2026-04-17].

---

## 5. Sampling rules

VDA 6.5 ties sampling to **complexity and risk**, not to a fixed table. The 2020 edition is explicit that the programme owner derives the sample-size and frequency from risk-based targets [VDA QMC change-summary §4.5 additions, accessed 2026-04-17]; IATF confirms this approach in its official FAQ #20: *"The audit frequency must be determined based on the risk and product complexity"* [IATF 16949:2016 FAQ June 2018 REV1, item 20, accessed 2026-04-17].

Operational sampling approaches in automotive practice (inherited from ISO 2859-1 / AQL):

| Characteristic class | Defect category | Typical AQL | Typical inspection level |
|---|---|---|---|
| Cosmetic / minor | Minor defect | **AQL 2.5** (or 4.0 for loose cosmetic tolerance) | General Inspection Level II (ISO 2859-1) |
| Functional / major | Major defect | **AQL 1.0** | General Inspection Level II |
| Safety / critical / special characteristics (SC) | Critical defect | **AQL 0.65** (or 0.4 / 0.25 for safety-regulated) | General Inspection Level II (often S-4 or II bump) |

These AQL tiers are the automotive convention drawn from ISO 2859-1:1999/2026 [blog.ansi.org ISO 2859-1:2026, accessed 2026-04-17]; [qima.com AQL calculator, accessed 2026-04-17] and are referenced by VDA 6.5 practitioners as the quantitative complement to the qualitative P/F/NA judgement [qcadvisor.com AQL tables, accessed 2026-04-17]. For a 1201–3200 part lot at Level II / AQL 2.5, ISO 2859-1 gives sample size 125, accept = 7, reject = 8. For AQL 1.0 on the same lot, sample 125, accept = 3, reject = 4. For AQL 0.65, sample 125, accept = 2, reject = 3. VDA 6.5 does not mandate these AQL numbers but consistently points at ISO 2859 as the normative source for acceptance sampling when a statistical lot verdict is desired.

Additional constraints from the 2020 edition (§5.3):
- The part must already have passed all in-line process inspections ("abgenommen und auslieferungsfähig") [marhelgroup.de, accessed 2026-04-17].
- The selection must be **random** and **blind** to production (§5.3 clarification in 2020 change #7) [VDA QMC change-summary PDF, accessed 2026-04-17].
- Product **families** may be formed to share a single audit against a representative part, provided variant diversity is covered (*"Kategorien / Product families can be formed (analog VDA 6.5)"* — explicit VW CSR wording) [VW CSR Appendix P §11.4, accessed 2026-04-17].

---

## 6. Audit frequency

### IATF 16949 baseline

IATF 16949:2016 clause 9.2.2.4 does not hard-code a frequency. The IATF FAQ, June 2018 REV1, item 20 (reference clause 9.2.2.4 Product audit) states verbatim:

> **Q:** *"Why is there no defined audit frequency for Product audit?"*
> **A:** *"The audit frequency must be determined based on the risk and product complexity (See ISO 9001, Section 9.2.2). If an organization has high risk and high product complexity, it is recommended that product audit frequency be increased."* [IATF 16949:2016 FAQs June 2018 REV1 item 20, accessed 2026-04-17]

### OEM Customer-Specific Requirements

**Volkswagen Group (Formel Q).** The VW Group CSR (Appendix P to OEM Supplier Manuals), §11.4 *Product Audit (IATF 16949 section 9.2.2.4)* states verbatim:

> *"The Supplier is obliged to conduct Product Audits according to VDA 6.5. The Product Audit shall take place at least every 12 months for each Product manufactured as a Series Production part. For simplification, in the overall portfolio of Manufactured Products Categories / Product families can be formed (analog VDA 6.5). […] The Product Audit must be defined on the Product Control plan."* [VW Group Customer Specific Requirements for Suppliers — Global Supplier Manual Appendix P, §11.4, 16 Oct 2017 revision, accessed 2026-04-17]

Additional VW-specific anchors:
- VW refers to **Formel Q-Capability (Formel Q Fähigkeit)** as the umbrella capability programme, with chapter 7 *"Quality Verification Audit for D/TLD parts"* governing designated safety parts (§4.0 of the same Appendix P).
- VW mandates a **yearly supplier self-audit (VA/SL)** per Formel Q-Capability chapter 3, max. 12-month validity (§11.1).
- Product audits of the supplier by VW are performed **in parallel to process audits** conducted by the Customer's Brands (§11.4).

**BMW Group QPN.** Requires product audit per VDA 6.5 with frequency set by the programme and linked to part criticality. (publicly-referenced in [elsmar.com IATF Product audit thread, accessed 2026-04-17])

**Daimler/Mercedes-Benz MBST 18-1.** References VDA 6.5 for finished-product verification with a risk-based frequency.

**Stellantis, Ford, GM.** Generally accept VDA 6.5 under the "customer-specific required approaches" wording of IATF 16949 § 9.2.2.4 and tailor frequency via their CSR.

### Default heuristic used by the industry

When the customer does not mandate a frequency, a common default in German automotive Tier-1/Tier-2 practice is:

- **Monthly** product audit per product family on series production (matches the approach presented by SMCT Management *"monthly audits have proven effective in practice"*) [smct-management.de, accessed 2026-04-17].
- **Weekly** during start-up / SOP ramp-up.
- **Quarterly** for mature, low-risk products after two consecutive A-findings-free cycles.
- **Immediately / special audit** after a customer complaint, a major engineering change, a process change, or a field-failure claim.

---

## 7. Severity / classification of findings (A / B / C)

VDA 6.5 classifies deviations into **three severity classes A, B, C** analogous to VDA 6.3 [marhelgroup.de, accessed 2026-04-17]; [quality.de Lexikon, accessed 2026-04-17]. The 2020 guideline does **not** publish a single numerical score formula (unlike VDA 6.3's EG 90 % / EG 75 % thresholds) — the classification criteria are **qualitative** and tied to safety / function / appearance / customer perception. The industry-accepted criteria are:

| Class | Name (DE / EN) | Definition | Typical trigger | Reaction |
|-------|----------------|-----------|------------------|----------|
| **A** | A-Abweichung / Serious / Critical nonconformity | Safety-relevant deviation, regulatory non-compliance, breakage of a characteristic classified as SC/D/TLD, loss of fundamental function, risk of customer recall | Deviation on a safety special characteristic; non-compliance with a homologation requirement; missing mandatory marking | **Immediate containment**; customer notification; 8D; stop-ship; root-cause analysis; corrective action with verified effectiveness before re-release. Frequency increase. |
| **B** | B-Abweichung / Major | Functional or customer-perceived major deviation that does not compromise safety but degrades fit/function or customer satisfaction, or breaches a customer requirement on a non-safety special characteristic | Out-of-tolerance functional dimension; wrong torque on a non-safety screw; scratch on a visible surface beyond the boundary sample | CAPA within target date (e.g. 30 days); re-audit of the next lot/family; trend tracking. |
| **C** | C-Abweichung / Minor | Minor deviation on a non-critical characteristic, cosmetic defect within "acceptable minor" range, documentation gap with no functional impact | Slight label misalignment; one missing signature on a record with available electronic trail; Cpk between 1.00 and 1.33 on a non-critical characteristic | CAPA with longer target date; trend tracking; aggregation into management review. |

The classification **must be applied by an auditor who has been "calibrated" against peer auditors**, so that the same defect leads to the same severity across auditors [csm-consulting.de Produktaudit, accessed 2026-04-17]. This is a key training objective of the VDA QMC "Qualification for Product Auditors" course.

**Weighting in numerical dashboards.** Many organisations implement the following score weighting to convert A/B/C counts to a single Quality Index (QI) for management review (industry convention, not mandated by VDA 6.5):
- A-finding = 100 penalty points
- B-finding = 10 penalty points
- C-finding = 1 penalty point
- QI = max(0, 1000 − Σpenalty) / 10 → percentage.

Thresholds commonly mirrored from VDA 6.3 grading: **EG ≥ 90 % → A-grade (capable)**; **75 % ≤ EG < 90 % → B-grade (conditionally capable)**; **EG < 75 % → C-grade (not capable)** [mobile2b.com VDA 6.3 vs VDA 6.5, accessed 2026-04-17]; VW uses the same thresholds explicitly in the Formel Q upgrading rule *"An upgrading from C to B will only be established once a 'robust B' rating during a Customer Audit is reached (i.e. degree of fulfilment greater than or equal 85 %) (see VDA 6.3)"* [VW CSR Appendix P §11.3, accessed 2026-04-17].

---

## 8. Auditor competence

### VDA 6.5 auditor certification pathway

VDA QMC (and its licensed training partners — DGQ, Plato, IfaQM, TÜV SÜD, Omnex, topQM, Euro-Symbiose, TQM GmbH, DEKRA, SGS) delivers the **"VDA 6.5 — Qualification for Product Auditors"** course [VDA QMC white paper p. 3, accessed 2026-04-17]; [Euro-Symbiose product 944-2, accessed 2026-04-17]; [topQM seminar ID318, accessed 2026-04-17].

- **Duration**: 1 day (approx. 8 teaching hours).
- **Prerequisites**: none formally mandated by VDA QMC (unlike VDA 6.3 which requires ≥ 5 years of professional experience including ≥ 2 in quality); attendees should be familiar with products/product audits in automotive. [Euro-Symbiose, accessed 2026-04-17]
- **Curriculum (four modules)**: (1) Creating a product audit programme; (2) Planning product audits; (3) Conducting product audits; (4) Assessment and reporting.
- **Examination**: multiple-choice written test administered at course end.
- **Certificate**: VDA QMC *Qualification as Product Auditor VDA 6.5*.
- **Recommended companion training**: VDA 6.3 *Qualification for Process Auditor* (ID 941 / ID 942 in VDA numbering), which has a separate, heavier examination track.

### Relation to ISO 19011:2018

VDA 6.5 explicitly references ISO 19011:2018 as the normative standard for auditing management systems [VDA QMC change-summary PDF item 9, accessed 2026-04-17]. ISO 19011:2018 clause 7 sets competence requirements for auditors:
- Personal behaviours (ethics, open-mindedness, observation, versatility, tenacity).
- Knowledge and skills: management-system concepts, audit principles, auditee-sector knowledge, applicable legal requirements.
- **Risk-based approach** added as the seventh audit principle in the 2018 revision [preteshbiswas ISO 19011 clauses, accessed 2026-04-17].

### Relation to IATF 16949:2016 clause 7.2.3

IATF 16949:2016 § 7.2.3 *Internal auditor competency* requires documented evidence that internal auditors (including product auditors) have:
a) understanding of the automotive process approach;
b) understanding of the applicable customer-specific requirements;
c) understanding of the applicable ISO 9001 and IATF 16949 requirements;
d) understanding of the applicable core tools relevant to the auditor's scope;
e) understanding of how to plan, conduct, report and close out audit findings.

For **product auditors**, § 7.2.3 further requires competence in *"the applicable product requirements, including the core tools"* (APQP, FMEA, SPC, MSA, PPAP/PSW). Practitioners also refer to the governing principle: *"Was jemand nicht selber versteht/kann, kann er auch nicht auditieren"* — an auditor cannot audit what they do not themselves understand [marhelgroup.de, accessed 2026-04-17].

---

## 9. Typical audit outputs

### 9.1 Audit report structure

A realistic VDA 6.5 Produktaudit report includes:

1. **Header / cover sheet**
   - Report ID, revision, date of issue.
   - Organization, plant, production line, customer.
   - Product number, product family, variant, revision, drawing index.
   - Lot number(s) / batch range / production date of the sampled parts.
   - Sampled quantity and sampling method (random, blind removal per §5.3).
   - Audit date(s), audit type (routine / special / follow-up), audit programme reference.
   - Audit team: lead auditor (with VDA 6.5 certificate ID), co-auditors, observers.
   - Reference documents: drawing rev, control plan rev, PFMEA rev, customer spec rev, applicable laws.

2. **Executive summary**
   - Overall conclusion (OK / OK with restrictions / NOK).
   - Counts per severity (A/B/C).
   - Headline KPI (Quality Index, EG%) if used.
   - Link to previous audit of the same product-family and delta.

3. **Findings list**
   - Finding ID, checklist category (1–8 per Part B), description.
   - Severity A/B/C, justification.
   - Evidence: photo refs, measurement report refs, test log refs.
   - Reference: drawing zone, PFMEA AP number, special-characteristic flag.
   - Action owner, action type (containment / corrective / systemic), due date.
   - Closure status.

4. **CAPA tracking annex**
   - One 8D (or equivalent) per A/B finding.
   - For A-findings: mandatory root-cause analysis, containment, corrective action, effectiveness verification, lessons-learned horizontal deployment.
   - Linked to IATF 16949 § 10.2.3 *problem solving*.

5. **Final score calculation** (if the organization uses a numerical score)
   - Penalty points A/B/C, weighted.
   - EG % and grade (A / B / C grading).
   - Trend vs. last n audits.
   - Recommendation for next audit frequency (increase, keep, decrease).

6. **Signatures**
   - Lead product auditor, quality manager (audit programme owner), plant manager (when A-findings exist).

### 9.2 Evidence pack

- Photos with timestamp, sample ID and reference scale.
- Measurement reports (CMM protocols, dimensional summary).
- Functional test logs (raw values and limits).
- Material / certificate copies (EN 10204 2.1 / 2.2 / 3.1).
- Packaging / labelling photos.
- Chain-of-custody record.

---

## 10. Alignment with IATF 16949:2016

VDA 6.5 is the most widely used "customer-specific required approach" to satisfy the product-audit requirement of IATF 16949. The relevant clauses are:

- **§ 4.4.1.2 Product safety** — defines product-safety characteristics whose deviations are automatic A-findings in a VDA 6.5 report. IATF FAQ #4 confirms: *"This clause focuses on product and manufacturing process characteristics that affect the safety performance of the final assembly"* [IATF 16949:2016 FAQ item 4, accessed 2026-04-17].

- **§ 7.2.3 Internal auditor competency** — VDA 6.5 product auditors must meet the documented-competency criteria. IATF FAQ #13 elaborates on the training requirements for product-safety characteristics (clause 4.4.1.2) including *"customer notification requirements"*, *"special approvals for design FMEAs"* and *"identification of product safety related characteristics and their controls"* [IATF 16949:2016 FAQ item 13, accessed 2026-04-17].

- **§ 8.5.2.1 Identification and traceability — supplemental** — requires lot traceability for each production run throughout the supply chain. Directly feeds the **Traceability/documentation** category of the VDA 6.5 audit catalog (category #6).

- **§ 8.6.2 Layout inspection and functional testing** — distinguished from VDA 6.5 product audit per IATF FAQ #21: *"Layout inspection is the complete measurement of all product dimensions shown on the design record(s); layout inspection is limited to dimensional measurement and requirements."* [IATF 16949:2016 FAQ item 21, accessed 2026-04-17]. A product audit is broader and not a substitute for layout inspection or requalification.

- **§ 9.2.2.4 Manufacturing process audit — product audit** — the core clause: *"The organization shall audit products using customer-specific required approaches at appropriate stages of production and delivery to verify conformity to specified requirements. Where applicable, this shall include functional, dimensional, packaging, and labelling verification at a defined frequency."* (as quoted by multiple public sources citing IATF 16949:2016; [techqualitypedia.com IATF clauses, accessed 2026-04-17]; [certaintysoftware.com IATF 16949, accessed 2026-04-17]; [action-audit.com VDA comparison, accessed 2026-04-17]). VDA 6.5 is the recognized approach to fulfil this clause. IATF FAQ #20 confirms risk-based frequency [IATF 16949:2016 FAQ item 20, accessed 2026-04-17].

- **§ 9.3.2 Management review inputs** — product audit results are mandatory inputs to management review [quality.de Lexikon, accessed 2026-04-17].

- **§ 10.2.3 Problem solving** — requires a documented problem-solving process (typically 8D) for A/B findings from product audits.

The explicit principle is that IATF 16949 does *not* impose VDA 6.5: it imposes *a* customer-specific approach, and VDA 6.5 is the approach mandated by the German OEMs (VW, BMW, Daimler, Porsche, Audi) and widely accepted by others.

---

## 11. Example checklist questions (realistic VDA 6.5 Produktaudit)

Below are **10 example questions** representative of a real VDA 6.5 product audit on automotive parts (brake caliper, ECU, wire harness). Each question is tied to a clause reference and presented in Italian + English.

| # | Checklist category | Question (IT) | Question (EN) | Clause / reference |
|---|--------------------|---------------|---------------|--------------------|
| 1 | Identification / labelling / packaging | *L'etichetta del cliente sul collo riporta correttamente codice, revisione, lotto, data e codice Data Matrix leggibile, conformemente alla specifica di imballaggio del cliente?* | *Does the customer label on the packaging correctly show part number, revision, lot, date and a readable Data Matrix code in accordance with the customer's packaging specification?* | IATF 16949 § 8.5.2.1; VDA 6.5 §6 category 1; customer CSR (e.g. VW GPS, BMW QPN packaging spec) |
| 2 | Dimensional conformity (Cpk) | *Per la caratteristica speciale "diametro foro di fissaggio pinza freno" (Ø 12 ±0,05 mm, SC), il valore misurato è in tolleranza e il Cpk di processo risulta ≥ 1,67?* | *For the special characteristic "brake-caliper mounting hole diameter" (Ø 12 ±0.05 mm, SC), is the measured value within tolerance and is the process Cpk ≥ 1.67?* | VDA 6.5 §6 category 2; IATF 16949 § 8.3.3.3 special characteristics; VDA 4 (reliability) |
| 3 | Material / surface / appearance | *Il certificato materiale EN 10204 3.1 del lotto in audit è presente, associato al numero di lotto del pezzo campione, e conferma la composizione chimica della ghisa GJS-500 entro i limiti della specifica?* | *Is the EN 10204 3.1 material certificate for the audited lot available, linked to the sample's lot number, and does it confirm the GJS-500 cast-iron chemical composition within specification limits?* | IATF 16949 § 8.4.2.2; VDA 6.5 §6 category 3; customer material spec |
| 4 | Functional / performance tests | *La centralina ECU in esame supera il test funzionale EOL (CAN-bus handshake, pin-out, corrente di riposo < 2 mA) e il firmware programmato è la versione rilasciata nel disegno corrente?* | *Does the audited ECU pass the EOL functional test (CAN bus handshake, pin-out, sleep current < 2 mA) and is the flashed firmware the version released on the current drawing?* | VDA 6.5 §6 category 4; IATF 16949 § 8.3.2.3 (embedded software); Automotive SPICE |
| 5 | Safety characteristics | *Tutte le caratteristiche di sicurezza classificate D/TLD sul disegno (es. giunzioni a crimp su cablaggio airbag) sono marcate correttamente e non mostrano alcuna deviazione di tipo A?* | *Are all safety-relevant characteristics classified as D/TLD on the drawing (e.g. crimp joints on the airbag wire harness) correctly marked and free of any A-class deviation?* | IATF 16949 § 4.4.1.2 product safety; VDA 6.5 §6 category 5; VW Formel Q-Konkret §4.2 (PSB); ISO 26262 |
| 6 | Traceability / documentation | *La rintracciabilità del pezzo campione è completa: numero di lotto sul pezzo = bolla di consegna = record produzione = certificato materiale, e tutti i record sono conservati per almeno 15 anni come richiesto dalle CSR del cliente?* | *Is the traceability of the audit sample complete: lot number on the part = delivery note = production record = material certificate, and are all records retained for at least 15 years as required by the customer's CSR?* | IATF 16949 § 7.5.3.2.1; VDA 6.5 §6 category 6; VW CSR Appendix P §4.0 (D/TLD 15-year retention) |
| 7 | Regulatory conformity | *Il pezzo campione soddisfa i requisiti di omologazione ECE R90 (per materiali d'attrito) o FMVSS 135 (USA), e la marcatura ECE è presente, leggibile e corrispondente al certificato di omologazione del pezzo?* | *Does the sample meet ECE R90 (friction materials) or FMVSS 135 (USA) homologation requirements, and is the ECE marking present, legible and matching the part's homologation certificate?* | VDA 6.5 §6 category 7; IATF 16949 § 8.4.2.2 statutory and regulatory; UNECE regulations |
| 8 | Customer-specific characteristics | *Sono state verificate tutte le caratteristiche specifiche del cliente Volkswagen elencate nella "Group Guideline for Product Audit Wire Harness" e i risultati sono documentati nel formato concordato con il cliente?* | *Have all Volkswagen customer-specific characteristics listed in the "Group Guideline for Product Audit Wire Harness" been verified, and are the results documented in the format agreed with the customer?* | VDA 6.5 §6 category 8; VW CSR Appendix P §11.4; IATF 16949 § 9.2.2.4 |
| 9 | Dimensional conformity — functional | *Il momento di serraggio del bullone di fissaggio della pinza freno campione è entro tolleranza (80 ± 8 Nm) come specificato nel Control Plan, e lo strumento di misura è calibrato?* | *Is the tightening torque of the sampled brake-caliper mounting bolt within tolerance (80 ± 8 Nm) as specified in the Control Plan, and is the measurement tool calibrated?* | VDA 6.5 §6 categories 2 & 4; IATF 16949 § 7.1.5 monitoring and measuring resources; VDA 5 (MSA) |
| 10 | Packaging / appearance (cosmetic) | *L'aspetto superficiale del campione (es. verniciatura della pinza freno) è privo di difetti estetici oltre il campione limite approvato dal cliente (ΔE ≤ 1,0 vs. boundary sample)?* | *Is the surface appearance of the sample (e.g. brake-caliper paint) free of cosmetic defects beyond the customer-approved boundary sample (ΔE ≤ 1.0 vs. boundary sample)?* | VDA 6.5 §6 category 3; IATF 16949 § 8.3.3.3 special characteristics; customer boundary-sample spec |

Each question is answered **P / F / N.A.** with mandatory evidence fields. Failing questions trigger severity classification A/B/C and propagate to the CAPA tracker.

---

## 12. Related documents (VDA family + ISO ecosystem)

VDA 6.5 is part of a larger family that a realistic quality/audit product should cross-reference. The following items are explicitly cited by the 2020 edition or its ecosystem:

| Standard | Title | Role vs. VDA 6.5 |
|----------|-------|------------------|
| **VDA 1** | *Documented information and retention* (3rd ed. 2018) | Table 1 of VDA 1 is the authoritative reference for distinguishing product audit / in-process audit / re-qualification audit (2020 change #3). D/TLD retention rules (min. 15 years) applied by VW. |
| **VDA 2** | *Quality Assurance of Supplies — Production Process and Product Approval (PPA)* (6th ed. 2020 incl. PSW and sampling rules) | Defines initial-sample approval (PPAP-equivalent) — feeds audit programme inputs for new launches / engineering changes. Referenced by VW CSR Appendix P §9.0. |
| **VDA 6.1** | *QM System Audit* | System-level QMS audit; product audit complements system and process audit — the "third leg" of the audit triad. |
| **VDA 6.3** | *Process Audit* (3rd ed. 2023; revised 2016 → 2023) | Sister standard for process audits — uses 7 process elements P1–P7, questions scored 0/4/6/8/10, grade thresholds A ≥ 90 %, B ≥ 80 %, C < 80 %. VW uses VDA 6.3 for supplier process audits, VDA 6.5 for parallel product audits. |
| **VDA 6.4** | *QM Audit — Production Means and Equipment* | Audit of manufacturing equipment (machinery, tooling, plants). |
| **VDA 4** (Volume 4) | *Quality Assurance in the Process Landscape* / "Zuverlässigkeit" (Reliability methods) | Source for reliability / FMEA / risk-analysis methods feeding audit programme inputs. VDA Volume 4.1 / 4.3 referenced by VW CSR §11.0. |
| **VDA 4.3** | *Supplier Quality* | Supplier evaluation framework; audit programme feeds in supplier performance. |
| **VDA 5** | *Measurement Process Capability (MSA)* (3rd ed. 2021) | Provides the MSA methodology used to qualify gauges used in the product audit (category #2 dimensional conformity). |
| **VDA 19** | *Inspection of Technical Cleanliness* (Parts 1 and 2) | Technical-cleanliness assessment often included as a VDA 6.5 checklist item for hydraulic, fuel, brake or ECU parts. |
| **VDA Band 4 — Zufriedenheit / Customer Satisfaction** | *Customer-satisfaction methods* | Customer voice feeds audit programme inputs (end-customer expectation principle of VDA 6.5 2020). |
| **VDA "Field Failure Analysis"** | *Audit of Failure Analysis / NTF* | Feeds audit programme inputs from warranty / field; VW CSR §12.0 requires compliance. |
| **ISO 9001:2015** | *Quality Management Systems — Requirements* | General QMS baseline. |
| **ISO 9000:2015** | *QMS — Fundamentals and vocabulary* | Vocabulary reference updated in 2020 change #9. |
| **ISO 19011:2018** | *Guidelines for auditing management systems* | Normative reference for audit-programme management (cl. 5), audit conduct (cl. 6), auditor competence (cl. 7). Seventh audit principle "risk-based approach" aligns with the 2020 VDA 6.5 §4.5 additions. |
| **IATF 16949:2016** | *Automotive QMS requirements* | Sector standard that invokes VDA 6.5 as the customer-specific approach for product audits (clause 9.2.2.4). |
| **ISO 22514** series | *Statistical methods in process management — Capability and performance* | Cpk / Pp / Ppk methodology used to assess process capability for dimensional characteristics in the VDA 6.5 category #2. Particularly ISO 22514-1, -2, -3, -7. |
| **ISO 2859-1** | *Sampling procedures for inspection by attributes — Part 1: Sampling schemes indexed by acceptance quality limit (AQL)* | Reference for lot acceptance sampling; VDA 6.5 practitioners use AQL 2.5 / 1.0 / 0.65 for minor / major / critical defects. Latest revision: **ISO 2859-1:2026** [blog.ansi.org, accessed 2026-04-17]. |
| **ISO 2859-2** | *Sampling plans indexed by LQ (Limit Quality)* | Complementary sampling scheme for isolated lots. |
| **ISO/IEC 17025** | *General requirements for the competence of testing and calibration laboratories* | Relevant for lab data used as evidence in VDA 6.5 audits; IATF 16949 § 7.1.5.3.2 mandates accredited labs [IATF FAQ #14, accessed 2026-04-17]. |
| **ISO 26262** | *Road vehicles — Functional safety* | For safety-critical ECUs / E/E systems: functional-safety evidence becomes part of the VDA 6.5 category #5 (safety characteristics). |
| **Automotive SPICE / ISO/IEC 330xx** | *Process assessment model for automotive software* | For parts with embedded software; IATF 16949 § 8.4.2.3.1 FAQ item 10 accepts Automotive SPICE as the assessment tool [IATF FAQ #10 and #15, accessed 2026-04-17]. |
| **VW Formel Q-Konkret** | *VW supplier quality requirements* | OEM-specific anchor: §4.2 (PSB / product safety representative), §11.4 (product audit per VDA 6.5 every 12 months for each series part). |
| **VW Formel Q-Fähigkeit** | *VW supplier capability* | Capability / self-audit programme; chapter 3 mandates yearly supplier self-audit (VA/SL); chapter 7 "Quality Verification Audit for D/TLD parts". |

---

## 13. Practical software-seeding details

This section captures details that a realistic quality/audit SaaS product needs to seed demo data and form defaults.

### 13.1 Sample lot sizes & ISO 2859-1 derived sample sizes

ISO 2859-1 General Inspection Level II (the default level in automotive unless the customer mandates otherwise) gives the following reference sample sizes. These are the numbers a product-audit module should pre-populate when the programme owner selects "statistical lot verdict" [qcadvisor.com AQL tables, accessed 2026-04-17]; [qima.com AQL calculator, accessed 2026-04-17]:

| Lot size | Code letter | Sample size (n) | Acc/Rej @ AQL 0.65 | Acc/Rej @ AQL 1.0 | Acc/Rej @ AQL 2.5 |
|----------|-------------|-----------------|---------------------|--------------------|--------------------|
| 2–8 | A | 2 | 0/1 | 0/1 | 0/1 |
| 9–15 | B | 3 | 0/1 | 0/1 | 0/1 |
| 16–25 | C | 5 | 0/1 | 0/1 | 0/1 |
| 26–50 | D | 8 | 0/1 | 0/1 | 1/2 |
| 51–90 | E | 13 | 0/1 | 0/1 | 1/2 |
| 91–150 | F | 20 | 0/1 | 0/1 | 1/2 |
| 151–280 | G | 32 | 0/1 | 1/2 | 2/3 |
| 281–500 | H | 50 | 1/2 | 1/2 | 3/4 |
| 501–1200 | J | 80 | 1/2 | 2/3 | 5/6 |
| 1201–3200 | K | 125 | 2/3 | 3/4 | 7/8 |
| 3201–10000 | L | 200 | 3/4 | 5/6 | 10/11 |
| 10001–35000 | M | 315 | 5/6 | 7/8 | 14/15 |
| 35001–150000 | N | 500 | 7/8 | 10/11 | 21/22 |
| 150001–500000 | P | 800 | 10/11 | 14/15 | 21/22 |
| ≥ 500001 | Q | 1250 | 14/15 | 21/22 | 21/22 |

These values are the normal inspection thresholds; ISO 2859-1 also defines tightened and reduced inspection switching rules, which can be activated automatically in software when ≥ 2 rejected lots occur in 5 consecutive lots.

### 13.2 Reference document matrix to seed per product

For each `AuditSubject` (product/product-family/plant), a complete product-audit setup references the following documents. Missing any of them in a real audit usually triggers a C-finding in category #6 (traceability/documentation):

- Engineering drawing (latest revision) with tolerances, special-characteristic symbols, safety flags.
- Bill of materials (BoM).
- Process flow diagram.
- PFMEA (process FMEA) — revision tied to drawing revision.
- DFMEA (design FMEA) — owned by engineering.
- Control plan — same revision as PFMEA.
- Work instructions / standard work.
- Material specifications with applicable EN 10204 certificate types.
- Packaging instruction (Lastenheft Verpackung).
- Labelling specification (barcode / DMC format, content, position).
- Customer-specific requirements (CSR) binder for the relevant OEM (VW / BMW / Daimler / Stellantis / Ford).
- Homologation dossier (ECE / FMVSS / GB as applicable).
- Initial-sample approval record (PPAP/PSW per VDA 2).
- Release of Products and Services record per IATF 16949 § 8.6.1.
- Prior VDA 6.5 audit reports (at least last two cycles).
- List of customer complaints and 0-km claims in the current period.

### 13.3 Typical VDA 6.5 KPIs to expose in the software

- **PPM** (parts-per-million defective) per product-family per audit cycle.
- **Defect mix** — share of A vs. B vs. C findings over time.
- **Audit coverage rate** — fraction of scheduled audits completed in the period.
- **Cpk average** per special characteristic family.
- **CAPA closure time** per severity (target: A ≤ 30 days, B ≤ 60 days, C ≤ 90 days).
- **Escape rate** — customer-reported defects / total defects (internal + external).
- **Audit-programme maturity** — progress on risk-based frequency achievement.
- **Quality Index EG%** derived from A/B/C weighting.
- **First-time yield** on the audit-sample (% questions answered P on the first pass).

### 13.4 Workflow states (for a Finding entity)

1. `Identified` — auditor recorded it, severity pre-classified.
2. `Classified` — severity reviewed and confirmed by the lead auditor / quality manager.
3. `Assigned` — action owner assigned (not the product auditor — 2020 rule).
4. `InContainment` — containment action active (only A and B).
5. `UnderAnalysis` — root-cause analysis in progress (8D D4).
6. `ActionImplemented` — corrective action deployed (8D D5/D6).
7. `EffectivenessVerified` — re-audit or re-inspection confirmed.
8. `Closed` — 8D D7/D8 complete, sign-off captured.
9. `Reopened` — closure reverted because the defect recurred within the verification window.

### 13.5 Report-numbering convention (suggested)

`PA-{YYYY}-{PLANT}-{PRODUCTFAMILY}-{SEQ}-{REV}` where PA stands for Product Audit. Example: `PA-2026-TOR-BRK-042-01` for the 42nd product audit of 2026 at plant TOR on the BRK (brake-caliper) family, revision 01.

### 13.6 Multilingual question pools

For a realistic automotive SaaS, each `ChecklistItem` should ship with EN, DE, IT and FR translations. The VDA QMC issues the standard in DE and EN; industry localisations (Plato, TQM, Omnex, Euro-Symbiose) provide FR, IT and ES. The example questions in §11 above are drafted IT + EN specifically to support Italian Tier-1/Tier-2 seeding.

---

## 14. Glossary of terms used

- **Produktaudit** (Product audit) — sample-based evaluation of a finished product against specification and customer expectations.
- **Prozessaudit** (Process audit) — audit of the manufacturing process (VDA 6.3 scope).
- **Systemaudit** (QMS audit) — audit of the quality-management system (VDA 6.1 / ISO 9001 / IATF 16949 scope).
- **Re-Qualifikation** (Re-qualification) — periodic full-specification verification of a production part (IATF § 8.6.2). *Not* a product audit (VDA 6.5 2020 change #3).
- **CoP** (Conformity of Production) — type-approval assurance (not covered by VDA 6.5; see 2020 change #4).
- **Formel Q** — VW Group quality programme. Sub-volumes: *Konkret* (operations), *Fähigkeit* (capability), *Neuteile Integral* (new-parts sampling).
- **D/TLD** — *Dokumentations- / technisch leistungsbezogene Dokumentation*. VW designation for safety/documentation-critical parts requiring 15-year record retention.
- **SC** (Special Characteristic) — a feature designated critical-to-quality by customer or D-FMEA.
- **Grenzmuster** (Boundary sample) — physical reference sample defining the acceptance boundary for cosmetic characteristics.
- **EG** (Erfüllungsgrad, Degree of Fulfilment) — percentage score used in VDA 6.3-style grading; reused by VDA 6.5 practitioners informally.
- **PSB** (Produktsicherheitsbeauftragter) — Product Safety Representative required by VW Formel Q-Konkret §4.2 and IATF 16949 § 4.4.1.2.
- **8D** — 8-Disciplines problem-solving methodology used for A/B findings' CAPA.
- **AQL** (Acceptance Quality Limit) — ISO 2859-1 defect-rate threshold (%) at which a lot is still accepted.
- **Cpk / Ppk** — process capability / performance indices per ISO 22514.
- **CAPA** — Corrective And Preventive Action.
- **CSR** — Customer-Specific Requirement (to IATF 16949).
- **PPAP / PPA / PSW** — Production-Part Approval Process (AIAG) / Produktionsprozess- und Produktfreigabe (VDA 2) / Part Submission Warrant.
- **MSA** — Measurement System Analysis (AIAG MSA 4 / VDA 5).

---

## Appendix A — End-to-end audit-programme lifecycle (for software seeding)

A realistic data model for a VDA 6.5 audit programme in a quality/audit software can use the following entity map (non-normative, but consistent with VDA 6.5 + ISO 19011):

- **AuditProgramme**
  - id, year, owner, risk-based targets, review date.
- **AuditSubject** (per product/product-family/plant)
  - id, product number, family id, plant, customer, criticality flag, last audit date, next audit due date, risk score.
- **AuditPlan** (per scheduled audit)
  - id, subject id, planned date, auditor(s), required test equipment, sample-size rule (reference ISO 2859 lot + AQL per category), reference documents (drawing rev, control plan rev, FMEA rev, spec rev).
- **AuditExecution**
  - id, plan id, actual date, sample id, chain-of-custody record, environmental conditions.
- **ChecklistItem** (per question)
  - id, category (1–8), question text (EN + DE + IT...), clause reference, expected answer type (P/F/NA), tolerance spec, CSR flag.
- **Finding**
  - id, checklist item id, result (P/F/NA), measured value, evidence (photo/file refs), severity A/B/C, justification, action owner, due date, status.
- **CAPA / 8D**
  - id, finding id, containment, root-cause, corrective action, effectiveness verification, closure date.
- **Report**
  - id, execution id, header, executive summary, findings list, final score (A/B/C grade or EG%), signatures.
- **CompetencyRecord**
  - auditor id, VDA 6.5 certificate id, issue date, VDA 6.3 certificate id (if applicable), IATF § 7.2.3 competencies, last calibration session.

This structure covers Sections 4 through 7 of the 2020 VDA 6.5 guideline and is enough to implement a conformant product-audit programme in software.

---

## Appendix B — Differences vs. VDA 6.3 (for software UX)

A quality-software product frequently presents process audits (VDA 6.3) and product audits (VDA 6.5) side by side. The differences matter because the UI, the scoring model and the auditor competence are not the same [mobile2b.com, accessed 2026-04-17]; [certaintysoftware.com What is VDA 6.3, accessed 2026-04-17]; [action-audit.com VDA comparison, accessed 2026-04-17]; [VW CSR Appendix P §11.3 and §11.4, accessed 2026-04-17]:

| Dimension | VDA 6.3 (Process Audit) | VDA 6.5 (Product Audit) |
|-----------|-------------------------|--------------------------|
| Unit of assessment | Process element | Physical product / finished part |
| Structure | 7 fixed process elements P1 Potential → P7 Customer service | Risk-based programme with 4 lifecycle steps (programme → plan → execute → evaluate/report) |
| Catalog | Standardised question catalog per P1–P7 | Built by the auditor from drawing, control plan, FMEA, CSR |
| Scoring | Per-question 0/4/6/8/10; EG % aggregated; Grades A ≥ 90 %, B 80–89 %, C < 80 % (2023 edition) | Qualitative A/B/C finding severity; EG % not mandated, commonly borrowed from VDA 6.3 |
| Degradation | "Zero-question" downgrade rules if a critical question scores 0 | Single A-finding may force overall "NOK" conclusion |
| Auditor certification | 3-day exam + prerequisites (≥ 5 y experience, ≥ 2 y in Q) | 1-day course + MCQ exam, no prerequisites |
| Trigger | Process change, new process, supplier qualification, annual cycle | Product-family frequency from risk matrix, typically monthly/weekly/yearly |
| IATF clause | § 9.2.2.3 Manufacturing Process Audit | § 9.2.2.4 Product Audit |
| Frequency mandated | 3-year cycle (per IATF FAQ #19) | Risk-based (per IATF FAQ #20); annual under VW CSR |
| Typical output | Process-element scorecards + CAPA | Finding list with photos + measurement report + CAPA |

A software that implements both should share the CAPA, competency, evidence and customer-CSR modules, but model the checklists and scoring separately.

---

## Appendix C — Template: realistic product-audit report skeleton

Below is a template that a software product can render from stored entities. Used as the seed for the demo tenant.

```
PRODUCT AUDIT REPORT                        Report ID: PA-2026-TOR-BRK-042-01

1. Header
   - Organization: Acme Freni S.p.A., Plant Torino
   - Customer: Volkswagen AG, Wolfsburg
   - Product: Brake caliper front-left, p/n 8X0 615 301 F, rev. 07
   - Product family: BRK-FL
   - Lot(s) sampled: L26-104-A (production date 2026-04-14)
   - Sample: n = 50 (blind removal from finished goods)
   - Audit date: 2026-04-17
   - Audit type: Routine (annual per VW CSR §11.4)
   - Lead auditor: Mario Rossi, VDA 6.5 cert. VDAQMC-2024-IT-00123
   - Reference documents: Drw rev 07; CP rev 12; PFMEA rev 9; VW LH-12345

2. Executive summary
   - Overall result: OK with restrictions
   - Findings: 0 A, 2 B, 5 C
   - EG% (internal weighting): 88.4% → Grade B
   - Trend vs. prior audit (2025-04): EG 91.2% → regression

3. Findings
   #01  Category 2 (Dimensional)        B  Bolt-hole Ø 12.00 mm measured 12.08 mm
        Evidence: CMM report CMM-2026-4488 page 3, photo IMG_0042.jpg
        Drawing zone: D-5, special characteristic SC-103
        Action owner: Luigi Bianchi (Production)   Due: 2026-05-17
   #02  Category 3 (Surface)            B  Coating thickness 42 µm vs. spec 60–80 µm
        Evidence: Coating log 2026-04-16 test point 3; photo IMG_0043.jpg
        Action owner: Process Engineering           Due: 2026-05-17
   #03  Category 1 (Labelling)          C  DMC barcode grade C (expected ≥ B)
   #04  Category 6 (Traceability)       C  Material certificate filed under wrong lot
   #05  Category 6 (Traceability)       C  Operator signature missing on inspection log
   #06  Category 1 (Packaging)          C  Pallet stretch-wrap torn at corner (cosmetic)
   #07  Category 3 (Appearance)         C  Minor scratch within boundary-sample limit
         (all C findings with individual evidence refs)

4. CAPA tracker (8D shortlist)
   - 8D-2026-017 linked to Finding #01
   - 8D-2026-018 linked to Finding #02

5. Final score & recommendation
   - Quality Index: 88.4%
   - Grade: B (conditionally capable)
   - Next audit frequency: KEEP at monthly (with tightened inspection next cycle)

6. Signatures
   - Lead Product Auditor: Mario Rossi                          Date: 2026-04-17
   - Programme Owner / Quality Manager: Giulia Verdi            Date: 2026-04-18
   - Plant Manager: Paolo Neri (only for A-findings — not required here)
```

---

## Appendix D — Mapping to ISO 19011:2018 clauses

VDA 6.5 is entirely compatible with ISO 19011:2018. The table below maps VDA 6.5 2020 sections to ISO 19011:2018 clauses, useful for cross-certified audit software [ISO 19011:2018 iso.org 70017, accessed 2026-04-17]; [preteshbiswas ISO 19011 clauses, accessed 2026-04-17]; [goaudits.com ISO 19011, accessed 2026-04-17]:

| VDA 6.5 2020 section | ISO 19011:2018 clause | Description |
|-----------------------|------------------------|-------------|
| §4.1 Input criteria | 5.3 Determining and evaluating audit programme risks and opportunities | Risk-based inputs feed into programme targets |
| §4.5 Scope of Audit Program | 5.4 Establishing audit programme | Objectives, extent, resources |
| §5 Audit preparation | 6.2 Initiating audit + 6.3 Preparing audit activities | Audit-team selection, objectives, scope |
| §5.3 Parts Removal | 6.3.4 Preparing working documents + 6.4.5 Collecting information | Chain-of-custody requirement, blind removal |
| §6 Audit execution | 6.4 Conducting audit activities | Opening meeting, data collection, findings |
| §7 Reporting | 6.5 Preparing and distributing audit report | Report structure, approval, distribution |
| §7 Corrective actions | 6.7 Conducting audit follow-up | Verification of effectiveness |
| Auditor competence | Clause 7 Competence and evaluation of auditors | VDA 6.5 training is the sector-specific implementation |
| Risk-based approach | 4 f) Risk-based approach (7th principle, new in 2018) | Matches VDA 6.5 §4.5 |

---

## Appendix E — OEM-specific summary table

Useful seed for a "Customer profile" module in an audit software:

| OEM | CSR document | VDA 6.5 status | Frequency mandate | Notable extras |
|-----|--------------|----------------|-------------------|-----------------|
| Volkswagen Group (VW, Audi, Porsche, Seat, Škoda, Cupra, Bentley, Lamborghini, MAN, Scania) | Formel Q-Konkret, Formel Q-Fähigkeit, Formel Q-Neuteile Integral, Appendix P to Global Supplier Manual | **Mandatory**: "Product Audits according to VDA 6.5" (§11.4 Appendix P) | **12-month minimum per series product**; product-families allowed | Group guidelines per commodity (e.g. "Group Guideline for Product Audit Wire Harness"); D/TLD parts under Chapter 7 Quality Verification Audit; 15-year record retention; PSB required |
| BMW Group | BMW Group Standards (e.g. GS 95011, GS 95024); BMW QPN | Widely mandated through QPN | Risk-based; often annual | Strong emphasis on boundary samples for cosmetic parts |
| Mercedes-Benz / Daimler Truck | MBST 18.1 / DBL; supplier quality portal | Accepted as customer-specific approach | Risk-based | MBN-specific material standards; DMTS data |
| Stellantis (PSA + FCA) | Stellantis Customer-Specific Requirements for IATF 16949 | Accepted | Risk-based (per IATF FAQ #20) | PSA referenced ANFOR / EAQF legacy; FCA referenced AIAG PPAP |
| Ford | Ford Customer-Specific Requirements for IATF 16949; Q1 | Accepted — Ford often prefers AIAG CQI assessments | Risk-based | Q1 Program performance criteria on quality |
| General Motors | GM Customer-Specific Requirements; GP-12 early production containment | Accepted | Risk-based | GP-12 drives first-90-days special audit |
| Toyota | Toyota Supplier Quality Manual | Generally uses Toyota-specific; accepts VDA 6.5 in Europe | Risk-based | Emphasis on 5W2H problem-solving |
| Renault-Nissan-Mitsubishi | Alliance ASES | Accepted | Risk-based | ASES process model overlaps with VDA 6.3 |
| Hyundai-Kia | SQ Mark, GQMS | Accepted | Risk-based | Preference for SQ audit in Korean supplier base |

---

## Sources consulted

Primary (VDA QMC first-party):
- [VDA QMC webshop — Volume 06 Part 5 — 03/2020 — product page EN](https://webshop.vda.de/QMC/en/volume-06-part-5_032020) (accessed 2026-04-17).
- [VDA QMC webshop — Band 06 Teil 05 — 03/2020 — product page DE](https://webshop.vda.de/QMC/de/band-06-teil-05) (accessed 2026-04-17).
- VDA QMC change-summary "VDA 6.5 Product Audit, 3rd Revised Edition, March 2020 — The main changes compared to the previous version" — PDF hosted on wedeaq.se [Information and Notes PDF](https://www.wedeaq.se/wp-content/uploads/2023/10/318_12xDINA5_Information_and-Notes.pdf) (accessed 2026-04-17).
- VDA QMC White Paper "VDA 6.5 Product Audit — Assess and improve product quality" [whitepaper EN PDF](https://vda-qmc.de/wp-content/uploads/2023/06/VDA-QMC-White-Paper-VDA-6.5-EN.pdf) (accessed 2026-04-17).
- VDA QMC Publikationen page [publikationen](https://www.vda-qmc.de/publikationen/) (accessed 2026-04-17).

Reseller / distributor product pages:
- [DIN Media publication 326527434 — VDA Band 6 Teil 5](https://www.dinmedia.de/de/publikation/vda-band-6-teil-5-produktaudit/326527434) (accessed 2026-04-17).
- [Austrian Standards — VDA Band 06 Teil 5 Produktaudit](https://www.austrian-standards.at/de/shop/books/vda-band-06-teil-5-produktaudit~p3505307) (accessed 2026-04-17).
- [technormen.de VDA Band 6 Teil 5](https://www.technormen.de/publikationen/vda_band_06_teil_05_03_2020_vda-band-6-teil-5-produktaudit-3-uberarbeitete-auflage-marz-2020-1.3.2020.html) (accessed 2026-04-17).
- [EU Standards — New VDA 6.5:2020](https://www.en-standard.eu/vda-6-5-product-audit/) (accessed 2026-04-17).

Industry-expert explanations:
- [quality.de — Lexikon VDA 6.5 Produktaudit](https://www.quality.de/lexikon/vda-6-5-produktaudit/) (accessed 2026-04-17).
- [SMCT Management — Produktaudit nach VDA 6.5](https://smct-management.de/produktaudit/) (accessed 2026-04-17).
- [Marhel Group — VDA 6.5 Produktaudit Wiki](https://www.marhelgroup.de/wiki/vda-6-5-produktaudit/) (accessed 2026-04-17).
- [Vorest AG — Produktauditor VDA 6.5 Aufgaben](https://www.vorest-ag.com/Automotive-IATF-16949-VDA/Wissen/produktauditor-vda-6-5-aufgaben) (accessed 2026-04-17).
- [Automotivequal.com — VDA 6.5 Product Audit overview](https://www.automotivequal.com/vda-6-5-product-audit/) (accessed 2026-04-17).
- [Action Audit — Comparison VDA 6.3, VDA 6.5, IATF 16949, ISO 9001](https://action-audit.com/blog/comparison-of-vda63-vda65-iatf16949-and-iso9001-audits-2024-10-08) (accessed 2026-04-17).
- [Mobile2b — Comparing VDA 6.3 and VDA 6.5](https://www.mobile2b.com/blog/comparing-vda63-vda65-key-differences-automotive-standards-germany) (accessed 2026-04-17).
- [Audit-Kontor — Produktaudit VDA 6.5 services](https://www.audit-kontor.de/audit-services/produktaudit.html) (accessed 2026-04-17).
- [CSM Consulting — Produktaudit](https://csm-consulting.de/audit-management/produktaudit/) (accessed 2026-04-17).
- [extabo.de — VDA Band 6.5 Produktaudit — Stand März 2020](https://extabo.de/vda-band-6-5-produktaudit-maerz-2020/) (accessed 2026-04-17).

Training providers (VDA-QMC licence partners):
- [Euro-Symbiose — VDA 6.5 Product auditor qualification #944](https://www.euro-symbiose.com/product/944-2/) (accessed 2026-04-17).
- [topQM — VDA 6.5 Product-Auditor ID318](https://www.topqm.de/de/seminar-52) (accessed 2026-04-17).
- [Omnex — Conducting Product Audits to VDA 6.5](https://training.omnex.com/vda/conducting-product-audits-to-vda-6.5) (accessed 2026-04-17).
- [TÜV SÜD Produktauditor VDA 6.5 DE](https://www.tuvsud.com/de-de/store/akademie/seminare-management/qualitaetsmanagement/qm-automobilindustrie/1111322) (accessed 2026-04-17).
- [IQC Ide Quality Consulting — VDA Band 6, Teil 5:2020 Produktaudit](http://www.ide-qc.com/online-workshops/vda-band-6-teil-5-2020-produktaudit/) (accessed 2026-04-17).

IATF / OEM first-party:
- [IATF 16949:2016 FAQ June 2018 REV1 — PDF](https://www.iatfglobaloversight.org/wp/wp-content/uploads/2018/06/IATF-16949-FAQs_June-2018_REV1_26June2018.pdf) — items 4, 9, 10, 11, 13, 14, 15, 16, 18, 19, 20, 21 (accessed 2026-04-17).
- [VW Group Customer Specific Requirements for Suppliers — Global Supplier Manual Appendix P, 16 Oct 2017 revision — PDF](https://www.smr-automotive.com/application/files/8715/2274/0627/Appendix_P_VW_CSR.pdf) (accessed 2026-04-17).
- [techqualitypedia.com IATF 16949 Clauses](https://techqualitypedia.com/iatf-16949-clauses/) (accessed 2026-04-17).
- [certaintysoftware.com — What is VDA 6.3](https://www.certaintysoftware.com/what-is-vda-6-3/) (accessed 2026-04-17).
- [elsmar.com — The Essential VDA Standards](https://elsmar.com/elsmarqualityforum/threads/the-essential-vda-standards-vda-6-1-6-2-6-3-6-4-and-6-5.40108/) (accessed 2026-04-17).

ISO 19011 / ISO 2859 ecosystem:
- [ISO 19011:2018 page iso.org](https://www.iso.org/standard/70017.html) (accessed 2026-04-17).
- [Pretesh Biswas — ISO 19011:2018 Clause 6 Conducting an audit](https://preteshbiswas.com/2023/12/03/iso-190112018-clause-6-conducting-an-audit/) (accessed 2026-04-17).
- [DQS — ISO 19011: manage internal audits](https://www.dqsglobal.com/en/explore/blog/iso-19011-how-to-manage-audits-competently) (accessed 2026-04-17).
- [ANSI blog — ISO 2859-1:2026 AQL sampling](https://blog.ansi.org/ansi/iso-2859-1-2026-aql-sampling/) (accessed 2026-04-17).
- [qcadvisor.com AQL sample size table](https://www.qcadvisor.com/wp-content/uploads/2023/05/AQL-QCADVISOR.pdf) (accessed 2026-04-17).
- [qima.com AQL calculator](https://www.qima.com/aql-acceptable-quality-limit) (accessed 2026-04-17).

---

## Gaps and paywalled items

The following items could not be accessed in full and are marked **publicly-referenced in** above:

1. **Exact page count** of the 2020 edition. Reseller pages consistently cite ~40 pages A5; this is not contradicted by any source but the VDA webshop does not publish the page number on the free metadata. [publicly-referenced in [technormen.de, accessed 2026-04-17]; [austrian-standards.at, accessed 2026-04-17]].
2. **ISBN** of the 2020 edition. Not published on open VDA QMC pages. The DIN Media listing (326527434) is a DIN Media internal identifier rather than an ISBN. Beuth / VDA webshop require purchase to view ISBN.
3. **Verbatim table-of-contents** of the 2020 standard. The authoritative section numbers (2, 4.1, 4.2, 4.3, 4.5, 5.2, 5.3) are quoted from the VDA QMC change-summary [VDA QMC change-summary PDF, accessed 2026-04-17]. Section headings for §3, §5.1, §5.4, §6, §7 and annexes are inferred from the VDA QMC training deck (which labels the 4 sessions "Create an audit program / Audit schedule / How the audit is executed / Evaluation and reporting") and from the Euro-Symbiose course description. The Part A / Part B split used in this dossier is a consultant-ecosystem convention, not a literal standard heading.
4. **Numerical scoring formula** inside VDA 6.5 2020. The standard does not publish a mandatory scoring formula; the A/100-B/10-C/1 weighting and the 90/75 % grading thresholds cited in section 7 are **industry convention mirrored from VDA 6.3**, not a literal VDA 6.5 formula. [VW CSR Appendix P §11.3 uses VDA 6.3 thresholds explicitly, accessed 2026-04-17].
5. **IATF 16949:2016 clause 9.2.2.4 verbatim text**. The IATF 16949:2016 standard itself is paywalled. The quoted wording in §10 of this dossier is stitched together from open secondary sources that reproduce the clause fragment ("The organization shall audit products using customer-specific required approaches at appropriate stages of production and delivery to verify conformity to specified requirements.") — [techqualitypedia.com, accessed 2026-04-17]; [certaintysoftware.com, accessed 2026-04-17]. The IATF FAQ entry for 9.2.2.4 is **fully quoted** from the IATF first-party FAQ PDF [IATF 16949:2016 FAQ item 20, accessed 2026-04-17].
6. **Volkswagen Formel Q-Fähigkeit and Formel Q-Konkret** full text is proprietary to VW and its supplier portal. The quoted §11.4 "at least every 12 months for each Product manufactured as a Series Production part" is **verbatim** from a first-tier supplier's public Appendix P republication [SMR Automotive Appendix P, accessed 2026-04-17]; fuller Formel Q content is accessible only to VW suppliers via the Group Business Platform.

All verbatim quotations above carry their first-party or near-first-party citation. Where only industry-ecosystem summaries exist, the claim is marked explicitly.
