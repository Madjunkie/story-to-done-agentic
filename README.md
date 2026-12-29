# STLC-Agentic-loop

This repository provides GitHub Copilot custom agents and skills for a human-reviewed software testing lifecycle (STLC). The workflow guides Jira stories from requirement analysis through test design, test data, Playwright automation, execution approval, RCA, defect management, retesting, and JIRA Story closure. They run in a Copilot-compatible host; this repository contains their definitions and workflow, not the application under test.

## Capabilities

- **Requirement analysis:** review Jira acceptance criteria for coverage, gaps, ambiguities, risks, and open questions.
- **Test design:** generate test cases only for criteria that are fully covered and approved by a human.
- **Test data:** discover, classify, generate, and maintain labeled data sets mapped to `REVIEWED` cases across initial preparation and post-automation updates, with human approval.
- **Playwright automation:** inspect the framework, own `.env`/`.env.example` setup, create or maintain Web UI and REST API tests only for `REVIEWED` cases, revalidate affected automation after data changes, and follow the [Playwright automation skill](.github/skills/playwright-automation/SKILL.md).
- **Automation code review:** inspect completed Playwright automation against the reviewed cases, approved data, and repository conventions; report findings without changing files.
- **Failure analysis and post-execution workflow (planned):** after execution, analyze results, run RCA for failures, route only evidence-supported business/application defects to JIRA defect creation with human authorization, verify fixes through retesting, post execution and retest results to JIRA, and transition the Story to `Done` only when all completion conditions and JIRA workflow rules are satisfied. See the [post-execution workflow](pipeline-planning/post-execution-workflow.md).
- **Pending-scenario management:** record human Approve or On Hold decisions and send approved changes back through requirement analysis and test-case review.

Human review is required at each stage, including explicit execution approval and Jira write authorization where applicable. Agents do not approve coverage, test cases, test data, execution, or Jira actions on the user's behalf. Database testing is out of scope.

## Technology

| Area | Technology |
|---|---|
| Agent definitions and guidance | Markdown with YAML frontmatter |
| Agent host | GitHub Copilot custom agents |
| Jira and browser connectivity | Atlassian Rovo MCP and Playwright MCP, declared in `.mcp.json` |
| Generated automation | Playwright + TypeScript when automation is requested |
| Generated reports | Standalone HTML reports per Jira key |

## Prerequisites and setup

- A Copilot-compatible host that supports repository custom agents and MCP.
- Jira access through the configured Atlassian Rovo MCP server.
- Authorize the Atlassian Rovo MCP connection in the host. Playwright MCP is configured for live browser inspection.
- Node.js/npm and network access are needed when the host launches Playwright MCP or when a generated automation project requires installing dependencies and browsers.

Open the repository root as the workspace so the host can discover `.github/agents/`, `.github/skills/`, and `.mcp.json`. For environment credentials, copy `automation/.env.example` to `automation/.env`, set approved values locally, and never commit `.env`.

## How to use

Run the agents in order for a Jira story:

1. Select **`user-story-reader`** and ask, for example, `Analyze JIRA story SCRUM-4`. Review its HTML report and decide each acceptance criterion. Only fully covered, approved criteria proceed.
2. Select **`test-case-generator`** and ask, for example, `Generate test cases for SCRUM-4`. Review every case. Automation requires the report to be `DONE - Human Review Completed` and the cases to be `REVIEWED`.
3. When test data is needed, run **`test-data-generator`** for the same Jira key and review/confirm its data. It owns test-data approval and can be run again after automation when data is supplied or updated before revalidation.
4. Select **`playwright-automation-engineer`** and ask, for example, `Automate the reviewed test cases for SCRUM-4`. It owns `.env`/`.env.example` setup, automates only `REVIEWED` cases, completes technical and pre-execution validation, and requires explicit Gate 3 approval (`YES - Execute Playwright tests` or `NO - Do not execute yet`) before execution. After a post-automation test-data update handoff, it revalidates only affected automation without executing automatically.
5. After the engineer's automation report reaches `DONE — Test Data Approved; affected tests validated`, select **`code-reviewer-agent`** and ask, for example, `Review the completed Playwright automation for SCRUM-4 and list the changes needed`. It inspects Git changes, reviews the automation without editing it, and saves draft feedback to `output/code-review/SCRUM-4/code-review-SCRUM-4.html` and `artifacts/code-review/SCRUM-4/review.md`. If the engineer's report is still `DRAFT — Test Data Pending`, finish its data-update and revalidation flow first.
6. **Post-execution workflow (planned; see [post-execution workflow](pipeline-planning/post-execution-workflow.md)):** after Playwright execution the lifecycle continues:
   - **All tests pass:** verify all required `REVIEWED` test cases were executed with no pending, blocked, skipped, or unexecuted tests; post the final execution summary to the original JIRA Story and verify the comment; transition the Story to `Done` only when all Story completion conditions and JIRA workflow rules are satisfied.
   - **Failures:** collect Playwright failure evidence and invoke **`rca-analyzer`** before creating any Jira defect. RCA classifies each failure as `BUSINESS / APPLICATION DEFECT`, `AUTOMATION DEFECT`, `TEST DATA ISSUE`, `ENVIRONMENT ISSUE`, `INFRASTRUCTURE ISSUE`, `REQUIREMENT / TEST EXPECTATION ISSUE`, or `INCONCLUSIVE - FURTHER INVESTIGATION REQUIRED`, with evidence and a recommendation on whether a Jira Bug should be created.
   - **Business/application defect:** after RCA confirmation and human authorization, **`defect-reporter`** prepares, creates, and links the Jira Bug using the configured Jira integration, records the Bug key/link in the automation report and execution summary, comments on the original Story, and keeps the Story open. Duplicate Bugs for the same root cause must be avoided.
   - **Non-business issue:** route automation defects to `playwright-automation-engineer`, test-data issues to `test-data-generator`, and environment, infrastructure, or requirement/test-expectation issues to the responsible area; revalidate and obtain fresh human execution approval before rerunning.
   - **Fix and retest:** when development reports a fix, verify test data and environment remain valid, revalidate automation if needed, obtain explicit human execution approval, rerun the previously failed tests plus relevant regression tests, and record actual results. Do not assume a development status change means the defect is fixed.
   - **Retest pass and Story closure:** update the Jira Bug and Story with retest results, test-case IDs, environment, evidence, and verification summary. Do not auto-close a Bug solely because a retest passed, and do not transition the Story to `Done` until all required tests pass, no required test is pending or blocked, all linked business defects are resolved and successfully retested, regression passed, final execution/retest records are posted, and the configured JIRA workflow permits the transition.

