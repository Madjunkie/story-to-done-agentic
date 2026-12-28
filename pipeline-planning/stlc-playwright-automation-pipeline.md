# STLC Playwright Automation + Defect Pipeline — Implementation Plan

## Goal
Extend the existing human-in-loop STLC pipeline (`user-story-reader` → `test-case-generator` → `test-data-generator`) with a runnable Playwright project and six focused agents:

`code-writer` → `regression-suite-generator` → `test-execution-tracker` → `rca-analyzer` → `defect-reporter` → `test-summary-report-generator`

The Jira defect reporter also performs the approved Jira publish/link operation;
there is no separate `jira-defect-publisher` stage in this flow.

## Confirmed decisions
- **Code + suite location:** runnable `automation/` Playwright + TypeScript project at repo root (`package.json`, `playwright.config.ts`, `tests/<JIRA-KEY>/TC-xx.spec.ts`).
- **Suite scope:** per-ticket suite definition plus a global regression manifest aggregating all confirmed tickets; Playwright selection via tags (`@regression`, `@<JIRA-KEY>`, `@<TC-ID>`).
- **RCA before reporting:** analyze each failed/timed-out test first. Only an evidence-supported application/business defect is sent to `defect-reporter`; test-code, data, environment, ambiguous, intermittent, and undetermined outcomes do not create Jira Bugs.
- **Jira defects:** show a per-defect HTML draft and obtain explicit human approval before using Atlassian Rovo MCP to create a Jira Bug and link it to the verified source story. Use **blocks** only when evidence shows the story cannot be completed/accepted without the fix; otherwise use **relates to**. Save the final HTML as a local audit record; do not commit it to Git.

## Pipeline at a glance

| Step | Agent (`.github/agents/`) | Consumes | Produces | Human gate |
|---|---|---|---|---|
| 1 | `code-writer` (tools: `read`, `edit`, `execute`, `'Playwright/*'`) | Reviewed TCs (`DONE - Human Review Completed`) + confirmed test data (`CONFIRMED - Ready for code-writer`); invokes `test-data-generator` when data is missing/DRAFT | `automation/tests/<JIRA-KEY>/TC-xx.spec.ts`; `output/automation-code/<JIRA-KEY>/automation-code-<JIRA-KEY>.html` | Per spec: Accept / Reject / Update Code → report `DONE - Human Review Completed` |
| 2 | `regression-suite-generator` (`read`, `edit`, `execute`) | DONE automation-code report + approved spec files | `automation/regression/suites/<JIRA-KEY>.json`; `automation/regression/regression-suite.json`; `output/regression-suite/<JIRA-KEY>/regression-suite-<JIRA-KEY>.html` | Confirm Suite / Request changes → `CONFIRMED - Ready for execution`; global manifest updated only after confirmation |
| 3 | `test-execution-tracker` (`read`, `edit`, `execute`) | Confirmed suite report + suite JSON/manifest | Playwright CLI run → `output/test-execution/<JIRA-KEY>/playwright-results.json`, `artifacts/`, `test-execution-<JIRA-KEY>.html` | Acknowledge Results / Re-run → `CONFIRMED - Execution Results Recorded` |
| 4 | `rca-analyzer` (`read`, `edit`) | Confirmed execution report + Playwright JSON + failure evidence + reviewed TC/spec/data | `output/rca/<JIRA-KEY>/rca-<JIRA-KEY>.html` with RCA per failed/timed-out result | Draft; route only evidence-supported `Application/business defect` entries to `defect-reporter` |
| 5 | `defect-reporter` (`read`, `edit`, `'Atlassian-Rovo-MCP/*'`) | RCA report + verified story and supporting reviewed/execution evidence | Draft then updated `output/defects/<JIRA-KEY>/defects-<JIRA-KEY>.html`; approved Jira Bug + verified story link | Per defect: Approve & Publish / Request changes / Reject; no Jira write before explicit approval |
| 6 | `test-summary-report-generator` (`read`, `edit`) | Confirmed execution + test cases + automation + RCA + defect report or no-business-defect outcome | `output/test-summary/<JIRA-KEY>/test-summary-<JIRA-KEY>.html` | Sign Off / Request changes → `FINAL - Human Sign-off Completed` |

**Passing path:** if execution has no failed or timed-out tests, skip both RCA and defect reporting and run `test-summary-report-generator` directly. Do not log a defect or claim skipped tests passed.

