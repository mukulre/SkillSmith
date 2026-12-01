# Contributing to SkillSmith

Thanks for helping. The easiest contribution is a new skill.

## Setup

You need Node 18 or newer. There are no dependencies to install.

```bash
git clone https://github.com/mukulre/skillsmith.git
cd skillsmith
npm run check
```

## Add a skill

1. Create it: `node bin/skillsmith.js new my-skill-name`
2. Edit `skills/my-skill-name/SKILL.md`.
3. Add `evals/my-skill-name.json` with at least three prompts that should trigger the skill and three that should not (see the README section "Test your skills").
4. Run `npm run check` and `node bin/skillsmith.js test`. Fix every error and, where you can, every warning.
5. Try the skill on a real task with an agent. Improve it based on what happened.
6. Open a pull request using the template.

### What makes a skill good

- **One job.** If the description needs "and", split it.
- **A trigger, not a summary.** The `description` starts with "Use when" and names the situation.
- **Short and structured.** Numbered steps, a checklist, a named list of failure modes.
- **Tested.** Include example prompts in `evals/`, and say in the pull request how you tried the skill on a real task. Write prompts the way real users type them, not copies of your description.

## Change the CLI or docs site

- Keep the CLI dependency-free. If you need a library, open an issue first.
- Add or update tests in `test/` for any behavior change.
- `skillsmith test` is a heuristic. Improvements that make it catch real problems are welcome, but do not tune prompts only to make a skill pass.
- Docs site files live in `docs/`. Keep it static and accessible (keyboard, contrast, reduced motion).

## Pull request rules

- One change per pull request.
- CI must pass.
- Use clear commit messages, for example `Add api-design skill` or `Fix install --only parsing`.

## Releasing (maintainers)

1. Update the version in `package.json` and `.claude-plugin/plugin.json`.
2. Add the changes to `CHANGELOG.md`.
3. Commit, then `git tag vX.Y.Z && git push --tags`. The release workflow does the rest.