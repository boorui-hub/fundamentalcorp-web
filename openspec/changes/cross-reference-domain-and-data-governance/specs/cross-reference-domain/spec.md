# Capability: cross-reference-domain

## Requirement: Exact Part Identity Is Preserved
The system MUST preserve the exact source or submitted ordering part number and store any normalized lookup key separately. Generic normalization MUST NOT remove or ignore manufacturer suffixes, revision identifiers, package codes, temperature grades, voltage grades, or other identity-bearing characters.

### Scenario: Exact part number lookup
- **WHEN** a user submits a complete manufacturer ordering code
- **THEN** the system resolves only an exact approved identity or explicitly approved alias
- **AND** displays the exact ordering code and provenance.

### Scenario: Ambiguous or missing suffix
- **WHEN** the submitted code omits or conflicts with a suffix that may change package, temperature, voltage, revision, or ordering identity
- **THEN** the system requests clarification or supporting evidence
- **AND** MUST NOT silently substitute a different suffix.

### Scenario: Series-level record
- **WHEN** a source contains only a product family or series configuration without a confirmed orderable PN
- **THEN** the record is classified as series-level or incomplete
- **AND** MUST NOT be presented as an exact orderable SKU.

## Requirement: Critical Specification Values Have Field-Level Evidence
The system MUST associate each critical value with source provenance, locator, raw value, normalized value/unit, extraction method, and review status. Machine-extracted values MUST remain distinguishable from human-reviewed values.

### Scenario: Critical value is missing
- **WHEN** a critical value such as Ball Map, VCC/VCCQ range, package, interface/protocol, or operating temperature is absent or ambiguous
- **THEN** it is represented as `unknown` or `needs_clarification`
- **AND** MUST NOT be treated as a passing compatibility condition.

### Scenario: Conflicting source values
- **WHEN** two sources provide conflicting values for the same part and parameter
- **THEN** both values and source records are retained
- **AND** the field is marked conflicted pending authorized review
- **AND** MUST NOT silently select one value.

## Requirement: Product Records and Cross-Reference Claims Are Separate
The system MUST represent competitor-to-Fundamental candidate relationships as separately governed mapping records. A product record MUST NOT imply a replacement relationship.

### Scenario: Product exists without a mapping
- **WHEN** a Fundamental product is active but has no eligible mapping
- **THEN** it may appear in the ordinary product catalog
- **BUT** MUST NOT appear as a verified alternative.

### Scenario: Draft or sample record
- **WHEN** a product or competitor record is Draft, Sample, unverified, or series-level only
- **THEN** it MUST be excluded from verified public cross-reference results.

## Requirement: Data Rights Govern Storage and Reuse
Each source MUST declare source type, rights basis, permitted use, access scope, and retention policy before its content is stored or reused beyond its permitted purpose.

### Scenario: Customer-supplied Datasheet
- **WHEN** a customer uploads a Datasheet or project document
- **THEN** it is private to the originating case by default
- **AND** MUST NOT be reused in public catalog data without explicit documented authorization.

### Scenario: Unclear manufacturer document rights
- **WHEN** rights to store or redistribute a manufacturer document are unclear
- **THEN** only permitted metadata and/or a source link is retained pending review
- **AND** the document MUST NOT be exposed publicly.

## Requirement: Lifecycle, Supply, Mapping, and Review States Are Independent
The system MUST maintain separate state dimensions for product lifecycle, supply status, mapping classification, and mapping workflow/review status.

### Scenario: Supply status changes
- **WHEN** inventory or lead-time information changes
- **THEN** supply status is updated with observation timestamp and source
- **AND** the technical mapping decision remains unchanged unless separately reviewed.

### Scenario: Mapping is withdrawn
- **WHEN** an approved mapping is withdrawn or requires revalidation
- **THEN** it is no longer presented as currently approved
- **AND** its prior decision and audit history remain retrievable.

## Requirement: Engineering Validation Is Project Scoped
A project validation MUST record applicable host/SoC, PCB revision, firmware/OS, operating conditions, test evidence, and limitations. A validation result MUST NOT be generalized beyond its recorded configuration.

### Scenario: Project-specific validation
- **WHEN** a candidate passes testing in one customer project
- **THEN** it is approved only for the recorded project configuration
- **AND** MUST NOT become a universal compatibility statement.

### Scenario: Configuration changes
- **WHEN** a relevant SoC, PCB, firmware, OS, voltage, timing, or operating-condition change occurs
- **THEN** validation is marked for impact review or revalidation
- **AND** prior evidence and decision remain preserved.

## Requirement: Critical Decisions Are Auditable
The system MUST retain attributable audit events for critical identity, evidence, rights, lifecycle, mapping, review, publication, sharing, and permission changes.

### Scenario: FAE decision
- **WHEN** an FAE approves, rejects, limits, withdraws, or reopens a mapping
- **THEN** the system records actor, effective role, decision, scope, rationale, evidence references, and timestamp
- **AND** preserves previous decision history.

### Scenario: Permission change
- **WHEN** a role or access permission changes
- **THEN** the system records who made the change, affected principal, permission delta, reason, and timestamp.
