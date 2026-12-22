# Project Architecture — STLC-Agentic-loop

This document describes the architecture of the repository as it exists in the working tree (initial commit `2b14d42` plus the current uncommitted agent and skill changes). It is derived from the actual files, not from assumed conventions.

## Architecture Overview

**System type.** The repository is a declarative agent-definition workspace for QA / STLC tasks. It contains no executable application. The architecture is the combination of three concerns:

1. **Definition layer** — prompt-based agent and skill definitions under `ai-agents/.github/`.
2. **Integration layer** — MCP server configuration in `.mcp.json`, which gives agents access to Jira data.
3. **Artifact layer** — file-based outputs under `output/`.

The runtime is the external agent host (GitHub Copilot — the agent frontmatter sets `model: Auto (copilot)` and references MCP tools). Everything in this repository is loaded, interpreted and acted upon by that host.

**Architectural style.** A layered, configuration-first design with no application code:

| Layer | Location | Responsibility |
|---|---|---|
| Definitions | `ai-agents/.github/agents/`, `ai-agents/.github/skills/` | Declare what each agent/skill must do, which tools it may use, and what output it must produce |
| Integration | `.mcp.json` | Declare the external Atlassian Rovo MCP server and its transport |
| Artifacts | `output/user-story-analysis/` | Store generated HTML requirement analyses |
| Source control | Git, `.gitignore` | Version the definitions and artifacts; exclude local assistant state |

**Key design decisions.**

- **Declarative Markdown instead of code.** Agent behavior lives in reviewable prompts with YAML frontmatter, so changes are diffable and require no build step.
- **Hosted MCP instead of repository-local integration code.** The Atlassian connection is an HTTP MCP server (`https://mcp.atlassian.com/v2/mcp`); no credentials, SDKs or API wrappers are stored in the repository.
- **Explicit, least-privilege tool allowlist.** The `user-story-reader` agent may only use `read`, `edit` and the `Atlassian-Rovo-MCP/*` namespace.
- **Contract-first outputs.** The report location, file-name pattern and section skeleton are fixed in the agent prompt.
- **Guardrails in prompt text.** The agent must not fabricate requirements; a `READY` verdict is advisory.
- **Documentation skill with a write boundary.** `SKILL.md` explicitly limits writes to `README.md`, `PROJECT_ARCHITECTURE.md` and `IMPLEMENTATION_GUIDE.md`.

## Architecture Diagram

```mermaid
flowchart TD
    USER[QA engineer / developer] -->|Jira key prompt| HOST[Agent host - GitHub Copilot]
    HOST -->|loads| AGENT[ai-agents/.github/agents/user-story-reader.md]
    HOST -->|loads on demand| SKILL[ai-agents/.github/skills/universal-project-documentation/SKILL.md]
    HOST -->|reads config| CFG[.mcp.json]
    CFG -->|server Atlassian-Rovo-MCP, type http| ROVO[Atlassian Rovo MCP server - mcp.atlassian.com/v2/mcp]
    AGENT -->|tool calls Atlassian-Rovo-MCP/*| ROVO
    ROVO -->|HTTPS| JIRA[(Jira Cloud site)]
    AGENT -->|read and edit tools| FS[Workspace filesystem]
    FS --> OUT[output/user-story-analysis/jira-analyzed-ticket-id.html]
    SKILL --> DOCS[README.md, PROJECT_ARCHITECTURE.md, IMPLEMENTATION_GUIDE.md]
```

## Component-Level Analysis

| Component | Responsibility | Dependencies | Used By |
|---|---|---|---|
| `ai-agents/.github/agents/user-story-reader.md` | Agent definition: fetch a Jira story, extract acceptance criteria, score readiness, classify gaps/ambiguities/risks, draft clarifying questions, write an HTML report, summarize on screen | `read`, `edit`, `Atlassian-Rovo-MCP/*` tools (declared in frontmatter); Atlassian Rovo MCP server; writable workspace | The agent host; invoked by a user with a Jira key |
| `ai-agents/.github/skills/universal-project-documentation/SKILL.md` | Skill definition: a 10-step procedure to analyze any repository and create or update three documentation files, with update rules, safety rules and validation checklists | None at runtime (instructions only) | The agent host when the skill is selected or matched by description |
| `.mcp.json` | Declares the `Atlassian-Rovo-MCP` server (`type: http`, URL `https://mcp.atlassian.com/v2/mcp`) | Network access; MCP client authorization for Atlassian | The MCP-capable agent host |
| `output/user-story-analysis/` | Stores generated reports, one standalone HTML file per ticket | Agent's `edit` tool; directory creation handled by the agent per prompt | Humans reviewing requirement readiness |
| `.gitignore` | Excludes `.commandcode/` local assistant state from version control | Git | Git operations |

## Execution Lifecycle

### `user-story-reader` agent run

