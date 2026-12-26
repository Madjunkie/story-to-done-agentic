# STLC-Agentic-loop

## 1. Project Introduction

STLC-Agentic-loop is a version-controlled workspace of AI agent definitions, agent skills, per-ticket STLC HTML outputs, and a runnable Playwright + TypeScript automation project. The agents execute inside a GitHub Copilot agent host, not inside this repository; the generated automation project lives under `automation/`.

The repository currently provides:

| Capability | Type | Purpose |
|---|---|---|
| `user-story-reader` | Agent (`.github/agents/user-story-reader.md`) | Reads a Jira issue through the Atlassian Rovo MCP server, marks every requirement and acceptance criterion with a coverage status (✅ Fully covered / ⚠️ Partially covered / ❌ Missing or unclear), classifies findings into gaps, ambiguities and risks, drafts clarifying questions for the author, writes a per-ticket standalone HTML requirement analysis, and asks the human reviewer to Approve or put On Hold every acceptance criterion in the report — only Approved criteria go forward, and On Hold criteria are tracked as draft pending scenarios. |
| `test-case-generator` | Agent (`.github/agents/test-case-generator.md`) | Reads a saved requirement analysis, validates the 100% coverage rule and per-item reviewer approval, generates draft test cases only for ✅ Fully covered acceptance criteria the reviewer Approved, writes them per ticket, and documents every excluded, On Hold or pending item in a pending coverage HTML report (On Hold items as draft pending scenarios). |
| `test-data-generator` | Agent (`.github/agents/test-data-generator.md`) | Sub-agent of `code-writer` that reads human-reviewed test cases and produces labeled valid, invalid, boundary and synthetic data sets per field or scenario, with expected outcomes and environment-safety notes, as a draft per-ticket HTML report awaiting human confirmation. |
| `playwright-automation-engineer` | Agent (`.github/agents/playwright-automation-engineer.agent.md`) | Downstream STLC automation agent. Consumes only `Status: Reviewed` test cases from `generated-test-cases-<JIRA-KEY>.html` and the test data under `output/test-data/<JIRA-KEY>/`, checks/guides the Playwright + TypeScript setup, builds or maintains a scalable Web UI and REST API automation framework using the `playwright-automation` skill (including `pages/BasePage.ts`, Page Objects extending it, custom fixtures injected into specs, Playwright hooks, `tests/web/<JIRA-KEY>/<JIRA-KEY>_tcNN.spec.ts` / `tests/api/<JIRA-KEY>/<JIRA-KEY>_tcNN.spec.ts` layout, JSON test data at `testdata/<JIRA-KEY>.json`, and no initial `utils/` folder), enforces the missing/unconfirmed test-data human gates, validates with Playwright CLI (Playwright MCP for live browser inspection), and writes `output/automation-code/<JIRA-KEY>/automation-code-<JIRA-KEY>.html`. |
| `playwright-automation` | Skill (`.github/skills/playwright-automation/SKILL.md`) | Project-independent technical standard for Playwright + TypeScript Web UI and REST API automation: analyze-before-create rules, required framework baseline (Base Page, custom fixtures, Playwright hooks, `tests/web` and `tests/api` naming, JSON test data with Jira key-number array names, no initial `utils/`), Page Objects, fixtures, API routes/schemas, test data, scalability and worker isolation, validation, failure diagnosis and strict do-not rules. Database automation is out of scope. |
| `universal-project-documentation` | Skill (`.github/skills/universal-project-documentation/SKILL.md`) | A repeatable procedure for analyzing any repository and updating its existing `README.md` without modifying source code or other files. |

**Problem it solves.** Requirement review before test design is usually ad hoc. The `user-story-reader` agent makes the readiness assessment structured and repeatable: every finding is traceable to the ticket, and missing information becomes an explicit gap and clarifying question instead of an invented assumption.

