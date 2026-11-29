import fs from 'node:fs';
import path from 'node:path';
import { parseFrontmatter } from './frontmatter.js';

/** Read every valid skill into { name, description, lines }. */
export function collectSkills(skillsDir) {
  if (!fs.existsSync(skillsDir)) throw new Error(`skills directory not found: ${skillsDir}`);
  const skills = [];
  for (const entry of fs.readdirSync(skillsDir, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name.startsWith('.')) continue;
    const file = path.join(skillsDir, entry.name, 'SKILL.md');
    if (!fs.existsSync(file)) continue;
    const parsed = parseFrontmatter(fs.readFileSync(file, 'utf8'));
    if (!parsed?.data.name || !parsed.data.description) continue;
    skills.push({
      name: parsed.data.name,
      description: parsed.data.description,
      lines: parsed.body.split('\n').filter((l) => l.trim()).length,
      path: `skills/${entry.name}/SKILL.md`,
    });
  }
  return skills.sort((a, b) => a.name.localeCompare(b.name));
}

/** Write the JSON index consumed by the docs site. */
export function buildIndex(skillsDir, outFile) {
  const skills = collectSkills(skillsDir);
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, JSON.stringify({ count: skills.length, skills }, null, 2) + '\n');
  return skills;
}
