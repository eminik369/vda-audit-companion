# EU + Automotive Regulations + TISAX — Reference Pack for a Supply-Chain Quality / Audit Software

Compiled: 2026-04-17 (EU legislation current as of April 2026).
Scope: framework relevant to a SaaS platform used by OEMs and Tier-1/Tier-2 automotive suppliers for quality management, supplier audits, incident capture, and evidence storage. Cross-references EU general law, EU product / type-approval law, German transposition, UNECE WP.29 vehicle regulations, automotive ISO standards, and the TISAX / VDA ISA assessment scheme.

All CELEX numbers, OJ citations, and dates below were cross-checked on EUR-Lex, European Commission, UNECE, ENX Association, ISO, IATF, and the German BGBl. / BSI sources cited at the foot of each section.

---

## 0. Executive reading order

For a quality-audit software processing supplier-level evidence, the binding obligation stack (strongest first) is:

1. **GDPR (2016/679)** — any personal data in audit records, user accounts, evidence uploads.
2. **NIS2 (Directive (EU) 2022/2555)** — the SaaS provider itself may be in scope as an "ICT service management" / "digital infrastructure" provider, and customers in automotive manufacturing are "Important entities".
3. **EU AI Act (Regulation (EU) 2024/1689)** — if any AI-assisted feature (non-conformity scoring, document summarisation, predictive risk) is embedded. Most likely "limited risk" (transparency), but any HR/biometric use escalates to "high risk".
4. **UNECE R155 / R156 + ISO/SAE 21434** — indirectly binding: customer (OEM) contract will flow down CSMS / SUMS evidence requirements that the audit software must capture.
5. **TISAX (VDA ISA 6.0)** — market access prerequisite: every German and most European OEM contractually requires a TISAX label at AL2 or AL3 before a supplier (or a SaaS vendor processing prototype / confidential OEM data) can onboard.
6. **EU General Safety Regulation 2019/2144 + Type-Approval 2018/858 + GPSR 2023/988 + ProdHaftG/ProdSG (DE)** — product-side context: shapes what OEMs must audit at Tier-1, hence what the software has to evidence.
7. **ISO 26262** — product-side functional safety evidence chain.

---

## 1. GDPR — Regulation (EU) 2016/679

| Field | Value |
|---|---|
| CELEX | **32016R0679** |
| Full title | Regulation (EU) 2016/679 of the European Parliament and of the Council of 27 April 2016 on the protection of natural persons with regard to the processing of personal data and on the free movement of such data, and repealing Directive 95/46/EC (General Data Protection Regulation) |
| OJ citation | OJ L 119, 4.5.2016, p. 1–88 |
| Adopted | 2016-04-27 |
| Entry into force | 2016-05-24 (20th day after OJ publication) |
| Date of application | **2018-05-25** (Art. 99) |
| Consolidated since | 2018-05-25; corrigenda in OJ L 127, 23.5.2018 |
| URL | https://eur-lex.europa.eu/eli/reg/2016/679/oj |

### 1.1 Articles most relevant to an audit-software vendor

**Article 32 — Security of processing.** Requires controller and processor to implement "appropriate technical and organisational measures" scaled to risk, including (a) pseudonymisation and encryption of personal data; (b) the ability to ensure the ongoing confidentiality, integrity, availability, and resilience of processing systems and services; (c) the ability to restore availability and access to personal data in a timely manner in the event of a physical or technical incident; (d) a process for regularly testing, assessing, and evaluating the effectiveness of those measures. Directly maps to SOC 2 CC-series and to VDA ISA 6.0 chapters 5–8 (Operations / Communications / Asset management). For a SaaS processor this is the core Art. 28 DPA obligation.

**Article 30 — Records of processing activities (ROPA).** Both controller-side (Art. 30(1)) and processor-side (Art. 30(2)) ROPAs must list: name/contact of controller or processor, categories of processing, categories of data subjects and personal data, recipients, transfers to third countries, envisaged retention periods, and a general description of Art. 32 measures. An audit-software product must expose a processor-side ROPA to its customers and should ship a ROPA-generation feature for its customers' own Article 30 duty because the audit trails themselves are a processing activity.

**Article 5(1)(e) — Storage limitation / retention.** Audit logs that contain personal data (auditor names, auditee staff names, interview excerpts) are not exempt. Typical guidance: logs not older than 6 months (CNIL recommendation for security logs), longer only with documented purpose. Where audit records are legally required as evidence (e.g. IATF 16949 — "retained documented information"), that documented retention schedule is the lawful-ground anchor under Art. 6.

**Articles 12–22 — Data subject rights.** Audit software must support access, rectification, erasure, and restriction requests. Tension: audit trails must also be tamper-evident (IATF 16949, VDA ISA 6.0 §5.2.7). The usual pattern: cryptographically-sealed immutable log + separate "subject" index that can be unlinked/redacted without breaking the hash chain.

**Article 33 — Breach notification.** 72-hour notification to the supervisory authority; processor must notify controller "without undue delay". This obligation compounds with NIS2 Art. 23 for entities dual-regulated.

Sources:
- EUR-Lex GDPR ELI: https://eur-lex.europa.eu/eli/reg/2016/679/oj
- European Commission, legal framework: https://commission.europa.eu/law/law-topic/data-protection/legal-framework-eu-data-protection_en
- Consolidated text: https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:02016R0679-20160504

---

## 2. EU AI Act — Regulation (EU) 2024/1689

| Field | Value |
|---|---|
| CELEX | **32024R1689** |
| Full title | Regulation (EU) 2024/1689 of the European Parliament and of the Council of 13 June 2024 laying down harmonised rules on artificial intelligence and amending Regulations (EC) No 300/2008, (EU) No 167/2013, (EU) No 168/2013, (EU) 2018/858, (EU) 2018/1139 and (EU) 2019/2144 and Directives 2014/90/EU, (EU) 2016/797 and (EU) 2020/1828 (Artificial Intelligence Act) |
| OJ citation | OJ L 2024/1689, 12.7.2024 |
| Adopted | 2024-06-13 |
| OJ publication | 2024-07-12 |
| Entry into force | **2024-08-01** (20th day after OJ) |
| URL | https://eur-lex.europa.eu/eli/reg/2024/1689/oj |

### 2.1 Staged application (Art. 113)