**100% coverage rule and reviewer approval gate.** Test cases are generated only for requirements and acceptance criteria marked ✅ Fully covered by `user-story-reader`, validated as fully covered, and Approved by the human reviewer. After writing its report, `user-story-reader` asks the reviewer to decide every acceptance criterion in the HTML report, one item at a time: **Approve** (the criterion goes forward to `test-case-generator`) or **On Hold** (the criterion does not go forward and is tracked as a draft pending scenario under `Pending scenarios (on hold — DRAFT)` in the analysis report and in `pending-coverage-for-testcase-design-<JIRA-KEY>.html`). Only Approved criteria go forward; On Hold, partially covered, missing, unclear or undecided (`PENDING`) items are excluded from test case generation and documented with the reason in the pending coverage report. An item cannot be Approved unless it is ✅ Fully covered — the only exception is an explicit **Human override** requested by the reviewer: the reviewer supplies the missing facts or waives the detail, and the criterion is recorded as `✅ Fully covered — HUMAN-APPROVED OVERRIDE` with reviewer, date, justification and supplied facts. The report status becomes `CONFIRMED — Ready for test case generation` when at least one criterion is Approved, `ON HOLD — pending scenarios logged as draft` when every criterion is On Hold, `BLOCKED — awaiting author clarification` when the reviewer chooses Ask the reporter and nothing is Approved, or `TERMINATED — not ready for test design` when the reviewer chooses Terminate.

**Intended usage.** QA engineers, test analysts and developers working in a Copilot-enabled environment with access to the team's Jira Cloud site.

## 2. Technology Stack

| Technology | Version | Purpose |
|---|---|---|
| Markdown with YAML frontmatter | — | Format of agent and skill definitions |
| GitHub Copilot custom agents | Not pinned; frontmatter sets `model: Auto (copilot)` | Host that loads and executes the agent definitions |
| Agent skill (`SKILL.md` convention) | `universal-project-documentation` 2.1.0 (`status: active`), `playwright-automation` | Reusable, host-loaded instruction sets |
| Playwright + TypeScript (`@playwright/test`) | `@playwright/test` 1.66.1, TypeScript 7.1.2 | Web UI and REST API automation framework in `automation/` (currently SCRUM-4 Web UI specs) |
| Node.js / npm | 20+ recommended (validated with Node 24.18.0 / npm 11.18.0) | Installing dependencies and running the `automation/` Playwright + TypeScript project |
| Model Context Protocol (MCP), HTTP transport | Remote endpoint `https://mcp.atlassian.com/v2/mcp` | Tool connectivity to Atlassian |
| Atlassian Rovo MCP server | Hosted (`/v2/mcp` endpoint) | Jira issue retrieval for the `user-story-reader` agent |
| Playwright MCP server | Official `@playwright/mcp` via stdio (`npx @playwright/mcp@latest --headless`) | Live browser inspection and interaction for the `playwright-automation-engineer` agent |
| HTML5 with embedded CSS | — | Self-contained HTML reports (requirement analysis, test cases, pending coverage, test data, automation code) |
| Git | — | Version control |

A runnable Playwright + TypeScript project exists at `automation/` with `package.json`, `package-lock.json`, `playwright.config.ts`, and `tsconfig.json` (`test`, `test:scrum4`, `test:list`, `typecheck` scripts). Its `node_modules/`, `test-results/`, `playwright-report/`, `blob-report/`, and `playwright/.cache/` are git-ignored. No CI/CD configuration exists yet; the `playwright-automation-engineer` agent reuses the existing project before creating or changing setup.

## 3. Prerequisites

- An agent host that supports repository custom agents and MCP tools. The existing definitions target GitHub Copilot (`model: Auto (copilot)`, tool namespaces `'Atlassian-Rovo-MCP/*'` and `'Playwright/*'`).
- Access to the Atlassian Cloud Jira site used by the team (`https://madhukaranreddyturpu-qa.atlassian.net`).
- Permission to authorize the Atlassian Rovo MCP server and the Playwright MCP server through the host's MCP client. The Playwright MCP server is only needed for live browser inspection by `playwright-automation-engineer`; it falls back to Playwright CLI when unavailable.
- Node.js 20+ and npm to install and run the `automation/` Playwright + TypeScript project.
- Git.
- A modern web browser to review the generated HTML reports (optional).

