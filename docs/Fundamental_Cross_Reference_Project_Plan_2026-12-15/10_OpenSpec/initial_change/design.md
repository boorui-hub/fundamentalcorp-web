# Design: Cross Reference Domain and Data Governance

## Architecture Decision
Use a normalized relational domain as the system of record. Search indexes and AI-generated extraction records are derived artifacts. Preserve the existing website stack and CMS where feasible; final integration decisions require repository and runtime audit.

## Core aggregates
- ManufacturerPart
- FundamentalProduct
- DatasheetAsset
- SpecificationEvidence
- CrossReferenceMapping
- FAEReview
- CustomerCase
- AuditEvent

## Data integrity
- Unique key: manufacturer + exact ordering PN + applicable revision or suffix.
- Store raw and normalized PN separately.
- Store spec units and raw source strings.
- Require evidence for critical fields.
- Mapping status is independent from product lifecycle status.
- Any published mapping must reference approved products, approved evidence and review status.

## Security boundaries
- Customer-owned documents are private by default and are not reusable as a public knowledge source without explicit authorization.
- Manufacturer Datasheets are stored only where rights basis permits; otherwise store source metadata and link.
- Review decisions and product changes are append-audited.

## Migration
No migration until the current database schema, data volume, existing Part Lookup, and backup/restore strategy are inspected. Import through staging tables and validation reports; never overwrite live records in bulk.