| Trigger | Date | What applies |
|---|---|---|
| Art. 4 (AI literacy) + Art. 5 (prohibitions) + Ch. I general provisions | **2025-02-02** | Employers/users of AI systems must ensure staff "AI literacy". Prohibited practices (social scoring, manipulative AI, untargeted facial scraping, real-time biometric ID with narrow carve-outs) become unlawful. |
| Ch. V (GPAI models) + Ch. III §4 (notifying authorities) + Ch. VII (governance) + Ch. XII (penalties except GPAI fines) + Art. 78 (confidentiality) | **2025-08-02** | GPAI providers' documentation/copyright/transparency duties; Member State appointments. |
| Most obligations (high-risk AI, transparency Art. 50, post-market monitoring, conformity assessment, registration) | **2026-08-02** | Core compliance regime goes live for new high-risk systems and Art. 50 transparency for general users. |
| Art. 6(1) — high-risk AI that is a safety component of a product regulated under Annex I Section A (including type-approval regulation 2018/858 and general safety 2019/2144) | **2027-08-02** | Later cut-over to align with the sectoral conformity-assessment cycle. |

### 2.2 Classification for a quality/audit SaaS

Most features of a supplier-audit platform fall in the **"limited risk"** band: chatbots, document summarisation, and defect-pattern clustering that feed into a human reviewer. Concretely:
- Art. 50 transparency: users must be told they're interacting with an AI (chatbot), AI-generated text must be labelled, synthetic media flagged.
- Art. 4 AI literacy obligations apply regardless of risk class for any deployer.

Escalations to **"high risk"** if the product does any of:
- **HR / workforce monitoring** (Annex III §4): ranking auditors, scoring employees, access to promotion.
- **Biometric categorisation or emotion recognition in the workplace** (Annex III §1) — almost always in scope even if presented as "attention check".
- **Critical infrastructure safety** component (Annex III §2).
- **Safety component of a regulated product** (Annex I) — e.g. if the audit AI is embedded in a component that itself requires type-approval. For an SaaS this is unlikely, but an AI model that scores supplier-side functional-safety deliverables could conceivably be integrated into an OEM's type-approval evidence chain, and contractually should avoid that path.

High-risk triggers Art. 9 (risk management), Art. 10 (data governance), Art. 11 (tech documentation), Art. 12 (logging), Art. 13 (transparency to deployer), Art. 14 (human oversight), Art. 15 (accuracy/robustness/cyber), Art. 17 (QMS), Art. 72 (post-market monitoring).

**Interaction with the Product Liability Directive 2024/2853** (see §7b below): AI systems are explicitly "products" — defective AI outputs can trigger product-liability claims even if the underlying SaaS is "limited risk" under the AI Act.

Sources:
- EUR-Lex AI Act ELI: https://eur-lex.europa.eu/eli/reg/2024/1689/oj
- Commission, Shaping Europe's Digital Future: https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai
- AI Act explorer timeline: https://artificialintelligenceact.eu/implementation-timeline/
- White & Case alert (OJ publication): https://www.whitecase.com/insight-alert/long-awaited-eu-ai-act-becomes-law-after-publication-eus-official-journal

---

## 3. NIS2 — Directive (EU) 2022/2555

| Field | Value |
|---|---|
| CELEX | **32022L2555** |
| Full title | Directive (EU) 2022/2555 of the European Parliament and of the Council of 14 December 2022 on measures for a high common level of cybersecurity across the Union, amending Regulation (EU) No 910/2014 and Directive (EU) 2018/1972, and repealing Directive (EU) 2016/1148 (NIS 2 Directive) |
| OJ citation | OJ L 333, 27.12.2022, p. 80–152 |
| Adopted | 2022-12-14 |
| OJ publication | 2022-12-27 |
| Entry into force | 2023-01-16 |
| Transposition deadline | **2024-10-17**; application by Member States from **2024-10-18** |
| Repeal of NIS1 | 2024-10-18 |
| URL | https://eur-lex.europa.eu/eli/dir/2022/2555/oj |

### 3.1 Sector classification (Annex I / II)

18 sectors across the two annexes.
- **Annex I (Essential)**: energy, transport, banking, financial market infrastructure, health, drinking water, waste water, digital infrastructure (IXPs, DNS, TLDs, cloud computing service providers, data centre services, content delivery networks, trust service providers, electronic communications networks), ICT service management (B2B), public administration, space.
- **Annex II (Important)**: postal & courier, waste management, chemicals (manufacture, production & distribution), food (production, processing, distribution), **manufacturing** (medical devices, computers & electronics, electrical equipment, machinery, **motor vehicles, trailers & semi-trailers — NACE C.29**, other transport equipment), digital providers (online marketplaces, search engines, social networking), research.

**An automotive manufacturer (OEM or Tier-1) therefore sits in Annex II — "Important entity"**, provided it meets size thresholds (≥250 staff or €50M turnover, or €43M balance sheet). Important entity = reactive supervision, fines up to **€7M or 1.4% of global annual turnover**.

**A SaaS vendor** providing the quality / audit tool to those manufacturers can itself be in scope as a "cloud computing service" (Annex I) or "ICT service management, B2B" (Annex I) — typically Essential entity. Fines up to **€10M or 2%** of global turnover.

### 3.2 Key obligations (Art. 21, Art. 23)

- **Art. 21 — Risk management measures** (ten themes): policies; incident handling; business continuity including backups and disaster recovery and crisis management; supply-chain security; security in acquisition/development/maintenance; policies on effectiveness assessment; cyber hygiene + training; cryptography & encryption policies; HR security, access control and asset management; MFA / continuous authentication / secured voice, video, text communications / secured emergency communications.
- **Art. 23 — Incident reporting cascade** for "significant incidents":
  - **24h — early warning** (suspicion of unlawful / malicious cause, cross-border impact).
  - **72h — incident notification** (severity, impact, indicators of compromise).
  - At request of CSIRT — interim report.
  - **1 month — final report**.
- **Art. 24 — Use of European cybersecurity certification schemes** may be mandated by the Commission.
- **Art. 32–34 — Supervision & enforcement**, including management-body liability (Art. 20 training + accountability).

### 3.3 Germany transposition status (as of 2026-04)