## 4. Installation and Setup

```bash
git clone <repository-url>
cd STLC-Agentic-loop
cd automation
npm install
npx playwright install chromium
```

There are no dependencies to install for the agents and skills. The runnable Playwright + TypeScript project lives in `automation/` and needs its devDependencies installed (`npm install`) and Chromium browser binaries (`npx playwright install chromium`). The `playwright-automation-engineer` agent reuses this existing project and only guides setup when it is missing or incomplete.

**Verify the automation project.** From `automation/`:

```bash
npm run typecheck      # tsc --noEmit
npm run test:list      # playwright test --list
npm run test:scrum4    # playwright test --grep @SCRUM-4 (requires network access to https://www.scriptedqa.com)
```

**MCP servers.** `.mcp.json` at the repository root declares both MCP servers:

- `Atlassian-Rovo-MCP` (`type: http`, URL `https://mcp.atlassian.com/v2/mcp`) — Jira issue retrieval for the upstream `user-story-reader` agent. Authorize it from your MCP-capable host on first use. If your host does not read the repository `.mcp.json`, register the same server under the same name (`Atlassian-Rovo-MCP`) in the host's MCP settings so that the agent's `'Atlassian-Rovo-MCP/*'` tool reference resolves.
- `Playwright` (`type: stdio`, command `npx`, args `@playwright/mcp@latest --headless`) — the official Playwright browser MCP server for live browser inspection and interaction by `playwright-automation-engineer`. Register it under the same name (`Playwright`) in the host's MCP settings if your host does not read `.mcp.json`; the agent falls back to the Playwright CLI when MCP is unavailable.

Do not add other MCP servers unless their purpose, endpoint and required tools are known, and never store endpoint credentials in the repository.

**Definition discovery.** Copilot-style hosts discover custom agents and skills from the `.github/` directory of the repository root. The definitions live at `.github/agents/` and `.github/skills/`, so open the repository root (`STLC-Agentic-loop`) as the workspace to make the agents available in the host.

**No secrets.** No MCP credentials or tokens are stored in the repository; MCP authentication is delegated to the client. Non-production test values for SCRUM-4 live in `automation/testdata/SCRUM-4.json` (the approved `TD-xx` data sets).

**Verify setup.** The `user-story-reader` agent appears in the host's agent list, the Rovo MCP server connects, and a prompt such as `Fetch the story and its acceptance criteria for SCRUM-1` returns issue data.

## 5. Project Structure

```text
STLC-Agentic-loop/
├── .gitignore                          # Ignores .commandcode/ and automation node_modules/results/reports
├── .mcp.json                           # Declares the Atlassian Rovo and Playwright MCP servers
├── .github/
│   ├── agents/
│   │   ├── user-story-reader.md    # Jira requirement-readiness and coverage agent
│   │   ├── test-case-generator.md  # 100%-coverage-gated test case generator
│   │   ├── test-data-generator.md  # Sub-agent supplying labeled test data sets
│   │   └── playwright-automation-engineer.agent.md  # Reviewed-test-case Playwright automation agent
│   └── skills/
│       ├── playwright-automation/
│       │   └── SKILL.md            # Playwright + TypeScript technical standard
│       └── universal-project-documentation/
│           └── SKILL.md            # Repository documentation skill
├── automation/
│   ├── fixtures/
│   │   └── pageFixtures.ts         # Custom fixtures (loginPage) exporting test and expect
│   ├── pages/
│   │   ├── BasePage.ts             # Shared Base Page navigation/helpers
│   │   └── ScriptedQALoginPage.ts  # Page Object extending BasePage
│   ├── testdata/
│   │   └── SCRUM-4.json            # JSON test data; "SCRUM-4" array
│   ├── tests/
│   │   └── web/
│   │       └── SCRUM-4/
│   │           ├── SCRUM-4_tc01.spec.ts
│   │           ├── SCRUM-4_tc02.spec.ts
│   │           └── SCRUM-4_tc03.spec.ts
│   ├── package.json
│   ├── package-lock.json
│   ├── playwright.config.ts
│   └── tsconfig.json
├── output/
│   ├── automation-code/
│   │   └── SCRUM-4/
│   │       └── automation-code-SCRUM-4.html
│   ├── generated-test-cases/
│   │   └── SCRUM-4/
│   │       └── generated-test-cases-SCRUM-4.html
│   ├── pending-coverage/
│   │   └── SCRUM-4/
│   │       └── pending-coverage-for-testcase-design-SCRUM-4.html
│   ├── test-data/
│   │   └── SCRUM-4/
│   │       └── test-data-SCRUM-4.html
│   └── user-story-analysis/
│       └── SCRUM-4/
│           └── user-story-analysis-SCRUM-4.html
├── pipeline-planning/
│   └── stlc-playwright-automation-pipeline.md  # Plan for the extended STLC automation/defect pipeline
└── README.md
```