1. The user selects the agent in the host and sends a prompt containing a Jira key (for example `Analyze JIRA story SCRUM-1`).
2. The host loads the agent definition: frontmatter provides the model policy (`Auto (copilot)`) and the tool allowlist (`read`, `edit`, `'Atlassian-Rovo-MCP/*'`).
3. The agent calls the `Atlassian-Rovo-MCP` tools to read the issue and its fields (description, acceptance criteria, status, priority).
4. The agent scores each requirement against three checks — testable acceptance criteria, defined error/empty/boundary states, and defined roles & permissions — marking each ✅ clear, ⚠️ ambiguous or ❌ missing.
5. The agent classifies findings into Gaps (missing information), Ambiguities (two valid readings) and Risks (what could ship broken), rating each by impact.
6. The agent drafts clarifying questions addressed to the ticket author, one topic per question.
7. The agent produces the output shape: requirement analysis title, readiness verdict (`READY` / `NOT READY` with blocker count), gaps, ambiguities, risks and questions.
8. The agent creates `output/user-story-analysis/` if missing and writes `jira-analyzed-<ticket-id>.html` using the `edit` tool; the page is self-contained with embedded CSS.
9. The agent returns a summary of the story and key points to the user.

```mermaid
sequenceDiagram
    actor User
    participant Host as Agent host (Copilot)
    participant Agent as user-story-reader
    participant MCP as Atlassian Rovo MCP
    participant Jira as Jira Cloud
    participant FS as Workspace files
    User->>Host: Analyze JIRA story SCRUM-1
    Host->>Agent: Load definition and tool allowlist
    Agent->>MCP: Fetch issue SCRUM-1 (fields, description, acceptance criteria)
    MCP->>Jira: Query issue
    Jira-->>MCP: Issue data
    MCP-->>Agent: Story details
    Agent->>Agent: Score criteria, classify findings, draft questions
    Agent->>FS: Create output/user-story-analysis/ if missing
    Agent->>FS: Write jira-analyzed-SCRUM-1.html
    Agent-->>User: Summary and readiness verdict
```

### `universal-project-documentation` skill run

1. The skill is selected explicitly or matched by its description when a documentation task is requested.
2. The host follows the execution sequence: inspect repository → identify stack → analyze source → understand architecture → trace execution flow → analyze existing documentation → update `README.md` → create/update `PROJECT_ARCHITECTURE.md` → create/update `IMPLEMENTATION_GUIDE.md` → validate.
3. Update rules apply: read existing documents first, preserve accurate content, remove demonstrably outdated statements, keep the three documents consistent.
4. Safety rules apply: only the three documentation files may be written; source, tests, dependencies, build and application configuration must not be modified; source-code issues are reported, not fixed.
5. Validation checklists and a final report table conclude the run.

### Lifecycle stages not applicable

Because there is no application process, the following do not exist: application startup, dependency injection, database connections, request handling, background jobs and shutdown/cleanup. Configuration "loading" is performed by the host when it reads the YAML frontmatter, `.mcp.json` and skill description.

## Dependency Relationships

| From | To | Relationship |
|---|---|---|
| Agent definition | Atlassian Rovo MCP server | Tool calls through the `'Atlassian-Rovo-MCP/*'` namespace |
| Agent definition | Workspace filesystem | `read` and `edit` tools for output creation |
| Agent host | `.mcp.json` | Reads the server declaration to expose MCP tools |
| Skill definition | Filesystem | Writes only `README.md`, `PROJECT_ARCHITECTURE.md`, `IMPLEMENTATION_GUIDE.md` |
| `.mcp.json` | Atlassian Cloud | HTTPS connection to `https://mcp.atlassian.com/v2/mcp` |

There are no shared code utilities or reusable program modules; the shared "utilities" are prompt conventions (frontmatter format, output contract, guardrail sections). One coupling point deserves attention: the server name string `Atlassian-Rovo-MCP` connects three places — the key in `.mcp.json`, the tool namespace in the agent frontmatter, and the host's MCP registration. Renaming it requires updating all three.

## Design Patterns

| Pattern | Where implemented | Why it is used | Effect |
|---|---|---|---|
| Declarative agent profile | `ai-agents/.github/agents/user-story-reader.md` (YAML frontmatter + instruction body) | Make agent behavior reviewable and versionable without code | Behavior changes are plain Markdown diffs |
| Explicit tool allowlisting | Agent frontmatter `tools: [read, edit, 'Atlassian-Rovo-MCP/*']` | Limit the agent to the tools the workflow needs | Read/edit and Jira access only |
| Contract-first output | Agent "Output shape" section and report path instruction | Guarantee a predictable artifact location and structure | Downstream humans and tooling can rely on the path and sections |
| Guardrail-driven prompting | "Safety & Guardrails" sections in both the agent and the skill | Prevent fabricated findings and unbounded edits | Findings stay traceable; documentation skill cannot touch source |
| Instruction modularity (skill) | `SKILL.md` with purpose, execution strategy, document-specific sections, validation | Package a reusable, technology-agnostic procedure | One skill usable on any repository |
| Prompt-as-code versioning | Git history | Track requirement-analysis and documentation behavior over time | Diffs and rollback for agent behavior |

