---
name: "test-data-governance"
description: >-
  Project-independent centralized governance for lifecycle test-data discovery,
  classification, approval, secret handling, .env ownership, pending data,
  post-automation test-data updates, independent statuses, pre-execution
  validation, execution approval, HTML reporting, and agent handoff across
  STLC agents and application domains.
---

# Test Data Governance

## Purpose

Use this skill as the single project-independent source of truth for all
test-data discovery, classification, `.env` and credential governance, secret
handling, environment configuration, human approval decisions, pending data,
test-data lifecycle and repeated updates, status definitions, pre-execution
validation, execution approval, reporting, and agent ownership/handoff across
STLC agents and technology domains.

Keep shared STLC governance project-independent. Playwright + TypeScript
implementation standards belong in `.github/skills/playwright-automation/SKILL.md`.

The canonical STLC workflow is:

`user-story-reader` → `test-case-generator` → `test-data-generator` →
`playwright-automation-engineer`

The workflow is lifecycle-based, not one-directional. `test-data-generator` is
re-entrant and can run again after automation scripts have been generated:

- before automation, for initial test-data discovery and preparation;
- after automation, when the user supplies, changes, or requests updates to
  test data;
- before execution, when missing data must be resolved; and
- whenever the user explicitly requests test-data updates for an existing JIRA
  story.

There is no separate intermediate automation-writer stage in this workflow.
The canonical downstream automation agent is `playwright-automation-engineer`.

## Agent ownership and handoff

| Agent / Skill | Responsibility |
|---|---|
| `user-story-reader` | Requirement analysis and acceptance-criteria coverage |
| `test-case-generator` | Test-case design, per-test-case human review, and pending-coverage report (subject only to the existing authorized narrow review updates) |
| `test-data-generator` | Test-data discovery, generation, approval, updates, and test-data HTML report |
| `playwright-automation-engineer` | Automation-project inspection, `.env` and `.env.example` setup, automation code, data-provider implementation, automation HTML report, technical validation, pre-execution validation, execution approval gate, and actual Playwright execution |
| `playwright-automation` skill | Project-independent Playwright and TypeScript technical standards |
| `test-data-governance` skill | Shared test-data, environment, credential, approval, status, validation, execution, reporting, and handoff governance |

Ownership rules:

- The `test-data-generator` exclusively owns the test-data HTML report content
  and every test-data status and approval.
- The `playwright-automation-engineer` exclusively owns `.env` creation and
  maintenance, `.env.example`, automation source code, data providers, the
  automation HTML report, pre-execution validation, execution approval, and all
  Playwright execution. It must never generate test cases, independently
  approve or overwrite test data, or modify the test-data HTML report.
- The `test-case-generator` owns generated test cases and the pending-coverage
  report. It must never generate or own test data.
- The `user-story-reader` owns the requirement analysis report.
- The human reviewer owns every approval decision: test-case review (Gate 1),
  test-data approval (Gate 2), and execution approval (Gate 3). Agents must
  never choose a gate option on the human's behalf.
- No agent silently modifies another agent's owned artifact. Preserve existing
  output paths, filenames, folder isolation, and report designs.

## Three independent human approval gates

Never combine these gates. Each gate is owned by a different agent and each
requires its own explicit human decision.

1. **Gate 1 — Test Case Review** (owned by `test-case-generator`): the human
   reviews every generated test case with Accept, Reject, or Update TC. Only
   `REVIEWED` test cases enter the test-data and automation queues.
2. **Gate 2 — Test Data Approval** (owned by `test-data-generator`): the human
   chooses per-test-case test-data handling and explicitly approves generated
   or updated data where required. Test-data approval never authorizes execution.
3. **Gate 3 — Execution Approval** (owned by `playwright-automation-engineer`):
   the human explicitly approves every execution request with
   `YES - Execute Playwright tests` or `NO - Do not execute yet`.

## Credential discovery and environment-specific configuration

- For automation projects, treat the automation project's root `.env` (in this
  repository, `automation/.env` when the automation project lives under
  `automation/`) as the approved source for environment credentials.
- Support environment-specific variables and values, for example
  `APP_ENV=qa`, `QA_BASE_URL`, `QA_ADMIN_USERNAME`, and `QA_ADMIN_PASSWORD`.
- Check `APP_ENV` and the target environment before using a credential. Never
  use production credentials or customer data.
- Reuse environment-variable references instead of asking for credentials that
  already have a usable variable name and an approved environment context.
- Before the `test-data-generator` asks a human for valid credentials, inspect
  the existing `.env` for the required references and reuse them. Never
  generate duplicate valid credentials.
