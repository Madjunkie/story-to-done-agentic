# STLC-Agentic-loop

This repository provides GitHub Copilot custom agents and skills for a human-reviewed software testing lifecycle (STLC). The agents guide Jira stories from requirement analysis through test design, test data, and Playwright automation. They run in a Copilot-compatible host; this repository contains their definitions and workflow, not the application under test.

## Capabilities

- **Requirement analysis:** review Jira acceptance criteria for coverage, gaps, ambiguities, risks, and open questions.
- **Test design:** generate test cases only for criteria that are fully covered and approved by a human.
- **Test data:** prepare labeled data sets mapped to reviewed cases and wait for human confirmation.
- **Playwright automation:** create or maintain Web UI and REST API tests only for reviewed cases, following the [Playwright automation skill](.github/skills/playwright-automation/SKILL.md).
- **Pending-scenario management:** record human Approve or On Hold decisions and send approved changes back through requirement analysis and test-case review.

Human review is required at each stage. Agents do not approve coverage, test cases, or test data on the user's behalf. Database testing is out of scope.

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

Open the repository root as the workspace so the host can discover `.github/agents/`, `.github/skills/`, and `.mcp.json`. There is no root `package.json` or runnable automation project in the current checkout; automation files and setup are created or reused by the automation agent when needed.

## How to use

Run the agents in order for a Jira story:

1. Select **`user-story-reader`** and ask, for example, `Analyze JIRA story SCRUM-4`. Review its HTML report and decide each acceptance criterion. Only fully covered, approved criteria proceed.
2. Select **`test-case-generator`** and ask, for example, `Generate test cases for SCRUM-4`. Review every case. Automation requires the report to be `DONE - Human Review Completed` and the cases to be `Reviewed`.
3. When test data is needed, run **`test-data-generator`** for the same Jira key and review/confirm its data.
4. Select **`playwright-automation-engineer`** and ask, for example, `Automate the reviewed test cases for SCRUM-4`. It validates or guides setup and automates only reviewed cases, subject to the test-data gates.

For a pending-scenario status, ask `playwright-automation-engineer`, for example, `Are there pending scenarios for SCRUM-4?`. To resolve them, explicitly ask it to complete the pending scenarios. Its recorded approval does not create a test case: `user-story-reader` and `test-case-generator` must update their artifacts and complete human review before automation continues.

## Project structure and reports

| Path | Purpose |
|---|---|
| `.github/agents/` | Jira analysis, test-case, test-data, and Playwright automation agent definitions |
| `.github/skills/` | Reusable project documentation and Playwright engineering guidance |
| `.mcp.json` | Atlassian Rovo and Playwright MCP server configuration |
| `pipeline-planning/` | Planning document for possible future STLC pipeline extensions |
| `output/<report-type>/<JIRA-KEY>/` | Per-ticket HTML reports created when the agents run |
| `automation/` | Not present in the current checkout; created or reused when automation work requires it |

Generated reports include requirement analysis, test cases, pending coverage, test data, and automation results. Reports are isolated by Jira key under `output/` and can be opened in a browser.

## Troubleshooting and contributions

- **Agents are missing:** open the repository root, not a parent or child folder.
- **Jira tools are unavailable:** authorize the Atlassian Rovo MCP server in the host and verify Jira access.
- **Automation cannot proceed:** check that test cases have completed human review and the required test data has been confirmed.

When extending the workflow, update the relevant agent or skill and preserve the existing human-review gates, Jira-key folder isolation, and reviewed-test-case-only automation rules.
