---
name: "post-execution-governance"
description: >-
  Project-independent canonical governance for the STLC post-execution lifecycle
  after Playwright execution: result tracking, result analysis, RCA routing,
  defect management, retesting, JIRA updates, and Story closure. Defines the
  authoritative status vocabulary, human approval gates, JIRA write authorization
  and verification rules, Story completion conditions, audit-trail requirements,
  and agent ownership/handoff.
---

# Post-Execution Governance

## Purpose

Use this skill as the single project-independent source of truth for the STLC
post-execution stages after `playwright-automation-engineer` has executed the
approved Playwright scope. Before applying it, read and preserve
`.github/skills/test-data-governance/SKILL.md` for Gate 3 execution approval,
secret handling, independent statuses, and reporting rules. This skill never
grants test execution approval or relaxes an existing human-review gate.

The canonical post-execution workflow is:

`Test Execution → Result Analysis → RCA (if failures) → Defect Creation (if business issue) → Defect Fix → Retesting → JIRA Updates → Story Done`

The pipeline supports both the all-pass path and the failure path.

## Agent ownership and handoff

| Stage / Responsibility | Agent | Consumes | Produces |
|---|---|---|---|
| Playwright execution, failure evidence, automation corrections, revalidation, retest execution, Gate 3 approval | `playwright-automation-engineer` | Reviewed cases, confirmed data, explicit Gate 3 approval | Actual results, failure evidence, automation report, Gate 3 decision |
| Result recording and verification, required-TC coverage check | `test-execution-tracker` | Automation report + approved-run JSON/artifacts, reviewed test cases | `output/test-execution/<JIRA-KEY>/test-execution-<JIRA-KEY>.html`, `playwright-results.json` |
| Root-cause investigation and classification | `rca-analyzer` | Confirmed execution report + JSON, reviewed cases, evidence | `output/rca/<JIRA-KEY>/rca-<JIRA-KEY>.html` |
| JIRA Bug preparation, approval, creation and Story link | `defect-reporter` | RCA `Application/business defect` entries + verified Story | `output/defects/<JIRA-KEY>/defects-<JIRA-KEY>.html`, published Jira Bug key/link |
| Test-data corrections | `test-data-generator` | Affected dataset/TC IDs | Updated approved test data (Gate 2) |
| Retest coordination and recording after fix/corrective action | `retest-tracker` | RCA, defects, confirmed execution, approved re-run results | `output/retest/<JIRA-KEY>/retest-<JIRA-KEY>.html` |
| Final execution/retest summary report and sign-off | `test-summary-report-generator` | Confirmed execution, reviewed cases, automation, RCA, defects, retest records | `output/test-summary/<JIRA-KEY>/test-summary-<JIRA-KEY>.html` |
| JIRA Story comments, Bug updates and verification | `jira-summary-updater` | Signed-off summary, verified defects/retest records, MCP-verified Story/Bug state | `output/jira-updates/<JIRA-KEY>/jira-updates-<JIRA-KEY>.html`, verified Jira writes |
| Final completion verification and Story `Done` transition | `story-closure-agent` | All lifecycle records + MCP-verified Jira state/transitions | `output/story-closure/<JIRA-KEY>/story-closure-<JIRA-KEY>.html`, verified Story transition |

Ownership rules:

- `playwright-automation-engineer` exclusively owns Playwright execution, Gate 3,
  automation code, data providers, `.env`, and the automation report. No
  post-execution agent executes tests, chooses Gate 3, edits automation/data, or
  rewrites the automation report.
- `test-data-generator` exclusively owns test data and Gate 2. `user-story-reader`
  and `test-case-generator` own requirement analysis and test cases.
- `rca-analyzer` owns RCA only; it does not create defects or write Jira.
- `defect-reporter` owns Jira Bug drafting, creation, and linking only; it does
  not post Story comments, update retest results, or transition statuses.
- Each post-execution agent writes only its own report (plus verbatim evidence
  preservation explicitly assigned to it). No agent silently modifies another
  agent's owned artifact. Preserve folder isolation, output paths, and report
  designs.