| Path | Responsibility |
|---|---|
| `.mcp.json` | Project-level MCP declaration read by the agent host; registers the Atlassian Rovo MCP server (Jira) and the official Playwright MCP server (browser inspection). |
| `.github/agents/` | Custom agent definitions, one Markdown file per agent with YAML frontmatter. |
| `.github/skills/` | Repository skills, one directory per skill containing a `SKILL.md`; `playwright-automation` is the technical standard followed by `playwright-automation-engineer`. |
| `.gitignore` | Ignores `.commandcode/` local state and the automation `node_modules/`, `test-results/`, `playwright-report/`, `blob-report/`, and `playwright/.cache/`. |
| `automation/` | Runnable Playwright + TypeScript project: `playwright.config.ts` (`testDir: ./tests`, base URL `https://www.scriptedqa.com`, Chromium project, trace/screenshot/video on failure), `tsconfig.json` (`resolveJsonModule` enabled), and `package.json` scripts (`test`, `test:scrum4`, `test:list`, `typecheck`). |
| `automation/pages/` | `BasePage.ts` with shared navigation/helper methods; Page Objects extend it (currently `ScriptedQALoginPage.ts`). |
| `automation/fixtures/pageFixtures.ts` | Custom Playwright fixtures via `base.extend`, exporting `test` and `expect`; specs inject the `loginPage` fixture instead of instantiating Page Objects directly. |
| `automation/testdata/<JIRA-KEY>.json` | Per-ticket JSON test data with the Jira story key-number as the root array name (currently `SCRUM-4.json` with `"SCRUM-4": [...]`); entries map `tcId` to `TD-xx` data sets and values. |
| `automation/tests/web/<JIRA-KEY>/` | Reviewed Web UI specs named `<JIRA-KEY>_tcNN.spec.ts` (currently `SCRUM-4_tc01.spec.ts` to `SCRUM-4_tc03.spec.ts`), importing fixtures and using Playwright hooks (`test.beforeEach`). |
| `automation/tests/api/<JIRA-KEY>/` | Future REST API specs using the same `<JIRA-KEY>_tcNN.spec.ts` naming (not created yet). |
| `automation/utils/` | Intentionally not created yet; add only when a genuinely reusable helper is needed by multiple specs/components. |
| `pipeline-planning/` | Implementation plan for the planned `code-writer` → defect reporting → summary STLC agents. |
| `output/user-story-analysis/<JIRA-KEY>/` | Per-ticket requirement analysis with a coverage status and reviewer decision (Approved / On Hold / PENDING) per acceptance criterion and draft pending scenarios for On Hold items; the folder and file are created automatically when the reader runs. Currently populated for `SCRUM-4`. |
| `output/generated-test-cases/<JIRA-KEY>/` | Per-ticket draft test cases for ✅ Fully covered, reviewer-Approved acceptance criteria only; the folder and file are created automatically when the generator runs. Currently populated for `SCRUM-4`. |
| `output/pending-coverage/<JIRA-KEY>/` | Per-ticket pending coverage report listing fully covered Approved, partially covered, missing or unclear, On Hold draft pending scenarios, and pending items with reasons. Currently populated for `SCRUM-4`. |
| `output/test-data/<JIRA-KEY>/` | Per-ticket draft test data sets (valid, invalid, boundary, synthetic) linked to reviewed test cases; created automatically when the test data generator runs and requiring human confirmation before use. Currently populated for `SCRUM-4`. |
| `output/automation-code/<JIRA-KEY>/` | Per-ticket automation report mapping each `Status: Reviewed` test case to its spec, layer, tags, framework components, test-data status and validation results; created automatically when `playwright-automation-engineer` runs. Currently populated for `SCRUM-4`. |
| `.commandcode/` | Local assistant state; git-ignored and not part of the project's functionality. |

