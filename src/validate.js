import fs from 'node:fs';
import path from 'node:path';
import { parseFrontmatter } from './frontmatter.js';

export const NAME_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const MAX_NAME = 64;
const MIN_DESCRIPTION = 20;
const MAX_DESCRIPTION = 500;
const MIN_BODY_LINES = 5;

/** Validate a single skill folder. Returns { folder, errors, warnings }. */
export function validateSkill(skillsDir, folder) {
  const errors = [];
  const warnings = [];
  const file = path.join(skillsDir, folder, 'SKILL.md');

  if (!fs.existsSync(file)) {
    return { folder, errors: ['missing SKILL.md'], warnings };
  }

  const parsed = parseFrontmatter(fs.readFileSync(file, 'utf8'));
  if (!parsed) {
    return { folder, errors: ['missing or malformed frontmatter (--- block)'], warnings };
  }

  const { name, description } = parsed.data;

  if (!name) errors.push('frontmatter is missing "name"');
  else {
    if (!NAME_PATTERN.test(name)) errors.push(`name "${name}" must be lowercase-kebab-case`);
    if (name.length > MAX_NAME) errors.push(`name is longer than ${MAX_NAME} characters`);
    if (name !== folder) errors.push(`name "${name}" must match folder "${folder}"`);
  }

  if (!description) errors.push('frontmatter is missing "description"');
  else {
    if (description.length < MIN_DESCRIPTION)
      errors.push(`description is shorter than ${MIN_DESCRIPTION} characters`);
    if (description.length > MAX_DESCRIPTION)
      errors.push(`description is longer than ${MAX_DESCRIPTION} characters`);
    if (!/^use when/i.test(description))
      warnings.push('description should start with "Use when" so agents know when to load it');
  }

  const bodyLines = parsed.body.split('\n').filter((l) => l.trim()).length;
  if (bodyLines < MIN_BODY_LINES)
    errors.push(`body has ${bodyLines} lines; write at least ${MIN_BODY_LINES}`);
  if (!/^#\s+\S/m.test(parsed.body)) warnings.push('body has no top-level "# Heading"');

  return { folder, errors, warnings };
}

/** Validate every skill under `skillsDir`. */
export function validateSkills(skillsDir) {
  if (!fs.existsSync(skillsDir) || !fs.statSync(skillsDir).isDirectory()) {
    throw new Error(`skills directory not found: ${skillsDir}`);
  }
  const folders = fs
    .readdirSync(skillsDir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !e.name.startsWith('.'))
    .map((e) => e.name)
    .sort();

  const results = folders.map((f) => validateSkill(skillsDir, f));
  return {
    results,
    errorCount: results.reduce((n, r) => n + r.errors.length, 0),
    warningCount: results.reduce((n, r) => n + r.warnings.length, 0),
  };
}