## RCA taxonomy and routing

`rca-analyzer` is the existing canonical RCA agent; its report categories are
authoritative (`Application/business defect`, `Test script defect`,
`Test data issue`, `Environment/tooling issue`, `Requirement ambiguity`,
`Flaky/Intermittent`, `Undetermined`). Map them to the post-execution-workflow
categories as follows:

| rca-analyzer category | Post-execution taxonomy | Route |
|---|---|---|
| `Application/business defect` | `BUSINESS / APPLICATION DEFECT` | `defect-reporter` → approved Jira Bug/link |
| `Test script defect` | `AUTOMATION DEFECT` | `playwright-automation-engineer` corrects automation |
| `Test data issue` | `TEST DATA ISSUE` | `test-data-generator` resolves with human approval |
| `Environment/tooling issue` | `ENVIRONMENT ISSUE` / `INFRASTRUCTURE ISSUE` | Resolve environment configuration/availability or responsible infrastructure area |
| `Requirement ambiguity` | `REQUIREMENT / TEST EXPECTATION ISSUE` | Route to `user-story-reader` / `test-case-generator` review |
| `Flaky/Intermittent` | Not a business defect without further evidence | Gather evidence; keep out of Jira Bug publication unless investigation proves an application defect |
| `Undetermined` | `INCONCLUSIVE - FURTHER INVESTIGATION REQUIRED` | Gather additional evidence and investigate; never invent a root cause |

Only `Application/business defect` entries are eligible for `defect-reporter`
and Jira Bug creation. Never create a business Bug for automation, data,
environment, infrastructure, requirement, flaky, or inconclusive issues unless
investigation establishes an actual application defect.

## Status vocabulary

Use these canonical post-execution report statuses; keep dimensions independent
and derive any ticket-level status from per-item records.

### Execution report (`test-execution-tracker`)

- `DRAFT — pending human acknowledgment`
- `CONFIRMED - Execution Results Recorded`
- `RE-RUN REQUESTED — awaiting Gate 3 execution approval`

### Retest report (`retest-tracker`)

- `DRAFT — pending human acknowledgment`
- `CONFIRMED - Retest Results Recorded`
- `RE-RUN REQUESTED — awaiting Gate 3 execution approval`

Per-defect retest status: `NOT RETESTED`, `RETEST PENDING`, `RETEST PASSED`,
`RETEST FAILED`, `RETEST BLOCKED`, `RETEST INCONCLUSIVE`.

Per-test result is the actual observed Playwright outcome (`PASSED`, `FAILED`,
`SKIPPED`, `TIMED OUT`, `BLOCKED - TEST DATA PENDING`, or `NOT EXECUTED`). The
original failed result must remain recorded unchanged alongside every later
retest result.

### Test summary (`test-summary-report-generator`)

- `DRAFT — pending human sign-off`
- `FINAL - Human Sign-off Completed`

Final testing status is factual: `PASSED — all required REVIEWED tests executed
and passed`, `FAILED — one or more required tests failed`, or `NOT COMPLETE —
<unexecuted/blocked/pending-data/retest-pending reason>`. Sign-off does not mean
all tests passed and does not authorize Jira writes or a Story transition.

### JIRA updates (`jira-summary-updater`)

- Overall: `DRAFT — pending human approval`, `COMPLETED — all writes verified`,
  `PARTIAL — some writes not verified`, `NO WRITES EXECUTED`
- Per operation: `POSTED — verified`, `UPDATED — verified`,
  `ALREADY POSTED — verified`, `SKIPPED — not approved`, `FAILED — not confirmed`,
  `PARTIALLY UPDATED — verification pending`

### Story closure (`story-closure-agent`)

- `DRAFT — pending completion verification`
- `DRAFT — pending human approval`
- `BLOCKED — completion conditions unmet`
- `KEPT OPEN — transition not approved`
- `DONE — Story transitioned to Done (verified)`
- `FAILED — transition not confirmed`
- `ALREADY DONE — verified`

