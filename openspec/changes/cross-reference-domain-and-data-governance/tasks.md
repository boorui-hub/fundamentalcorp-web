# Tasks: Cross Reference Domain and Data Governance

## Audit and compatibility
- [ ] Reconfirm repository HEAD, branch, working tree, and installed OpenSpec version/schema.
- [ ] Inspect existing CMS collections, database schema, relations, row counts, and migrations.
- [ ] Inventory current Part Lookup behavior and record compatibility constraints.
- [ ] Inventory FORESEE/H-FLASH data; distinguish exact PN, series-level rows, Draft, Sample, and verified records.
- [ ] Identify existing audit, role, access-control, and customer-file privacy mechanisms.

## Domain and data contracts
- [ ] Finalize canonical entity relationship model.
- [ ] Approve manufacturer-part identity and suffix-preservation rules.
- [ ] Approve eMMC specification dictionary, types, units, criticality, and Unknown semantics with FAE Owner.
- [ ] Define field-level evidence and source locator contract.
- [ ] Define source-rights, permitted-use, storage, and retention metadata.
- [ ] Define independent product lifecycle and supply-status vocabularies.
- [ ] Define mapping classification and review workflow state machines.
- [ ] Define project-scoped validation fields and revalidation triggers.
- [ ] Define role permissions and separation-of-duty constraints.
- [ ] Define append-only audit event schema and retention/access rules.

## Review and approval
- [ ] Product Owner reviews product claims, scope, and customer-facing status semantics.
- [ ] Data Owner reviews source rights, data quality, identity, and publication controls.
- [ ] FAE Owner reviews technical dictionary, critical fields, Unknown semantics, and validation scope.
- [ ] Security/Privacy Owner reviews customer-file privacy, permitted use, access, and retention.
- [ ] Resolve blocking review comments and update this Change.
- [ ] Record explicit G1/G2/G3/G4/G5 approval evidence before Apply.

## Implementation gate
- [ ] Confirm implementation remains out of scope until the Change is approved.
- [ ] Do not run database migrations or alter production data under this Change.
- [ ] After approval, create a separate implementation task/change if required by the agreed OpenSpec workflow.
