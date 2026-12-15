# Proposal: Cross Reference Domain and Data Governance

## Why
Fundamental's public website already exposes an embedded-storage Part Lookup interface and product series pages, but a public-page audit does not establish that competitor part data, exact Fundamental ordering codes, evidence provenance, mapping approvals, and project-scoped validation are represented as a governed domain. Building a matching engine before those foundations exist would create a material risk of false equivalence claims and incorrect replacement recommendations.

## What Changes
- Define a normalized cross-reference domain for competitor parts, Fundamental products, Datasheets, specification evidence, candidate mappings, FAE reviews, customer cases, and audit events.
- Define source provenance, data rights, lifecycle state, review state, and public visibility rules.
- Define status semantics that distinguish potential candidates from project-specific validated alternatives.
- Establish eMMC as the first supported product category; all other categories remain unsupported or manual-review-only until their specifications are approved.

## Capabilities
### New Capabilities
- `cross-reference-domain`: canonical entities, relations, identifiers, and lifecycle states.
- `product-data-governance`: authoritative product records, evidence provenance, import controls, and versioning.
- `engineering-review-governance`: mapping classifications, FAE decisions, audit records, and project-scoped validation.

### Modified Capabilities
- None until repository audit identifies existing specifications that must be amended.

## Out of Scope
- No implementation of a search UI, matching algorithm, AI extraction pipeline, file upload endpoint, CRM connector, or production API in this change.
- No bulk competitor-data acquisition.
- No public claim that any cross-reference is Pin-to-Pin or compatible.
