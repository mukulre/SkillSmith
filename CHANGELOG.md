# Changelog

## v0.2.0 (2026-12-01)

### Added
- `skillsmith test` command: lints skill descriptions (vague wording, missing "when", placeholders, overlap between skills) and checks example prompts from `evals/<skill>.json`. Exits with code 1 on failure; `--strict` also fails on warnings.
- `evals/` folder with example prompts for the five bundled skills.
- CI step that runs `skillsmith test` on every push and pull request.
- Unit tests for the matcher, linter, and the command's exit codes.

### Changed
- `systematic-debugging` description now includes "error", "exception", "stack trace" and "wrong behavior", words users actually type. The new test command found the old wording was too narrow.

### Notes
- `skillsmith test` is a deterministic word-matching heuristic. It does not run an agent.

## v0.1.0

### Added
- Initial skills: systematic-debugging, code-review, test-first, release-notes, writing-skills.
- `skillsmith` CLI: validate, new, list, install, build-index.
- Claude Code plugin and marketplace manifests.
- Docs site with search, deployed to GitHub Pages.
- CI (Node 18, 20, 22), docs deploy, and release workflows.