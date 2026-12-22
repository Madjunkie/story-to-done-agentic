# Implementation Guide — STLC-Agentic-loop

This guide teaches a new contributor how to work on this repository: how to set it up, how the existing agent and skill are implemented, how to extend them, how to validate changes, and how to debug common problems. Examples use the actual files and conventions found in the repository.

## Getting Started

**1. Required development environment**

- An agent host that supports repository custom agents and MCP tools (the existing agent targets GitHub Copilot).
- Git.
- A modern browser for reviewing generated HTML reports (optional).

**2. Required software installations**

- No SDKs, runtimes, package managers or browsers automation tools are required by the repository itself.
- No Atlassian SDK is needed; Jira access is provided by the hosted Rovo MCP server.

**3. Repository setup**

```bash
git clone <repository-url>
cd STLC-Agentic-loop
```

**4. Dependency installation**

None. The repository has no package manifest or lockfile.

**5. Configuration**

- Authorize the `Atlassian-Rovo-MCP` server declared in `.mcp.json` (`type: http`, URL `https://mcp.atlassian.com/v2/mcp`). If your host does not read the repository `.mcp.json`, register the same server name in the host's MCP settings — the agent's `'Atlassian-Rovo-MCP/*'` tool namespace must resolve.
- Ensure the host can discover the definitions under `ai-agents/.github/` (open `ai-agents/` as the workspace root, or deploy the `.github/` folder to the root of the repository you use with the host).
- No environment variables or secrets are required or stored.

**6. Initial execution**

Select the `user-story-reader` agent and send:

```text
Fetch the story and its acceptance criteria for SCRUM-1
```

**7. Verification of successful setup**

- [ ] The agent is listed by the host.
- [ ] The MCP server connects and Jira tools are callable.
- [ ] The run produces a summary with a readiness verdict.
- [ ] `output/user-story-analysis/jira-analyzed-SCRUM-1.html` exists and opens in a browser.

## Understanding the Project

The repository has four functional areas; read them in this order:

| Order | Path | Why read it |
|---|---|---|
| 1 | `README.md` | Entry point: purpose, stack, setup and execution. |
| 2 | `.mcp.json` | Shows the only external integration and the server name that everything else references. |
| 3 | `ai-agents/.github/agents/user-story-reader.md` | The primary implementation: frontmatter, workflow, output contract and guardrails. |
| 4 | `output/user-story-analysis/jira-analyzed-SCRUM-1.html` | A concrete generated artifact; shows the report structure and styling conventions. |
| 5 | `ai-agents/.github/skills/universal-project-documentation/SKILL.md` | The second implementation type: a reusable, multi-step documentation procedure with its own safety boundary. |
| 6 | `PROJECT_ARCHITECTURE.md` | How the pieces connect and which limitations are known. |

Important directories: `ai-agents/.github/agents/` (one file per agent), `ai-agents/.github/skills/` (one directory per skill), and `output/user-story-analysis/` (generated reports). `.commandcode/` is local assistant state and git-ignored — never treat it as project content.

## Understanding Existing Implementations

### Implementation 1 — `user-story-reader` requirement-readiness agent

**What problem it solves.** Requirement review before test design is inconsistent and often assumes information that the ticket does not contain. The agent converts a Jira story into a structured readiness assessment in which every finding is traceable to the ticket.

**Why it was implemented.** To surface gaps, ambiguities and risks *before* estimation and test design, and to produce one standard artifact per ticket instead of ad-hoc review notes.

**Files involved:**

- `ai-agents/.github/agents/user-story-reader.md` — the definition.
- `.mcp.json` — supplies the Jira tools.
- `output/user-story-analysis/jira-analyzed-<ticket-id>.html` — the artifact contract.

**How it works:**

1. **Frontmatter** declares `name: user-story-reader`, a description used for agent selection, `model: Auto (copilot)` and `tools: [read, edit, 'Atlassian-Rovo-MCP/*']`.
2. **Role and triggers** — the body defines the role and a "When to use" list (Jira key or story text, readiness checks, thin acceptance criteria, test-plan requests).
3. **Workflow** — read the story via MCP; extract acceptance criteria, Given-When-Then scenarios and relevant details; score each requirement (✅ clear / ⚠️ ambiguous / ❌ missing) against three checks: testable acceptance criteria, defined error/empty/boundary states, and roles & permissions; classify findings into Gaps, Ambiguities and Risks with impact ratings; draft clarifying questions addressed to the author, one topic each.
4. **Output shape** — a fixed skeleton: `## Requirement Analysis — <JIRA-KEY>: <title>`, readiness verdict, then gaps, ambiguities, risks and numbered questions.
5. **Report instruction** — create the root `output` directory if needed, save a standalone HTML page to `output/user-story-analysis/jira-analyzed-<ticket-id>.html`, creating the subdirectory as needed.
6. **Guardrails** — never fabricate criteria or fields; do not rewrite the ticket; a `READY` verdict is advisory; every finding must be traceable.

