---
name: "universal-project-documentation"
description: >-
  Analyze any software engineering repository deeply and create or update
  README.md, PROJECT_ARCHITECTURE.md, and IMPLEMENTATION_GUIDE.md based on
  the actual source code, architecture, configurations, dependencies,
  execution workflows, and existing implementations. Designed to work
  across programming languages, frameworks, automation projects,
  applications, APIs, and infrastructure repositories.
version: "1.0.0"
status: "active"
domain: "software-engineering"
language: "English"
---

# Universal Project Documentation Skill

## 1. Purpose

Analyze the entire existing project repository and create or update three essential documentation files:

1. `README.md`
2. `PROJECT_ARCHITECTURE.md`
3. `IMPLEMENTATION_GUIDE.md`

The objective is to make the project easy to understand, execute, maintain, and extend.

Documentation must be based on the actual implementation, not assumptions, generic templates, or imagined architecture.

This skill must work across different software engineering technologies.

Examples:

- Java, Selenium, TestNG, JUnit.
- Playwright, TypeScript, JavaScript.
- Cypress.
- Python, Pytest.
- REST Assured.
- Spring Boot.
- React, Angular, Vue.
- Node.js.
- .NET.
- Mobile automation.
- API automation.
- Microservices.
- Docker and DevOps projects.

Automatically identify the technology stack before beginning the analysis.

---

# 2. Execution Strategy

Follow this sequence strictly.

```text
Step 1: Inspect Repository
          |
          v
Step 2: Identify Technology Stack
          |
          v
Step 3: Analyze Existing Source Code
          |
          v
Step 4: Understand Architecture
          |
          v
Step 5: Trace Execution Flow
          |
          v
Step 6: Analyze Existing Documentation
          |
          v
Step 7: Update README.md
          |
          v
Step 8: Create/Update PROJECT_ARCHITECTURE.md
          |
          v
Step 9: Create/Update IMPLEMENTATION_GUIDE.md
          |
          v
Step 10: Validate All Documentation
```

Do not skip repository analysis and directly generate documentation.

---

# 3. Repository Analysis

## 3.1 Inspect the Entire Relevant Repository

Inspect all relevant directories and files.

Analyze:

- Source code.
- Test code.
- Configuration files.
- Build files.
- Dependency files.
- Utility classes.
- Reusable components.
- Application entry points.
- Framework initialization.
- Database integrations.
- API integrations.
- Logging implementation.
- Reporting implementation.
- Test data.
- Environment configuration.
- CI/CD pipelines.
- Docker and deployment files.
- Existing Markdown documentation.

Use the actual repository structure.

Do not assume standard folder names.

## 3.2 Identify the Technology Stack

Automatically discover:

| Category | Information to Identify |
|---|---|
| Programming Language | Java, TypeScript, Python, C#, etc. |
| Framework | Playwright, Selenium, Spring Boot, React, etc. |
| Build Tool | Maven, Gradle, npm, pip, etc. |
| Testing | TestNG, JUnit, Pytest, etc. |
| Reporting | Allure, ExtentReports, HTML reports, etc. |
| Logging | Winston, Log4j, SLF4J, etc. |
| Database | Actual database technology. |
| CI/CD | GitHub Actions, GitLab, Jenkins, etc. |
| Infrastructure | Docker, Kubernetes, Terraform, etc. |

Only include technologies confirmed by repository evidence.

## 3.3 Understand the Existing Implementation

For every important component, understand:

1. What is its responsibility?
2. Why was it created?
3. How is it implemented?
4. What methods or functions does it expose?
5. Which other components does it depend on?
6. Where is it consumed?
7. How does it participate in execution?
8. Can it be reused?
9. Are there limitations?
10. Are there missing implementations?

Trace actual imports, method calls, dependencies, and execution paths.

Do not document files based only on their names.

---

# 4. Update README.md

The README must serve as the primary entry point for anyone visiting the repository.

Create or update the existing `README.md`.

It must contain the following sections.

## 4.1 Project Introduction

Explain:

- What the project is.
- What problem it solves.
- Its primary purpose.
- Its major capabilities.
- Its intended usage.

Keep the introduction concise and understandable.

## 4.2 Technology Stack

Provide a table:

| Technology | Version | Purpose |
|---|---|---|
| Actual technology | Actual version | Actual responsibility |

Use verified versions wherever available.

## 4.3 Prerequisites

Explain the required:

- Programming language/runtime.
- Build tools.
- Package managers.
- Browser or external services, if applicable.
- IDE recommendations.
- Environment requirements.

## 4.4 Installation and Setup

Provide exact setup instructions.

Include:

- Repository cloning.
- Project directory navigation.
- Dependency installation.
- Configuration setup.
- Environment variable setup.
- Required infrastructure setup.

Commands must be based on actual project configuration.

Never invent scripts or commands.

## 4.5 Project Structure

Provide a readable folder structure.

Explain the responsibility of important directories and files.

Do not list every generated or irrelevant file.

## 4.6 Execution Instructions

Document verified commands for:

- Starting the project.
- Building the project.
- Running tests.
- Running specific modules.
- Generating reports.
- Running in different environments.

