import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { validateSkills } from '../src/validate.js';
import { newSkill } from '../src/scaffold.js';
import { installSkills } from '../src/install.js';
import { collectSkills } from '../src/index-builder.js';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'skillsmith-'));
const body = '# Title\n\nline one\nline two\nline three\nline four\n';

function writeSkill(dir, folder, frontmatter) {
  fs.mkdirSync(path.join(dir, folder), { recursive: true });
  fs.writeFileSync(path.join(dir, folder, 'SKILL.md'), `---\n${frontmatter}\n---\n${body}`);
}

test('a valid skill passes', () => {
  const dir = tmp();
  writeSkill(dir, 'good-skill', 'name: good-skill\ndescription: Use when you need a good example skill');
  const r = validateSkills(dir);
  assert.equal(r.errorCount, 0);
  assert.equal(r.warningCount, 0);
});

test('name must match folder', () => {
  const dir = tmp();
  writeSkill(dir, 'folder-a', 'name: other-name\ndescription: Use when mismatched names appear here');
  assert.ok(validateSkills(dir).errorCount > 0);
});

test('missing SKILL.md is an error', () => {
  const dir = tmp();
  fs.mkdirSync(path.join(dir, 'empty'));
  assert.equal(validateSkills(dir).errorCount, 1);
});

test('non "Use when" description is only a warning', () => {
  const dir = tmp();
  writeSkill(dir, 'plain', 'name: plain\ndescription: A plain description that is long enough');
  const r = validateSkills(dir);
  assert.equal(r.errorCount, 0);
  assert.equal(r.warningCount, 1);
});

test('newSkill scaffolds a skill that validates', () => {
  const dir = tmp();
  newSkill('api-design', dir);
  assert.equal(validateSkills(dir).errorCount, 0);
  assert.throws(() => newSkill('api-design', dir), /already exists/);
  assert.throws(() => newSkill('Bad Name', dir), /not valid/);
});

test('install copies, skips existing, and honours force', () => {
  const src = tmp();
  const dest = tmp();
  writeSkill(src, 'one', 'name: one\ndescription: Use when testing the install command');
  const first = installSkills({ source: src, target: dest });
  assert.deepEqual(first.installed, ['one']);
  const second = installSkills({ source: src, target: dest });
  assert.deepEqual(second.skipped, ['one']);
  const third = installSkills({ source: src, target: dest, force: true });
  assert.deepEqual(third.installed, ['one']);
  assert.throws(() => installSkills({ source: src, target: dest, only: ['nope'] }), /unknown skill/);
});

test('collectSkills returns sorted index entries', () => {
  const dir = tmp();
  writeSkill(dir, 'b-skill', 'name: b-skill\ndescription: Use when B is needed in a test');
  writeSkill(dir, 'a-skill', 'name: a-skill\ndescription: Use when A is needed in a test');
  assert.deepEqual(collectSkills(dir).map((s) => s.name), ['a-skill', 'b-skill']);
});