**How the components communicate.** The host resolves the `Atlassian-Rovo-MCP` namespace declared in frontmatter against the server declared in `.mcp.json`; tool results return as conversation context. The report is produced with the `edit` tool directly on the workspace filesystem. There is no application code, queue or database in between.

**Where it is consumed.** Through the host's agent picker with prompts such as `Analyze JIRA story SCRUM-1` or `Write the test plan for SCRUM-1`.

**How it can be reused.** The file is the template for new agents: narrow role, explicit trigger list, numbered workflow, fixed output shape, and a Safety & Guardrails section. Copy the structure, not the content.

### Implementation 2 — `universal-project-documentation` skill

**What problem it solves.** Repositories accumulate outdated or missing documentation. The skill defines one repeatable, technology-agnostic procedure that produces `README.md`, `PROJECT_ARCHITECTURE.md` and `IMPLEMENTATION_GUIDE.md` from the actual implementation.

**Why it was implemented.** To make documentation generation consistent across repositories and safe: it is explicitly forbidden from modifying source, tests, dependencies or configuration.

**Files involved:** `ai-agents/.github/skills/universal-project-documentation/SKILL.md` only.

**How it works:**

1. **Frontmatter** — quoted `name`, a folded `description` that states what the skill does and when to use it, `version: 1.0.0`, `status: active`, `domain` and `language`.
2. **Execution strategy** — a strict 10-step sequence from repository inspection to validation; the skill forbids generating documentation without analyzing the repository first.
3. **Technology-agnostic analysis** — stack discovery table, component questions (responsibility, dependencies, consumers, limitations), and an explicit ban on documenting files by name only.
4. **Per-document requirements** — mandated sections for the README, architecture document (including Mermaid diagrams, component tables, lifecycle) and implementation guide (onboarding, workflows, troubleshooting, standards, checklist).
5. **Update rules** — read existing documents, preserve accurate content, remove demonstrably incorrect statements, keep all three documents consistent.
6. **Safety rules** — only the three documentation files may be written; never expose secrets; report source-code issues separately.
7. **Validation and reporting** — per-document checklists, cross-document checks and a final execution report table.

**How the components communicate.** The skill is pure instructions; the host supplies repository-reading tools and applies the procedure. It writes only the three documentation files.

**Where it is consumed.** When explicitly selected for a documentation task, or when a host matches its description to a request such as "document this repository".

**How it can be reused.** Use it as the structural template for new skills: quoted name, action-and-trigger description, versioned frontmatter, numbered sections, checklists and an explicit write boundary.

## How to Implement New Functionality

Follow this workflow for any change:

1. **Understand the requirement** — identify the workflow the agent or skill must support and its trigger phrases.
2. **Identify the relevant module** — agent (`ai-agents/.github/agents/`), skill (`ai-agents/.github/skills/`), MCP configuration (`.mcp.json`) or output contract.
3. **Search for existing implementations** — check whether `user-story-reader.md` or the documentation skill already covers the need.
4. **Identify reusable components** — reuse the frontmatter format, trigger-list style, workflow numbering, output-shape block, guardrails and report conventions rather than inventing new ones.
5. **Determine the files to modify** — typically one new Markdown file; `.mcp.json` only when a new external server is needed.
6. **Implement the functionality** — write the definition following the conventions below.
7. **Follow existing coding conventions** — see Coding Standards.
8. **Add or update tests** — no automated tests exist; record a manual validation case (ticket key and expected report contents) as described in Testing and Validation.
9. **Execute validation** — run the agent/skill end to end against a real ticket or repository.
10. **Review logs and outputs** — there is no log file; inspect the host transcript and the generated HTML.
11. **Verify existing functionality** — re-run the SCRUM-1 scenario and compare the report structure with the committed sample.

**Worked example — adding a `test-plan-writer` agent:**

````markdown
---
name: test-plan-writer
description: Produces a test plan for a Jira story from the requirement analysis findings.
model: Auto (copilot)
tools: [read, edit, 'Atlassian-Rovo-MCP/*']
---