| Milestone | Date | Note |
|---|---|---|
| Bundestag passed NIS2UmsuCG | 2025-11-13 | Final Bundestag vote |
| Bundesrat approval | 2025-11-21 | |
| BGBl publication | 2025-12-05 | BGBl I 2025, 301 |
| **Entry into force in Germany** | **2025-12-06** | No transition period |
| Registration deadline with BSI | 2026-03-06 | 3 months from entry into force |
| "Particularly important" entities — deadline to show measures | 2028-12 | 3 years from entry into force |

Germany missed the 2024-10-17 EU deadline by ~14 months; the Commission opened infringement procedures against 23 Member States. The law revises the BSI-Gesetz (BSIG) substantially and amends EnWG, TKG, and sector statutes. ~29,500 entities across 18 sectors become directly regulated. Automotive OEMs and most Tier-1 suppliers are "important entities" (wichtige Einrichtung, §28 BSIG neu).

Sources:
- EUR-Lex NIS2: https://eur-lex.europa.eu/eli/dir/2022/2555/oj
- Commission NIS2 page: https://digital-strategy.ec.europa.eu/en/policies/nis2-directive
- BSI press release 2025-11-13: https://www.bsi.bund.de/DE/Service-Navi/Presse/Pressemitteilungen/Presse2025/251113_NIS-2-Umsetzungsgesetz.html
- BGBl I 2025, 301: https://www.recht.bund.de/bgbl/1/2025/301/VO.html
- OpenKRITIS tracker: https://www.openkritis.de/it-sicherheitsgesetz/nis2-umsetzung-gesetz-cybersicherheit.html

---

## 4. EU General Safety Regulation — Regulation (EU) 2019/2144 (GSR 2)

| Field | Value |
|---|---|
| CELEX | **32019R2144** |
| Full title | Regulation (EU) 2019/2144 of the European Parliament and of the Council of 27 November 2019 on type-approval requirements for motor vehicles and their trailers, and systems, components and separate technical units intended for such vehicles, as regards their general safety and the protection of vehicle occupants and vulnerable road users |
| OJ citation | OJ L 325, 16.12.2019, p. 1–40 |
| Adopted | 2019-11-27 |
| OJ publication | 2019-12-16 |
| Entry into force | 2020-01-05 |
| Date of application | **2022-07-06** (Art. 17) |
| URL | https://eur-lex.europa.eu/eli/reg/2019/2144/oj |

### 4.1 Mandatory features (rolling phases)

- **Phase 1 — 2022-07-06** (new vehicle types): ISA (Intelligent Speed Assistance), alcohol-interlock installation facilitation, driver drowsiness & attention warning (DDAW), emergency stop signal (ESS), reversing detection, event data recorder (EDR), cybersecurity (bridges into UNECE R155 adoption by reference).
- **Phase 2 — 2024-07-07** (all new registrations): the above now mandatory on every newly registered vehicle.
- **Phase 3 — 2026-07-07** (new types): ADDW (advanced driver distraction warning), enhanced AEB with pedestrian / cyclist detection; further EDR data points.
- **Phase 3b — 2028-07-07** (all registrations): 2026 requirements extended to all new registrations.

Amended by Regulation (EU) 2024/1689 (AI Act) with AI-literacy/safety hooks for AI-containing vehicle systems — consolidated text CELEX 02019R2144-20240707 reflects that amendment.

Sources:
- EUR-Lex consolidated: https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:02019R2144-20240707
- TÜV SÜD summary: https://www.tuvsud.com/en/knowledge-hub/articles/revision-of-the-eu-general-safety-regulation
- Commission road-safety page: https://road-safety-charter.ec.europa.eu/

---

## 5. EU Type-Approval Regulation — Regulation (EU) 2018/858 (WVTA framework)

| Field | Value |
|---|---|
| CELEX | **32018R0858** |
| Full title | Regulation (EU) 2018/858 of the European Parliament and of the Council of 30 May 2018 on the approval and market surveillance of motor vehicles and their trailers, and of systems, components and separate technical units intended for such vehicles, amending Regulations (EC) No 715/2007 and (EC) No 595/2009 and repealing Directive 2007/46/EC |
| OJ citation | OJ L 151, 14.6.2018, p. 1–218 |
| Adopted | 2018-05-30 |
| Entry into force | 2018-07-04 |
| Date of application | **2020-09-01** |
| URL | https://eur-lex.europa.eu/eli/reg/2018/858/oj |

### 5.1 What changed vs. Directive 2007/46/EC

- **Independent testing**: type-approval authorities must actively spot-check in-service vehicles; Commission can now run surveillance at EU level.
- **Designated technical services** subject to accreditation and peer review.
- **Whole-Vehicle Type-Approval (WVTA)** concept retained; components/STUs approved separately.
- **Recall-type corrective actions** can be ordered Union-wide; fines up to €30,000 per non-compliant vehicle.
- Reference framework for UNECE regulations (including R155/R156) under its Annex II.

Relevance to audit software: a Tier-1 supplier under WVTA must maintain documented conformity-of-production (CoP) evidence and provide it to the approval authority on request. Audit software captures the process-side evidence trail (production inspection, escalations, 8Ds).

Source: https://european-accreditation.org/regulation-on-the-approval-and-market-surveillance-of-motor-vehicles-starts-to-apply/

---

## 6. GPSR — Regulation (EU) 2023/988

| Field | Value |
|---|---|
| CELEX | **32023R0988** |
| Full title | Regulation (EU) 2023/988 of the European Parliament and of the Council of 10 May 2023 on general product safety, amending Regulation (EU) No 1025/2012 and Directive (EU) 2020/1828, and repealing Directive 2001/95/EC of the European Parliament and of the Council and Council Directive 87/357/EEC |
| OJ citation | OJ L 135, 23.5.2023, p. 1–50 |
| Adopted | 2023-05-10 |
| Entry into force | 2023-06-12 |
| Date of application | **2024-12-13** |
| URL | https://eur-lex.europa.eu/eli/reg/2023/988/oj |

### 6.1 Key points

- Replaces General Product Safety Directive 2001/95/EC (and the deceptive-appearance Directive 87/357/EEC).
- **Directly applicable** (Regulation, not Directive) — no national implementing statute needed to create obligations, though national enforcement statutes remain (in Germany, ProdSG was re-issued 2026-02-19 to align enforcement rules).
- Broader scope: new, used, refurbished, AI-enabled, online-sold products; online marketplace liabilities (Art. 22).
- Article 8 risk assessment & mandatory recall procedures (standardised recall notice template).
- Article 20 accident reporting obligation to Safety Business Gateway within 2 working days.

