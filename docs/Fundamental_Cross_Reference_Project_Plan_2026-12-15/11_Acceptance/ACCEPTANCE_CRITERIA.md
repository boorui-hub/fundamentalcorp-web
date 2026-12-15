# Acceptance Criteria and Test Strategy

## A. Data correctness

- [ ] Every published Fundamental candidate has an exact ordering PN or is clearly labelled as a series-level reference configuration and excluded from exact replacement results.
- [ ] Every critical specification has an evidence source and reviewer.
- [ ] Original PN and suffix are preserved; normalization tests cover punctuation, case, spaces, and suffix variants.
- [ ] Conflicting Datasheet values are flagged for review.
- [ ] Stale / EOL / NRND / unknown supply status is visible and cannot be represented as confirmed stock.

## B. Matching safety

- [ ] Unknown Ball Map cannot be labelled Pin-to-Pin.
- [ ] Different protocol/interface cannot pass a Pin-to-Pin hard gate.
- [ ] Voltage incompatibility fails or blocks a match.
- [ ] Temperature mismatch is surfaced and blocks candidates outside the requested range.
- [ ] Unknown critical fields result in Insufficient Data or manual review.
- [ ] UFS/eMMC/LPDDR/ePOP categories cannot be mixed by semantic similarity alone.
- [ ] No-result queries never generate plausible-looking fabricated PN values.
- [ ] No customer-facing compatibility percentage is displayed in MVP.

## C. AI Datasheet extraction

- [ ] Each extracted critical value links to a page/section/table and source file revision.
- [ ] Low-confidence, conflicting and OCR-derived critical fields require human review.
- [ ] Malicious, oversized, malformed and encrypted files follow safe rejection or review handling.
- [ ] PDF-embedded instructions are treated as untrusted document data.
- [ ] Customer files are private by default and excluded from model training.

## D. FAE workflow

- [ ] Every approved mapping includes reviewer, date, scope and evidence bundle.
- [ ] Pin-to-Pin candidates receive an explicit package/Ball Map/electrical review.
- [ ] Project validation specifies SoC, PCB, firmware, OS, operating conditions and test evidence.
- [ ] Product revision change / PCN / EOL / customer environment change can trigger revalidation.
- [ ] Sales cannot edit technical decisions.

## E. Customer and business flow

- [ ] Customer can search without mandatory account creation in the basic path.
- [ ] Customer can request FAE review, sample and quote.
- [ ] Submission creates a unique Case/Ticket ID.
- [ ] Sales and FAE ownership is visible internally.
- [ ] Customer can only access their own project data and files.
- [ ] No-result query can be converted into a manual sourcing request.

## F. Security, privacy and SEO

- [ ] Role-based access and audit events are tested.
- [ ] Upload scanning, file isolation, rate limits and access controls are tested.
- [ ] Privacy notice, consent, retention, deletion and data processing roles are approved.
- [ ] Customer result URLs are noindex and not publicly enumerable.
- [ ] Public SEO pages contain unique editorial value and do not publish customer data.
- [ ] Trademark and disclaimer language is legally reviewed.

## G. Release gates

- [ ] P0 repository audit accepted.
- [ ] Product data source and rights approved.
- [ ] eMMC matching rules approved by FAE.
- [ ] Security/privacy review approved.
- [ ] UAT passes with real, authorized test parts and expected negative cases.
- [ ] Rollback and backup restore procedures tested.
- [ ] No unresolved critical/high severity issue remains.