The automation report must preserve the original execution results, failed test-case IDs, RCA classification and findings, related Bug keys and Bug-to-Story links, corrective-action status, retest and regression results, final JIRA comment status, and final Story transition status. Never overwrite original failed results with later passing retests, and never report a JIRA comment, Bug, link, retest, or transition as successful without confirmation.

The repository currently includes `rca-analyzer` and `defect-reporter`; the remaining post-execution stages (execution tracking, JIRA summary/update, retest tracking, and Story closure) are defined in the plan for future implementation.

For a pending-scenario status, ask `playwright-automation-engineer`, for example, `Are there pending scenarios for SCRUM-4?`. To resolve them, explicitly ask it to complete the pending scenarios. Its recorded approval does not create a test case: `user-story-reader` and `test-case-generator` must update their artifacts and complete human review before automation continues.

## Project structure and reports

| Path | Purpose |
|---|---|
| `.github/agents/` | Jira analysis, test-case, test-data, Playwright automation, code-review, RCA, and defect-reporting agent definitions |
| `.github/skills/` | Reusable project documentation, test-data governance, and Playwright engineering guidance |
| `.mcp.json` | Atlassian Rovo and Playwright MCP server configuration |
| `pipeline-planning/` | Planning documents for STLC pipeline extensions and the post-execution workflow |
| `pipeline-planning/post-execution-workflow.md` | Post-execution RCA, defect management, retesting, JIRA update, and Story closure workflow |
| `pipeline-planning/defect-report-template.html` | Reusable draft template for human review and Jira publication audit records |
| `output/<report-type>/<JIRA-KEY>/` | Per-ticket HTML reports created when the agents run |
| `artifacts/code-review/<JIRA-KEY>/` | Per-ticket Markdown code-review draft (`review.md`) |
| `output/defects/<JIRA-KEY>/` | Per-ticket business-defect draft and local Jira publication audit record |
| `output/rca/<JIRA-KEY>/` | Per-ticket evidence-based RCA draft for failed/timed-out tests |
| `automation/` | Playwright + TypeScript project, JSON test data, environment templates, pages, fixtures, and specs |

Generated reports include requirement analysis, test cases, pending coverage, test data, automation results, code review, RCA, defect audit records, and execution/retest evidence where produced. Reports are isolated by Jira key under `output/` and can be opened in a browser.

## Troubleshooting and contributions

- **Agents are missing:** open the repository root, not a parent or child folder.
- **Jira tools are unavailable:** authorize the Atlassian Rovo MCP server in the host and verify Jira access.
- **Automation cannot proceed:** check that test cases have completed human review and the required test data has been confirmed.
- **Execution or post-execution workflow cannot proceed:** verify all required `REVIEWED` tests are covered, test data/environment are validated, explicit execution approval was granted, RCA is complete for failures, and JIRA write/transition permissions are available.

When extending the workflow, update the relevant agent or skill and preserve the existing human-review gates, Jira-key folder isolation, reviewed-test-case-only automation rules, explicit execution approval, and auditable JIRA confirmation requirements.