## Post-execution human gates

Never combine these gates with Gate 1/2/3 or decide on the human's behalf. Gate 3
(execution approval) remains exclusively owned by
`playwright-automation-engineer`; every retest or rerun requires a fresh explicit
Gate 3 decision.

1. **Result acknowledgment gate** — `test-execution-tracker`: `Acknowledge Results`
   or `Re-run`.
2. **Retest acknowledgment gate** — `retest-tracker`: `Acknowledge Retest Results`
   or `Re-run`.
3. **Summary sign-off gate** — `test-summary-report-generator`: `Sign Off` or
   `Request changes`.
4. **JIRA write approval gate** — `jira-summary-updater` (per operation):
   `Approve & Post` / `Approve & Update` / `Request changes` / `Skip`.
   `defect-reporter` uses `Approve & Publish` / `Request changes` / `Reject`.
5. **Story closure gate** — `story-closure-agent`: `Approve & Transition to Done`
   or `Keep Open`.

Rules common to every gate:

- Ask explicitly and wait for the human's decision; never infer consent from
  silence, prior approvals, or approval of a different item/write.
- Record the decision, date, and exact scope approved in the owning report before
  proceeding.
- `Re-run` always returns to `playwright-automation-engineer` for fresh Gate 3
  execution approval and execution; no post-execution agent executes or reruns
  Playwright tests.
- A gate approval authorizes only the exact item shown; one approved item never
  approves another.
- Human acceptance of pending items at summary sign-off signs off the report; it
  never overrides Story completion conditions.

## JIRA write authorization and verification

Applies to `jira-summary-updater`, `story-closure-agent`, and `defect-reporter`:

- Use only the configured `Atlassian-Rovo-MCP` server. Never invent connector
  names, tool names, JIRA transition IDs, issue types, field names, or link
  relationship names.
- Read the exact supplied Story key through MCP and verify the returned issue key
  matches the request; read its project, issue type, current status, available
  transitions, and link types from MCP responses. Never construct or guess a
  project key, transition name/ID, issue type, or relationship.
- Read before writing; check for duplicate comments/updates for the same run and
  report existing related defects before creating new ones. Never silently
  substitute a relationship/transition/field; if unsupported or ambiguous, stop,
  report the limitation, and provide the prepared content.
- Obtain explicit human approval of the exact target, operation, payload, and
  expected result before every Jira write. Execute only the approved write
  through MCP.
- Capture the actual MCP response and verify it (re-read the issue/comment/
  fields/status via MCP when needed). Never claim a comment, Bug, link, update,
  retest, resolution, or transition succeeded without confirmation.
- Record partial success explicitly (for example issue creation succeeded but
  linking failed; comment posted but verification unreadable). On failure or
  ambiguity, report the exact error; never fabricate a Jira ID/URL/key and never
  duplicate an existing issue/comment on retry.
- Never modify the source Story status except the authorized `Done` transition
  owned by `story-closure-agent`. `defect-reporter` keeps the Story open;
  `jira-summary-updater` posts comments/updates only and never transitions the
  Story or auto-closes a Bug solely because a retest passed.
- Sanitize and escape dynamic content; never include secrets or customer data.
  Do not commit generated reports to Git.

## Story completion conditions

`story-closure-agent` may transition the Story to `Done` only when all conditions
are verified against actual records and MCP responses:

1. All required `REVIEWED` test cases have been accounted for.
2. All required automated tests have passed.
3. No required test remains pending, blocked, skipped, or unexecuted.
4. No unresolved business defect remains.
5. All linked fixed defects have been successfully retested.
6. Required regression testing has passed.
7. The final execution summary has been posted to the original Story and
   verified.
8. Relevant defect comments and retest results have been recorded and verified.
9. The verified JIRA workflow permits the `Done` transition (obtained from MCP,
   not assumed).

