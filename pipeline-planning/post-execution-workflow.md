# 13. Post-Execution Workflow — RCA, Defect Management, Retesting, and JIRA Closure

The STLC workflow must continue after Playwright test execution.

The final objective is not simply to execute tests. It is to complete the testing lifecycle, communicate results in JIRA, manage application defects, verify fixes, and close the original JIRA Story only when all completion conditions are satisfied.

## 13.1 Required final workflow

Implement the following workflow:

`Test Execution → Result Analysis → RCA (if failures) → Defect Creation (if business issue) → Defect Fix → Retesting → JIRA Updates → Story Done`

The workflow must support both successful and unsuccessful execution paths.

## 13.2 Scenario A — All automated tests pass

When all eligible tests have executed successfully:

1. Collect the actual Playwright execution results.
2. Verify that all required Reviewed test cases were executed.
3. Verify that no required test remains pending, blocked, skipped, or unexecuted.
4. Generate a final execution summary.
5. Include:
   - JIRA Story key.
   - Total Reviewed test cases.
   - Total executed tests.
   - Passed tests.
   - Failed tests.
   - Skipped tests.
   - Blocked tests.
   - Pending-data tests.
   - Execution environment.
   - Execution timestamp.
   - Relevant Playwright report or artifact reference.
   - Final testing status.
6. Post the final execution summary as a comment on the original JIRA Story.
7. Verify that the comment was successfully posted.
8. If all Story completion conditions are satisfied, transition the Story to `Done`, subject to the configured JIRA workflow and authorized transition.

Do not mark the Story Done if required tests remain unexecuted, blocked, pending, or unresolved.

## 13.3 Scenario B — One or more tests fail

If one or more tests fail:

1. Collect failure details from Playwright reports, logs, traces, screenshots, and relevant test execution evidence.
2. Identify the failed test-case IDs.
3. Invoke the RCA Agent.
4. Do not automatically create a JIRA defect immediately after a test failure.
5. Wait for RCA classification and findings.

The RCA Agent must investigate each failure and classify its likely root cause.

### RCA classification

Use these categories:

- `BUSINESS / APPLICATION DEFECT`
- `AUTOMATION DEFECT`
- `TEST DATA ISSUE`
- `ENVIRONMENT ISSUE`
- `INFRASTRUCTURE ISSUE`
- `REQUIREMENT / TEST EXPECTATION ISSUE`
- `INCONCLUSIVE - FURTHER INVESTIGATION REQUIRED`

The RCA Agent must provide:

- JIRA Story key.
- Failed test-case ID.
- Test scenario.
- Expected result.
- Actual result.
- Failure evidence.
- Root-cause analysis.
- Failure category.
- Recommended corrective action.
- Responsible area or owner, where known.
- Whether a JIRA Bug should be created.

Never classify a failure as a business defect without supporting evidence.

If the RCA is inconclusive, request further investigation instead of inventing a root cause.

## 13.4 Scenario C — RCA identifies a business/application defect

When the RCA Agent confirms a genuine business/application defect:

1. Prepare a JIRA Bug using the available evidence.
2. Include:
   - Clear defect summary.
   - Detailed description.
   - Original JIRA Story key.
   - Failed test-case IDs.
   - Preconditions.
   - Reproduction steps.
   - Expected result.
   - Actual result.
   - Environment.
   - Relevant screenshots, traces, logs, and execution evidence.
   - RCA findings.
3. Create the Bug in JIRA using the available authorized JIRA integration.
4. Link the Bug to the original JIRA Story using the relationship supported by the project's JIRA configuration.
5. Record the Bug key and link in the automation report and relevant execution summary.
6. Add a comment to the original Story identifying the defect and its current status.
7. Keep the Story open while the defect is unresolved.

Do not create duplicate defects for the same underlying root cause. Check for existing related defects before creating a new one.

If the JIRA integration or permissions do not support an operation, report the limitation and provide the prepared content instead.

For JIRA write operations, follow the user's authorization and the project's approval policy. Do not claim that a defect or comment was created until JIRA confirms success.

## 13.5 Scenario D — RCA identifies a non-business issue

If RCA identifies an issue that is not a business/application defect, route it to the responsible area.

Examples:

| RCA category | Required action |
|---|---|
| AUTOMATION DEFECT | Playwright Automation Engineer corrects the automation implementation |
| TEST DATA ISSUE | Test Data Generator resolves the affected dataset with required human approval |
| ENVIRONMENT ISSUE | Resolve environment configuration or availability |
| INFRASTRUCTURE ISSUE | Resolve the infrastructure problem |
| REQUIREMENT / TEST EXPECTATION ISSUE | Route back to the appropriate requirement or test-case review process |
| INCONCLUSIVE | Gather additional evidence and investigate |

Do not create a business Bug for an automation, data, or infrastructure issue unless investigation establishes that an actual application defect exists.

After corrective action:

1. Revalidate the affected test.
2. Obtain the required execution approval.
3. Rerun the affected tests.
4. Run relevant regression tests.
5. Record actual results.

## 13.6 Scenario E — Defect fixed by development