For automotive, GPSR applies to **non-type-approved products** or aftermarket consumer goods (replacement parts, accessories, DIY kits). Vehicles covered by 2018/858 + 2019/2144 remain in the sectoral regime, but a supplier's aftermarket product line can still fall under GPSR.

Source: https://eur-lex.europa.eu/eli/reg/2023/988/oj ; https://trade.ec.europa.eu/access-to-markets/en/news/eus-general-product-safety-regulation-gpsr-new-era-consumer-protection

---

## 7. German Product Liability Act (ProdHaftG) & Product Safety Act (ProdSG)

### 7.a ProdHaftG (Produkthaftungsgesetz) — current + reform pipeline

- Original law of 1989, most recently consolidated in BGBl., last amendment 2021.
- Implements the old Product Liability Directive 85/374/EEC. Regime: strict liability of the manufacturer for damage caused by defective products (Art. 1).
- **Reform in progress**: BMJ draft bill published 2025-09-11 to implement **Directive (EU) 2024/2853** (CELEX 32024L2853, the new Product Liability Directive). MS transposition deadline **2026-12-09**.
- New regime (expected effective by end-2026): (i) definition of "product" expanded to electricity, digital design documents, raw materials, and **software including AI systems**; (ii) liable parties extended to importers, authorised representatives, fulfilment service providers, refurbishers, online platforms; (iii) presumptions of defectiveness where technical complexity makes proof disproportionately burdensome; (iv) disclosure obligations for defendants; (v) longer extinction period (25 years for latent personal-injury harm).

**Relevance for audit software**: once in force, non-conformities and insufficient patching of the SaaS become potential product-liability triggers — software is explicitly a "product". Audit-trail evidence of security due-diligence (patch cadence, penetration tests, vulnerability disclosures) directly rebuts a presumption of defect.

Sources:
- Reed Smith briefing: https://www.reedsmith.com/articles/the-german-draft-implementation-bill-of-the-eu-product-liability-directive/
- EUR-Lex 2024/2853: https://eur-lex.europa.eu/eli/dir/2024/2853/oj

### 7.b ProdSG (Produktsicherheitsgesetz)

- Current consolidated version: ProdSG 2021 as amended by the **Act of 2026-02-19** aligning with GPSR (EU) 2023/988.
- Establishes enforcement architecture (market surveillance authorities of the Länder), administrative fines (up to €100,000), notification to central product-safety database.
- Non-GPSR provisions (technical requirements for non-consumer products, CE-marking crossover) are retained.
- English text (pre-2026): https://www.gesetze-im-internet.de/englisch_prodsg/

---

## 8. UNECE R155 — Cyber Security & Cyber Security Management System (CSMS)

| Field | Value |
|---|---|
| Document | UN Regulation No. 155 (ECE/TRANS/WP.29/2020/79) |
| Adoption | 2020-06 (WP.29 122nd session) |
| Entry into force | **2021-01-22** |
| Mandatory for new vehicle types | **2022-07-01** (EU, UK, Japan, Korea) |
| Mandatory for **all** new vehicles produced | **2024-07-01** (EU — tied to GSR 2) |
| Contracting parties | 1958 Agreement parties adopting R155 — EU Member States via Regulation 2019/2144 |
| URL | https://unece.org/transport/vehicle-regulations |

### 8.1 Substance

- Applies to **M, N categories** plus **O category trailers if fitted with at least one electronic control unit** and **L category** (voluntary today, proposed mandatory by 2029).
- Manufacturer must have an audited **CSMS** — documented processes for (a) risk identification, assessment, treatment; (b) monitoring of cyber threats, vulnerabilities, and attacks (TARA methodology); (c) incident response; (d) supplier risk management — direct flow-down to Tier-1/Tier-2; (e) reporting of new attacks to the Type-Approval Authority (ongoing during type life).
- CSMS certificate valid 3 years; vehicle-type approval is granted per type on condition of a valid CSMS.
- Explicit reference that an organisational CSMS must cover the **entire supply chain** — the rationale for TISAX/ISO 21434 flow-down.

### 8.2 Supplier-side implications

Tier-1 suppliers receive **"Customer-Specific Requirements"** from OEMs mandating ISO/SAE 21434 processes and TISAX assessment as evidence. Contracts typically require:
- Vulnerability disclosure mechanism.
- TARA evidence per delivered component.
- Notification to OEM within 24–72h of any discovered vulnerability.
- Audit-right clauses with ≥72h notice and access to the supplier's CSMS documentation.

Source: https://unece.org/transport/documents/2021/03/standards/un-regulation-no-155-cyber-security-and-cyber-security

---

## 9. UNECE R156 — Software Update & Software Update Management System (SUMS)

| Field | Value |
|---|---|
| Document | UN Regulation No. 156 (ECE/TRANS/WP.29/2020/80) |
| Adoption | 2020-06 |
| Entry into force | **2021-01-22** |
| Mandatory new types | **2022-07-01** |
| Mandatory all new vehicles | **2024-07-01** |
| URL | https://unece.org/transport/documents/2021/03/standards/un-regulation-no-156-software-update-and-software-update |

### 9.1 Substance

- Documented SUMS processes: identification of all software, integrity & authenticity of updates, roll-back mechanism, user notification, OTA prerequisites (vehicle state, connection integrity), re-homologation triggers for "substantially different" functions.
- OEM must maintain a **Register of Software Identification Numbers (RXSWIN)** per type.
- Every update must be traceable — supplier deliveries included.

Relevance to audit software: non-regulated but audit-trail-critical. A quality/audit tool deployed at a Tier-1 supplier must be able to record (a) software build identifier shipped to OEM, (b) linked test reports, (c) vulnerability patch status. TISAX AL3 with "Strictly Confidential" label is typically required for hosting such data.

---

## 10. ISO/SAE 21434:2021 — Road vehicles — Cybersecurity engineering

| Field | Value |
|---|---|
| Publication | **2021-08** |
| Status | Joint ISO + SAE International standard |
| URL | https://www.iso.org/standard/70918.html |