`output/` holds generated artifacts. Each agent creates the `<JIRA-KEY>` subfolder automatically on its first run for a ticket, so outputs from different JIRA tickets never mix or overwrite each other. Files are never stored directly inside the main output folders. `automation/` currently contains the SCRUM-4 Web UI framework; API specs and `utils/` are not created yet.

## 6. Execution Instructions

The runnable Playwright + TypeScript project is in `automation/`. From that folder:

```bash
npm run typecheck      # tsc --noEmit
npm run test:list      # playwright test --list
npm run test:scrum4    # playwright test --grep @SCRUM-4
npm test               # playwright test (all specs)
```

The `playwright-automation-engineer` agent reuses this existing project. Its framework baseline is: `pages/BasePage.ts` extended by all Page Objects; `fixtures/pageFixtures.ts` custom fixtures injected into specs; Playwright hooks (`test.beforeEach`) for shared setup; specs at `tests/web/<JIRA-KEY>/<JIRA-KEY>_tcNN.spec.ts` (and `tests/api/<JIRA-KEY>/<JIRA-KEY>_tcNN.spec.ts` for API); JSON test data at `testdata/<JIRA-KEY>.json` with the Jira key-number as the root array name; and no `utils/` folder initially.

**Run the agents:**

1. Open the workspace in the agent host.
2. Select the `user-story-reader` agent.
3. Send a request, for example:
   - `Analyze JIRA story SCRUM-1`
   - `Fetch the story and its acceptance criteria for SCRUM-1`
   - `Is SCRUM-1 ready to test?`
   - `Write the test plan for SCRUM-1`
4. The agent fetches the issue over MCP, assigns each requirement a coverage status (✅ / ⚠️ / ❌), creates `output/user-story-analysis/<JIRA-KEY>/` automatically, writes `user-story-analysis-<JIRA-KEY>.html`, returns a summary, and asks the reviewer to Approve or put On Hold every acceptance criterion in the report. Only Approved criteria go forward to `test-case-generator`; On Hold items are tracked as draft pending scenarios.
5. Select the `test-case-generator` agent and send the JIRA key (for example `Generate test cases for SCRUM-1`). It reads the saved analysis, validates the 100% coverage rule and per-item reviewer approval, creates `output/generated-test-cases/<JIRA-KEY>/` and `output/pending-coverage/<JIRA-KEY>/` automatically, and writes `generated-test-cases-<JIRA-KEY>.html` plus `pending-coverage-for-testcase-design-<JIRA-KEY>.html`.
6. When the next `code-writer` agent needs data for reviewed test cases (or standalone), the `test-data-generator` sub-agent reads `generated-test-cases-<JIRA-KEY>.html`, creates `output/test-data/<JIRA-KEY>/` automatically, writes `test-data-<JIRA-KEY>.html`, and presents the draft data sets and assumed constraints for human confirmation before they are wired into test cases.
7. Select the `playwright-automation-engineer` agent and send the JIRA key (for example `Automate SCRUM-4` or `Write Playwright tests for the reviewed test cases in SCRUM-4`). It reads only `Status: Reviewed` test cases from `generated-test-cases-<JIRA-KEY>.html`, uses/validates `output/test-data/<JIRA-KEY>/test-data-<JIRA-KEY>.html`, checks the Playwright + TypeScript setup, and if test data is missing or unconfirmed stops and asks you to choose: continue by generating draft test data with assumptions called out, or continue without test data (`Test Data Pending`). After scripting it writes `output/automation-code/<JIRA-KEY>/automation-code-<JIRA-KEY>.html`, asks you to provide or update the test data, validates the mapping, and asks you to confirm the next step before marking data approved.