No framework-level patterns (MVC, repositories, services, DI) apply; the repository contains no application code.

## Configuration Architecture

| File | Content | Role |
|---|---|---|
| `.mcp.json` | `mcpServers.Atlassian-Rovo-MCP`: `type: http`, `url: https://mcp.atlassian.com/v2/mcp` | Declares the external MCP server that supplies Jira tools |
| `.gitignore` | `.commandcode/` | Excludes local assistant state from version control |

- **No secrets or credentials are stored.** Authentication is delegated to the MCP client's authorization flow.
- **No environment variables, profiles, package manifests, build configuration, Docker files or CI/CD configuration exist** (verified by inspection).
- **Runtime configuration is split:** model policy and tool scope live in agent frontmatter; connectivity lives in `.mcp.json`; output location and naming live in the agent prompt text.
- **Discovery configuration is implicit:** hosts discover customizations from a repository-root `.github/` directory. The definitions are currently staged under `ai-agents/.github/`, so deployment to a Copilot-enabled repository root (or opening `ai-agents/` as the workspace) is required.

## Logging and Reporting Architecture

- **Logging:** none. There is no logging framework, log level, log file or telemetry configuration in the repository. Diagnostics come from the host conversation transcript and the MCP tool responses.
- **Error handling:** delegated to the host model and constrained by prompt guardrails. The agent must not fabricate acceptance criteria, fields or requirements; a missing item is reported as a finding. No retry or fallback logic is defined.
- **Report generation flow:** the model composes a complete HTML5 document (head, embedded `<style>`, semantic `<main>`, headings and lists) → creates `output/user-story-analysis/` if absent → writes `jira-analyzed-<ticket-id>.html` with the `edit` tool.
- **Artifact storage:** `output/user-story-analysis/`, one file per ticket, deterministic name. The committed sample is `jira-analyzed-SCRUM-1.html`, which includes a deep link to the Jira issue.
- **Integration with the lifecycle:** report writing is the final action of an agent run and is the handoff artifact to humans (the on-screen summary mirrors the report's headline results).
- **No template engine, validation, or retention policy** exists; report formatting is model-generated and unverified.

## External Integrations

| Integration | Protocol | Direction | Notes |
|---|---|---|---|
| Atlassian Rovo MCP server | HTTPS, MCP over `http` transport | Outbound | Hosted at `https://mcp.atlassian.com/v2/mcp`; authorization handled by the MCP client |
| Jira Cloud site | HTTPS via the MCP server | Outbound | The committed sample references `madhukaranreddyturpu-qa.atlassian.net`; issue read permissions required |
| Git remote | HTTPS/SSH | Outbound | Hosting provider is not recorded in the repository |

No databases, message brokers, cloud infrastructure or CI/CD systems are referenced by the repository.

## Architecture Limitations

**Actual limitations (present in the repository):**

1. **Discovery gap.** Agent and skill definitions reside in `ai-agents/.github/`; a host working from the repository root will not discover them automatically. Deployment or a workspace-root change is required.
2. **No automated verification.** There are no tests, no CI pipeline and no validation of generated HTML. Correct behavior depends on model compliance with the prompt.
3. **Model-dependent behavior.** The frontmatter selects `Auto (copilot)`, so output may vary between runs and model versions; no evaluation harness records quality.
4. **Prompt numbering defect.** In `user-story-reader.md` the workflow lists "3." twice (readiness scoring and classification). It does not break the instructions but is a maintenance hazard.
5. **Stale tracked artifact path.** Git still tracks `ai-agents/user-story-analysis/jira-analyzed-SCRUM-1.html` (deleted in the working tree), while the current output contract is root-level `output/user-story-analysis/`. The repository state must be reconciled by a commit.
6. **Generated artifacts are committed.** The sample report is versioned with no ignore policy for `output/`; artifact churn will appear in future diffs.
7. **External dependency lifecycle.** The MCP endpoint is hosted and versioned (`/v2/mcp`) outside this repository; authentication expiry and server changes are not managed here.
8. **Single fixture.** Only one sample ticket (SCRUM-1, `NOT READY` outcome) exists; there is no example of a `READY` verdict or of MCP failure output.
9. **No license or contribution policy** is present.

**Recommendations (not implemented — proposals only):**

1. Deploy definitions to the target repository's root `.github/` (or add a documented setup step/script) to close the discovery gap.
2. Add lightweight validation: YAML frontmatter linting and golden-file checks on report sections; run them in CI.
3. Decide whether `output/` is disposable (add to `.gitignore`, keep one fixture) or a curated evidence store (commit reports intentionally).
4. Renumber the agent workflow steps sequentially when the prompt is next edited.
5. Keep a small fixture set covering `READY`, `NOT READY` and MCP-error cases for regression comparison.
6. Add a license and, if the repository will be shared, a contribution note.