Include only applicable commands.

## 4.7 Logging and Reporting

Explain available logging and reporting features, including where their outputs are stored.

Do not describe features that are not implemented.

## 4.8 Documentation References

Include links to:

- `PROJECT_ARCHITECTURE.md`
- `IMPLEMENTATION_GUIDE.md`

## 4.9 Troubleshooting

Include a concise list of common setup and execution issues.

Keep detailed troubleshooting instructions in the implementation guide.

---

# 5. Create or Update PROJECT_ARCHITECTURE.md

This document must explain how the project is designed and how its components communicate.

It is intended for developers who want to understand the technical structure before modifying the project.

## 5.1 Architecture Overview

Explain:

- Overall architecture.
- Architectural style.
- Major layers.
- Component responsibilities.
- Important design decisions.

Identify actual patterns such as MVC, layered architecture, microservices, POM, repository pattern, or clean architecture only when supported by the code.

## 5.2 Architecture Diagram

Create a Mermaid diagram representing the actual project architecture.

Example:

```mermaid
flowchart TD
    A[Entry Point] --> B[Main Components]
    B --> C[Business Logic]
    C --> D[Data Layer]
    C --> E[External Integrations]
```

Replace the example with the actual project architecture.

## 5.3 Component-Level Analysis

For every major component, document:

| Component | Responsibility | Dependencies | Used By |
|---|---|---|---|
| Actual component | Actual purpose | Actual dependencies | Actual consumers |

## 5.4 Execution Lifecycle

Explain the complete execution flow.

Depending on the project, document:

- Application startup.
- Initialization.
- Dependency injection.
- Configuration loading.
- Request processing.
- Business logic execution.
- Database interactions.
- Test execution.
- Logging.
- Reporting.
- Cleanup and shutdown.

Create an execution-flow diagram.

## 5.5 Dependency Relationships

Explain how major components depend on each other.

Identify:

- Direct dependencies.
- Shared utilities.
- Reusable modules.
- External services.
- Integration points.

## 5.6 Design Patterns

Document actual design patterns and where they are implemented.

Explain why they are used and how they improve the project.

## 5.7 Configuration Architecture

Explain:

- Important configuration files.
- Environment-specific settings.
- Dependency configurations.
- Runtime configuration.
- Build and execution configuration.

Never expose secrets or private credentials.

## 5.8 Logging and Reporting Architecture

If implemented, explain:

- Logger initialization.
- Log flow.
- Error handling.
- Report generation.
- Artifact storage.
- Integration with execution lifecycle.

## 5.9 External Integrations

Document actual connections with:

- Databases.
- APIs.
- Third-party services.
- Message brokers.
- Cloud platforms.
- CI/CD systems.

## 5.10 Architecture Limitations

Identify existing architectural limitations and potential improvements.

Separate actual implementation from recommendations.

---

# 6. Create or Update IMPLEMENTATION_GUIDE.md

This is the most important onboarding document.

It must teach a new developer how to work on the existing project.

Use simple, professional English and practical implementation examples.

## 6.1 Getting Started

Explain:

1. Required development environment.
2. Required software installations.
3. Repository setup.
4. Dependency installation.
5. Configuration.
6. Initial execution.
7. Verification of successful setup.

Provide exact commands.

## 6.2 Understanding the Project

Explain:

- Repository structure.
- Important directories.
- Important source files.
- Configuration files.
- Component responsibilities.
- Dependencies.
- Execution flow.

Provide a recommended file-reading order for new developers.

## 6.3 Understanding Existing Implementations

Select important implementations from the actual project.

For each implementation, explain:

1. What problem does it solve?
2. Why was it implemented?
3. Which files are involved?
4. How does the implementation work?
5. How do the components communicate?
6. Where is it consumed?
7. How can it be reused?

Use real source file paths and actual method names.

## 6.4 How to Implement New Functionality

Create a step-by-step workflow:

1. Understand the requirement.
2. Identify the relevant module.
3. Search for existing implementations.
4. Identify reusable components.
5. Determine the files that need modification.
6. Implement the functionality.
7. Follow existing coding conventions.
8. Add or update tests.
9. Execute validation.
10. Review logs and outputs.
11. Verify that existing functionality is unaffected.

Include project-compatible examples.

## 6.5 How to Add New Components

Explain how to implement applicable component types.

Examples:

- New class.
- New method.
- New utility.
- New service.
- New API.
- New page object.
- New test.
- New database entity.
- New application component.
- New configuration.
- New pipeline stage.

Only include relevant component types.

## 6.6 How to Work with Existing Utilities

Explain:

- Available reusable utilities.
- Their responsibilities.
- How to import them.
- How to call their methods.
- When to reuse them.
- When a new utility is justified.

Avoid unnecessary code duplication.

## 6.7 Testing and Validation

Explain:

- Available test types.
- How to execute tests.
- How to interpret results.
- How to add new tests.
- How to investigate failures.
- How to validate changes.

## 6.8 Debugging and Troubleshooting

Document practical solutions for:

- Dependency failures.
- Build failures.
- Compilation errors.
- Runtime exceptions.
- Configuration errors.
- Application startup failures.
- Test failures.
- Database issues.
- API issues.
- Logging issues.
- Reporting issues.
- CI/CD failures.

Use verified commands and actual project configurations.

## 6.9 Coding Standards

Document the project's existing:

- Naming conventions.
- File organization.
- Method structure.
- Error-handling practices.
- Logging practices.
- Testing practices.
- Code-reuse principles.
- Documentation conventions.

Clearly distinguish current practices from recommended improvements.

## 6.10 New Developer Onboarding Checklist

Include:

- [ ] Repository cloned.
- [ ] Development environment configured.
- [ ] Dependencies installed.
- [ ] Project structure understood.
- [ ] Architecture document reviewed.
- [ ] Application or framework executed successfully.
- [ ] Existing implementation reviewed.
- [ ] Tests executed successfully, if applicable.
- [ ] Logs and reports understood.
- [ ] First small implementation completed.
- [ ] Changes validated.

---

# 7. Documentation Update Rules

Before modifying any of the three documents:

1. Check whether the file already exists.
2. Read its complete existing content where practical.
3. Identify accurate and useful information.
4. Compare existing documentation with actual source code.
5. Identify outdated, missing, duplicated, or incorrect information.
6. Preserve useful existing content.
7. Update the document with verified information.
8. Remove outdated statements when they are demonstrably incorrect.
9. Maintain consistent Markdown formatting.
10. Verify internal document links.

Do not blindly replace existing documentation with a generic template.

### Documentation consistency

All three documents must agree with each other.

For example:

- README installation instructions must match IMPLEMENTATION_GUIDE.md.
- README technology information must match PROJECT_ARCHITECTURE.md.
- Architecture descriptions must match actual source code.
- Execution commands must match actual project configuration.
- File paths must exist.

Avoid repeating large sections unnecessarily.

Each document must have a distinct responsibility.

---

# 8. Project Safety Rules

This skill is authorized to update only these documentation files:

- `README.md`
- `PROJECT_ARCHITECTURE.md`
- `IMPLEMENTATION_GUIDE.md`

The AI agent must not:

1. Modify application source code.
2. Modify test source code.
3. Modify dependencies.
4. Modify build configuration.
5. Modify application configuration.
6. Delete existing project files.
7. Rename project files.
8. Change runtime behavior.
9. Expose secrets or credentials.
10. Create unrelated documentation files.

If an existing documentation file requires deletion, renaming, or relocation, request approval first.

If documentation updates reveal a source-code issue, report it separately instead of fixing it.

---

# 9. Documentation Validation

After updating the three documents, perform validation.

### README.md

- [ ] Project purpose is accurate.
- [ ] Technology stack is verified.
- [ ] Prerequisites are correct.
- [ ] Installation commands are valid.
- [ ] Execution commands are valid.
- [ ] Project structure is accurate.
- [ ] Documentation links work.

### PROJECT_ARCHITECTURE.md

- [ ] Architecture matches actual source code.
- [ ] Component responsibilities are accurate.
- [ ] Dependencies are correctly identified.
- [ ] Execution flow is verified.
- [ ] Diagrams represent actual implementation.
- [ ] Design patterns are not incorrectly assumed.

### IMPLEMENTATION_GUIDE.md

- [ ] Setup instructions are complete.
- [ ] Execution instructions are verified.
- [ ] Existing implementations are explained.
- [ ] New functionality workflow is documented.
- [ ] Examples follow project conventions.
- [ ] Troubleshooting is practical.
- [ ] Onboarding checklist is included.

### Cross-document validation

- [ ] All three documents are consistent.
- [ ] No incorrect file references.
- [ ] No invented dependencies.
- [ ] No invented commands.
- [ ] No exposed secrets.
- [ ] No source code modifications.

---

# 10. Final Execution Report

After completing the task, provide a concise summary.

Include:

| Item | Result |
|---|---|
| Project Name | Actual project name |
| Project Type | Identified project type |
| Technology Stack | Detected technologies |
| Repository Analysis | Summary of inspected areas |
| README.md | Created or Updated |
| PROJECT_ARCHITECTURE.md | Created or Updated |
| IMPLEMENTATION_GUIDE.md | Created or Updated |
| Documentation Validation | Passed / Issues Found |
| Source Code Changes | None |
| Remaining Gaps | Identified limitations |

Also explain:

1. What was learned about the project.
2. What documentation was improved.
3. Where the three documents are located.
4. Any areas that could not be analyzed.
5. Any important recommendations.

---

# 11. Definition of Done

The task is complete only when:

- The actual repository has been analyzed.
- Its technology stack has been identified.
- Its architecture and execution flow have been understood.
- Existing implementations have been inspected.
- README.md accurately introduces the project.
- PROJECT_ARCHITECTURE.md accurately explains the architecture.
- IMPLEMENTATION_GUIDE.md provides practical onboarding instructions.
- All three documents are consistent.
- Technical details are verified against the repository.
- No application or framework source code has been modified.

**Final objective:**

Make any software engineering repository easy for a new developer to understand, set up, execute, maintain, debug, and extend through three accurate and professionally maintained documentation files.