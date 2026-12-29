---
name: playwright-automation
description: Project-independent technical standards and workflows for building, extending, and validating Playwright with TypeScript automation frameworks for Web UI and REST APIs. Use with the playwright-automation-engineer agent when analyzing repositories, generating tests, implementing framework components, or debugging automation.
---

# Playwright + TypeScript Automation — Web UI and API Skill

## Purpose and scope

This skill is the technical source of truth for AI-assisted Playwright + TypeScript automation work. It defines how to inspect, design, extend, and validate an automation framework. It does not define which application behavior must be tested; that comes from the user's test prompt, requirements, application, API documentation, verified runtime behavior, or — in this repository — the human-reviewed test cases described below.

This skill is project-independent. Reuse it across repositories, but adapt to each repository's actual structure and conventions.

Test-data, credential, environment-ownership, and execution-governance decisions
are governed separately by `.github/skills/test-data-governance/SKILL.md`.
Playwright automation must:

- defer `.env` creation and maintenance to `playwright-automation-engineer`
  under the governance skill; `test-data-generator` remains read-only for `.env`;
- load `.env` from the automation project root without exposing resolved values;
- use environment-variable references in JSON and HTML reports;
- never include actual secrets in source code or reports;
- consume the human decision and recorded status for each reviewed test case
  independently; never independently approve or alter test data;
- use clearly identified data-provider placeholders and `test.skip` or equivalent
  guards for unavailable required data;
- keep test-case, test-data, environment, automation, and execution statuses
  independent;
- execute Playwright tests only after the human explicitly selects
  `YES - Execute Playwright tests` for that execution request; script
  generation, `.env` creation, credential confirmation, and test-data approval
  are not execution approval.

### STLC repository integration (this repository)

When this skill is used by the `playwright-automation-engineer` agent in this STLC repository:

- The scenario source is the human-reviewed test cases (`Status: REVIEWED`) in `output/generated-test-cases/<JIRA-KEY>/generated-test-cases-<JIRA-KEY>.html`.
- Test inputs come from `output/test-data/<JIRA-KEY>/test-data-<JIRA-KEY>.html`; `test-data-generator` owns the test-data report and its approval statuses. Re-run `test-data-generator` after automation for data updates and revalidate the affected automation.
- Automate only `Status: REVIEWED` test cases — never generate, alter, or automate `AWAITING REVIEW`, `REJECTED`, excluded, On Hold, or otherwise unreviewed test cases.
- This skill defines only the technical standard for Playwright and TypeScript implementation; the agent definition and `test-data-governance` control the STLC workflow, human review gates, pre-execution validation, and execution approval.
- Every generated or extended framework must implement the required baseline in Section 3.5: a Base Page, custom fixtures injected into specs, Playwright hooks, specs at `tests/web/<JIRA-KEY>/<JIRA-KEY>_tcNN.spec.ts` and `tests/api/<JIRA-KEY>/<JIRA-KEY>_tcNN.spec.ts`, and JSON test data at `testdata/<JIRA-KEY>.json` keyed by the Jira story key-number array. Do not create `utils/` in the initial framework.

### Supported automation layers

- **Web UI automation:** browser-driven testing using Playwright Test, Page Objects, and custom fixtures where appropriate.
- **API automation:** REST/HTTP testing using Playwright's built-in `request` fixture or `APIRequestContext`.
- **Combined Web + API scenarios:** a user journey may exercise the UI and verify an outcome through an API, while keeping each layer's implementation separate.

### Explicit exclusion

This skill does not cover database testing. Do not create or use database configuration, credentials, clients, SQL/query utilities, database test folders, database assertions, database tags, or Web + API + database workflows. Do not add database concepts to generated architecture or documentation. If a request requires database verification, explain that it is outside this skill's scope and offer a Web/API-only alternative where possible.

Do not hallucinate files, folders, classes, methods, locators, endpoints, schemas, payload fields, test data, or framework components. When information cannot be verified, identify what is missing.

---

# 1. Overall objective

For every user request, the agent must:

1. Understand the requested Web UI and/or API scenario.
2. Inspect the application, API documentation, live behavior, and repository as appropriate.
3. Identify the framework components required.
4. Inspect the existing project before creating or modifying files.
5. Reuse existing Page Objects, fixtures, utilities, routes, schemas, test data, and configuration wherever they satisfy the requirement.
6. Create or update only the components that are genuinely needed.
7. Follow the project's architecture and the dependency order in this skill.
8. Generate readable, maintainable tests with meaningful assertions.
9. Validate the implementation with non-executing technical checks; execute and validate tests only after explicit human execution approval per `test-data-governance` and the agent workflow.
10. Fix actual defects without introducing unrelated changes.
11. Report completed work and any remaining blockers accurately.

The goal is consistent, maintainable implementation—not maximum file creation.

# 2. Framework overview

The following are common defaults, not assumptions that every repository must adopt:

| Area | Preferred approach |
|---|---|
| Test runner | `@playwright/test` |
| Language | TypeScript; respect the repository's `tsconfig.json` |
| UI architecture | Page Object Model where it adds value |
| UI fixtures | Custom Playwright fixtures (required baseline; Page Objects injected into specs) |
| API testing | Built-in `request` fixture or `APIRequestContext` |
| Test data | JSON files at `testdata/<JIRA-KEY>.json` (Jira story key-number as the root array name); existing fixed-data helpers or Faker where appropriate |
| API validation | Status, headers, body, business rules, JSON Schema where useful |
| Environment | Existing configuration and `.env` conventions |
| Reporting | Existing Playwright HTML reporter and configured integrations |
| Prompt source | User-provided test requirements and verified application/API behavior |

Before implementation, inspect the actual project. Do not impose this default architecture on a repository that already has a sound, established pattern.

# 3. Mandatory rules

## 3.1 Analyze before creating

Before creating or modifying a file:

- Inspect the actual repository structure.
- Read the relevant files, including `package.json`, `playwright.config.ts`, `tsconfig.json`, fixtures, tests, pages, API routes, schemas, utilities, and test data as applicable.
- Determine how the project currently organizes Web and API automation.
- Search for existing classes, functions, fixtures, routes, schemas, scripts, and helpers.
- Reuse or extend existing implementations where appropriate.
- Update existing files instead of creating duplicate alternatives.
- Do not assume the project is greenfield.
- If the repository uses a different but valid structure, follow it and explain meaningful deviations.

