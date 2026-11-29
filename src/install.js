import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

/** Named install destinations. Use --dir for anything else. */
export const TARGETS = {
  claude: () => path.join(os.homedir(), '.claude', 'skills'),
  'claude-project': () => path.join(process.cwd(), '.claude', 'skills'),
};

/**
 * Copy skill folders from `source` into `target`.
 * Existing skills are skipped unless `force` is true.
 */
export function installSkills({ source, target, force = false, only = [] }) {
  if (!fs.existsSync(source)) throw new Error(`source not found: ${source}`);

  const available = fs
    .readdirSync(source, { withFileTypes: true })
    .filter((e) => e.isDirectory() && fs.existsSync(path.join(source, e.name, 'SKILL.md')))
    .map((e) => e.name);

  const missing = only.filter((n) => !available.includes(n));
  if (missing.length) throw new Error(`unknown skill(s): ${missing.join(', ')}`);

  const selected = only.length ? only : available;
  fs.mkdirSync(target, { recursive: true });

  const installed = [];
  const skipped = [];
  for (const name of selected) {
    const dest = path.join(target, name);
    if (fs.existsSync(dest) && !force) {
      skipped.push(name);
      continue;
    }
    fs.rmSync(dest, { recursive: true, force: true });
    fs.cpSync(path.join(source, name), dest, { recursive: true });
    installed.push(name);
  }
  return { installed, skipped, target };
}