## Role:

You are a test plan writer agent. ...

## When to use
- A story has a completed requirement analysis and a test plan is requested.
- ...

## Workflow:
1. Read the story and its acceptance criteria from Jira.
2. ...

## Output shape:
```
## Test Plan — <JIRA-KEY>: <title>
...
```

## Safety & Guardrails:
- ...
````

Save it as `ai-agents/.github/agents/test-plan-writer.md` (file name must equal the frontmatter `name`), and deploy it to the root `.github/agents/` of the repository used with the host. Then update `README.md` and `PROJECT_ARCHITECTURE.md` so the new agent is documented.

**Worked example — changing the report location:** update the path instruction in `user-story-reader.md`, move or regenerate the sample artifact, update the paths in all three documentation files, and confirm no other file still references the old location.

## How to Add New Components

| Component type | Location | Steps |
|---|---|---|
| Agent | `ai-agents/.github/agents/<name>.md` | Use the `user-story-reader.md` structure: frontmatter (`name`, `description`, `model`, `tools`), Role, When to use, Workflow, Output shape, Safety & Guardrails. File name must match `name`. |
| Skill | `ai-agents/.github/skills/<skill-name>/SKILL.md` | Use the documentation skill's frontmatter shape (`name`, folded `description` covering what and when, `version`, `status`, `domain`, `language`) and numbered instruction sections with validation checklists. |
| MCP server | `.mcp.json` | Add an entry under `mcpServers` with `type` and `url`, register the same name in the host if it does not read the file, then add `'<server-name>/*'` to the `tools` list of each agent that needs it. |
| Report artifact | Agent prompt output contract + `output/` | Define the directory, filename pattern and required sections in the prompt; add a sample artifact. |
| Sample fixture | `output/user-story-analysis/` | Add one representative HTML report per outcome (`READY`, `NOT READY`, error case) to serve as a reference. |
| Documentation set | Repository root | Run the `universal-project-documentation` skill or apply its procedure; only the three documentation files may be written. |

## How to Work with Existing Utilities

There are no code utilities; the reusable "utilities" are conventions and tools:

- **MCP tool namespace.** `'Atlassian-Rovo-MCP/*'` in agent frontmatter grants access to every tool the server exposes. To use it, the server must be declared in `.mcp.json` (or the host's MCP settings) under the same name.
- **Built-in `read` / `edit` tools.** `read` for inspecting repository files, `edit` for creating the report and directories. An agent that writes files must list `edit` in its `tools`.
- **Report conventions.** Standalone HTML5, embedded `<style>`, semantic elements (`<main>`, `<h1>`, `<ul>`), a deep link to the Jira issue, and the `jira-analyzed-<ticket-id>.html` naming pattern. Reuse these when adding new artifacts.
- **Documentation skill.** Reuse it instead of hand-writing docs for other repositories; do not copy fragments of it into new skills unless the procedure genuinely differs.

**When a new agent or skill is justified:** when the trigger phrases and workflow differ from existing ones. Extend an existing definition instead when only the output wording changes. Avoid duplicating the output contract in multiple agents; reference or reuse the same path and section conventions.

## Testing and Validation

**Current reality:** the repository has no automated tests, no CI pipeline and no HTML validator. Validation is manual and must be repeated for every prompt change.

**Manual validation protocol:**

1. Run the agent on a known ticket (SCRUM-1 is the reference):
   `Fetch the story and its acceptance criteria for SCRUM-1`.
2. Confirm the summary contains a readiness verdict and the numbered question list.
3. Confirm the report exists at `output/user-story-analysis/jira-analyzed-SCRUM-1.html` and opens in a browser.
4. Check the required sections render: issue metadata and Jira link, verdict, per-criterion readiness, gaps, ambiguities, risks, questions.
5. Check traceability: every finding references an acceptance criterion or an explicit absence; no invented fields.
6. Compare the structure with the expected output shape; verify no HTML is malformed (inspect the source if the page renders oddly).
7. For skill changes, run the procedure on a scratch repository and verify the three documents are produced with working internal links and valid commands.

**Interpreting results:** a structural mismatch with the output shape or a fabricated finding is a failure; wording differences and styling differences are acceptable. There is no pass/fail automation to fall back on.

**Recommended automation (not implemented):** YAML frontmatter linting, golden-file comparison of report sections, link checking, and a small prompt-evaluation suite covering `READY`, `NOT READY` and MCP-failure cases.

## Debugging and Troubleshooting

No log files exist; the host conversation transcript and MCP tool responses are the diagnostic sources.

| Symptom | Likely cause | Resolution |
|---|---|---|
| Agent not offered by the host | Definitions are in `ai-agents/.github/`, not the workspace-root `.github/` | Open `ai-agents/` as the workspace root or deploy `.github/` to the repository root |
| Agent file ignored | Missing or invalid YAML frontmatter | Verify the frontmatter block parses and includes `name`, `description`, `model`, `tools` |
| MCP tools unavailable | Server not declared, not authorized, or name mismatch | Check `.mcp.json`; register the server as exactly `Atlassian-Rovo-MCP`; re-authorize |
| Agent refuses to use Jira | Tool allowlist missing the namespace | Add `'Atlassian-Rovo-MCP/*'` to the frontmatter `tools` list |
| Agent cannot create or write files | `edit` tool not listed, or path outside the workspace | Add `edit` to `tools`; use workspace-relative output paths |
| Jira read fails (403/404) | Wrong key or insufficient Jira permission | Open the issue in Jira first; verify site access |
| Report not written | Agent finished without the output step, or directory creation failed | Re-run with an explicit request to save the report; verify `output/user-story-analysis/` exists |
| Report renders incorrectly | Model produced malformed HTML | Inspect the file source; re-run; there is no validator to catch this |
| Report contains invented requirements | Guardrails not applied by the model | Re-run; tighten the prompt; verify the finding against the ticket |
| Old report path used | Instructions referencing `ai-agents/user-story-analysis/` (former location) | Current contract is the root `output/user-story-analysis/`; update the prompt or docs reference |
| Git shows a deleted sample file | The output contract moved from `ai-agents/user-story-analysis/` to `output/` and the change is not committed | Commit the deletion and the new artifact together |
| Documentation drift | Docs not regenerated after a definition change | Re-run the `universal-project-documentation` skill |
| CI/CD failures | Not applicable — no CI/CD configuration exists in the repository | — |

Build and dependency failures do not apply: there is no build system and no dependencies. If `git clone` fails, verify repository URL access and credentials.

## Coding Standards

**Current practices (observed in the repository):**

- **Agent naming:** lowercase kebab-case file name equal to the frontmatter `name` (`user-story-reader`).
- **Agent frontmatter:** `name`, `description`, `model`, `tools`; tools are quoted identifiers (`read`, `edit`, `'Atlassian-Rovo-MCP/*'`).
- **Agent structure:** Role → When to use (trigger phrases) → Workflow (numbered) → Output shape (fenced block) → Safety & Guardrails. Imperative voice; file paths in backticks; no code comments (not applicable).
- **Skill frontmatter:** quoted `name`; folded `description` stating what and when; `version`, `status`, `domain`, `language`.
- **Skill structure:** numbered H1 sections (purpose, execution strategy, analysis, per-document requirements, update rules, safety rules, validation, final report, definition of done); explicit write allowlist.
- **Report artifacts:** standalone HTML5, embedded CSS, semantic markup, Jira deep link, one file per ticket, kebab-case ticket suffix.
- **Documentation:** Markdown tables, Mermaid diagrams, checklists; verified commands only; existing content preserved before updating.
- **Error handling:** delegated to the host; prompts state prohibitions rather than implementing retries.

**Recommended improvements (not current practice):**

- Number workflow steps sequentially — `user-story-reader.md` currently numbers step "3" twice (readiness scoring and classification).
- Validate YAML frontmatter and Markdown before committing.
- Keep prompt changes and their affected documentation in the same commit.
- Decide and document an artifact retention policy for `output/`.

## New Developer Onboarding Checklist

- [ ] Repository cloned.
- [ ] Agent host workspace opened with the definitions discoverable.
- [ ] Atlassian Rovo MCP server authorized and reachable.
- [ ] No dependency installation needed (confirmed).
- [ ] Project structure understood (`ai-agents/.github/`, `output/`).
- [ ] `PROJECT_ARCHITECTURE.md` reviewed.
- [ ] `user-story-reader` executed successfully against SCRUM-1.
- [ ] Generated report opened and understood.
- [ ] Existing implementation (`user-story-reader.md`) reviewed line by line.
- [ ] Documentation skill (`SKILL.md`) reviewed.
- [ ] First small implementation completed (for example, a wording or workflow change validated against SCRUM-1).
- [ ] Changes validated manually using the protocol in Testing and Validation.