**Output contract.**

| Output | Path |
|---|---|
| Requirement analysis | `output/user-story-analysis/<JIRA-KEY>/user-story-analysis-<JIRA-KEY>.html` |
| Generated test cases | `output/generated-test-cases/<JIRA-KEY>/generated-test-cases-<JIRA-KEY>.html` |
| Pending coverage report | `output/pending-coverage/<JIRA-KEY>/pending-coverage-for-testcase-design-<JIRA-KEY>.html` |
| Test data sets | `output/test-data/<JIRA-KEY>/test-data-<JIRA-KEY>.html` |
| Playwright automation report | `output/automation-code/<JIRA-KEY>/automation-code-<JIRA-KEY>.html` |
| Web UI specs | `automation/tests/web/<JIRA-KEY>/<JIRA-KEY>_tcNN.spec.ts` |
| API specs (future) | `automation/tests/api/<JIRA-KEY>/<JIRA-KEY>_tcNN.spec.ts` |
| JSON test data | `automation/testdata/<JIRA-KEY>.json` |

Each agent creates missing directories under the JIRA-key folder automatically; files are never stored directly in the main output folders. Each report is standalone and opens directly in a browser. Test cases are generated only for acceptance criteria marked ✅ Fully covered and validated as fully covered that the human reviewer Approved; On Hold and all other items are listed in the pending coverage report with the reason they are pending (On Hold items under `Pending scenarios (on hold — DRAFT)`).

**Human review workflow.** Requirement coverage and test case drafts are not final until a human reviews them:

1. `user-story-reader` stops after writing the requirement analysis and asks the reviewer to decide every acceptance criterion in the report, one item at a time: **Approve** or **On Hold**. Only Approved criteria go forward to `test-case-generator`; On Hold criteria are recorded in the report's `Pending scenarios (on hold — DRAFT)` section and tracked as draft pending scenarios in the pending coverage report. Approve requires a ✅ Fully covered criterion; for a partially covered or missing item the reviewer must supply the missing facts or waive the detail as a recorded **Human override** (`✅ Fully covered — HUMAN-APPROVED OVERRIDE` with reviewer, date, justification and supplied facts) before it can be Approved. If every criterion is On Hold, report status becomes `ON HOLD — pending scenarios logged as draft`; if nothing is Approved and the reviewer chooses **Ask the reporter**, the clarifying questions are returned for the author and status becomes `BLOCKED — awaiting author clarification`; **Terminate** sets `TERMINATED — not ready for test design` and generates no downstream artifacts.
2. `test-case-generator` writes only eligible test cases and one pending coverage report, then presents each test case for `Accept`, `Reject`, or `Update TC`.
3. Only after every test case has been reviewed is the generated test case report marked `DONE - Human Review Completed`.
4. Rejected test cases are removed and the remaining test case IDs are renumbered; updates supplied by the reviewer replace the original test case content exactly.
5. `test-data-generator` reads only `Reviewed` test cases, writes draft data sets with assumed constraints called out, and waits for human confirmation (`CONFIRMED - Ready for code-writer`) before handing data to `code-writer`.
6. `playwright-automation-engineer` automates only `Status: Reviewed` test cases and only the test data mapped to each test case. If test data is missing or unconfirmed it stops for a human choice (**Continue by generating test data** with assumptions called out, or **Continue without test data** with affected tests marked `Test Data Pending`); after scripting it notifies the reviewer, validates any supplied or updated data mapping, and asks the reviewer to confirm **Test data added and approved** or **Test data needs changes** before data status is marked approved.