### 10.1 Scope & structure

- Covers E/E systems in road vehicles throughout the entire lifecycle — concept, development, production, operation, maintenance, decommissioning.
- Imposes **Cybersecurity Management System** at the organisation (Clause 5) and project (Clauses 6 and 8–14) level; distributed cybersecurity activities between OEM and suppliers (Clause 7).
- **TARA** (Threat Analysis & Risk Assessment, Clause 15) is the central artefact. Outcomes: cybersecurity goals, cybersecurity concept, cybersecurity requirements.
- **CAL** (Cybersecurity Assurance Level, informative) as analogue to ASIL.
- Widely accepted by Type-Approval Authorities as fulfilling R155 Annex 5 technical content.

### 10.2 Relationship to R155

R155 is the *regulation*; ISO/SAE 21434 is the *engineering standard* by which conformity is usually demonstrated. R155 does not mandate ISO/SAE 21434, but in practice OEMs' audit scripts are based on it.

Source: https://www.iso.org/standard/70918.html

---

## 11. ISO 26262:2018 — Road vehicles — Functional safety

| Field | Value |
|---|---|
| First edition | 2011 |
| Second edition | **2018-12** (extended scope from passenger cars to all road vehicles except mopeds) |
| Parts | 1 Vocabulary, 2 Management of functional safety, 3 Concept phase, 4 Product development at the system level, 5 PD at hardware level, 6 PD at software level, 7 Production/operation/service/decommissioning, 8 Supporting processes, 9 ASIL-oriented and safety-oriented analyses, 10 Guidelines, 11 Guidelines on application to semiconductors (2018 addition), 12 Adaptation for motorcycles (2018 addition) |
| URL | https://www.iso.org/publication/PUB200262.html |

Integrates with R155 / ISO/SAE 21434 via the cybersecurity-safety interface (shared TARA inputs; joint functional safety + cybersecurity concept). For a Tier-1, an audit-software product is the daily workbench for ASIL decomposition tracking, safety case evidence, and interface agreements with the OEM.

---

## 12. TISAX — Trusted Information Security Assessment Exchange

### 12.1 Governance