**Failed path:** run `rca-analyzer` first. If it finds no evidence-supported application/business defects, keep the RCA for audit and skip `defect-reporter`; proceed to summary with non-business outcomes. If it identifies an application/business defect, `defect-reporter` prepares the report template, verifies the exact story with MCP, and pauses for human approval. Only then create and link the Jira Bug. Save the completed HTML locally; no Git commit is made.

## Files to create / modify

### 1. Playwright tooling
- **`.mcp.json`** — keep `Atlassian-Rovo-MCP`; add a `Playwright` stdio server:
  ```json
  "Playwright": {
    "type": "stdio",
    "command": "npx",
    "args": ["@playwright/mcp@latest", "--headless"]
  }
  ```
- **`automation/package.json`** — devDependencies `@playwright/test`, `typescript`, `@types/node`; scripts: `test` (`playwright test`), `test:regression` (`playwright test --grep @regression`), `test:list`, `typecheck` (`tsc --noEmit`).
- **`automation/tsconfig.json`** — strict TypeScript config for specs.
- **`automation/playwright.config.ts`** — `testDir: './tests'`, Chromium project, `retries: 0`, `baseURL` from `BASE_URL` env (no hardcoded environment), `trace: 'retain-on-failure'`, `screenshot: 'only-on-failure'`, `video: 'retain-on-failure'`, default `list` reporter (CLI overrides to JSON during tracking).
- **`automation/.gitignore`** — `node_modules/`, `test-results/`, `playwright-report/`, `blob-report/`, `playwright/.cache/`.
- **`automation/package-lock.json`** — generated by `npm install` and committed.
- Do not pre-create spec files or `output/` artifacts; agents create them at run time.

### 2. Agent definitions (all use `model: Auto (copilot)` and the existing skeleton: `Role`, `When to use`, `Workflow`, `Output shape`, `Guardrails`, `# --- HUMAN REVIEW GATE ---`)

#### `.github/agents/code-writer.md`
- Gate on source: read `generated-test-cases-<JIRA-KEY>.html`; require `DONE - Human Review Completed`; automate only per-case `Status: Reviewed` test cases. Never automate rejected/pending/excluded cases.
- Data gate: read `output/test-data/<JIRA-KEY>/test-data-<JIRA-KEY>.html`; require `CONFIRMED - Ready for code-writer`. If missing or DRAFT, invoke `test-data-generator` as sub-agent and stop until human confirms. Use only confirmed values, referencing the `TD-xx` data set in spec comments.
- Explore with Playwright MCP (`browser_navigate`, `browser_snapshot`, etc.) to obtain real locators (role/label text) and verify page flow. If the page is unreachable, stop and report — never invent selectors, URLs, assertions or steps.
- Generate one spec per Reviewed test case at `automation/tests/<JIRA-KEY>/TC-xx.spec.ts`. Each spec:
  - carries tags `@regression`, `@<JIRA-KEY>`, `@<TC-ID>` in the test title;
  - has one `test('TC-xx — <title>')` mirroring the reviewed TC steps and expected result exactly, with Playwright `expect` assertions;
  - records locator provenance and `TD-xx` references in comments.
- Validate via Playwright CLI from `automation/`: `npx tsc --noEmit` and `npx playwright test --list --grep "@<JIRA-KEY>"`. Optionally run the new spec once and record actual outcome as information; never weaken assertions or hide failures. Do not run the full regression suite.
- Write `output/automation-code/<JIRA-KEY>/automation-code-<JIRA-KEY>.html` (standalone HTML5, embedded CSS, Jira link, folder isolation) mapping each TC → spec file, tags, locators, TD refs, validation result.
- Per-spec review: present each spec with **Accept** (status → `Reviewed`, code unchanged), **Reject** (delete spec file + section; never renumber TC IDs), **Update Code** (replace spec file exactly with submitted content). Report status becomes `DONE - Human Review Completed` only after every spec has a decision.
- Guardrails: only Reviewed TCs; only confirmed data; no app-code edits; no edits to TCs/data/analysis; no Jira calls; no global suite runs.

