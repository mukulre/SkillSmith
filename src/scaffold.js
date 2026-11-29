import fs from 'node:fs';
import path from 'node:path';
import { NAME_PATTERN } from './validate.js';

/** Create skills/<name>/SKILL.md from a template. Returns the created file path. */
export function newSkill(name, skillsDir) {
  if (!NAME_PATTERN.test(name)) {
    throw new Error(`"${name}" is not valid. Use lowercase words joined by hyphens, e.g. api-design`);
  }
  const folder = path.join(skillsDir, name);
  if (fs.existsSync(folder)) throw new Error(`skill already exists: ${folder}`);

  fs.mkdirSync(folder, { recursive: true });
  const file = path.join(folder, 'SKILL.md');
  const title = name.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');

  fs.writeFileSync(
    file,
    `---
name: ${name}
description: Use when <the situation that should trigger this skill>
---

# ${title}

## When to use
Describe the exact situations where this skill applies, and where it does not.

## Process
1. First step.
2. Second step.
3. Third step.

## Checklist before finishing
- [ ] Verification step one
- [ ] Verification step two
`
  );
  return file;
}