When development reports that a previously created JIRA Bug has been fixed:

1. Identify the original JIRA Bug and linked Story.
2. Read the existing RCA findings and failed test-case IDs.
3. Identify the affected automation scripts.
4. Verify that the test data and environment remain valid.
5. Revalidate the automation if necessary.
6. Request explicit human execution approval before rerunning tests.
7. Rerun the previously failed test cases.
8. Run the relevant regression tests.
9. Capture actual Playwright results and evidence.

Do not assume that a development status change means the defect is fixed.

The test must pass through actual verification.

## 13.7 Scenario F — Retesting passes

When the fixed defect passes retesting:

1. Collect the retest results.
2. Record the original failed test-case ID.
3. Record the new execution result.
4. Record the retest timestamp and environment.
5. Record the relevant evidence or Playwright report reference.
6. Update the corresponding JIRA Bug with:
   - Retest result.
   - Passed test-case IDs.
   - Execution evidence.
   - Retest environment.
   - Verification summary.
7. Add or update the relevant comment on the original JIRA Story.
8. Verify that all required Story acceptance tests and regression tests have passed.
9. Verify that every linked business defect has been retested successfully and has the appropriate resolved status.

Do not automatically close a Bug merely because a retest passed. Follow the configured JIRA workflow and required defect-resolution process.

## 13.8 Final JIRA Story closure

Transition the original JIRA Story to `Done` only when all of the following conditions are satisfied:

- All required Reviewed test cases have been accounted for.
- All required automated tests have passed.
- No required test remains pending or blocked.
- No unresolved business defect remains.
- All linked fixed defects have been successfully retested.
- Required regression testing has passed.
- The final execution summary has been posted to the original Story.
- Relevant defect comments and retest results have been recorded.
- The JIRA workflow permits the `Done` transition.

Before transitioning the Story, verify its current status and available transitions.

Use the configured JIRA transition rather than assuming a transition ID or status name.

If any completion condition is missing, keep the Story open and report exactly what remains.

## 13.9 Multiple defects and multiple failed tests

Support multiple failed test cases and multiple defects within one Story.

- Group failures by confirmed common root cause.
- Avoid duplicate Bug creation for the same root cause.
- Maintain a mapping between Story, Bug, test-case IDs, and execution results.
- Track each defect independently.
- Retest each affected test case after its corresponding fix.
- Do not close the Story until every required test and linked defect satisfies the completion conditions.

A passing retest for one defect must not be treated as resolution of another defect.

## 13.10 JIRA integration and agent responsibilities

Inspect the available JIRA integration and existing JIRA-related agents before implementation.

Determine whether the repository already has agents or skills for:

- JIRA Story comments.
- JIRA Bug creation.
- JIRA issue linking.
- JIRA status transitions.
- JIRA issue updates.

Reuse existing integrations and agents wherever possible.

Do not invent connector names, tool names, JIRA transition IDs, issue types, or link relationship names.

If a dedicated RCA Agent already exists, inspect and reuse it.

If an RCA Agent does not exist, create a dedicated reusable RCA Agent under `.github/agents/` following the existing repository conventions.

The RCA Agent must be responsible for investigation and classification, not for independently deciding to execute tests or close the Story.

Define clear ownership:

| Responsibility | Owner |
|---|---|
| Playwright execution and failure evidence | Playwright Automation Engineer |
| Root-cause investigation and classification | RCA Agent |
| Automation corrections | Playwright Automation Engineer |
| Test-data corrections | Test Data Generator |
| JIRA Bug preparation and creation | Authorized JIRA workflow agent/integration |
| Retest execution | Playwright Automation Engineer |
| Final JIRA execution summary | Authorized JIRA workflow agent/integration |
| Final Story transition | Authorized JIRA workflow agent/integration, subject to completion conditions |

The Playwright Automation Engineer must hand off failure evidence to the RCA Agent.

The RCA Agent must hand off confirmed business defects to the JIRA defect workflow.

The Playwright Automation Engineer must hand off successful retest evidence for JIRA updates.

## 13.11 Final reporting and audit trail

Maintain an auditable record for the complete Story lifecycle.

The automation report must preserve:

- Original execution results.
- Failed test-case IDs.
- RCA classification.
- RCA findings.
- Related Bug keys.
- Bug-to-Story links.
- Corrective-action status.
- Retest results.
- Regression results.
- Final JIRA comment status.
- Final Story transition status.

Never overwrite original failed execution results with later passing results.

Maintain separate initial execution and retest records so the complete history remains available.

Use actual JIRA responses and Playwright results. Never fabricate a successful comment, defect, link, retest, or Story transition.

## 13.12 Final completion rule

The complete STLC lifecycle is finished only when:

1. Required test cases have been reviewed and automated.
2. Required test data and environment are validated.
3. Execution has received explicit human approval.
4. All required tests pass.
5. Failures, if any, have been investigated through RCA.
6. Genuine business defects have been tracked and successfully retested.
7. JIRA contains the final execution and retest results.
8. The original Story has been transitioned to `Done` through its valid workflow.

If any condition is not satisfied, report the remaining work and do not falsely declare the Story complete.
