# STLC-Agentic-loop

## 1. Project Introduction

STLC-Agentic-loop is a version-controlled workspace of AI agent definitions and agent skills for software testing life cycle (STLC) work. It is a configuration repository: the agents execute inside a GitHub Copilot agent host, not inside this repository.

The repository currently provides:

| Capability | Type | Purpose |
|---|---|---|
| `user-story-reader` | Agent (`ai-agents/.github/agents/user-story-reader.md`) | Reads a Jira issue through the Atlassian Rovo MCP server, scores every acceptance criterion for readiness, classifies findings into gaps, ambiguities and risks, drafts clarifying questions for the author, and writes a standalone HTML requirement analysis. |
| `universal-project-documentation` | Skill (`ai-agents/.github/skills/universal-project-documentation/SKILL.md`) | A repeatable procedure for analyzing any repository and creating or updating `README.md`, `PROJECT_ARCHITECTURE.md` and `IMPLEMENTATION_GUIDE.md` without modifying source code. |

**Problem it solves.** Requirement review before test design is usually ad hoc. The `user-story-reader` agent makes the readiness assessment structured and repeatable: every finding is traceable to the ticket, and missing information becomes an explicit gap and clarifying question instead of an invented assumption.

**Intended usage.** QA engineers, test analysts and developers working in a Copilot-enabled environment with access to the team's Jira Cloud site.

## 2. Technology Stack

| Technology | Version | Purpose |
|---|---|---|
| Markdown with YAML frontmatter | — | Format of agent and skill definitions |
| GitHub Copilot custom agents | Not pinned; frontmatter sets `model: Auto (copilot)` | Host that loads and executes `user-story-reader.md` |
| Agent skill (`SKILL.md` convention) | `universal-project-documentation` 1.0.0 (`status: active`) | Reusable, host-loaded instruction set |
| Model Context Protocol (MCP), HTTP transport | Remote endpoint `https://mcp.atlassian.com/v2/mcp` | Tool connectivity to Atlassian |
| Atlassian Rovo MCP server | Hosted (`/v2/mcp` endpoint) | Jira issue retrieval for the agent |
| HTML5 with embedded CSS | — | Self-contained requirement-analysis reports |
| Git | — | Version control |

No application runtime, package manifest, lockfile, build tool, test framework or CI/CD configuration exists in this repository (verified by inspection).

## 3. Prerequisites

- An agent host that supports repository custom agents and MCP tools. The existing definition targets GitHub Copilot (`model: Auto (copilot)`, tool namespace `'Atlassian-Rovo-MCP/*'`).
- Access to the Atlassian Cloud Jira site used by the team. The committed sample artifact references `https://madhukaranreddyturpu-qa.atlassian.net`.
- Permission to authorize the Atlassian Rovo MCP server through the host's MCP client.
- Git.
- A modern web browser to review the generated HTML report (optional).

## 4. Installation and Setup

```bash
git clone <repository-url>
cd STLC-Agentic-loop
```

There are no dependencies to install — the repository has no package manager files.

**MCP server.** `.mcp.json` at the repository root declares the `Atlassian-Rovo-MCP` server (`type: http`, URL `https://mcp.atlassian.com/v2/mcp`). Authorize it from your MCP-capable host on first use. If your host does not read the repository `.mcp.json`, register the same server under the same name (`Atlassian-Rovo-MCP`) in the host's MCP settings so that the agent's `'Atlassian-Rovo-MCP/*'` tool reference resolves.

**Definition discovery.** Copilot-style hosts discover custom agents and skills from the `.github/` directory of the repository root. In this repository the definitions are staged under `ai-agents/.github/`. To use them, either open `ai-agents/` as the workspace root, or deploy `ai-agents/.github/` into the root of the Copilot-enabled repository you work in.

**No secrets.** No credentials or tokens are stored in the repository; authentication is delegated to the MCP client.

**Verify setup.** The `user-story-reader` agent appears in the host's agent list, the Rovo MCP server connects, and a prompt such as `Fetch the story and its acceptance criteria for SCRUM-1` returns issue data.

## 5. Project Structure