**Example completed ticket: `SCRUM-4`.** The repository contains the workflow result and automation for the ScriptedQA login story:

| Artifact | Current state |
|---|---|
| `output/user-story-analysis/SCRUM-4/user-story-analysis-SCRUM-4.html` | Status `CONFIRMED — Ready for test case generation`; AC1 and AC3 are `✅ Fully covered — HUMAN-APPROVED OVERRIDE` and Approved; AC2 is `⚠️ Partially covered` and On Hold. |
| `output/pending-coverage/SCRUM-4/pending-coverage-for-testcase-design-SCRUM-4.html` | 2 of 3 acceptance criteria fully covered (66.67%); AC2 documented as partially covered and On Hold with no test cases generated pending approval. |
| `output/generated-test-cases/SCRUM-4/generated-test-cases-SCRUM-4.html` | Status `DONE - Human Review Completed`; Reviewed test cases TC-01 (valid general admin login), TC-02 (empty credential rejection), TC-03 (whitespace-only credential rejection). |
| `output/test-data/SCRUM-4/test-data-SCRUM-4.html` | Status `CONFIRMED - Ready for code-writer`; TD-01 to TD-05 mapped to TC-01 to TC-03. |
| `automation/testdata/SCRUM-4.json` | JSON test data in the `SCRUM-4` array: TC-01 valid credentials and expected URL, TC-02 empty credentials, TC-03 whitespace-only credentials and expected error. |
| `automation/tests/web/SCRUM-4/SCRUM-4_tc01.spec.ts` … `SCRUM-4_tc03.spec.ts` | Web UI specs using `BasePage` → `ScriptedQALoginPage`, `loginPage` fixture injection, and `test.beforeEach` hooks. |
| `output/automation-code/SCRUM-4/automation-code-SCRUM-4.html` | Status `DONE — Test Data Approved; affected tests validated`; `npm run typecheck`, `npm run test:list -- --grep @SCRUM-4`, and `npm run test:scrum4` (3/3 passed) recorded. |

## 7. Logging and Reporting

The repository has no application logging.

Reporting consists of HTML reports written per ticket under `output/`:

- **Requirement analysis** (`output/user-story-analysis/<JIRA-KEY>/user-story-analysis-<JIRA-KEY>.html`): issue metadata and Jira link, readiness verdict, coverage summary, per-acceptance-criterion coverage status (✅ Fully covered / ⚠️ Partially covered / ❌ Missing or unclear), the reviewer decision per acceptance criterion (`PENDING` / `Approved` / `On Hold`), `Pending scenarios (on hold — DRAFT)` for On Hold items, gaps, ambiguities, impact-rated risks, clarifying questions, and recorded overrides.
- **Generated test cases** (`output/generated-test-cases/<JIRA-KEY>/generated-test-cases-<JIRA-KEY>.html`): draft test cases only for acceptance criteria that passed the 100% coverage gate and are Approved by the reviewer.
- **Pending coverage report** (`output/pending-coverage/<JIRA-KEY>/pending-coverage-for-testcase-design-<JIRA-KEY>.html`): requirements and acceptance criteria that are fully covered and Approved, partially covered, or missing/unclear; On Hold acceptance criteria tracked as draft pending scenarios; acceptance criteria still pending test case design; the reason each item is pending; and an overall coverage summary.
- **Test data sets** (`output/test-data/<JIRA-KEY>/test-data-<JIRA-KEY>.html`): labeled valid, invalid, boundary and synthetic data per field or scenario, tied to reviewed test cases with expected outcomes and environment-safety notes; `DRAFT` until a human confirms the field rules, then `CONFIRMED - Ready for code-writer`.
- **JSON test data** (`automation/testdata/<JIRA-KEY>.json`): per-ticket JSON object with the Jira story key-number as the root array name; each entry maps a reviewed test case (`tcId`) to its `TD-xx` data sets and values used by specs.
- **Playwright automation report** (`output/automation-code/<JIRA-KEY>/automation-code-<JIRA-KEY>.html`): Reviewed-only automation queue, per-test-case spec path, layer, tags, framework components (Base Page, Page Objects, custom fixtures, hooks, JSON test data), test-data file and status (`Confirmed` / `Draft` / `Test Data Pending` / `Approved`), assumptions or pending data and validation results; final status `DONE — Test Data Approved; affected tests validated` or `DRAFT — Test Data Pending`.

