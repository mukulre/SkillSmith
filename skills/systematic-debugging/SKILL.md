---
name: systematic-debugging
description: Use when a bug, error, exception, crash, stack trace, failing test, or unexpected or wrong behavior appears, before proposing or applying any fix
---

# Systematic Debugging

Guessing at fixes wastes time and hides the real cause. Find the cause first, then fix it once.

## Process
1. **Reproduce.** Write down the exact command, input, and environment that triggers the problem. If you cannot reproduce it, say so and gather more data instead of guessing.
2. **Read the evidence.** Read the full error message and stack trace. Note the first failing frame in the project's own code, not the last line.
3. **Narrow the scope.** Bisect: which commit, input, or function boundary first shows the wrong value? Add temporary logging or assertions at boundaries.
4. **Form one hypothesis.** State it in a sentence: "X is null here because Y runs before Z." Test it with the smallest possible change. Change one thing at a time.
5. **Fix the root cause.** Do not patch the symptom (for example, a null check that hides an ordering bug).
6. **Lock it in.** Add a test that fails without the fix and passes with it.
7. **Verify.** Run the full test suite, then remove temporary logging.

## Red flags
- "Let me just try this" with no hypothesis.
- Changing several things at once.
- A fix you cannot explain.
- Skipping the regression test because the fix looks obvious.

## Report back
Summarize: symptom, root cause, fix, and the test that now guards it.
