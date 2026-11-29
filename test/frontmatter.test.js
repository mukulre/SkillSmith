import test from 'node:test';
import assert from 'node:assert/strict';
import { parseFrontmatter } from '../src/frontmatter.js';

test('parses name, description and body', () => {
  const r = parseFrontmatter('---\nname: demo\ndescription: "Use when testing"\n---\n# Hi\nbody');
  assert.equal(r.data.name, 'demo');
  assert.equal(r.data.description, 'Use when testing');
  assert.match(r.body, /# Hi/);
});

test('handles CRLF line endings', () => {
  const r = parseFrontmatter('---\r\nname: demo\r\ndescription: x\r\n---\r\nbody');
  assert.equal(r.data.name, 'demo');
});

test('returns null without frontmatter', () => {
  assert.equal(parseFrontmatter('# just markdown'), null);
});
