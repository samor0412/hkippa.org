# Development Rules

## Test-Driven Development (TDD)

Follow strict **Red -> Green -> Refactor** for every feature, behavior change, or bug fix:

1. **Red:** Write failing automated tests that reproduce the bug or specify the new behavior before writing implementation code, and run them to confirm they fail for the expected reason.
2. **Green:** Implement the minimal production change needed for all tests to pass.
3. **Refactor:** Clean up duplication or naming while keeping every test passing.

Always run the full verification suite before completing a task:
- In `hkippa-application-inquiry`: `npm test`, `npx tsc --noEmit`, and `npm run lint`.
- For Python skill scripts (`.agents/skills/`): run automated unit tests plus `python3 -m py_compile`.
