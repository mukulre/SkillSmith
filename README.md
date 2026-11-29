<div align="center">

# 🔨 SkillSmith

**Build, validate, and share skills for AI coding agents.**
A curated skills library plus a zero-dependency CLI.

[![CI](https://github.com/YOUR-USERNAME/skillsmith/actions/workflows/ci.yml/badge.svg)](https://github.com/YOUR-USERNAME/skillsmith/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

[**Browse skills**](https://YOUR-USERNAME.github.io/skillsmith/) · [Report a bug](https://github.com/YOUR-USERNAME/skillsmith/issues/new/choose) · [Request a skill](https://github.com/YOUR-USERNAME/skillsmith/issues/new/choose)

</div>

---

## What is this?

A **skill** is a short, structured `SKILL.md` that tells an AI coding agent how to do one job well, such as debugging, reviewing code, or writing release notes. Agents load a skill when its description matches the task.

SkillSmith gives you three things:

1. **A skills library.** Ready-to-use skills you can install today.
2. **A CLI.** Create, validate, list, and install skills.
3. **A docs site.** A searchable directory, published automatically to GitHub Pages.

Everything is plain Markdown and plain JavaScript. There are no runtime dependencies.

## Install

### Option A: Claude Code plugin

```
/plugin marketplace add mukulre/SkillSmith
/plugin install skillsmith@skillsmith-marketplace
```

### Option B: CLI (copies skills into `~/.claude/skills`)

```bash
npx github:mukulre/SkillSmith install
```

Install only some skills:

```bash
npx github:mukulre/SkillSmith install --only systematic-debugging,code-review
```

### Option C: Any other agent

Copy the folders from [`skills/`](skills) into wherever your agent reads skills, or let the CLI do it:

```bash
npx github:mukulre/SkillSmith install --dir /path/to/skills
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
skillsmith new <name> [--dir d]      Create a skill from a template
skillsmith list [dir]                List skills and descriptions
skillsmith install [options]         Copy skills into an agent's skills folder
skillsmith build-index [dir] -o f    Write the JSON index used by the docs site
```

`install` options: `--target claude|claude-project`, `--dir <path>`, `--only a,b`, `--force`.

`validate` exits with code 1 on errors, so you can use it in your own CI.

## Write your own skill

```bash
git clone https://github.com/mukulre/SkillSmith.git
cd skillsmith
node bin/skillsmith.js new api-design   # scaffolds skills/api-design/SKILL.md
# edit the file, then:
npm run check                           # validate + tests
```

A good skill has a `description` that starts with "Use when", a short numbered process, and a checklist. See [`writing-skills`](skills/writing-skills/SKILL.md).

## How the pipeline works

| Workflow | Trigger | What it does |
|----------|---------|--------------|
| `ci.yml` | Every push and pull request | Validates skills, runs tests on Node 18, 20 and 22, smoke-tests the CLI, checks manifests |
| `deploy.yml` | Push to `main` | Validates, regenerates `docs/skills.json`, publishes `docs/` to GitHub Pages |
| `release.yml` | Tag `v*` | Verifies the version, runs checks, creates a GitHub release with notes and a tarball |

## Project layout

```
skillsmith/
├── bin/skillsmith.js        CLI entry point
├── src/                     validate, scaffold, install, index builder
├── test/                    node:test unit tests
├── skills/                  the skills library
├── docs/                    GitHub Pages site
├── .claude-plugin/          plugin and marketplace manifests
└── .github/                 workflows, issue forms, PR template
```

## Roadmap

- [ ] More skills: API design, database migrations, security review, refactoring
- [ ] `skillsmith test`: run a skill against a sample task and score the result
- [ ] Install targets for more agents
- [ ] Skill categories and tags in the docs site
- [ ] Publish to npm

## Contributing

New skills are the best way to contribute. Read [CONTRIBUTING.md](CONTRIBUTING.md), then open a pull request. Look for issues labeled `good first issue`.

## Support

If SkillSmith saves you time, please star the repo. It helps others find it.

## License

[MIT](LICENSE)
