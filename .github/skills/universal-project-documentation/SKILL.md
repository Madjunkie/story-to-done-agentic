---
name: "universal-project-documentation"
description: "Analyze any software project and update its existing README.md with essential project information, setup instructions, folder structure, and execution commands. Works across programming languages and frameworks."
version: "2.1.0"
status: "active"
domain: "software-engineering"
language: "English"
---

# Universal Project Documentation Skill

## 1. Purpose

Analyze the existing software repository and update only its existing `README.md` file.

The README should help a new developer quickly understand:

- What the project does.
- Which technologies are used.
- How the project is organized.
- How to set up the project.
- How to execute the project or tests.
- What important features are implemented.

This skill must work across all software projects, including Java, Selenium, Playwright, TypeScript, Python, Cypress, API automation, Spring Boot, React, and other technologies.

## 2. Repository Analysis

Before updating the README:

1. Inspect the project folder structure.
2. Identify the programming language and frameworks.
3. Check important configuration and dependency files.
4. Identify the main source code and test directories.
5. Understand the important utilities and components.
6. Check the existing execution commands.
7. Read the existing README.md.

Use actual repository information. Never invent features, dependencies, versions, or commands.

## 3. README.md Content

Update the existing README.md with relevant information.

Keep the documentation simple, concise, and beginner-friendly.

Include the following sections where applicable:

### 3.1 Project Overview
- Project name.
- Project purpose.
- Main functionality.

### 3.2 Technology Stack
List the programming languages, frameworks, tools, and important dependencies.

### 3.3 Prerequisites
Mention the software and tools required to execute the project.

### 3.4 Project Structure
Show the important folders and files with a short explanation of their responsibilities.

### 3.5 Installation and Setup
Provide the actual commands required to install dependencies and configure the project.

### 3.6 How to Run
Explain how to execute the application or test cases.

Include useful commands for running specific tests or modules when applicable.

### 3.7 Important Features
Briefly explain the important implemented features, utilities, and reusable components.

### 3.8 Reporting and Logging
Explain where execution logs and reports are generated, if implemented.

### 3.9 Troubleshooting
Include a few common setup or execution issues and their solutions.

### 3.10 Contribution Guidelines
Briefly explain how developers should follow the existing project structure and coding conventions when adding new functionality.

**Important:** Do not force every section into the README. Include only sections relevant to the actual project.

## 4. README Update Rules

- Read the existing README before making changes.
- Preserve useful existing content.
- Update outdated information.
- Add missing relevant information.
- Remove unnecessary duplication.
- Keep explanations short and clear.
- Use Markdown headings, tables, lists, and code blocks where useful.
- Use actual folder names, file names, and execution commands.
- Do not add unnecessary technical explanations.
- Do not document features that are not implemented.

## 5. Strict File and Folder Restrictions

**Only the existing README.md file is allowed to be modified.**

The following rules are mandatory:

1. Do not create any new files.
2. Do not create any new folders.
3. Do not create `PROJECT_ARCHITECTURE.md`.
4. Do not create `IMPLEMENTATION_GUIDE.md`.
5. Do not modify any other Markdown files.
6. Do not modify source code or test files.
7. Do not modify configuration or dependency files.
8. Do not delete, rename, or move existing files or folders.
9. Do not reorganize the repository.
10. Do not change project functionality.

You are allowed to read other repository files to understand the project, but you must not modify them.

If the existing README.md does not exist, ask for permission before creating one.

## 6. Final Validation

After updating README.md, verify:

- [ ] Project information is accurate.
- [ ] Technology stack is correct.
- [ ] Project structure matches the repository.
- [ ] Setup instructions are correct.
- [ ] Execution commands are verified.
- [ ] Important features are documented.
- [ ] Markdown formatting is correct.
- [ ] Only README.md was modified.
- [ ] No files or folders were created.
- [ ] No existing files or folders were deleted, renamed, or moved.
- [ ] No source code or configuration was changed.

## 7. Final Response

After completing the task, provide a short summary:

- Project name.
- Technologies identified.
- README sections added or updated.
- Important information documented.
- Validation status.
- Confirmation of file and folder restrictions.

Do not create a separate execution report file.

## 8. Definition of Done

The task is complete when:

- The repository has been inspected.
- The existing README.md has been updated.
- Documentation accurately reflects the project.
- Instructions are simple and beginner-friendly.
- Only README.md has been modified.
- No additional files or folders have been created.

---

**Final Rule: Analyze the project, update the existing README.md, validate the changes, and leave everything else untouched.**