- The `test-data-generator` reads `.env` read-only to discover and reuse
  variable names. It must never create, modify, or populate `.env`, and must
  never expose resolved secret values. If `.env` does not exist yet, it records
  the required variable names, marks environment configuration as
  `CONFIGURATION PENDING`, does not ask the user to duplicate credentials, and
  hands off the required environment keys to `playwright-automation-engineer`.
- Never claim an environment variable is configured merely because its name is
  known. Non-empty credentials prove only that configuration exists; they do
  not prove authentication succeeds.
- Never assume `.env` credentials are valid. Validate through approved, safe
  test execution after Gate 3 approval or through explicit human confirmation.

## `.env` and `.env.example` governance

The `playwright-automation-engineer` is the sole owner of automation-project
`.env` creation and configuration-file setup.

If `.env` does not exist:

- Create it at the automation project root.
- Add only keys required by the actual application and framework.
- Leave secret values empty.
- Never invent credentials.

If `.env` exists:

- Preserve every existing value.
- Add only missing required keys with empty values.
- Never overwrite populated values.

Also:

- Create or maintain `.env.example` using placeholders only (for example
  `QA_ADMIN_USERNAME=` with no real values).
- Ensure `.env` and environment-specific secret files are ignored by
  `.gitignore` while preserving existing `.gitignore` rules.
- Never print resolved secret values.
- The human is responsible for populating actual secret values locally and
  confirming the URL and credentials are intended for the selected
  non-production environment.
- The `test-data-generator` remains read-only for `.env` at all times.

## Secret handling

- Never expose actual credential values in chat, reports, logs, screenshots,
  source code, JSON test data, or HTML artifacts.
- Store actual credentials only in `.env`, a secure environment-variable
  system, or another approved secret mechanism.
- Add `.env` and environment-specific secret files to `.gitignore`.
- Keep `.env.example` and `.env.qa.example` names-only templates with
  placeholders.
- HTML reports, automation JSON, and handoffs must contain variable names such as
  `${SCRUM4_ADMIN_USERNAME}` or `SCRUM4_ADMIN_USERNAME`, never resolved values.
- Synthetic invalid passwords are scenario data, not valid secrets, but use only
  value forms confirmed for the target environment.
- Sanitize API payloads, evidence, and logs before attaching or reporting them.

## Test-data classification

Classify every test-data requirement independently using these sources:

- **ENV**: valid credentials or approved environment configuration from `.env`.
  Record the environment-variable reference, never the resolved value.
- **AGENT**: scenario-specific records generated from stated or confirmed rules.
- **HUMAN**: a human-provided override supplied through the automation workflow.
- **PENDING**: unavailable required data with no invented substitute.

Examples:

| Scenario | Expected source |
|---|---|
| Valid admin credentials | ENV |
| Valid standard-user credentials | ENV |
| Invalid username/password | AGENT or HUMAN |
| Empty credentials | Direct empty values `""` |
| Boundary inputs | AGENT only when constraints are confirmed |
| Dynamic records | AGENT or HUMAN |
| Missing required values | PENDING |

Additional rules:

- Invalid username/password values are scenario-specific data unless a valid
  side of a credential pair is available through `.env`.
- Empty values are used directly as `""`.
- Boundary values are derived only from confirmed input constraints.
- Dynamic records require an approved generation rule or human-provided data.
- Do not invent validation rules, credentials, application behavior, or expected
  results. Unknown validation rules must remain open questions.

## Mandatory per-test-case human decision

For every test case requiring unavailable scenario-specific data, present
exactly these three independent choices and record the human decision for that
test case:

1. **Generate test data using Test Data Agent**
   - Generate a proposed dataset and record it in the test-data report.
   - Mark the dataset `AWAITING HUMAN APPROVAL`.
   - Wait for explicit human approval.
   - Only then mark the dataset `CONFIRMED - Ready for automation`.
2. **Update test data manually during automation**
   - Record that the test case requires human-provided data.
   - The `playwright-automation-engineer` may request the data during the
     automation workflow.
   - Preserve the supplied values exactly, subject to safe validation.
   - Record the source as `HUMAN`.
   - `test-data-generator` remains the exclusive owner of the test-data report
     and its approval status. The automation engineer must never independently
     mark the data approved.
3. **Proceed with automation - Test Data Pending**
   - Allow script generation only with a clearly identified data-provider
     placeholder.
   - Mark the data `TEST DATA PENDING` and the affected automation
     `AUTOMATION BLOCKED - DATA REQUIRED`.
   - Never invent substitute values.
   - Never execute the affected test until the required data is supplied,
     validated, and explicitly approved.

Each choice applies only to the selected test case. Never apply one test case's
choice to another. Never choose an option, approve data, or infer a decision on
the human's behalf. "Test Data Agent" in choice 1 refers to the
`test-data-generator` agent.