Also verify the Story's current status and available transitions before
requesting approval. If any condition is missing or a transition is unavailable,
keep the Story open and report exactly what remains with the responsible
agent/area. Never falsely declare the Story complete. The complete STLC
lifecycle is finished only when all of the above plus reviewed/automated test
cases, validated data/environment, explicit execution approval, all required
tests passing, RCA for failures, tracked and successfully retested business
defects, recorded Jira execution/retest results, and a verified Story `Done`
transition are satisfied.

## Audit trail and HTML reporting

Maintain an auditable record for the complete Story lifecycle. Preserve across
the post-execution records and consolidated reports:

- Original execution results and failed test-case IDs (never overwritten by later
  passing retests; keep separate initial execution and retest records).
- RCA classification and findings; related Bug keys and Bug-to-Story links;
  corrective-action status.
- Retest results and regression results.
- Final JIRA comment status and final Story transition status (only from actual
  verified Jira responses).

The `playwright-automation-engineer`-owned automation report and original
execution records are read-only to post-execution agents; do not rewrite them.
Preserve the required lifecycle audit fields across `output/test-execution/`,
`output/rca/`, `output/defects/`, `output/retest/`, `output/test-summary/`,
`output/jira-updates/`, and `output/story-closure/`, with the summary and
closure reports consolidating references and final statuses. Never fabricate a
successful comment, defect, link, retest, or Story transition.

Every post-execution report:

- lives at `output/<area>/<JIRA-KEY>/<name>-<JIRA-KEY>.html` (create the
  JIRA-key folder at run time; never pre-create placeholder artifacts or write
  directly inside the area directory);
- is standalone HTML5 with embedded CSS and a semantic `<main>`;
- includes the Jira issue link when present in source artifacts, report status,
  timestamp, source artifact paths, evidence, and decisions;
- escapes dynamic text, excludes secrets/customer data, preserves prior
  runs/rounds, and never mixes another ticket's folder;
- is saved locally and not committed to Git.

## Handoff prompts

Use exact agent names and prompts; when the host cannot invoke the next agent,
give the user the exact agent and prompt and do not claim an automatic handoff.

- `playwright-automation-engineer` → `test-execution-tracker`:
  `Track and verify the actual execution results for <JIRA-KEY> from the Gate 3-approved run; record output/test-execution/<JIRA-KEY>/ and route failures to rca-analyzer or successful results to test-summary-report-generator.`
- `test-execution-tracker` → `rca-analyzer`:
  `Analyze confirmed execution results for <JIRA-KEY> at output/test-execution/<JIRA-KEY>/test-execution-<JIRA-KEY>.html and matching playwright-results.json; classify each failure before any defect action.`
- `test-execution-tracker` → `test-summary-report-generator` (no failures):
  `Generate the final execution summary for <JIRA-KEY> from the confirmed execution report and matching playwright-results.json.`
- `rca-analyzer` → `defect-reporter` (business entries only):
  `Prepare human-reviewable Jira defect drafts for the Application/business defect RCA entries in <JIRA-KEY>; do not publish until I approve each draft.`
- `retest-tracker` → `playwright-automation-engineer`:
  `For <JIRA-KEY> (Bug <BUG-KEY> / TC IDs <TC IDs>), verify test data and environment remain valid, revalidate affected automation if needed, obtain explicit Gate 3 approval, rerun the previously failed tests plus relevant regression tests, and capture actual results with evidence.`
- `retest-tracker` → `jira-summary-updater`:
  `Record the confirmed retest results for <JIRA-KEY> (report: output/retest/<JIRA-KEY>/retest-<JIRA-KEY>.html) in the linked Jira Bug and Story after presenting each write for approval.`
- `test-summary-report-generator` → `jira-summary-updater`:
  `Post the signed-off final execution summary for <JIRA-KEY> from output/test-summary/<JIRA-KEY>/test-summary-<JIRA-KEY>.html to the original Jira Story, verify the comment, and hand off to story-closure-agent when completion conditions are met.`
- `jira-summary-updater` → `story-closure-agent`:
  `Verify all Story completion conditions and available Jira transitions for <JIRA-KEY> from the lifecycle records and verified Jira state; present the exact transition for my approval before changing status.`
