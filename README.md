# STLC-Agentic-loop

This repository provides GitHub Copilot custom agents and skills for a human-reviewed software testing lifecycle (STLC). The agents help move Jira stories from requirement analysis through test design, test data, and Playwright automation. They run in a Copilot-compatible agent host; this repository contains their instructions and workflow, not the application under test.

## What it can do

- **Analyze Jira stories:** identify acceptance criteria, coverage gaps, ambiguities, risks, and questions; save a per-ticket HTML report.
- **Generate test cases:** create cases only for fully covered, human-approved criteria; keep excluded and pending criteria visible in a separate coverage report.
- **Prepare test data:** draft labeled data sets mapped to reviewed cases and wait for human confirmation.
- **Create Playwright automation:** automate only human-reviewed test cases, using Playwright with TypeScript for Web UI and REST API tests. The automation agent follows the repository's [Playwright skill](.github/skills/playwright-automation/SKILL.md).
- **Track pending scenarios:** record human Approve or On Hold decisions and route approved changes back through requirement analysis and test-case review before automation.

Human review is required at each handoff. The agents do not approve coverage, test cases, or test data on the user's behalf. Database testing is out of scope.

## How to use

1. Open the repository root in a Copilot-compatible host that supports custom agents and MCP.
2. Authorize the configured **Atlassian-Rovo-MCP** server to read Jira. **Playwright** MCP is available for live browser inspection when needed.
3. Select **`user-story-reader`** and prompt it, for example: `Analyze JIRA story SCRUM-4`.
4. Review the generated requirement analysis and decide each acceptance criterion. Only fully covered, approved criteria proceed.
5. Select **`test-case-generator`** and prompt it, for example: `Generate test cases for SCRUM-4`. Review each generated case; automation requires the report to be complete and the cases marked `Reviewed`.
6. When test data is needed, run **`test-data-generator`** for the same Jira key and confirm the proposed data.
7. Select **`playwright-automation-engineer`** and prompt it, for example: `Automate the reviewed test cases for SCRUM-4`. It validates the available setup and automates only reviewed cases, subject to the test-data review gates.

For pending scenarios, ask `playwright-automation-engineer` for their status or explicitly ask it to complete them. An approval is a human decision recorded in the pending report, not a test case: `user-story-reader` and `test-case-generator` must refresh and review their artifacts before automation can continue.

## Reports and project files

Agents create standalone HTML reports under ticket-specific folders in `output/`:

- `output/user-story-analysis/<JIRA-KEY>/` — requirement coverage and review decisions.
- `output/generated-test-cases/<JIRA-KEY>/` — test cases and their review status.
- `output/pending-coverage/<JIRA-KEY>/` — excluded and pending coverage items.
- `output/test-data/<JIRA-KEY>/` — proposed test data and confirmation status.
- `output/automation-code/<JIRA-KEY>/` — automation mapping and validation results.

`.github/agents/` contains the workflow agents, `.github/skills/` contains reusable technical guidance, and `.mcp.json` declares the Atlassian and Playwright MCP servers. Per-ticket automation files and reports are produced when the automation agent runs; this repository does not currently include a runnable automation project.
