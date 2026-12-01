---
name: test-first
description: Use when implementing, building, or adding a feature or fixing a bug, before writing the implementation code
---

# Test First

Write the test before the code so you know exactly what "done" means.

## Cycle
1. **Red.** Write one small test describing the next behavior. Run it and watch it fail for the right reason. A test that never failed proves nothing.
2. **Green.** Write the simplest code that makes the test pass. Resist adding anything the test does not demand.
3. **Refactor.** With tests green, clean up names, duplication, and structure. Run the tests after every change.
4. Repeat with the next behavior.

## Rules
- One behavior per test, with a name that reads like a sentence.
- Test behavior through the public interface, not private details.
- Cover the boundary cases: empty, one, many, maximum, invalid.
- Do not weaken or delete a failing test to make it pass. Fix the code or explain why the requirement changed.
- Keep tests fast and independent. No test should rely on another test's side effects.

## Before finishing
- [x] Every new behavior has a test that failed first.
- [x] The full suite passes.
- [x] No test is skipped without a written reason.
