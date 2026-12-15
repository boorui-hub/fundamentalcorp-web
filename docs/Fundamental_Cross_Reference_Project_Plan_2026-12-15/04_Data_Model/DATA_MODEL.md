# Data Model — Cross Reference Domain

## 1. 设计原则

采用规范化关系数据模型作为事实来源。搜索索引、向量索引和 AI 提取结果都是派生数据，不能取代主数据库。原始 PN、规范化 PN、别名和后缀必须分开保存。

## 2. 核心实体

### Manufacturer
- manufacturer_id
- legal_name
- display_name
- brand_aliases
- trademark_note
- source_policy_id

### CompetitorPart
- competitor_part_id
- manufacturer_id
- raw_part_number
- normalized_part_number
- part_number_suffix
- category
- series
- lifecycle_status (active / NRND / EOL / unknown)
- capacity_value + capacity_unit
- technology
- protocol_version
- package_code
- package_dimensions
- ball_count
- ball_map_document_id
- operating_temperature_min/max
- voltage_rails
- interface_modes
- performance_fields
- endurance_fields
- source_record_id
- datasheet_revision
- verification_status
- last_verified_at

### FundamentalProduct
- fundamental_product_id
- brand (FORESEE / H-FLASH)
- manufacturer_or_supplier
- exact_ordering_part_number
- normalized_part_number
- product_category
- series
- lifecycle_status
- supply_status (on_request / confirmed / unavailable / unknown)
- capacity
- protocol / interface
- package / ball map
- temperature
- voltage
- performance / endurance
- datasheet_id and revision
- source_record_id
- approved_for_public_display

### SpecificationDefinition
- spec_key
- category
- field_name
- data_type
- unit
- criticality (hard_gate / ranking / informative)
- normalization_rule
- comparison_rule
- required_source_type

### SpecificationValue
- entity_type
- entity_id
- spec_key
- raw_value
- normalized_value
- unit
- source_evidence_id
- confidence
- reviewed_by
- reviewed_at

### CrossReferenceMapping
- mapping_id
- competitor_part_id
- fundamental_product_id
- mapping_type
- status
- scope_description
- matching_rule_version
- difference_summary
- known_limitations
- evidence_bundle_id
- created_by
- reviewed_by
- approved_at
- expires_or_revalidate_trigger

### DatasheetAsset
- asset_id
- owner_type (manufacturer / customer / Fundamental)
- manufacturer
- part_number_coverage
- document_title
- revision
- publication_date
- file_hash
- storage_uri
- source_url
- rights_basis
- visibility (internal / customer-private / public-link)
- malware_scan_status
- parse_status
- retention_policy_id

### ExtractedEvidence
- evidence_id
- asset_id
- page_number
- section_or_table
- field_key
- extracted_text
- structured_value
- model_version
- extraction_confidence
- reviewer_status

### FAEReview
- review_id
- mapping_id or candidate_set_id
- customer_case_id
- reviewer_id
- platform / SoC
- PCB revision
- firmware / OS version
- test conditions
- test evidence
- decision
- limitations
- review_date
- next_review_trigger

### CustomerCase / Inquiry
- case_id
- account_id (nullable for anonymous pre-lead)
- contact details
- input_part_number
- manufacturer
- application
- SoC / host
- capacity / temperature / workload
- annual_volume
- project_stage
- request_type
- consent / privacy notice version
- status
- assigned_sales / assigned_fae

### AuditEvent
- actor
- action
- entity_type / entity_id
- before_hash / after_hash or structured diff
- timestamp
- source_ip / session metadata where lawful

## 3. Relationship rules

- One competitor PN may have zero, one or multiple candidate Fundamental products.
- A candidate mapping may have multiple evidence items and multiple review events.
- A mapping is never considered globally verified merely because one customer project passed.
- Product Master is separate from Cross Reference Mapping: products exist independently of any competitor relationship.
- Customer-submitted files are separate from reusable, organization-owned Datasheets.

## 4. Datasheet provenance

Each critical field must retain:
- Source document identifier and revision.
- Page / table / row or text span.
- Extracted raw value and normalized value.
- Parser / AI model version.
- Human review state and reviewer.

## 5. Import strategy

1. Import current FORESEE and H-FLASH catalog data from approved company records.
2. Resolve PN-level identity against authoritative manufacturer Datasheets.
3. Separate exact-ordering PN from series-level reference configuration.
4. Reject duplicate normalized PN collisions for manual resolution.
5. Do not activate mappings until candidate products are approved and available for the relevant customer request.