Styling is embedded in each file; no external assets are used. Report accuracy depends on the host model and the ticket content; nothing in the repository validates the generated HTML automatically.

## 8. Troubleshooting

| Symptom | Likely cause | Quick check |
|---|---|---|
| Agent not offered by the host | Workspace is opened at a parent folder, so `.github/` is not at the workspace root | Open the repository root (`STLC-Agentic-loop`) as the workspace and verify `.github/agents/` exists |
| MCP tools unavailable | Server not registered or not authorized | Check `.mcp.json`, re-authorize, verify the server names `Atlassian-Rovo-MCP` (Jira) and `Playwright` (browser inspection) |
| Agent cannot write the report | `edit` tool missing from frontmatter or output path unwritable | `user-story-reader` needs `read`, `edit` and `'Atlassian-Rovo-MCP/*'`; `test-case-generator` needs `read` and `edit`; `playwright-automation-engineer` needs `read`, `edit`, `search`, `execute` and `'Playwright/*'` |
| Automation agent stops for missing/unconfirmed test data | `test-data-<JIRA-KEY>.html` is missing, not `CONFIRMED - Ready for code-writer`, or a Reviewed test case has no mapped confirmed data | Choose **Continue by generating test data** (assumptions labeled, unconfirmed) or **Continue without test data** (`Test Data Pending`), or run/confirm `test-data-generator` first |
| Playwright setup missing or broken | `automation/` dependencies or browser binaries are not installed, or project files are missing | From `automation/` run `npm install` and `npx playwright install chromium`; reuse the existing project/config and avoid duplicate setup |
| Playwright reports missing browser binaries | Chromium was not installed for the automation project | Run `npx playwright install chromium` from `automation/` |
| SCRUM-4 tests fail with missing test data | `automation/testdata/SCRUM-4.json` is missing or not keyed by `"SCRUM-4"` | Keep the JSON root array named with the Jira story key-number (e.g. `"SCRUM-4"`) with one entry per reviewed `tcId`; specs throw a clear error when the entry is missing |
| Automation specs not found by tag | Specs are outside `tests/web/<JIRA-KEY>/<JIRA-KEY>_tcNN.spec.ts` or tags are missing | Verify the spec path and `@<JIRA-KEY>`/`@<TC-ID>` tags, then run `npm run test:list` from `automation/` |
| Automation agent automates the wrong tests | Test-case report is not `DONE - Human Review Completed` or cases are not `Status: Reviewed` | The agent must automate only `Status: Reviewed` cases; complete test-case review first |
| Jira issue cannot be read | Wrong ticket key or missing Jira permission | Open the issue in the Jira UI first |
| Only some acceptance criteria have test cases | 100% coverage + reviewer approval rule — non-✅, On Hold or undecided (`PENDING`) items are excluded from test case generation | Check `output/pending-coverage/<JIRA-KEY>/pending-coverage-for-testcase-design-<JIRA-KEY>.html` for the reason each item is pending |
| Old report path used | Prompt or docs reference the former `output/<area>/<file>.html` layout | Current contract is `output/<area>/<JIRA-KEY>/<name>-<JIRA-KEY>.html`; the JIRA-key folder is created automatically |