```text
STLC-Agentic-loop/
├── .gitignore                          # Ignores .commandcode/ (local assistant state)
├── .mcp.json                           # Declares the Atlassian Rovo MCP server
├── ai-agents/
│   └── .github/
│       ├── agents/
│       │   └── user-story-reader.md    # Jira requirement-readiness agent
│       └── skills/
│           └── universal-project-documentation/
│               └── SKILL.md            # Repository documentation skill
├── output/
│   └── user-story-analysis/
│       └── jira-analyzed-SCRUM-1.html  # Generated requirement analysis (sample)
├── README.md
├── PROJECT_ARCHITECTURE.md
└── IMPLEMENTATION_GUIDE.md
```

| Path | Responsibility |
|---|---|
| `.mcp.json` | Project-level MCP declaration read by the agent host; registers the Atlassian Rovo MCP server. |
| `ai-agents/.github/agents/` | Custom agent definitions, one Markdown file per agent with YAML frontmatter. |
| `ai-agents/.github/skills/` | Repository skills, one directory per skill containing a `SKILL.md`. |
| `output/user-story-analysis/` | Generated requirement-analysis reports, one self-contained HTML file per Jira ticket. |
| `.commandcode/` | Local assistant state; git-ignored and not part of the project's functionality. |

`output/` holds generated artifacts. The committed sample `jira-analyzed-SCRUM-1.html` documents the expected report shape.

## 6. Execution Instructions

No build, test, lint, start or report-generation commands exist in the repository — there is nothing executable to run locally.

**Run the agent:**

1. Open the workspace in the agent host.
2. Select the `user-story-reader` agent.
3. Send a request, for example:
   - `Analyze JIRA story SCRUM-1`
   - `Fetch the story and its acceptance criteria for SCRUM-1`
   - `Is SCRUM-1 ready to test?`
   - `Write the test plan for SCRUM-1`
4. The agent fetches the issue over MCP, performs the readiness workflow, writes the report and returns a summary.

**Output contract.** Reports are written to `output/user-story-analysis/jira-analyzed-<ticket-id>.html`; the agent creates missing directories. Each report is standalone and opens directly in a browser.

## 7. Logging and Reporting

The repository has no application logging.

Reporting consists of the requirement-analysis HTML report. Each run writes one file per ticket containing: issue metadata and a Jira link, the readiness verdict (`READY` / `NOT READY`), per-acceptance-criterion readiness (✅ / ⚠️ / ❌), gaps, ambiguities, impact-rated risks, and clarifying questions. Styling is embedded in the file; no external assets are used.

The committed sample is `output/user-story-analysis/jira-analyzed-SCRUM-1.html`.

Report accuracy depends on the host model and the ticket content; nothing in the repository validates the generated HTML automatically.

## 8. Documentation References

- [PROJECT_ARCHITECTURE.md](PROJECT_ARCHITECTURE.md) — system design, component responsibilities, execution lifecycle, integrations and limitations.
- [IMPLEMENTATION_GUIDE.md](IMPLEMENTATION_GUIDE.md) — setup, implementation workflows, validation, troubleshooting and onboarding checklist.

## 9. Troubleshooting

| Symptom | Likely cause | Quick check |
|---|---|---|
| Agent not offered by the host | `.github/` is nested under `ai-agents/`, not at the workspace root | Open `ai-agents/` as the workspace root or deploy the folder to the target repository root |
| MCP tools unavailable | Server not registered or not authorized | Check `.mcp.json`, re-authorize, verify the server name is exactly `Atlassian-Rovo-MCP` |
| Agent cannot write the report | `edit` tool missing from frontmatter or output path unwritable | Frontmatter `tools` must include `read`, `edit` and `'Atlassian-Rovo-MCP/*'` |
| Jira issue cannot be read | Wrong ticket key or missing Jira permission | Open the issue in the Jira UI first |
| Old reports under `ai-agents/user-story-analysis/` | Output location was moved to the root `output/` directory | Current contract is `output/user-story-analysis/` |

Detailed diagnostics are in [IMPLEMENTATION_GUIDE.md](IMPLEMENTATION_GUIDE.md#debugging-and-troubleshooting).
