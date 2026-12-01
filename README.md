<div align="center">
# 🔨 SkillSmith
 
**Build, validate, and share skills for AI coding agents.**
A curated skills library plus a zero-dependency CLI.
 
[![CI](https://github.com/mukulre/skillsmith/actions/workflows/ci.yml/badge.svg)](https://github.com/mukulre/skillsmith/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)
 
[**Browse skills**](https://mukulre.github.io/skillsmith/) · [Report a bug](https://github.com/mukulre/skillsmith/issues/new/choose) · [Request a skill](https://github.com/mukulre/skillsmith/issues/new/choose)
 
</div>
---
 
## What is this?
 
A **skill** is a short, structured `SKILL.md` that tells an AI coding agent how to do one job well, such as debugging, reviewing code, or writing release notes. Agents load a skill when its description matches the task.
 
SkillSmith gives you three things:
 
1. **A skills library.** Ready-to-use skills you can install today.
2. **A CLI.** Create, validate, test, list, and install skills.
3. **A docs site.** A searchable directory, published automatically to GitHub Pages.
Everything is plain Markdown and plain JavaScript. There are no runtime dependencies.
 
## Install
 
### Option A: Claude Code plugin
 
```
/plugin marketplace add mukulre/skillsmith
/plugin install skillsmith@skillsmith-marketplace
```
 
### Option B: CLI (copies skills into `~/.claude/skills`)
 
```bash
npx github:mukulre/skillsmith install
```
 
Install only some skills:
 
```bash
npx github:mukulre/skillsmith install --only systematic-debugging,code-review
```
 
### Option C: Any other agent
 
Copy the folders from [`skills/`](skills) into wherever your agent reads skills, or let the CLI do it:
 
```bash
npx github:mukulre/skillsmith install --dir /path/to/skills
```
 
## Included skills
 
| Skill | Use it when |
|-------|-------------|
| [`systematic-debugging`](skills/systematic-debugging/SKILL.md) | A bug or failing test appears, before any fix |
| [`code-review`](skills/code-review/SKILL.md) | Reviewing a diff or your own finished work |
| [`test-first`](skills/test-first/SKILL.md) | Implementing a feature or fixing a bug |
| [`release-notes`](skills/release-notes/SKILL.md) | Preparing a release or changelog |
| [`writing-skills`](skills/writing-skills/SKILL.md) | Creating or editing a skill |
 
## CLI reference
 
```
skillsmith validate [dir]            Check every skill (default: ./skills)
skillsmith test [dir] [options]      Check descriptions and example prompts (heuristic)
skillsmith new <name> [--dir d]      Create a skill from a template
skillsmith list [dir]                List skills and descriptions
skillsmith install [options]         Copy skills into an agent's skills folder
skillsmith build-index [dir] -o f    Write the JSON index used by the docs site
```
 
`install` options: `--target claude|claude-project`, `--dir <path>`, `--only a,b`, `--force`.
 
`test` options: `--evals <dir>` (default `./evals`), `--strict` (treat warnings as failures).
 
`validate` and `test` exit with code 1 on failure, so you can use them in your own CI.
 
## Test your skills
 
`validate` checks that a skill is well-formed. `test` checks that its description is likely to get the skill picked at the right time, which is where skills most often fail quietly.
 
**1. Description lint.** For every skill it warns about vague words ("various", "things", "helps"), a description that never says when to use the skill, too few specific words, a leftover `<...>` template placeholder, and two skills with near-identical descriptions that an agent could confuse.
 
**2. Example prompts.** Add `evals/<skill-name>.json` listing prompts that should and should not select the skill:
 
```json
{
  "should_trigger": [
    "My unit test is failing and I have no idea why",
    "The app crashes on startup with a stack trace"
  ],
  "should_not_trigger": [
    "Write the changelog for version 2.0"
  ]
}
```
 
Then run:
 
```bash
npx github:mukulre/SkillSmith test
```
 
Each prompt is scored against every skill's name and description. A `should_trigger` prompt passes when its skill ranks first, and a `should_not_trigger` prompt passes when it does not.
 
**What this is, and is not.** It is a deterministic word-matching heuristic (TF-IDF similarity). It needs no API key and no agent, so it runs fast in CI. It does not run a real agent and cannot understand meaning, so treat it as a smoke test that catches vague, narrow, or overlapping descriptions. A skill that passes can still behave badly in practice, so keep trying skills on real tasks.
 
## Write your own skill
 
```bash
git clone https://github.com/mukulre/skillsmith.git
cd skillsmith
node bin/skillsmith.js new api-design   # scaffolds skills/api-design/SKILL.md
# edit the file, then:
npm run check                           # validate + tests
node bin/skillsmith.js test             # description lint + example prompts
```
 
A good skill has a `description` that starts with "Use when", a short numbered process, and a checklist. Add an `evals/api-design.json` with a few example prompts so CI can check it. See [`writing-skills`](skills/writing-skills/SKILL.md).
 
## How the pipeline works
 
| Workflow | Trigger | What it does |
|----------|---------|--------------|
| `ci.yml` | Every push and pull request | Validates skills, checks descriptions and example prompts, runs tests on Node 18, 20 and 22, smoke-tests the CLI, checks manifests |
| `deploy.yml` | Push to `main` | Validates, regenerates `docs/skills.json`, publishes `docs/` to GitHub Pages |
| `release.yml` | Tag `v*` | Verifies the version, runs checks, creates a GitHub release with notes and a tarball |
 
## Project layout
 
```
skillsmith/
├── bin/skillsmith.js        CLI entry point
├── src/                     validate, scaffold, install, index builder
├── test/                    node:test unit tests
├── skills/                  the skills library
├── evals/                   example prompts per skill, used by `skillsmith test`
├── docs/                    GitHub Pages site
├── .claude-plugin/          plugin and marketplace manifests
└── .github/                 workflows, issue forms, PR template
```
 
## Roadmap
 
- [ ] More skills: API design, database migrations, security review, refactoring
- [x] `skillsmith test`: description lint and example-prompt checks (heuristic, v0.2)
- [ ] Optional real-agent mode for `skillsmith test`
- [ ] Install targets for more agents
- [ ] Skill categories and tags in the docs site
- [ ] Publish to npm
## Contributing
 
New skills are the best way to contribute. Read [CONTRIBUTING.md](CONTRIBUTING.md), then open a pull request. Look for issues labeled `good first issue`.
 
## Support
 
If SkillSmith saves you time, please star the repo. It helps others find it.
 
## License
 
[MIT](LICENSE)
 