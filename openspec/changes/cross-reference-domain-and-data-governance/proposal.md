# Proposal: Cross Reference Domain and Data Governance

## Why
Fundamental's existing Part Lookup and product catalog do not yet establish a complete governed record of competitor part identity, exact Fundamental ordering codes, technical evidence provenance, data rights, mapping approval, and project-scoped validation. Implementing matching or public replacement recommendations before these foundations exist creates a material risk of false equivalence claims and incorrect engineering guidance.

## What Changes
- Establish canonical entities for manufacturers, manufacturer parts, Fundamental products, specifications, evidence, Datasheets, candidate mappings, engineering reviews, customer cases, and audit events.
- Define exact part-number identity and normalization rules, including suffix preservation.
- Define field-level provenance, source rights, evidence quality, review state, and publication eligibility.
- Define independent product lifecycle, supply status, mapping status, and engineering review status.
- Define role boundaries and audit requirements for critical data changes and decisions.
- Establish eMMC as the first governed category. Other categories remain unsupported or manual-review-only until separately specified.

## Capabilities
### New Capabilities
- `cross-reference-domain`: canonical domain entities, identity, relations, and status semantics.
- `product-data-governance`: authoritative data ownership, provenance, source rights, evidence, and controlled publication.
- `engineering-review-governance`: candidate mapping decisions, FAE review, project-scoped validation, and auditability.

## Out of Scope
- No search UI, matching algorithm, ranking engine, AI extraction pipeline, upload endpoint, CRM connector, or production API implementation.
- No bulk competitor-data acquisition or automatic publication of imported records.
- No public compatibility percentage or universal Pin-to-Pin claim.
- No database migration or production data rewrite in this Change.
- No assumption that existing Draft, Sample, series-level, or unverified records are approved ordering SKUs.