- **Operator**: **ENX Association** (registered Frankfurt am Main / Paris), member-owned by VDA, SMMT (UK), CCFA (FR), ACEA, plus Tier-1 suppliers.
- **Basis**: **VDA ISA 6.0** catalogue, released 2023-10-16, **mandatory for new assessments ordered from 2024-04-01**.
- Assessments are performed by ENX-approved **TISAX Audit Providers** (e.g. TÜV, DEKRA, DNV, cis-cert, Bureau Veritas).
- Results are exchanged in the **ENX Portal** (https://portal.enx.com) via Assessment IDs; validity normally 3 years.

### 12.2 Assessment Levels (AL)

| AL | Method | Typical trigger |
|---|---|---|
| **AL 1** | Self-assessment only (no auditor) | Internal benchmark, not accepted by most OEMs |
| **AL 2** | Self-assessment + auditor plausibility check, interviews mostly remote, optional sampled site visit | Used for "Confidential" label or the "Info-security basic" objective |
| **AL 3** | Full on-site audit + document review + evidence sampling | Required for "Strictly confidential", "High / Very High availability", "Prototype protection", "Data processing — advanced" |

### 12.3 Assessment Objectives (labels) under VDA ISA 6.0

Total **12 labels** (6 general + 4 prototype + 2 data).

General (Information Security / Availability):
1. Confidential — replaces old "Info High".
2. Strictly Confidential — replaces old "Info Very High".
3. High Availability — new category under ISA 6.0.
4. Very High Availability — new category under ISA 6.0.
5. Info Security with special requirements (e.g. "Automotive" baseline in cross-industry deployments).
6. Special protection (bespoke — rarely used).

Prototype Protection:
7. Proto Parts.
8. Proto Vehicles.
9. Test Vehicles.
10. Events & Shootings.

Data Processing (Art. 28 GDPR alignment):
11. Data Processing — basic (AL 2).
12. Data Processing — advanced / special categories (AL 3).

For an audit-software SaaS hosting OEM data: minimum expected label set is **"Confidential" + "High Availability" + "Data Processing — basic"** at **AL 2**. If the product stores prototype photos or strictly confidential design documents, step up to **"Strictly Confidential" + "Proto Parts" + "Data Processing — advanced"** at **AL 3**.

### 12.4 Maturity levels (per control)

Every ISA control is scored on a 0–5 maturity scale (Common Assessment Model). Target is **≥ 3** ("Established / quantitatively managed"); critical controls often require **≥ 4**. Below 3 requires a corrective-action plan; below 2 blocks the label grant.

Sources:
- ENX Portal TISAX: https://portal.enx.com/en-us/TISAX/
- ENX Association: https://enx.com/en-US/tisax/
- ENX News — ISA 6 labels: https://portal.enx.com/en-US/news/Changes-to-TISAX-Labels-ISA-six-Release/
- TISAX Participant Handbook: https://www.enx.com/handbook/tisax-participant-handbook.html
- VDA Information Security page: https://www.vda.de/en/topics/digitization/data/information-security

---

## 13. VDA ISA 6.0 — Control catalogue (structure & control families)

VDA ISA 6.0 consolidates the earlier ISA 5.x + two sub-catalogues into a single English-leading document (first fully-English edition), aligned to ISO/IEC 27001:2022 Annex A + NIST CSF 1.1.

### 13.1 Three catalogues in one workbook

1. **Information Security** (7 chapters, ~41 controls).
2. **Prototype Protection** (4 sub-catalogues: Proto Parts, Proto Vehicles, Test Vehicles, Events & Shootings).
3. **Data Protection** (12 controls aligned with GDPR Art. 28–32).

### 13.2 Information Security chapters (ISA 6.0)

| § | Domain | Representative controls |
|---|---|---|
| 1 | IS Policies & Organisation | IS strategy, roles & responsibilities, management review, independent review |
| 2 | Human Resources | On-/off-boarding, background checks, awareness training |
| 3 | Physical Security & Asset Management | Physical zones, equipment protection, media handling, asset inventory (incl. cloud assets), data classification |
| 4 | Identity & Access Management | Access rights lifecycle, privileged access, MFA, cryptographic key management |
| 5 | IT Security / Cyber Security | **5.1 Network segregation**, **5.2 Operations (incl. 5.2.7 logging & monitoring)**, **5.3 Change management**, **5.4 Vulnerability management**, **5.5 Secure development**, **5.6 Acquisition & maintenance**, **5.7 Cryptography**, **5.8 Secure configuration** |
| 6 | Supplier Relationships | Supplier IS agreements, ongoing supplier audits, cloud service provider due diligence |
| 7 | Compliance | Legal, regulatory, contractual compliance; IS in audit; BCM / IT-service continuity; incident management & reporting |

### 13.3 Prototype Protection chapters

- **8 Physical / Organisational Prototype Protection** (fenced areas, shielded transport, visitor NDAs).
- **9 Handling Prototype Vehicles** (plate covers, test-track access).
- **10 Trials & Test Procedures**.
- **11 Events & Film Shootings**.

### 13.4 Data Protection chapter

- 12 controls mirroring GDPR Art. 28 processor duties, Art. 30 ROPA, Art. 32 security measures, Art. 33 breach, plus sub-processor management and international transfers (Chapter V GDPR / Schrems II).

### 13.5 Cross-mapping (selected)

| VDA ISA 6.0 control | ISO 27001:2022 Annex A | NIS2 Art. 21 theme | GDPR article |
|---|---|---|---|
| 1.1.1 IS policy | A.5.1 | (a) policies | Art. 24 |
| 5.2.7 Logging & monitoring | A.8.15, A.8.16 | (b) incident handling | Art. 32(1)(b)(d) |
| 6.1 Supplier IS | A.5.19–A.5.22 | (d) supply-chain security | Art. 28 |
| 7.4 Incident mgmt | A.5.24–A.5.28 | (b) incident handling | Art. 33/34 |
| 7.5 BCM | A.5.29–A.5.30 | (c) business continuity | Art. 32(1)(c) |

Sources:
- DEKRA info-sheet: https://dekraprod-media.e-spirit.cloud/57956817-e658-4b8c-8c3a-2d15978dc5d6/media/tisax-vda-isa-6-0-infosheet.pdf
- DQS: https://www.dqsglobal.com/en/explore/blog/isa-catalog-6-0-valid-from-2024
- VDA ISA Berater (EN): https://vda-isa-berater.com/en/vda-isa-catalog-6/

---

## 14. How TISAX + IATF 16949 + UNECE R155 overlap for a Tier-1 supplier

### 14.1 What each framework asks for

| | IATF 16949:2016 | TISAX (VDA ISA 6.0) | UNECE R155 (via ISO/SAE 21434) |
|---|---|---|---|
| Governing body | IATF (OEMs) | ENX Association (VDA et al.) | UNECE WP.29 (regulatory) |
| Nature | Contractual QMS certification | Contractual ISMS assessment | Legal type-approval prerequisite |
| Scope | Production quality + service parts | Information security + prototype + data | Vehicle cybersecurity across lifecycle |
| Audit cadence | Annual surveillance + 3-yearly re-cert | 3-year cycle | 3-year CSMS + per-type re-assessment |
| Customer-specific requirements flow-down | Heavy (CSR documents) | Typical: label set per OEM | TARA + SOC/IR flow-down |
| Recognised basis | ISO 9001 + auto-specific sections | ISO 27001 (Annex A) + VDA ISA | ISO/SAE 21434 + ISO 26262 interface |

### 14.2 Overlapping obligations (single-pane-of-glass view)

- **Document control & retained records**: IATF 8.3.2 (design & development inputs/outputs), ISA 6.0 §1.1 (IS policies), R155 CSMS documentation. → Audit-software benefit: one evidence store, tagged per framework.
- **Competence & training**: IATF 7.2 (on-the-job training + auditor qualification), ISA 6.0 §2.3 (awareness), R155 CSMS clause on cybersecurity training, + AI Act Art. 4 AI literacy. → Single competence matrix.
- **Supplier management**: IATF 8.4 + MAQMSR (minimum automotive QMS requirements for sub-tier), ISA 6.0 §6.1, R155 §7.3.5 (supplier dependencies in TARA), NIS2 Art. 21(d). → Unified supplier-risk register.
- **Non-conformity & corrective action**: IATF 10.2.3 (problem solving, 8D), ISA 6.0 §7.4 (incident mgmt), R155 (ongoing attack reporting to TAA), AI Act Art. 72 (post-market monitoring), NIS2 Art. 23 (24/72h reporting). → Shared incident workflow with framework-specific branches for notifications.
- **Change management**: IATF 8.5.6 (control of changes, PPAP), ISA 6.0 §5.3, R155 SUMS-bridge (every change to safety-relevant SW triggers a sub-process). → One CMDB + change board.
- **Business continuity**: IATF 6.1.2.3 (contingency plans), ISA 6.0 §7.5, NIS2 Art. 21(c). → Joint BCM/DR plan.

### 14.3 Typical audit-software feature checklist to support the overlap

- Evidence library with tri-tag (IATF / TISAX control / R155 clause).
- TARA workbench feeding into the R155 cybersecurity concept + ISO 26262 safety case.
- 8D / CAPA workflow (IATF) with a side-branch for "security incident" (ISA §7.4 + NIS2 Art. 23 + R155 reporting).
- Supplier-risk register with TISAX label & IATF scope per supplier.
- ROPA / DPA register (GDPR Art. 30) with sub-processor inventory.
- AI-output labelling + model-card repository (AI Act Art. 50 + Art. 13).
- Retention schedules aligned with IATF (15-year PPAP retention common), GDPR Art. 5(1)(e), and NIS2 log-retention expectations (≥ 6 months).
- Tamper-evident audit trail (hash-chained) to satisfy both IATF retained-records and NIS2 Art. 21(e).
- Incident reporting wizards with jurisdiction-aware timers: 24h early warning, 72h report, 1-month final (NIS2); 72h to SA + "undue delay" to controller (GDPR); 2-working-day accident reporting (GPSR); OEM-specific SLA for R155 vulnerability disclosure.

---

## 15. Timeline chart — obligations for a Tier-1 automotive supplier, 2024–2028

```mermaid
gantt
    title Automotive Tier-1 — EU + UNECE + TISAX obligation map (2024–2028)
    dateFormat  YYYY-MM-DD
    axisFormat  %Y-%m

    section GDPR
    Already applicable (since 2018-05-25)       :done, gdpr, 2024-01-01, 2028-12-31

    section NIS2 Germany (NIS2UmsuCG)
    NIS2 transposition deadline (EU)            :milestone, 2024-10-17, 0d
    DE NIS2UmsuCG in force                      :milestone, crit, 2025-12-06, 0d
    BSI registration window closed              :milestone, 2026-03-06, 0d
    DE measures evidence deadline               :milestone, 2028-12-06, 0d

    section EU AI Act
    Art. 5 prohibitions + Art. 4 literacy       :milestone, crit, 2025-02-02, 0d
    GPAI + governance                           :milestone, 2025-08-02, 0d
    Most obligations (incl. high-risk, Art. 50) :milestone, crit, 2026-08-02, 0d
    Art. 6(1) high-risk in regulated products   :milestone, crit, 2027-08-02, 0d

    section UNECE R155 / R156
    New vehicle types require CSMS + SUMS       :done, 2022-07-01, 2024-06-30
    All new EU vehicles CSMS+SUMS mandatory     :crit, 2024-07-01, 2028-12-31

    section EU GSR 2  (2019/2144)
    Phase 2 — all new registrations             :crit, 2024-07-07, 2026-07-06
    Phase 3 — new types ADDW/AEB pedestrian     :crit, 2026-07-07, 2028-07-06
    Phase 3b — all registrations                :crit, 2028-07-07, 2028-12-31

    section GPSR (2023/988)
    Applicable                                  :crit, 2024-12-13, 2028-12-31

    section Product Liability (DE + EU 2024/2853)
    EU PLD 2024/2853 transposition deadline     :milestone, crit, 2026-12-09, 0d
    DE ProdHaftG reform expected effective      :milestone, 2026-12-31, 0d

    section TISAX / VDA ISA
    VDA ISA 6.0 mandatory for new assessments   :milestone, crit, 2024-04-01, 0d
    Typical 3-year re-assessment cycle          :active, 2024-04-01, 2027-04-01

    section IATF 16949
    Annual surveillance audits                  :active, 2024-01-01, 2028-12-31
    Re-certification cycle (nominal 3y)         :active, 2024-01-01, 2027-01-01
```

### 15.1 Same data, plain-text table (for readers without a Mermaid renderer)

| Year–month | Event | Framework |
|---|---|---|
| 2024-04-01 | VDA ISA 6.0 mandatory for all new TISAX orders | TISAX |
| 2024-07-01 | UNECE R155 + R156 mandatory for **all** new vehicles (not just new types) | R155/R156 |
| 2024-07-07 | GSR 2 Phase 2: ADAS + cybersecurity mandatory on all new EU registrations | Reg. 2019/2144 |
| 2024-10-17 | NIS2 EU transposition deadline (missed by most Member States, incl. DE) | Dir. 2022/2555 |
| 2024-12-13 | GPSR applicable | Reg. 2023/988 |
| 2025-02-02 | AI Act Art. 5 prohibitions + Art. 4 AI literacy apply | Reg. 2024/1689 |
| 2025-08-02 | AI Act GPAI chapter + governance + penalties | Reg. 2024/1689 |
| 2025-12-06 | Germany NIS2UmsuCG enters into force | NIS2 DE |
| 2026-02-19 | Revised ProdSG (DE) in force to align with GPSR | ProdSG |
| 2026-03-06 | BSI registration deadline for NIS2-covered entities in DE | NIS2 DE |
| 2026-07-07 | GSR 2 Phase 3 for new types (ADDW, enhanced AEB) | Reg. 2019/2144 |
| 2026-08-02 | AI Act core obligations (high-risk, Art. 50 transparency, post-market monitoring) | Reg. 2024/1689 |
| 2026-12-09 | EU PLD 2024/2853 transposition deadline; DE reform of ProdHaftG expected | Dir. 2024/2853 |
| 2027-04-01 | Typical TISAX re-assessment for certificates issued 2024-04 | TISAX |
| 2027-08-02 | AI Act Art. 6(1) — high-risk safety components in type-approved products | Reg. 2024/1689 |
| 2028-07-07 | GSR 2 Phase 3b — new ADAS set mandatory on all registrations | Reg. 2019/2144 |
| 2028-12-06 | DE "particularly important entity" measures evidence deadline | NIS2 DE |

---

## 16. Gaps / open items flagged during research

The following points could not be pinned to a *single* authoritative source without ambiguity and should be confirmed before any binding statement:

1. **Exact CELEX of the consolidated AI-Act amendment to R155 / 2019/2144**. The AI Act Annex I Section A lists several type-approval regulations that trigger the 2027-08-02 Art. 6(1) cut-over; the consolidated text of 2019/2144 as of 2024-07-07 references this but I have not quoted the precise recital number.
2. **NIS2 Germany: exact BGBl. reference of sub-ordinance amendments to EnWG and TKG** — entered on the same BGBl I 2025, 301 publication bundle but individual citations should be pulled from the BGBl register before citation in a customer-facing doc.
3. **BSI-specific implementing Verordnung (Rechtsverordnung) for cyber-risk measures** (§30 BSIG neu) — drafted 2025 but final consolidated text not verified; expected Q2 2026.
4. **TISAX label count**: current ENX portal lists 12 labels (6+4+2) per ISA 6.0. A couple of secondary sources still state "10 labels" referring to the ISA 5.x scheme; numbers here follow ENX Portal 2024 release note.
5. **ISO/SAE 21434 amendment** — a follow-up Amendment 1 ballot is tracked under ISO/SAE AWI PWI 21434 Amd. 1 but no published amendment existed as of April 2026.
6. **AI Act 2025-08-02 "penalties except GPAI fines"** — Art. 113(b) wording is nuanced: the penalty regime for GPAI-specific fines (Art. 101) kicks in one year later (2026-08-02). Practitioners' summaries sometimes collapse these two dates; I've kept them separate here.
7. **EU Product Liability Directive 2024/2853 German transposition date** — German bill progressing through Bundestag at the time of writing; "expected end-2026" is the BMJ stated target but formal in-force date is not yet fixed.
8. **Automotive "important entity" vs. "essential entity"** — for very large OEMs that also operate critical transport / digital infrastructure in-house, classification can escalate to essential entity in Annex I; case-by-case and set by national competent authority.
9. **ENX "VCS" (Vehicle Cyber-Security) audit** — emerging scheme coupling TISAX with ISO/SAE 21434 evidence. Public documentation remains thin; referenced here as a forward-looking option only.
10. **IATF 16949 roadmap** — IATF has announced a revision in 2026, alignment with ISO 9001:2026 under discussion. Exact date not fixed.

---

## 17. Source list (authoritative, grouped)

### EU law portals

- EUR-Lex: https://eur-lex.europa.eu/
- European Commission — Data Protection: https://commission.europa.eu/law/law-topic/data-protection/legal-framework-eu-data-protection_en
- European Commission — AI Act: https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai
- European Commission — NIS2: https://digital-strategy.ec.europa.eu/en/policies/nis2-directive
- European Commission — Road Safety / ISA: https://road-safety-charter.ec.europa.eu/

### Specific legal acts (ELI)

- GDPR: https://eur-lex.europa.eu/eli/reg/2016/679/oj
- AI Act: https://eur-lex.europa.eu/eli/reg/2024/1689/oj
- NIS2: https://eur-lex.europa.eu/eli/dir/2022/2555/oj
- GSR 2: https://eur-lex.europa.eu/eli/reg/2019/2144/oj (consolidated CELEX 02019R2144-20240707)
- Type-Approval: https://eur-lex.europa.eu/eli/reg/2018/858/oj
- GPSR: https://eur-lex.europa.eu/eli/reg/2023/988/oj
- Product Liability Directive 2024: https://eur-lex.europa.eu/eli/dir/2024/2853/oj

### UNECE WP.29

- Vehicle Regulations home: https://unece.org/transport/vehicle-regulations
- UN R155 documentation: https://unece.org/transport/documents/2021/03/standards/un-regulation-no-155-cyber-security-and-cyber-security
- UN R156 documentation: https://unece.org/transport/documents/2021/03/standards/un-regulation-no-156-software-update-and-software-update

### Germany

- BSI (Federal Office for IS): https://www.bsi.bund.de/
- BSI NIS2 press release: https://www.bsi.bund.de/DE/Service-Navi/Presse/Pressemitteilungen/Presse2025/251113_NIS-2-Umsetzungsgesetz.html
- Bundesgesetzblatt BGBl I 2025, 301: https://www.recht.bund.de/bgbl/1/2025/301/VO.html
- ProdSG (EN): https://www.gesetze-im-internet.de/englisch_prodsg/

### TISAX / VDA

- ENX Association: https://enx.com/en-US/tisax/
- ENX Portal: https://portal.enx.com/
- TISAX Participant Handbook: https://www.enx.com/handbook/tisax-participant-handbook.html
- VDA Information Security: https://www.vda.de/en/topics/digitization/data/information-security
- DEKRA ISA 6.0 info-sheet (third-party digest): https://dekraprod-media.e-spirit.cloud/57956817-e658-4b8c-8c3a-2d15978dc5d6/media/tisax-vda-isa-6-0-infosheet.pdf

### ISO / SAE / IATF

- ISO/SAE 21434:2021: https://www.iso.org/standard/70918.html
- ISO 26262 family: https://www.iso.org/publication/PUB200262.html
- IATF Global Oversight (CSRs): https://www.iatfglobaloversight.org/oem-requirements/customer-specific-requirements/

### Secondary (used to triangulate dates)

- White & Case (AI Act OJ publication): https://www.whitecase.com/insight-alert/long-awaited-eu-ai-act-becomes-law-after-publication-eus-official-journal
- Mayer Brown (AI Act application dates): https://www.mayerbrown.com/en/insights/publications/2024/07/eu-ai-act-published-which-provisions-apply-when
- AI Act Explorer timeline: https://artificialintelligenceact.eu/implementation-timeline/
- Bird & Bird (DE NIS2UmsuCG): https://www.twobirds.com/en/insights/2025/germany/german-bundestag-passes-german-nis-2-implementation-act
- OpenKRITIS NIS2 tracker: https://www.openkritis.de/it-sicherheitsgesetz/nis2-umsetzung-gesetz-cybersicherheit.html
- TÜV SÜD GSR 2 summary: https://www.tuvsud.com/en/knowledge-hub/articles/revision-of-the-eu-general-safety-regulation
- Reed Smith (DE PLD reform): https://www.reedsmith.com/articles/the-german-draft-implementation-bill-of-the-eu-product-liability-directive/
- DQS ISA 6.0: https://www.dqsglobal.com/en/explore/blog/isa-catalog-6-0-valid-from-2024
- cis-cert ISA 6.0 / TISAX levels: https://www.cis-cert.com/en/news/tisax-deep-dive-the-three-assessment-levels/
- DGQ 1st-tier supplier cyber law impact: https://blog.dgq.de/handlungsbedarf-fuer-1st-tier-supplier-gesetzesaenderung-zugunsten-der-cybersecurity-der-automobilindustrie/

---

## 18. One-line summary per regulation (for product copy)

- **GDPR** — every piece of personal data on the platform needs ROPA, Art. 32 TOMs, 72h breach path, retention caps.
- **AI Act** — label AI output; no prohibited uses; high-risk rules trigger by 2026-08-02; register AI systems used in HR workflows.
- **NIS2 (DE)** — SaaS vendor + most customers are in scope since 2025-12-06; 24/72h/1-month incident cascade; register with BSI.
- **GSR 2 (2019/2144)** — OEM-side ADAS / EDR / cyber, but shapes customer audit agenda.
- **Type-Approval 2018/858** — CoP evidence demanded by authorities.
- **GPSR (2023/988)** — aftermarket + accessories path; recall & accident reporting.
- **ProdHaftG / ProdSG** — post-2026: software, including AI, is a "product"; patch-cadence evidence matters.
- **R155 / R156** — CSMS/SUMS flow-down to Tier-1; TARA + vulnerability reporting.
- **ISO/SAE 21434 + ISO 26262** — technical reference standards, almost always contractually required.
- **TISAX (VDA ISA 6.0)** — market-access prerequisite; pick labels + AL per data sensitivity.
- **IATF 16949** — QMS baseline; controls flow into supplier audit scripts.

End of document.
