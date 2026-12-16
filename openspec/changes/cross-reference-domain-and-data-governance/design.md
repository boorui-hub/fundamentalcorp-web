# Design: Cross Reference Domain and Data Governance

## Architecture principles
1. The relational domain is the system of record. Search indexes, caches, parsed Datasheet text, and AI extraction outputs are derived artifacts.
2. Preserve the existing website stack and CMS where practical; final integration decisions require a fresh repository/runtime audit.
3. Separate product identity from cross-reference claims. A product record never implies that it replaces another manufacturer's part.
4. Separate data entry, technical review, publication, and commercial inquiry permissions.
5. Critical changes and decisions are attributable and auditable.

## Canonical entities
- `Manufacturer`: legal/brand identity and source authority.
- `ManufacturerPart`: exact manufacturer ordering code, category, suffix/revision identity, lifecycle.
- `FundamentalProduct`: Fundamental-supplied product with explicit brand (FORESEE, H-FLASH, etc.), exact orderable PN, family, lifecycle.
- `SpecificationDefinition`: canonical parameter dictionary, type, unit, category applicability, criticality, comparison semantics.
- `SpecificationValue`: raw source value, normalized value/unit, validity interval, evidence link.
- `DatasheetAsset`: document metadata, revision, publication date, source URL, rights basis, fingerprint, storage classification, processing state.
- `SpecificationEvidence`: source identity, page/table/section locator, raw value, extraction method, confidence, reviewer, review state.
- `CrossReferenceMapping`: source ManufacturerPart, target FundamentalProduct, candidate classification, rationale, scope, status, evidence.
- `FAEReview`: reviewer, decision, scope, conditions, test evidence, rationale, timestamps.
- `CustomerCase`: customer/project context, submitted PN, constraints, private files, case status.
- `AuditEvent`: actor, effective role, action, entity/version, reason, timestamp, correlation ID.

## Identity and normalization
- Preserve `part_number_raw` exactly as submitted or sourced.
- Store `part_number_normalized` separately with normalization rule/version.
- Uniqueness is manufacturer + exact orderable PN + applicable revision/suffix identity.
- Never strip or ignore suffixes through generic normalization.
- Manufacturer-specific aliases require documented evidence and approval.
- A family name, series row, marketing name, or partial PN is not an exact orderable SKU.
- Duplicate detection may suggest review but must not silently merge identities.

## Field-level provenance
Every critical value must identify source type and source, document title/revision/date/URL, page/table/figure/section, raw value, normalized value/unit, extraction method/version, machine confidence where applicable, review status, reviewer, and review timestamp.

Critical eMMC fields include capacity, package/dimensions, Ball Map/ball assignment, VCC/VCCQ ranges, interface/protocol, timing modes, and operating temperature. Missing or ambiguous critical values are `unknown`, not `pass`.

Evidence states: `unreviewed`, `machine_extracted`, `needs_clarification`, `reviewed_accepted`, `reviewed_rejected`, `superseded`.

## Source rights and data classification
Each source declares `source_type`, `rights_basis`, `permitted_use`, `access_scope`, and `retention_policy`. Source types include manufacturer Datasheet, manufacturer product page, authorized distributor, customer-supplied, internal test, and other approved source. Rights bases include public-link-only, licensed storage, customer-authorized, internally generated, and pending review.

Customer documents are private to the originating case by default and cannot enrich public catalog data without explicit documented authorization. If storage/redistribution rights are unclear, retain only permitted metadata and/or a source link pending review.

## Independent status dimensions
Product lifecycle: `draft`, `active`, `nrnd`, `eol`, `discontinued`, `unknown`.
Supply status: `in_stock`, `limited`, `lead_time`, `allocation`, `not_quoted`, `unknown`.
Mapping classification: `potential_pin_to_pin_candidate`, `potential_functional_alternative`, `insufficient_data`, `no_verified_match`.
Mapping workflow: `draft`, `pending_data_review`, `pending_fae_review`, `approved_limited_scope`, `rejected`, `withdrawn`, `revalidation_required`.

Supply status is time-stamped and attributed; it is not a technical compatibility attribute. Only mappings with accepted critical evidence and eligible FAE review may be considered for customer-facing publication. Limited-scope approval must include scope and limitations.

## Project-scoped engineering validation
Record customer/project scope, host controller/SoC and revision, PCB revision, firmware/bootloader/OS/driver versions, voltage rails, timing/frequency, operating conditions, test plan/results/artifacts/date, responsible engineer, limitations, and revalidation triggers. A result applies only to the recorded configuration.

## Roles and separation of duties
Roles: `product_owner`, `data_owner`, `fae_owner`, `security_privacy_owner`, `product_data_admin`, `fae_reviewer`, `sales`, and `customer`. Sales cannot approve technical mappings. Data-entry administrators cannot approve their own critical evidence. FAE reviewers cannot grant public document rights. Customers can access only their own cases and explicitly shared results.

For the initial phase, one person may hold multiple owner roles by explicit written authorization. Every decision records the effective role. Consolidation does not waive evidence requirements, security controls, or future second-person review for high-risk claims.

## Audit requirements
Append-only audit events are required for identity edits; evidence/value creation and review; source-rights changes; lifecycle/supply changes; mapping decisions; FAE approval/rejection/withdrawal/revalidation; publication/sharing; role changes; and customer-file access. Events identify actor, effective role, timestamp, entity/version, action, reason, and correlation ID. Do not put secrets or raw sensitive customer content in audit payloads.

## Migration and compatibility
No production migration is authorized by this Change. Before implementation inspect live schema, row counts, existing relations, backup/restore, and deployment. Preserve existing Part Lookup. Existing `verified` flags, Sample/Draft products, and series-level rows must not automatically become approved SKU or mapping states. Use staging imports and explicit promotion; never bulk-overwrite production records.

## Security and privacy
Treat uploaded files and Datasheet contents as untrusted input. Customer files are private by default. Keep secrets out of logs/audit events/prompts. Do not expose customer documents to public search or reuse without authorization. Malware scanning, sandboxing, OCR/AI processing, and upload controls are specified in the later Datasheet Change; this Change establishes domain obligations only.

## Open decisions before Apply
- Final eMMC field dictionary, types, units, and criticality.
- Whether second FAE review is mandatory for every public mapping or selected risk classes.
- Source-rights evidence required by source type and jurisdiction.
- Retention periods for customer files and audit records.
- Whether current CMS collections can host the canonical model or a separate relational schema is required.