## Test-data lifecycle and repeated updates

### Initial test-data preparation

After `test-case-generator` completes human review:

1. Read `output/generated-test-cases/<JIRA-KEY>/generated-test-cases-<JIRA-KEY>.html`.
2. Verify the report has completed human review (`DONE - Human Review Completed`).
3. Select only test cases with per-test-case `Status: REVIEWED`.
4. Inspect the automation project's root `.env` if it already exists.
5. Discover existing environment-variable references without exposing values.
6. Identify data requirements for every `REVIEWED` test case.
7. Classify each requirement using this skill.
8. Reuse existing valid environment-variable references.
9. Generate scenario-specific data only from stated or confirmed rules.
10. Ask the human about missing constraints instead of inventing them.
11. Maintain a separate dataset for every test case.
12. Preserve existing approved mappings and stable IDs during incremental runs.

### Post-automation test-data updates

`test-data-generator` must support repeated invocation after automation scripts
have already been generated. The user may supply or change test data at any
point before execution.

When this happens, `test-data-generator` must:

1. Read the existing generated test-case report.
2. Read the existing test-data report.
3. Read the existing automation report.
4. Identify the affected JIRA key and test-case IDs.
5. Identify the existing dataset and its source.
6. Preserve previously approved data and mappings.
7. Validate new or changed values against the relevant test case and confirmed
   constraints.
8. Record the correct source: `ENV`, `AGENT`, `HUMAN`, or `PENDING`.
9. Update only affected dataset sections.
10. Record the human decision.
11. Mark changed data `UPDATED - Awaiting validation` until the required
    validation and explicit human approval are complete.
12. Mark it `CONFIRMED` only after the appropriate explicit human approval and
    validation.
13. Provide an explicit handoff to `playwright-automation-engineer`.

The handoff must clearly identify:

- JIRA key;
- affected test-case IDs;
- changed dataset IDs;
- old and new data mappings, without revealing secrets;
- data source;
- test-data status;
- whether automation changes are required; and
- whether the affected tests are ready for revalidation.

Never regenerate unrelated data or overwrite previously approved datasets. A
post-automation data update must not silently trigger Playwright execution.

### Automation revalidation after a data update

After receiving the `test-data-generator` handoff, the
`playwright-automation-engineer` must:

1. Compare updated mappings against existing automation.
2. Update only affected data providers or scripts.
3. Revalidate affected automation without executing tests automatically.
4. Update the automation report.
5. Preserve unrelated test scripts and datasets.
6. Revalidate the affected test case before execution whenever a data change
   invalidates previous validation.
7. Obtain fresh execution approval if a change materially affects the approved
   execution scope.

The automation engineer must not mark test data approved or modify the
test-data report.

## Independent status governance

Use these statuses as the canonical vocabulary. Keep every dimension
independent. Ticket-level statuses must be derived from individual test-case
statuses and must never replace per-test-case tracking.

### Test Case Status

- `AWAITING REVIEW` — generated draft awaiting human Gate 1 decision.
- `REVIEWED` — accepted by the human; eligible to enter test-data and
  automation queues.
- `REJECTED` — rejected by the human and removed from the final generated
  test-case report.

Only `REVIEWED` test cases may enter the automation queue.

### Test Data Status

- `DRAFT` — initial draft not yet submitted for approval.
- `AWAITING HUMAN APPROVAL` — proposed generated dataset awaiting explicit
  human approval.
- `CONFIRMED - Ready for automation` — initial dataset confirmed by explicit
  human approval and ready for the automation engineer.
- `TEST DATA PENDING` — user selected pending execution; placeholder allowed;
  never execute the affected test.
- `UPDATED - Awaiting validation` — post-automation data change recorded but
  not yet validated and explicitly approved.
- `CONFIRMED` — validated and explicitly approved after an update, pending-data
  resolution, or human override.

Status may move to `CONFIRMED - Ready for automation` or `CONFIRMED` only after
explicit human approval or a separately validated and explicitly approved human
override.

### Environment Status

- `NOT CONFIGURED` — no environment configuration exists and required keys are
  not yet identified.
- `CONFIGURATION PENDING` — required environment-variable names are recorded,
  but `.env` is absent or configuration is incomplete.
- `AWAITING HUMAN CONFIRMATION` — configuration exists but human confirmation of
  the target non-production environment and credential intent is pending.
- `CONFIGURED` — required keys exist and the human has confirmed the
  configuration; full pre-execution validation is not yet complete.
- `VALIDATED` — pre-execution environment validation passed: required keys are
  populated, URL format is valid, target is confirmed non-production for
  credentialed tests, and credentials are reference-based.