#### `.github/agents/regression-suite-generator.md`
- Read `output/automation-code/<JIRA-KEY>/automation-code-<JIRA-KEY>.html`; require `DONE - Human Review Completed`; use only `Reviewed` specs. Verify each spec file exists and carries `@regression`, `@<JIRA-KEY>`, `@<TC-ID>`; on mismatch stop and report (never edit specs).
- Write per-ticket suite `automation/regression/suites/<JIRA-KEY>.json`: ticket, tag, status, specs (`tc`, `title`, `file`, `tags`), run command. Write report `output/regression-suite/<JIRA-KEY>/regression-suite-<JIRA-KEY>.html` status `DRAFT — pending suite confirmation`.
- Validate resolution with `cd automation && npx playwright test --list --grep "@<JIRA-KEY> and @regression"`; if it resolves anything other than the approved specs, stop.
- Human gate: present suite contents + delta; **Confirm Suite** → set per-ticket suite + report to `CONFIRMED - Ready for execution` and upsert the ticket entry in global manifest `automation/regression/regression-suite.json` (preserve all other tickets, idempotent); **Request changes** → apply and re-present.
- Global manifest shape: `{ version, updatedAt, suites: { "<JIRA-KEY>": { tag, suiteFile, specCount, runCommand, status } } }`.
- Guardrails: only approved specs; never modify spec code; never drop other tickets from manifest; write only suite files + report; no test execution.

#### `.github/agents/test-execution-tracker.md`
- Require regression-suite report status `CONFIRMED - Ready for execution`; stop otherwise.
- Run only the approved ticket suite via Playwright CLI from `automation/`:
  `npx playwright test --grep "@<JIRA-KEY> and @regression" --project=chromium --reporter=json --output=../output/test-execution/<JIRA-KEY>/artifacts`
  with `PLAYWRIGHT_JSON_OUTPUT_NAME=../output/test-execution/<JIRA-KEY>/playwright-results.json`.
- If execution cannot start (missing deps/browsers), stop and report; never fabricate results.
- Parse JSON and write `output/test-execution/<JIRA-KEY>/test-execution-<JIRA-KEY>.html` (status `DRAFT — pending human acknowledgment`): per approved TC result (passed / failed / skipped / timedOut), duration, error message/stack, evidence paths, totals and pass rate, run timestamp, command, browser/base URL.
- Human gate: **Acknowledge Results** → status `CONFIRMED - Execution Results Recorded` and return failed TC IDs; **Re-run** → rerun and regenerate the report (keep it factual).
- Guardrails: only confirmed suite; exact Playwright statuses; no spec edits; no retries beyond config; no defect creation or interpretation.

#### `.github/agents/rca-analyzer.md`
- Require a confirmed execution report and matching Playwright JSON. If there are no failed/timed-out results, skip RCA and defect reporting; continue to summary.
- Analyze every failed/timed-out result using error/stack, available evidence, failed spec, reviewed test case, confirmed data, and requirement analysis when present.
- Write `output/rca/<JIRA-KEY>/rca-<JIRA-KEY>.html`; separate facts from hypotheses and classify each as application/business defect, test script, test data, environment/tooling, requirement ambiguity, flaky/intermittent, or undetermined.
- Only an evidence-supported application/business defect (application behavior contradicts clear, reviewed expected behavior and reasonable alternatives are ruled out) is routed to `defect-reporter`. Do not send ambiguous or non-business failures to Jira publication.
- Guardrails: no code or Jira writes; no guessed causes; retain `Undetermined` when evidence is insufficient.

#### `.github/agents/defect-reporter.md`
- Run only after RCA and only for entries classified `Application/business defect`; skip when there are no failed/timed-out tests or no qualifying business defects.
- Verify the exact source story key and project using Atlassian Rovo MCP. Stop before any write if the key/project cannot be verified.
- Use `pipeline-planning/defect-report-template.html` to draft one Jira Bug proposal per eligible RCA with reviewed TC/AC, environment, preconditions/steps, expected/actual, evidence, RCA hypothesis/confidence, and next action.
- Recommend **blocks** only when evidence shows the story cannot be accepted/completed without this fix; otherwise recommend **relates to**. Verify available relationship type and direction via MCP; never silently substitute.
- Write the proposal to `output/defects/<JIRA-KEY>/defects-<JIRA-KEY>.html`, then pause for per-defect human **Approve & Publish / Request changes / Reject**. Create the Jira Bug in the verified project and link it to the story only after approval of that exact draft. Record actual Jira key/URL, link, and MCP outcomes in the HTML. Handle issue-created/link-failed as explicit partial publication; do not duplicate on retry.
- The HTML is a local audit record, not a Git commit. Never modify the source story, code, tests, test data, execution or RCA reports.

#### `.github/agents/test-summary-report-generator.md`
- Read all applicable artifacts: test cases, automation-code report, regression-suite report, execution report + `playwright-results.json`, RCA report, and defect report when business defects were routed (or record that defect reporting was skipped). Require execution confirmed.
- Write `output/test-summary/<JIRA-KEY>/test-summary-<JIRA-KEY>.html` (status `DRAFT — pending human sign-off`) with:
  - header (JIRA key/title/link, timestamp, environment/browser, command);
  - design coverage (Reviewed TC count; excluded ACs referenced from pending coverage);
  - execution summary (total, passed, failed, skipped, timedOut, pass rate, duration);
  - results table per TC (TC ID, title, result, duration, DEF ID + Jira defect key/link);
  - failed tests section with each failed TC's defect number, link, and RCA category;
  - published/rejected defect totals and links to source artifacts.