## 3.2 Do not hallucinate

Never invent:

- Application behavior or expected results.
- Locators or DOM attributes.
- API URLs, HTTP methods, request fields, response fields, or status codes.
- Schema properties or data types.
- Test data values or business rules.
- Existing files, classes, methods, dependencies, or configuration.
- Authentication requirements or environment variable names.

Use evidence from the user's requirements, repository, application, API documentation, or actual execution. Clearly label assumptions and unresolved questions.

## 3.3 Follow project conventions

Inspect and follow:

- Folder and file naming.
- Page Object and fixture patterns.
- Locator strategy.
- API route organization.
- Schema and test-data conventions.
- Environment configuration.
- Test naming, tags, and scripts.
- TypeScript settings.
- Playwright configuration and reporting.

Existing project conventions take precedence over generic examples in this skill, unless they are unsafe or the user explicitly requests a change.

## 3.4 Minimize change

- Preserve unrelated working functionality.
- Make the smallest change that satisfies the request.
- Avoid unnecessary dependencies and abstractions.
- Do not rename public methods, types, fixtures, or files without a reason.
- Check dependent files after changing shared components.
- Do not overwrite user work without first understanding it.

## 3.5 Required framework baseline

When creating a new framework, or extending a framework that has no conflicting established convention, implement this baseline. In this STLC repository it is mandatory for every generated or extended automation framework:

- **Base Page:** create `pages/BasePage.ts` with shared navigation/helper methods. Every Page Object extends `BasePage` and calls `super(page)` in its constructor. Reuse Base Page methods instead of duplicating them.
- **Custom fixtures:** create `fixtures/pageFixtures.ts` that extends Playwright's `test` via `base.extend`, registers the Page Objects required by the scenario, and exports both `test` and `expect`. Every spec must import `test` and `expect` from the custom fixture module and receive Page Objects through injected fixture parameters; never instantiate Page Objects directly with `new` inside a spec.
- **Playwright hooks:** use `test.beforeEach` / `test.afterEach` (and `beforeAll` / `afterAll` where worker scope is appropriate) for shared setup and teardown that genuinely applies to the spec, such as navigating to the page precondition or clearing state the test created. Do not add empty or decorative hooks.
- **Web spec layout:** `tests/web/<JIRA-KEY>/<JIRA-KEY>_tcNN.spec.ts`, where `tcNN` is the reviewed test-case number in lowercase two-digit form (`TC-01` → `tc01`). Example: `tests/web/SCRUM-4/SCRUM-4_tc01.spec.ts`.
- **API spec layout:** `tests/api/<JIRA-KEY>/<JIRA-KEY>_tcNN.spec.ts` using the same naming rule.
- **JSON test data:** store test data in JSON files under `testdata/`, one file per ticket, at `testdata/<JIRA-KEY>.json`. The JSON root is an object whose array is named with the Jira story key-number: `{ "SCRUM-4": [ { ... } ] }`. Each entry identifies its reviewed test case (`tcId`) and carries the data mapped to its `TD-xx` data sets. Never store test data in `.ts` or `.spec.ts` files, and never create a `*.spec.ts` data file.
- **Utilities:** do not create a `utils/` folder in the initial framework. Add `utils/` for reusable helpers only when a future scenario genuinely needs a helper shared by multiple specs or components.
- **JSON imports:** load `testdata/<JIRA-KEY>.json` through a TypeScript JSON import (enable `resolveJsonModule` in the project's `tsconfig.json`) unless the project already has a data reader.

# 4. Generic project structure

This is an illustrative layout only. Include only folders the project needs and retain the existing structure where practical.

```text
project/
├── .env
├── .env.example
├── api/
│   ├── endpoints/
│   │   └── routes.ts
│   └── schemas/
├── fixtures/
│   └── pageFixtures.ts
├── pages/
│   ├── BasePage.ts
│   └── XxxPage.ts
├── prompts/
├── testdata/
│   └── <JIRA-KEY>.json
├── tests/
│   ├── web/
│   │   └── <JIRA-KEY>/
│   │       └── <JIRA-KEY>_tcNN.spec.ts
│   └── api/
│       └── <JIRA-KEY>/
│           └── <JIRA-KEY>_tcNN.spec.ts
├── utils/          # create only later when reusable helpers are genuinely needed
├── playwright.config.ts
├── package.json
└── tsconfig.json
```

Typical locations:

| Artifact | Typical location | Naming |
|---|---|---|
| Base Page | `pages/BasePage.ts` | `BasePage.ts` |
| Page Object | `pages/` | `XxxPage.ts` (extends `BasePage`) |
| Custom page fixture | `fixtures/pageFixtures.ts` | Follow existing project naming |
| Web test | `tests/web/<JIRA-KEY>/` | `<JIRA-KEY>_tcNN.spec.ts` |
| API test | `tests/api/<JIRA-KEY>/` | `<JIRA-KEY>_tcNN.spec.ts` |
| API routes | `api/endpoints/routes.ts` | Existing route convention |
| JSON schema | `api/schemas/` | Project's established naming |
| Test data | `testdata/` | `<JIRA-KEY>.json` (root array `"<JIRA-KEY>": [...]`) |
| Utility | `utils/` | Create only when genuinely needed |

When automating reviewed STLC test cases in this repository, keep Web UI and REST API specs split by layer at `tests/web/<JIRA-KEY>/<JIRA-KEY>_tcNN.spec.ts` and `tests/api/<JIRA-KEY>/<JIRA-KEY>_tcNN.spec.ts` (for example `tests/web/SCRUM-4/SCRUM-4_tc01.spec.ts` for `TC-01`). Store test data at `testdata/<JIRA-KEY>.json` with the Jira story key-number as the root array name. If the existing framework already uses a different valid convention, follow the actual framework and document the deviation; the required baseline in Section 3.5 applies whenever creating a framework or when no convention exists.

Do not create every listed folder automatically. Create only what the requested implementation requires; do not create `utils/` in the initial framework.

# 5. Test prompt mapping

Determine which automation layer the user's request targets.

## Web UI flow

```text
Web test requirement
        ↓
Understand scenario and expected result
        ↓
Inspect application and relevant pages
        ↓
Identify and verify locators
        ↓
Create/update Base Page (pages/BasePage.ts)
        ↓
Create/update Page Objects (extend Base Page)
        ↓
Create/update custom fixtures (fixtures/pageFixtures.ts)
        ↓
Prepare JSON test data (testdata/<JIRA-KEY>.json); utilities only if genuinely needed
        ↓
Create/update Web test (inject fixtures, use hooks)
        ↓
Execute and validate
```

## API flow

```text
API test requirement
        ↓
Understand endpoint and expected behavior
        ↓
Verify method, URL, request and response
        ↓
Create/update routes if needed
        ↓
Create/update schemas if needed
        ↓
Prepare JSON test data (testdata/<JIRA-KEY>.json); fixtures/utilities only if genuinely needed
        ↓
Create/update API test
        ↓
Execute and validate
```

## Combined Web + API flow

For a scenario that performs an action through the UI and verifies related behavior through an API:

- Define the UI and API responsibilities separately.
- Reuse the same scenario data where appropriate.
- Keep browser interactions in Page Objects or the existing UI abstraction.
- Keep HTTP requests and response validation in the API layer.
- Coordinate the steps in the test without mixing layer-specific implementation.
- Do not introduce database verification.

---

# 6. Web testing architecture

Web tests must be based on the user's scenario and verified application behavior.

Recommended sequence:

1. Analyze the test scenario.
2. Inspect the required application pages.
3. Identify and verify the relevant UI elements.
4. Create or update the Base Page (`pages/BasePage.ts`).
5. Create or update Page Objects (extending `BasePage`).
6. Create or update custom fixtures (`fixtures/pageFixtures.ts`) for the Page Objects used by the scenario.
7. Prepare or reuse JSON test data at `testdata/<JIRA-KEY>.json`.
8. Create utilities only when a genuinely reusable helper is needed (the initial framework has no `utils/` folder).
9. Create or update the Web test using fixture injection and Playwright hooks.
10. Execute the test.
11. Diagnose and fix actual failures.
12. Rerun relevant checks.

Do not create the test file before understanding its dependencies.

# 7. Mandatory Web test creation sequence

## Step 1 — Analyze the scenario

Understand:

- Objective.
- Preconditions.
- Application flow.
- Pages involved.
- User actions.
- Input data.
- Expected results.
- Assertions and validation points.
- Dependencies between steps.

If a critical expected result is missing, ask the user or record the limitation. Do not invent it.

## Step 2 — Analyze the application

Use available browser, Playwright, MCP, CLI, or inspection tools to:

- Open the required application page when access is available.
- Inspect the actual DOM and accessible properties.
- Identify relevant controls, links, headings, tables, forms, and messages.
- Understand navigation and state changes.
- Verify visible text and accessible roles.
- Confirm that the chosen locator uniquely identifies the intended element.

Prefer Playwright locators in this order where suitable:

```ts
getByRole()
getByLabel()
getByText()
getByPlaceholder()
getByTestId()
```

Use CSS or XPath only when a suitable user-facing locator is unavailable. Avoid brittle selectors such as long CSS chains, unnecessary XPath, `nth-child`, and unstable generated attributes.

Prefer the configured Playwright MCP server (`Playwright/*` browser tools) for live browser inspection, locator verification, and interaction when it is available; fall back to the Playwright CLI when MCP is unavailable. Do not claim a locator was verified unless it was actually inspected or exercised.

## Step 3 — Create or update Page Objects

In the baseline framework, ensure `pages/BasePage.ts` exists first and every Page Object extends `BasePage` (`export class XxxPage extends BasePage`) and calls `super(page)` in its constructor. Reuse the Base Page's shared navigation and helper methods instead of duplicating them in each Page Object.

Before creating a Page Object:

- Search `pages/` and the repository for an existing implementation.
- Reuse it if it already supports the scenario.
- Extend it minimally if required.
- Create a new class only when no suitable class exists.

Page Objects generally contain:

- Page-specific locators.
- Page-specific actions.
- Navigation actions.
- Reusable page behavior.
- Optional page-state or visibility checks.

Keep test orchestration and business-level test assertions in the test rather than hiding them inside Page Objects. Avoid generic utilities in page classes.

## Step 4 — Custom fixtures

Custom Page Object fixtures are part of the required baseline (Section 3.5). If the project already has a custom fixture module, extend it; otherwise create `fixtures/pageFixtures.ts`.

1. Identify all Page Objects required by the scenario.
2. Verify their constructors and dependencies.
3. Add only missing fixture types and registrations to the existing module, or create the custom fixture module with the needed fixtures.
4. Follow the existing fixture lifecycle and naming.
5. Ensure every spec imports `test` and `expect` from the project's custom fixture entry point and injects the Page Object fixtures it uses.

Do not bypass the custom fixture entry point by instantiating Page Objects directly in specs.

## Step 5 — Test data

Before creating test data:

- Inspect existing data files and helper methods.
- Store per-ticket data in `testdata/<JIRA-KEY>.json` as a JSON object with the Jira story key-number as the array name (for example `{ "SCRUM-4": [ ... ] }`); each entry identifies its reviewed test case (`tcId`) and the data mapped from its `TD-xx` sets.
- Never store test data in `.ts` or `.spec.ts` files; if an existing data file uses that form, move its values into the JSON file and remove the file.
- Load the JSON with a TypeScript JSON import (`resolveJsonModule` in `tsconfig.json`) unless the project already has a data reader.
- Reuse appropriate fixed data.
- Use dynamic data only when the scenario needs it.
- Keep secrets in environment configuration or the project's approved secret store.
- Avoid hard-coded values in tests when an existing data mechanism is available.
- Do not use random data where a deterministic known value is required.

## Step 6 — Utilities

For a new framework, do not create a `utils/` folder in the initial implementation. Create utilities later only when a genuinely reusable helper is needed (for example a shared reader or authentication helper used by multiple specs or components).

Before creating a utility:

1. Search for equivalent functionality.
2. Check whether the existing utility can be reused.
3. Extend it only when necessary.
4. Create a new utility only when the functionality genuinely does not exist.

Do not create duplicate helpers or abstraction layers without a clear benefit.

## Step 7 — Create or update the Web test

Web tests should:

- Import `test` and `expect` from the custom fixture module and inject Page Object fixtures as parameters; never instantiate Page Objects with `new` inside a spec.
- Use Playwright hooks (`test.beforeEach` / `test.afterEach`, and `beforeAll` / `afterAll` where appropriate) for shared setup and teardown that genuinely belongs to the spec, such as navigating to the page precondition.
- Read scenario data from `testdata/<JIRA-KEY>.json`; never embed test data in the spec file.
- Be placed at `tests/web/<JIRA-KEY>/<JIRA-KEY>_tcNN.spec.ts` for reviewed STLC test cases.
- Use Page Objects where the project follows POM.
- Be readable and focused on the scenario.
- Include meaningful assertions.
- Validate important business outcomes.
- Avoid duplicated interaction code.
- Avoid unnecessary helper methods.
- Use `test.step()` to group the logical phases of a non-trivial flow; do not wrap every individual action or assertion in a step.
- Avoid arbitrary `waitForTimeout()` calls.
- Follow existing test naming and tagging conventions.

Example pattern only; adapt imports, page names, and data keys to the repository:

```ts
import { test, expect } from '../../../fixtures/pageFixtures';
import ticketData from '../../../testdata/<JIRA-KEY>.json';

const tc01Data = ticketData['<JIRA-KEY>'].find((entry) => entry.tcId === 'TC-01');

test.describe('TC-01 — <title>', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.open();
  });

  test('TC-01 — <title> @regression @<JIRA-KEY> @TC-01', async ({ loginPage }) => {
    if (!tc01Data) {
      throw new Error('TC-01 test data is missing from testdata/<JIRA-KEY>.json');
    }

    await test.step('Perform the requested action', async () => {
      await loginPage.performRequiredAction(tc01Data.username, tc01Data.password);
    });

    await test.step('Verify the expected result', async () => {
      await expect(loginPage.successMessage).toBeVisible();
    });
  });
});
```

The example is illustrative. Do not assume these page classes, methods, or data keys exist.

## Step 8 — Validate and execute

Validate the technical implementation first with non-executing checks supported
by the project (for example `npx tsc --noEmit` and
`npx playwright test --list`). Do not execute Playwright tests until
`test-data-governance` pre-execution validation passes and the human explicitly
selects `YES - Execute Playwright tests` for that execution request in the
agent workflow. After approval, run the narrowest relevant test first. If it
fails:

- Read the complete error and stack trace.
- Determine whether the cause is a locator, application behavior, test data, fixture, Page Object, configuration, dependency, or environment issue.
- Fix the root cause.
- Rerun the affected test.
- Avoid unrelated changes.

Never change application behavior to accommodate a faulty test. Pending-data
tests must remain guarded and unexecuted until their data is supplied,
validated, and explicitly approved.

---

# 8. Web test conventions

Follow the repository's conventions. Common practices include:

- Import `test` and `expect` from the custom fixture module and inject Page Object fixtures as parameters; never instantiate Page Objects directly in a spec.
- Use Playwright hooks (`test.beforeEach` / `test.afterEach`, and `beforeAll` / `afterAll` where appropriate) for shared setup and teardown that genuinely belongs to the spec.
- Use descriptive test titles.
- Use only the fixtures needed by a test.
- Load test data from `testdata/<JIRA-KEY>.json`; do not embed test data in specs or `.ts` data files.
- Place reviewed STLC Web specs at `tests/web/<JIRA-KEY>/<JIRA-KEY>_tcNN.spec.ts` and API specs at `tests/api/<JIRA-KEY>/<JIRA-KEY>_tcNN.spec.ts`.
- Group the logical phases of non-trivial flows with `test.step()` and give steps concise, business-readable names.
- Use fixed or generated data through the existing test-data helpers.
- Use web-first assertions such as `toBeVisible()`, `toHaveText()`, and `toHaveURL()`.
- Use Playwright's auto-waiting.
- Do not add `console.log` success messages unless the project convention or user asks for them.
- Do not use `test.only` in committed code.
- Do not leave unexplained skipped tests or debug statements.

If the project uses tags such as `@smoke`, `@sanity`, or `@regression`, preserve its established tag vocabulary. Do not impose tags without checking the project.

## Readable steps, evidence, and reporting

Apply these practices to Web, API, and combined tests when they improve diagnosis; follow existing project conventions:

- **Steps:** Use `test.step()` for meaningful phases in a non-trivial flow, with action-oriented names that explain the business intent. Avoid overly granular or deeply nested steps. Return a value from a step only when a later phase needs its result. Use boxed steps for shared helpers only when the installed Playwright version supports them and boxing makes failures easier to locate.
- **Evidence:** Use the test callback's `testInfo` and `testInfo.attach()` for a screenshot, sanitized text, or JSON that materially helps explain a failure or key checkpoint. Avoid attaching repetitive artifacts to every passing step. Never attach secrets, credentials, tokens, or unredacted customer/personal data; minimize and sanitize API payloads and other sensitive content.
- **Annotations:** Add annotations only when they provide useful traceability or explain a real known issue. Use identifiers verified from the reviewed test case or project artifacts (such as its Jira key and test-case ID); do not invent issue links, requirement IDs, or known-issue records. Any skip must include a factual reason and follow the project's conventions.
- **Soft assertions:** Use `expect.soft` selectively for independent checks whose failures can all be reported in one run. Keep prerequisite, flow-controlling, and decisive outcome assertions hard. Playwright records soft assertion failures as test failures at completion, so a redundant hard assertion over `test.info().errors` is not required.
- **Reporters and artifacts:** Inspect the existing Playwright configuration, scripts, and installed version before changing reporting. Preserve configured reporters and artifact policies; do not add reporters, dependencies, or global configuration solely to apply these patterns unless the user requests it and approves any needed changes. Use the configured HTML report and failure traces/screenshots where available, and avoid duplicate or unnecessarily large attachments.

# 9. Page Object class conventions

When creating a Page Object in the baseline framework, create `pages/BasePage.ts` first (shared navigation and helpers) and extend it from every Page Object. Follow the project's established style. A common TypeScript pattern is:

```ts
import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class ExamplePage extends BasePage {
  private readonly submitButton: Locator;

  constructor(page: Page) {
    super(page);
    this.submitButton = page.getByRole('button', { name: 'Submit' });
  }

  /**
   * Clicks the submit button.
   */
  async clickSubmit(): Promise<void> {
    await this.submitButton.click();
  }
}
```

Guidelines:

- Extend the project's `BasePage` (`pages/BasePage.ts`) and call `super(page)` in the constructor; keep shared navigation and helper methods in `BasePage`.
- Use a class name matching the file name.
- Keep the `Page` and locators appropriately encapsulated.
- Prefer `Locator` fields for repeated page-specific elements.
- Prefer user-facing locators.
- Use clear, intention-revealing method names.
- Add useful JSDoc comments where consistent with the project.
- Use explicit return types where appropriate.
- Avoid catching and suppressing errors.
- If catching an error, preserve useful context and rethrow unless there is a deliberate, documented recovery behavior.
- Avoid assertions inside Page Objects unless the repository has a clearly established pattern for page-state methods.

Do not copy this template blindly if the repository uses a different sound convention.

# 10. Custom fixture conventions

Custom Page Object fixtures are required in the baseline framework (Section 3.5). When the project uses custom Page Object fixtures:

- Extend `test` from `@playwright/test` using `base.extend`.
- Define a fixture type mapping fixture names to Page Object types.
- Instantiate Page Objects using the Playwright-provided `page`.
- Export both `test` and `expect` from the fixture module and import them from there in every spec; inject Page Object fixtures as test parameters.
- Never instantiate Page Objects directly inside a spec when a custom fixture module exists.
- Use Playwright hooks (`test.beforeEach` / `test.afterEach`) in specs for shared setup/teardown, or fixture setup where it belongs to the fixture lifecycle.
- Navigate in a fixture only when that matches the project's lifecycle design.
- Avoid duplicating browser or page creation already managed by Playwright.
- Re-export `expect` if that is the project's fixture-module convention.
- Add new Page Objects to the fixture type and fixture registration together.

Illustrative pattern:

```ts
import { test as base, expect } from '@playwright/test';
import { ExamplePage } from '../pages/ExamplePage';

type PageFixtures = {
  examplePage: ExamplePage;
};

export const test = base.extend<PageFixtures>({
  examplePage: async ({ page }, use) => {
    await use(new ExamplePage(page));
  },
});

export { expect };
```

Do not add unconditional `page.close()` or `context.close()` cleanup when Playwright already manages the fixture lifecycle. Follow the project's existing lifecycle and cleanup requirements.

---

# 11. API testing architecture

API tests must remain logically separate from browser Page Objects and UI fixtures.

Recommended sequence:

1. Analyze the API scenario.
2. Verify the base URL, endpoint, HTTP method, authentication, request, and response.
3. Inspect existing route constants.
4. Inspect existing schemas and validators.
5. Prepare or reuse test data and utilities.
6. Create or update the API test.
7. Execute and validate.
8. Diagnose actual failures and rerun.

Use Playwright's built-in `request` fixture or an existing `APIRequestContext` abstraction, depending on the repository.

# 12. API routes and endpoints

Use the repository's existing route organization. If routes are centralized, add new verified endpoints to that structure.

Before adding a route:

- Search for an existing equivalent.
- Verify the endpoint from user requirements, API documentation, or actual API behavior.
- Avoid duplicate route definitions.
- Use the project's existing naming and placeholder convention.
- Do not guess the base URL or endpoint.

Illustrative route pattern:

```ts
export const Routes = {
  GET_ALL_RESOURCES: '/resources',
  GET_RESOURCE_BY_ID: '/resources/{id}',
  CREATE_RESOURCE: '/resources',
  UPDATE_RESOURCE: '/resources/{id}',
  DELETE_RESOURCE: '/resources/{id}',
};
```

These are examples only, not real endpoints. Replace placeholders using the project's established approach:

```ts
const endpoint = Routes.GET_RESOURCE_BY_ID.replace('{id}', String(id));
```

Do not add example routes to a real project unless they match its actual API.

# 13. API request and response validation

Validate only behavior supported by the API contract or test requirement.

Depending on the scenario, validate:

- HTTP status code.
- Response headers.
- Response body.
- Required properties.
- Data types.
- Business rules.
- Error response structure.
- Authentication and authorization behavior.
- JSON schema.

Do not assume a status code, response shape, or business rule. Verify it first.

## JSON Schema

When schema validation is required:

- Inspect existing schemas before creating one.
- Base schemas on actual API documentation or verified responses.
- Reuse the project's existing validator, such as AJV, if present.
- Store schemas in the existing schema directory.
- Follow the repository's naming convention.
- Keep schema validation aligned with the actual contract.
- Do not add a schema dependency without user approval when it is not already available.

# 14. Test data and shared utilities

Common test-data approaches include:

- **Fixed data:** known, deterministic values for repeatable scenarios.
- **Dynamic data:** Faker-backed values when unique or variable data is required.
- **External data:** JSON, CSV, or Excel files read through an existing data-reader utility.
- **API payload builders:** reusable request payload builders where the project benefits from them.

### Per-ticket JSON test data (required baseline)

Store per-ticket test data as JSON at `testdata/<JIRA-KEY>.json`. The root object names its array with the Jira story key-number:

```json
{
  "SCRUM-4": [
    {
      "tcId": "TC-01",
      "dataIds": ["TD-01a"],
      "usernameEnv": "QA_ADMIN_USERNAME",
      "passwordEnv": "QA_ADMIN_PASSWORD"
    }
  ]
}
```

The values above are illustrative only; record environment-variable names or
references, never resolved secret values. Each array entry must identify its
reviewed test case (`tcId`) and contain the data or references mapped from that
test case's `TD-xx` data sets. Never store test data in `.ts` or `.spec.ts`
files and never create a `*.spec.ts` data file. Load the JSON through a
TypeScript JSON import (`resolveJsonModule`) unless the project already has a
data reader; create a utility data reader only when genuinely needed
(Section 15).

### Data-provider implementation

- Reuse the project's existing data-provider architecture or the baseline JSON
  loader described above; do not introduce a parallel abstraction.
- Map each reviewed test case's `tcId` and `TD-xx` data sets to its spec and
  preserve existing approved mappings.
- For `ENV` data, store only the environment-variable name/reference and
  resolve it at runtime from environment configuration (for example
  `process.env` or the project's existing config loader). Never copy resolved
  secret values into JSON, source code, logs, reports, or chat.
- Keep a clearly identified data-provider placeholder for `TEST DATA PENDING`
  test cases. Do not populate it with invented substitute values.
- The provider consumes the recorded per-test-case human decision; it must not
  approve or alter test-data statuses. Status approval belongs to
  `test-data-generator` under `test-data-governance`.

### Pending-data test behavior

- Generate a pending-data script only when the human selected
  **Proceed with automation - Test Data Pending** and
  `test-data-generator` recorded `TEST DATA PENDING` for that test case.
- Use a clearly identified data-provider placeholder and keep the test separate
  from executable tests using the project's existing convention or a factual
  `test.skip` / fixture guard with reason `TEST DATA PENDING`.
- Never invent values, never execute the affected test, and never report it as
  passed; its automation status remains `AUTOMATION BLOCKED - DATA REQUIRED`.
- Pending tests must still not break non-executing technical checks such as
  typechecking or test listing; eligible tests with confirmed data remain
  preparable.
- After the data is supplied, validated, and explicitly approved by
  `test-data-generator` and handed off, update only the affected data
  provider/script, revalidate the affected automation, and keep execution
  separately gated.

Before creating or modifying a helper:

- Inspect existing implementations.
- Reuse existing methods.
- Avoid duplicate data-generation logic.
- Keep generated data valid for the actual application/API contract.
- Make tests deterministic where possible.
- Avoid exposing secrets in data files or reports.

When the repository supplies per-test-case test data, use only the data mapped
to the test case being automated and only with its recorded approval status.
Never treat `DRAFT`, `AWAITING HUMAN APPROVAL`,
`UPDATED - Awaiting validation`, unapproved, or LLM-drafted data as confirmed.
If required data is missing or unapproved, stop the affected work and direct
the user to `test-data-generator`; follow the recorded per-test-case human
decision. Do not draft substitute test data in this enforceable workflow.

Use only dependencies already present unless a new dependency is necessary and approved.

# 15. General utility conventions

Do not create a `utils/` folder in the initial framework. Add utilities later only when a genuinely reusable helper is needed by multiple specs or components (for example a shared data reader or authentication helper); do not create speculative helpers or abstraction layers.

Utilities should be reusable and separated from test-specific orchestration.

Possible utility categories:

- Random/dynamic data generation.
- Fixed test-data helpers.
- JSON/CSV/Excel readers.
- API request helpers.
- Schema validation helpers.
- Authentication helpers, when appropriate.
- Reporting helpers.

Rules:

- Use the project's existing dependencies.
- Do not add dependencies without a clear need and approval.
- Preserve existing public interfaces unless a change is required.
- Keep methods focused and reusable.
- Avoid abstraction for its own sake.
- Do not duplicate functionality already available in Playwright or the framework.

# 16. Environment configuration and secrets

Environment-specific values should follow the project's established configuration approach. Common examples include:

```text
# Web
WEB_APP_URL

# API
API_BASE_URL
API_KEY
API_TOKEN

# Application authentication, if required
ADMIN_USERNAME
ADMIN_PASSWORD
```

These are examples, not mandatory variable names. Use the names actually defined by the repository and environment.

Rules:

- Inspect `.env`, `.env.example`, and `playwright.config.ts` before changing configuration.
- Reuse existing variable names.
- Do not create duplicate configuration sources.
- Never hard-code secrets in tests, routes, schemas, utilities, or committed files.
- Never print or log secrets; do not expose `.env` contents when inspecting configuration; inspect variable names or redact values.
- Under `test-data-governance`, `playwright-automation-engineer` is the sole
  owner of `.env` and `.env.example` creation/maintenance:
  - if `.env` is missing, create it at the automation project root with only
    keys required by the actual application and framework, leaving secret
    values empty; never invent credentials;
  - if `.env` exists, preserve every existing value, add only missing required
    keys as empty values, and never overwrite populated values;
  - maintain `.env.example` with placeholders only;
  - ensure `.env` and environment-specific secret files are ignored by
    `.gitignore` while preserving existing rules;
  - never populate secret values; the human populates actual values locally;
  - `test-data-generator` is read-only for `.env` and must never create or
    modify it.
- Never claim an environment variable is configured merely because its name is
  known; validate required keys and the non-production environment before
  requesting execution approval.

# 17. API test conventions

Follow the repository's API test conventions. Common practices include:

- Import `test` and `expect` from `@playwright/test` unless the project provides an API-specific fixture module.
- Use the built-in `request` fixture or existing API context.
- Group related tests with `test.describe()`.
- Keep base URL and configuration centralized.
- Prefer centralized route constants where the project uses them.
- Keep payload creation in existing data helpers where appropriate.
- Validate status and response content.
- Use clear test names that identify the HTTP method and behavior.
- Keep tests independent unless a workflow explicitly requires sequencing.
- Avoid shared mutable state between parallel tests.
- Clean up resources created by a test through the API when the test contract and environment permit it.

Illustrative pattern:

```ts
import { test, expect } from '@playwright/test';

test('GET - returns the requested resource', async ({ request }) => {
  const response = await request.get('/verified-resource-endpoint');

  expect(response.status()).toBe(200);

  const body = await response.json();
  expect(body).toBeTruthy();
});
```

The endpoint and expected status above are illustrative. Verify the actual contract before using them.

For create/update/delete workflows, capture identifiers from actual responses and clean up created resources when appropriate. Do not assume that delete returns a particular status or response body.

# 18. Combined Web + API test separation

Keep the layers distinct:

```text
Web UI
  → Page Objects
  → Custom UI fixtures (if used)
  → Web tests

API
  → Routes
  → Request/context helpers
  → Schemas (when required)
  → Test data
  → API tests

Combined scenario
  → Orchestrates Web and API steps
  → Keeps each layer's implementation in its own abstraction
```

For combined scenarios:

- Identify which action belongs to the UI and which verification belongs to the API.
- Share scenario data deliberately.
- Avoid duplicating authentication or setup.
- Keep UI locators out of API utilities.
- Keep API request logic out of Page Objects.
- Do not introduce database steps or database verification.

# 19. TypeScript rules

All generated code must respect the repository's `tsconfig.json`.

- Use appropriate types.
- Avoid unnecessary `any`.
- Reuse existing interfaces and types.
- Avoid duplicate type definitions.
- Follow existing naming conventions.
- Keep code readable and maintainable.
- Avoid unnecessary complexity.
- Do not modify `tsconfig.json` unless required by the requested work.
- Do not silence TypeScript errors with unsafe casts merely to force compilation.

# 20. Playwright rules

Prefer:

- Playwright built-in locators.
- Auto-waiting.
- Web-first assertions.
- Playwright-managed fixtures.
- Custom fixtures injected into specs instead of direct Page Object instantiation.
- Playwright hooks (`test.beforeEach` / `test.afterEach`, `beforeAll` / `afterAll`) for shared setup and teardown that genuinely belongs to the spec or worker.
- Page Objects where useful.
- `APIRequestContext` or the built-in `request` fixture for API testing.
- Existing Playwright configuration.
- Trace, screenshot, and video capture when configured and useful.
- `test.step()` for readable phases, `testInfo.attach()` for useful sanitized evidence, and verified annotations when they improve diagnostics or traceability.
- Selective `expect.soft` assertions for independent checks; keep decisive assertions hard.

Avoid:

- Unnecessary XPath or brittle CSS selectors.
- Arbitrary hard-coded waits.
- Duplicate browser/page/context creation.
- Direct low-level browser management when Playwright fixtures already provide it.
- Empty or decorative hooks, or duplicating setup in each test when a hook is appropriate.
- Duplicated authentication logic.
- Duplicated utility functions.
- Tests that depend on execution order without a clear reason.
- Unnecessary changes to global configuration.

### Scalability, isolation, and resource efficiency

Design the framework to handle a growing number of test cases without unnecessarily increasing execution time:

- **Parallel execution:** keep specs compatible with parallel Playwright workers; avoid tests that require serial execution unless a documented business workflow genuinely requires it.
- **Worker isolation:** isolate browser contexts, storage state, and mutable state per worker; scope shared authentication/setup to a worker only when it is safe and deterministic.
- **Test independence:** each test creates its own preconditions and data and does not depend on execution order or leftover state; use unique data per test/worker where the scenario requires it and clean up resources the test/fixture owns.
- **Efficient setup and teardown:** reuse Playwright-managed fixtures, avoid repeated logins/navigation, avoid arbitrary waits, and avoid unconditional manual `close()` cleanup when Playwright already manages the lifecycle.
- **Resource usage:** run the narrowest relevant tests during development instead of the full suite, keep trace/screenshot/video settings aligned with the project configuration, and avoid redundant browser/context creation and unnecessary artifacts.
- **Maintainability and reuse:** inspect and extend existing Page Objects, fixtures, routes, schemas, utilities, and data helpers before creating new ones; keep test selection tags and scripts consistent with the project's conventions.

# 21. File creation rules

Before creating a file, determine:

1. Does it already exist?
2. Does equivalent functionality already exist?
3. Is a new file necessary?
4. What folder and naming convention should be used?
5. Which files depend on it?
6. Does it introduce duplication or conflicts?
7. Is the required dependency already installed?

Create only files that are required by the task.

# 22. File modification rules

When modifying an existing file:

- Preserve unrelated working functionality.
- Make the smallest necessary change.
- Do not rewrite unrelated code.
- Follow existing naming conventions.
- Do not introduce unrelated refactoring.
- Do not remove functionality unless explicitly requested or required.
- Inspect dependent files after changing shared code.
- Review the diff before completion.

# 23. Test organization, tagging, and execution

Tags and scripts are project-specific. Inspect `playwright.config.ts` and `package.json` before using or changing them.

Common tags may include:

| Tag | Typical purpose |
|---|---|
| `@smoke` | Critical smoke coverage |
| `@sanity` | Focused sanity coverage |
| `@regression` | Broader regression coverage |
| `@datadriven` | Data-driven tests |
| `@end-to-end` | Multi-step user journeys |
| `@api` | API test categorization |
| `@web` | Web UI test categorization |

These are examples only. Preserve the project's current tag vocabulary and execution scripts. Do not add a tag or change default `grep` behavior without a reason.

# 24. Dependency order

Create or update dependencies before the components that consume them.

## Web

```text
Scenario analysis
      ↓
Application inspection
      ↓
Base Page (pages/BasePage.ts)
      ↓
Page Objects (extend Base Page)
      ↓
Custom fixtures (fixtures/pageFixtures.ts)
      ↓
JSON test data (testdata/<JIRA-KEY>.json); utilities only if genuinely needed
      ↓
Web tests (fixture injection + hooks)
      ↓
Execution and validation
```

## API

```text
Scenario analysis
      ↓
Endpoint/request/response verification
      ↓
Routes (if centralized)
      ↓
Schemas (if required)
      ↓
JSON test data (testdata/<JIRA-KEY>.json); utilities only if genuinely needed
      ↓
API tests
      ↓
Execution and validation
```

## Combined Web + API

```text
Scenario and layer analysis
      ↓
Prepare Web dependencies
      ↓
Prepare API dependencies
      ↓
Prepare shared scenario data
      ↓
Implement the orchestrating test
      ↓
Execute and validate
```

Do not jump directly from a scenario to creating a test file when required framework dependencies are missing.

# 25. AI-assisted implementation workflow

For each user request:

1. Read the user's requirement or test prompt.
2. Identify whether it targets Web UI, API, or both.
3. Inspect the repository and relevant files.
4. Identify reusable pages, fixtures, routes, schemas, utilities, test data, and configuration.
5. Inspect the application or API using available tools.
6. List the exact files that need to be created or modified.
7. Explain the proposed implementation briefly.
8. Implement foundational components first.
9. Implement dependent components next.
10. Create or update tests only after dependencies are ready.
11. Run relevant non-executing checks; execute tests only after explicit human execution approval per `test-data-governance` and the agent workflow.
12. Diagnose actual failures.
13. Apply targeted fixes.
14. Rerun affected checks.
15. Review the final changes and report the outcome.

If a required tool, environment, credential, application, or API is unavailable, state the limitation and continue only with the work that can be safely completed.

# 26. Validation before completion

Verify the applicable items:

- Required files exist in the correct locations.
- `pages/BasePage.ts` exists and every Page Object extends `BasePage`.
- `fixtures/pageFixtures.ts` (or the project's custom fixture entry point) exports `test` and `expect`, registers the Page Object fixtures, and every spec imports from it and injects fixtures instead of instantiating Page Objects directly.
- Playwright hooks (`test.beforeEach` / `test.afterEach`, etc.) are used where the spec has shared setup/teardown.
- Spec files live at `tests/web/<JIRA-KEY>/<JIRA-KEY>_tcNN.spec.ts` or `tests/api/<JIRA-KEY>/<JIRA-KEY>_tcNN.spec.ts`.
- Test data lives at `testdata/<JIRA-KEY>.json` with the Jira story key-number as the root array name; no test data is stored in `.ts` or `.spec.ts` files.
- No `utils/` folder was created unless a genuinely reusable helper is required.
- No unnecessary duplicate files were created.
- Imports and paths are correct.
- TypeScript types are correct.
- Page Objects are wired to fixtures where applicable.
- API routes match verified endpoints.
- Schemas match the actual API contract when schema validation is used.
- Test data matches the scenario.
- Environment variables are referenced correctly.
- No secrets are hard-coded or exposed.
- No unintended configuration changes were introduced.
- No unrelated files were modified.
- No accidental `test.only`, debug code, or unexplained skipped tests remain; pending-data tests use factual `TEST DATA PENDING` guards and are never presented as executable or passed.
- TypeScript compilation succeeds when the project supports it.
- Pre-execution validation in `test-data-governance` passes for the approved execution scope.
- Playwright tests are executed only after explicit `YES - Execute Playwright tests` approval; approved tests execute successfully when the environment permits and actual results are reported truthfully.

Possible non-executing checks before execution approval, only when supported by the repository:

```bash
npx tsc --noEmit
npx playwright test --list
```

Inspect `package.json` for project-specific scripts before choosing commands. Run `npx playwright test <path-to-spec>` (or a focused suite command) only after explicit execution approval per `test-data-governance` and the agent workflow. Do not run a full suite unnecessarily when a focused test is sufficient.

# 27. Iterative failure diagnosis

When a test fails:

1. **Diagnose:** Read the error, stack trace, trace, screenshot, and relevant logs.
2. **Classify:** Determine whether the failure is caused by the application, locator, test data, Page Object, fixture, API contract, authentication, configuration, dependency, or environment.
3. **Reproduce:** Rerun the narrowest relevant test when appropriate.
4. **Remediate:** Fix the identified root cause only.
5. **Revalidate:** Run the affected test again.
6. **Review:** Check for regressions and unintended file changes.

Do not loop indefinitely. If the issue depends on unavailable infrastructure, permissions, test data, or an application defect, stop and report the blocker with evidence.

# 28. Strict do-not rules

- Do not invent implementation details.
- Do not automate test cases that are not `Status: REVIEWED` in the repository's generated test-case report.
- Do not treat `DRAFT`, `AWAITING HUMAN APPROVAL`, `UPDATED - Awaiting validation`, unapproved, or LLM-drafted test data as confirmed, and do not silently invent missing test data.
- Do not independently approve, overwrite, or alter test data or test-data statuses; do not edit the test-data report owned by `test-data-generator`.
- Do not create or modify `.env` from the test-data side; only `playwright-automation-engineer` owns `.env`/`.env.example` key setup under `test-data-governance`, and the human populates secret values locally.
- Do not execute Playwright tests without explicit `YES - Execute Playwright tests` approval for that execution request; script generation, `.env` creation, credential confirmation, and test-data approval are not execution approval.
- Do not execute tests marked `TEST DATA PENDING` and do not report a generated-only, skipped, blocked, or unexecuted test as passed or executed.
- Do not invent MCP server endpoints, credentials, or tool scopes.
- Do not claim live inspection or execution that did not occur.
- Do not create database-related files, configuration, code, tests, or documentation.
- Do not use unstable selectors when a reliable locator is available.
- Do not use arbitrary sleep timers as a substitute for correct synchronization.
- Do not put test orchestration inside Page Objects.
- Do not mix UI and API implementation responsibilities.
- Do not store test data in `.ts` or `.spec.ts` files or create a `*.spec.ts` data file.
- Do not instantiate Page Objects directly in specs where custom fixtures are required by the baseline.
- Do not create a `utils/` folder in the initial framework or speculative utility helpers.
- Do not add dependencies without a clear need and user approval.
- Do not expose secrets.
- Do not modify the application under test to make a test pass.
- Do not deliver an incomplete implementation as complete.
- Do not claim 100% pass rate or zero flakiness without sufficient execution evidence.

# 29. Definition of done

A task is complete when all applicable conditions are met:

- The requested implementation is present.
- Existing framework conventions are followed.
- Required dependencies and fixtures are correctly connected.
- Locators and endpoints are grounded in evidence.
- Tests contain meaningful assertions.
- Technical checks have been run where possible; tests were executed only after explicit execution approval, and actual results and limitations are reported truthfully.
- No unrelated or accidental changes remain.
- The user receives a concise summary of created/modified files and commands/results.

A test passing once does not prove it is permanently free of flakiness. Report repeatability only when it has actually been checked.

# 30. Quick reference

| User asks for | Main workflow |
|---|---|
| New Web UI test | Sections 3.5, 6–10, 23–27 |
| New framework baseline | Section 3.5 and Sections 24, 26 |
| New Page Object | Sections 3.5, 7, and 9 |
| Fixture update | Section 10 |
| JSON test data | Section 14 |
| Dynamic or data-driven test | Section 14 |
| New API test | Sections 11–13 and 17 |
| New API route | Section 12 |
| JSON Schema validation | Section 13 |
| Combined UI + API journey | Section 18 |
| Framework analysis | Sections 3, 4, 21, and 22 |
| Debug failing test | Sections 26 and 27 |
| Validate implementation | Section 26 and 29 |

---

## Final instruction

Use this skill as the reusable technical standard for Playwright + TypeScript Web UI and REST API automation. The user's repository, requirements, verified application behavior, and API contract determine the actual implementation details.

Keep Web UI and API architecture separate but allow them to work together in combined scenarios. Database automation is explicitly excluded. Never invent missing details; identify what must be supplied or verified.