### Automation Status

- `NOT STARTED` — no automation implementation begun.
- `IN PROGRESS` — framework inspection or implementation underway.
- `SCRIPT GENERATED` — script generated and technically validated.
- `AWAITING EXECUTION APPROVAL` — pre-execution validation passed; Gate 3
  decision pending.
- `AUTOMATION BLOCKED - DATA REQUIRED` — script generated for `TEST DATA PENDING`
  data; execution prohibited until data is supplied, validated, and approved.
- `EXECUTION APPROVED` — human selected `YES - Execute Playwright tests`.
- `COMPLETED` — execution completed and actual results recorded.

Script generation does not imply completion or execution. Execution is
prohibited when required data is unavailable. Document-level labels such as
`DRAFT — pending human review` and the existing pending-coverage
`Pending scenarios (on hold — DRAFT)` label describe report/scenario tracking;
they do not replace the per-item statuses above.

### Execution status and actual results

Report execution separately from automation status using the actual observed
outcome, for example `NOT RUN — AWAITING EXECUTION APPROVAL`, `PASSED`,
`FAILED`, `SKIPPED`, `TIMED OUT`, or `BLOCKED - TEST DATA PENDING`. Never report
a generated-only, skipped, blocked, or unexecuted test as passed or executed.

## Pre-execution validation

Before requesting Gate 3 execution approval, `playwright-automation-engineer`
must:

1. Reload `.env`.
2. Verify required environment variables are populated.
3. Validate the application URL format.
4. Verify the target is a permitted non-production environment for credentialed
   tests.
5. Verify credentials are referenced, not hardcoded.
6. Verify required test data is confirmed.
7. Verify data mappings match the latest approved test-data report.
8. Verify no required data remains pending for the selected tests.
9. Verify scripts are technically valid.
10. Verify the affected automation has been revalidated after any data changes.

Non-empty credentials prove only that configuration exists. They do not prove
authentication succeeds. Pending-data tests must remain blocked without
preventing eligible tests from being prepared or approved.

## Human execution approval

After pre-execution validation passes, `playwright-automation-engineer` must
obtain explicit human approval before every new execution request using exactly:

1. `YES - Execute Playwright tests`
2. `NO - Do not execute yet`

Rules:

- Only explicit `YES - Execute Playwright tests` permits execution.
- Script generation is not execution approval.
- `.env` creation is not execution approval.
- Credential confirmation is not execution approval.
- Test-data approval is not execution approval.
- Previous execution approval must not be assumed to authorize a new execution
  request.
- Never choose a gate option on the human's behalf.
- If the human selects `NO - Do not execute yet`, preserve generated scripts
  and reports, and do not execute tests.
- Pending-data tests are never executed and never reported as passed.
- A test-data or scope change after approval but before execution requires
  revalidation of affected tests. If the change materially affects the approved
  scope, obtain fresh execution approval.

## HTML reporting

Preserve the existing project-specific report design, filenames, and folder
structure. Maintain one unique dataset section per test case; never combine
unrelated test cases into a shared dataset.

Reports must clearly distinguish, where applicable:

- Test Case ID
- Test Scenario
- Test-case review status
- Required test data
- Data source (`ENV`, `AGENT`, `HUMAN`, or `PENDING`)
- Environment-variable reference, where applicable
- Dataset ID
- Human approval decision
- Test-data status
- Environment status
- Automation status
- Execution status
- Pending-data remarks
- Actual execution result

Never expose secrets. Never claim a script was executed if it was only
generated. Never report a skipped, blocked, or unexecuted test as passed.
Preserve previous report content during incremental updates. Each owner writes
only its own report and must not create duplicate reports or competing output
locations.

## Agent handoff

- `test-case-generator` → `test-data-generator`: after `DONE - Human Review
  Completed`, hand off the `REVIEWED` test-case report and pending-coverage
  context for initial test-data discovery and preparation.
- `test-data-generator` → `playwright-automation-engineer`: hand off the
  test-data report path, required environment-variable names (never values),
  dataset-to-TC mappings, data sources, per-TC statuses, confirmed constraints,
  open questions, environment status, and pending-data handling.
- `test-data-generator` → `playwright-automation-engineer` (post-automation
  update): use the explicit handoff fields defined under "Post-automation
  test-data updates".
- `playwright-automation-engineer` consumes only approved ENV references,
  confirmed AGENT datasets, and confirmed HUMAN datasets; it uses a clearly
  identified data-provider placeholder for `TEST DATA PENDING` and never marks
  or changes test-data approval.
- `playwright-automation-engineer` must never write or modify the test-data
  report, and `test-data-generator` must never write automation code, create or
  modify `.env`, execute Playwright tests, or authorize execution.