- Failed tests without an application/business RCA or published Jira key must be shown with their RCA classification and disposition; never imply they are Jira defects. `FINAL` requires every eligible business defect to have a recorded publication/rejection decision or explicit human acceptance of pending items.
- Human gate: **Sign Off** → status `FINAL - Human Sign-off Completed`; **Request changes** → apply and re-present.
- Guardrails: numbers must match execution JSON/artifacts exactly; no fabricated defect keys or results; no Jira writes; never modify other reports; write only summary report.

### 3. `README.md` updates
- Capability table: add the seven new agents.
- Technology stack: add Node.js/npm, Playwright + TypeScript, Playwright MCP (stdio), keep Atlassian Rovo MCP.
- Prerequisites/setup: Node.js 20+; Playwright MCP entry in `.mcp.json`; `cd automation && npm install && npx playwright install chromium`.
- Project structure + responsibility table: add `automation/` tree, `automation/regression/`, the reusable `pipeline-planning/defect-report-template.html`, and new `output/` folders (`automation-code`, `regression-suite`, `test-execution`, `defects`, `rca`, `test-summary`).
- Execution instructions: pipeline run order with example prompts; per-agent human gate choices; update "no runtime/package manifest exists" and "no build/test commands exist" statements to reflect the `automation/` project.
- Output contract + reporting: add the seven artifact paths and report contents.
- Human review workflow: extend gates 1–5 with code review, suite confirmation, execution acknowledgment, defect+RCA review → Jira publish, summary sign-off.
- Troubleshooting: Playwright MCP entry, missing browsers/`npm install`, no tests resolved by tag, Jira link failures.

## Implementation order
1. Create `automation/` scaffold + `.mcp.json` Playwright entry + `.gitignore`; run `npm install` and `npx playwright install chromium`.
2. Add `code-writer.md`.
3. Add `regression-suite-generator.md` and `test-execution-tracker.md`.
4. Add `rca-analyzer.md` and `defect-reporter.md` (including human approval before Jira create/link), then `test-summary-report-generator.md`.
5. Update `README.md`.
6. Verify tooling and agent discovery; optionally run the pipeline on SCRUM-1 once agents are live.

## Verification
- Tooling: `cd automation && npm install && npx playwright install chromium && npm run typecheck && npx playwright test --list` (no specs yet is acceptable).
- MCP: `.mcp.json` is valid JSON; host shows `Playwright` and `Atlassian-Rovo-MCP` servers; all configured agent files appear in `.github/agents/`.
- Agent contract checks (static): each new agent has the required skeleton sections + `HUMAN REVIEW GATE`; output paths follow `output/<area>/<JIRA-KEY>/<name>-<JIRA-KEY>.html`; status vocabularies match the table above; the defect reporter has Atlassian Rovo MCP access and the RCA analyzer does not.
- End-to-end dry run on `SCRUM-1` (4 reviewed TCs):
  1. `test-data-generator` writes/confirms `output/test-data/SCRUM-1/...` (no file exists yet).
  2. `code-writer` creates `automation/tests/SCRUM-1/TC-01..TC-04.spec.ts` with tags; review all four; report `DONE`.
  3. `regression-suite-generator` writes per-ticket suite + manifest; confirm; run `npx playwright test --list --grep "@SCRUM-1 and @regression"` → exactly 4 tests.
  4. `test-execution-tracker` runs the suite via CLI and writes JSON + tracker HTML; acknowledge.
  5. If failures/timeouts: `rca-analyzer` first. If a business defect is evidenced, prepare the draft via `defect-reporter`, obtain explicit per-defect human approval, then create and link the Jira Bug and save the local HTML audit record; otherwise skip defect reporting. If there are no failures/timeouts, skip RCA and defect reporting. Continue to `test-summary-report-generator`.
  6. Verify `test-summary-SCRUM-1.html` shows actual totals, all failed/timed-out cases have an RCA disposition, and only approved business defects show actual Jira keys/links. Verify no-failure and non-business paths skip Jira defect creation; no artifact is marked final before its gate decision.
- Do not commit generated `output/` artifacts from the dry run unless the user wants the sample files kept.
