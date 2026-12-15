# Capability: cross-reference-domain

## ADDED Requirements

### Requirement: Part Identity Must Preserve Exact Ordering Codes
The system SHALL preserve the original submitted part-number string and maintain a separately normalized lookup key. Normalization MUST NOT remove or ignore suffixes unless an explicit manufacturer-specific rule has been reviewed and approved.

#### Scenario: Exact part number lookup
- **WHEN** a user submits a complete manufacturer ordering code
- **THEN** the system resolves only an exact approved record or an explicitly registered alias
- **AND** it displays the matched ordering code and source evidence.

#### Scenario: Ambiguous suffix
- **WHEN** the submitted part number omits or conflicts with a suffix that may alter package, temperature, voltage, or revision
- **THEN** the system MUST request clarification or Datasheet evidence
- **AND** MUST NOT silently map the request to another suffix.

### Requirement: Every Technical Attribute Must Have Provenance
The system SHALL store the source document, revision, page or table evidence, raw value, normalized value, extraction method, and review status for every critical attribute.

#### Scenario: Missing critical field
- **WHEN** a critical attribute such as Ball Map, voltage, operating temperature, protocol, or package is not available
- **THEN** the attribute SHALL be marked Unknown
- **AND** MUST NOT be treated as a passing compatibility condition.

### Requirement: Candidate Mapping Must Be Separate from Product Master
The system SHALL represent competitor-to-Fundamental candidate relationships as separately governed records. A product record SHALL NOT imply an existing replacement relationship.

#### Scenario: Product exists without cross-reference
- **WHEN** a Fundamental product is active but has no approved competitor mapping
- **THEN** the product MAY appear in the normal product catalog
- **BUT** MUST NOT appear as a verified alternative to a competitor part.

### Requirement: Project Validation Must Be Scoped
The system SHALL associate validated conclusions with explicit SoC/host, PCB revision, firmware/OS, operating conditions, and evidence.

#### Scenario: Project-level validation
- **WHEN** a candidate passes testing in one customer project
- **THEN** the result SHALL be marked as validated only for the recorded project configuration
- **AND** MUST NOT become a universal compatibility statement.
