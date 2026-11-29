---
name: code-review
description: Use when reviewing a diff, pull request, or your own finished changes before declaring work complete
---

# Code Review

Review for what matters, in this order. Stop and report as soon as a blocker is found.

## Review order
1. **Correctness.** Does it do what the task asked? Walk through the main path and at least two edge cases (empty input, large input, failure of a dependency).
2. **Safety.** Look for injection, unvalidated input, secrets in code or logs, missing auth checks, and unsafe file or shell operations.
3. **Tests.** Are new behaviors covered? Would the tests fail if the code were wrong? Are error paths tested?
4. **Design.** Is the change in the right place? Is there duplication, hidden coupling, or an abstraction with only one user?
5. **Readability.** Clear names, small functions, comments that explain why rather than what.
6. **Scope.** Flag unrelated changes. Each pull request should do one thing.

## How to write feedback
- Label every comment: **blocker**, **suggestion**, or **nit**.
- Point at the exact line and explain the consequence, not just the preference.
- Offer a concrete alternative when you flag a problem.
- Say what is good. Reviews that only list faults get ignored.

## Output format
- Verdict: approve, approve with suggestions, or request changes.
- Blockers (if any), then suggestions, then nits.
- One-sentence summary of the risk left after the review.
