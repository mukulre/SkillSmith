import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { stem, tokenize, createMatcher } from '../src/trigger.js';
import { evaluateSkills } from '../src/evaluate.js';

const cli = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../bin/skillsmith.js');
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'skillsmith-eval-'));
const body = '# Title\n\nline one\nline two\nline three\nline four\n';

function project(skills, evals = {}) {
  const root = tmp();
  for (const [name, description] of Object.entries(skills)) {
    fs.mkdirSync(path.join(root, 'skills', name), { recursive: true });
    fs.writeFileSync(path.join(root, 'skills', name, 'SKILL.md'), `---\nname: ${name}\ndescription: ${description}\n---\n${body}`);
  }
  fs.mkdirSync(path.join(root, 'evals'));
  for (const [name, data] of Object.entries(evals)) {
    fs.writeFileSync(path.join(root, 'evals', `${name}.json`), typeof data === 'string' ? data : JSON.stringify(data));
  }
  return root;
}

const GOOD = {
  'fix-bugs': 'Use when a bug, crash, or failing test appears, before changing any code',
  'write-docs': 'Use when writing documentation, a README, or an API guide for users',
};

test('stem reduces common word forms together', () => {
  assert.equal(stem('failing'), stem('fails'));
  assert.equal(stem('debugging'), stem('debug'));
  assert.equal(stem('changes'), stem('change'));
  assert.equal(stem('released'), stem('releases'));
});

test('tokenize drops stop words', () => {
  assert.deepEqual(tokenize('Use when the tests fail'), ['test', 'fail']);
});

test('matcher ranks the relevant skill first', () => {
  const skills = Object.entries(GOOD).map(([name, description]) => ({ name, description }));
  const m = createMatcher(skills);
  assert.equal(m.rank('my test crashes with a bug')[0].name, 'fix-bugs');
  assert.equal(m.rank('please write a README guide')[0].name, 'write-docs');
});

test('passing and failing cases are reported correctly', () => {
  const root = project(GOOD, {
    'fix-bugs': {
      should_trigger: ['a failing test with a crash'],
      should_not_trigger: ['write a README for users'],
    },
    'write-docs': { should_trigger: ['a failing test with a crash'] }, // deliberately wrong
  });
  const r = evaluateSkills(path.join(root, 'skills'), path.join(root, 'evals'));
  assert.equal(r.failed, 1);
  assert.equal(r.results.find((x) => x.name === 'write-docs').cases[0].pass, false);
});

test('lint flags vague, placeholder, and overlapping descriptions', () => {
  const root = project({
    'vague-skill': 'Helps with various things',
    'template-skill': 'Use when <the situation that should trigger this skill>',
    'alpha-skill': 'Use when reviewing database migration scripts for production',
    'beta-skill': 'Use when reviewing database migration scripts for production',
  });
  const r = evaluateSkills(path.join(root, 'skills'), path.join(root, 'evals'));
  const warn = (n) => r.results.find((x) => x.name === n).warnings.join(' | ');
  assert.match(warn('vague-skill'), /vague word/);
  assert.match(warn('template-skill'), /placeholder/);
  assert.match(warn('alpha-skill'), /overlaps with "beta-skill"/);
  assert.match(warn('alpha-skill'), /no eval file/);
});

test('malformed eval file is a failure, not a crash', () => {
  const root = project(GOOD, { 'fix-bugs': '{not json', 'write-docs': { should_trigger: [42] } });
  const r = evaluateSkills(path.join(root, 'skills'), path.join(root, 'evals'));
  assert.equal(r.failed, 2);
});

test('CLI exits 0 when cases pass and 1 when one fails', () => {
  const ok = project(GOOD, { 'fix-bugs': { should_trigger: ['a failing test with a crash'] } });
  const bad = project(GOOD, { 'fix-bugs': { should_trigger: ['write a README for users'] } });
  const run = (root, extra = []) =>
    spawnSync('node', [cli, 'test', path.join(root, 'skills'), '--evals', path.join(root, 'evals'), ...extra], { encoding: 'utf8' });
  assert.equal(run(ok).status, 0);
  assert.equal(run(bad).status, 1);
  assert.equal(run(ok, ['--strict']).status, 1); // missing eval for write-docs is a warning, strict fails it
});
