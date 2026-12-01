#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';
import { validateSkills } from '../src/validate.js';
import { newSkill } from '../src/scaffold.js';
import { installSkills, TARGETS } from '../src/install.js';
import { buildIndex, collectSkills } from '../src/index-builder.js';
import { evaluateSkills, MIN_SCORE } from '../src/evaluate.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

const tty = process.stdout.isTTY;
const paint = (code) => (s) => (tty ? `\x1b[${code}m${s}\x1b[0m` : s);
const red = paint(31), green = paint(32), yellow = paint(33), dim = paint(2), bold = paint(1);

const HELP = `
${bold('skillsmith')} v${pkg.version}  Build, validate, and share agent skills

${bold('Usage')}
  skillsmith validate [dir]            Check every skill in dir (default: ./skills)
  skillsmith test [dir] [options]      Check descriptions and example prompts (heuristic)
  skillsmith new <name> [--dir d]      Create a new skill from a template
  skillsmith list [dir]                List skills and their descriptions
  skillsmith install [options]         Copy skills into your agent's skills folder
  skillsmith build-index [dir] -o f    Write a JSON index (used by the docs site)

${bold('Test options')}
      --evals <dir>     Folder of <skill>.json prompt files (default: ./evals)
      --strict          Treat warnings as failures

${bold('Install options')}
  -t, --target <name>   claude (default) | claude-project
  -d, --dir <path>      Install into any folder instead
      --only <a,b>      Install only these skills
  -f, --force           Overwrite skills that already exist

${bold('Examples')}
  npx skillsmith install
  npx skillsmith install --only systematic-debugging,code-review
  npx skillsmith new api-design
  npx skillsmith validate
`;

function fail(message) {
  console.error(red(`error: ${message}`));
  process.exit(1);
}

let values, positionals;
try {
  ({ values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      help: { type: 'boolean', short: 'h' },
      version: { type: 'boolean', short: 'v' },
      out: { type: 'string', short: 'o' },
      target: { type: 'string', short: 't' },
      dir: { type: 'string', short: 'd' },
      only: { type: 'string' },
      force: { type: 'boolean', short: 'f' },
      evals: { type: 'string' },
      strict: { type: 'boolean' },
    },
  }));
} catch (e) {
  fail(e.message);
}

const [command, arg] = positionals;

if (values.version) { console.log(pkg.version); process.exit(0); }
if (values.help || !command || command === 'help') { console.log(HELP); process.exit(0); }

/** Prefer ./skills in the current project, fall back to the skills bundled with this package. */
const defaultSkillsDir = () => {
  const local = path.resolve('skills');
  return fs.existsSync(local) ? local : path.join(root, 'skills');
};

try {
  switch (command) {
    case 'validate': {
      const dir = path.resolve(arg ?? defaultSkillsDir());
      const { results, errorCount, warningCount } = validateSkills(dir);
      for (const r of results) {
        const ok = r.errors.length === 0;
        console.log(`${ok ? green('✔') : red('✘')} ${r.folder}`);
        r.errors.forEach((e) => console.log(`    ${red('error')}   ${e}`));
        r.warnings.forEach((w) => console.log(`    ${yellow('warn')}    ${w}`));
      }
      console.log(
        `\n${results.length} skill(s) checked: ${errorCount} error(s), ${warningCount} warning(s)`
      );
      process.exit(errorCount ? 1 : 0);
      break;
    }

    case 'test': {
      const dir = path.resolve(arg ?? defaultSkillsDir());
      const { results, failed, warningCount, total } = evaluateSkills(dir, path.resolve(values.evals ?? 'evals'));
      for (const r of results) {
        const bad = r.cases.some((c) => !c.pass);
        console.log(`${bad ? red('✘') : green('✔')} ${bold(r.name)}`);
        for (const c of r.cases) {
          const label = c.kind === 'trigger' ? 'should trigger ' : c.kind === 'ignore' ? 'should ignore  ' : '';
          const text = c.prompt ? `"${c.prompt}"` : '';
          console.log(`    ${c.pass ? green('pass') : red('fail')}  ${label}${text} ${dim(c.detail)}`);
        }
        r.warnings.forEach((w) => console.log(`    ${yellow('warn')}  ${w}`));
      }
      console.log(`\n${total} prompt case(s): ${total - failed} passed, ${failed} failed, ${warningCount} warning(s)`);
      console.log(dim(`Heuristic word-matching (threshold ${MIN_SCORE}). It does not run an agent, so treat it as a smoke test.`));
      process.exit(failed || (values.strict && warningCount) ? 1 : 0);
      break;
    }

    case 'new': {
      if (!arg) fail('usage: skillsmith new <name>');
      const file = newSkill(arg, path.resolve(values.dir ?? 'skills'));
      console.log(`${green('Created')} ${file}`);
      console.log(dim('Edit it, then run: skillsmith validate'));
      break;
    }

    case 'list': {
      const skills = collectSkills(path.resolve(arg ?? defaultSkillsDir()));
      for (const s of skills) console.log(`${bold(s.name)}\n  ${dim(s.description)}`);
      console.log(`\n${skills.length} skill(s)`);
      break;
    }

    case 'install': {
      let target = values.dir ? path.resolve(values.dir) : undefined;
      if (!target) {
        const key = values.target ?? 'claude';
        if (!TARGETS[key]) fail(`unknown target "${key}". Use: ${Object.keys(TARGETS).join(', ')}`);
        target = TARGETS[key]();
      }
      const only = values.only ? values.only.split(',').map((s) => s.trim()).filter(Boolean) : [];
      const { installed, skipped } = installSkills({
        source: path.join(root, 'skills'),
        target,
        force: values.force,
        only,
      });
      installed.forEach((n) => console.log(`${green('installed')} ${n}`));
      skipped.forEach((n) => console.log(`${yellow('skipped')}   ${n} ${dim('(exists, use --force)')}`));
      console.log(`\n${installed.length} installed, ${skipped.length} skipped → ${target}`);
      break;
    }

    case 'build-index': {
      if (!values.out) fail('usage: skillsmith build-index [dir] --out <file>');
      const skills = buildIndex(path.resolve(arg ?? defaultSkillsDir()), path.resolve(values.out));
      console.log(`${green('Wrote')} ${values.out} (${skills.length} skills)`);
      break;
    }

    default:
      fail(`unknown command "${command}". Run: skillsmith --help`);
  }
} catch (e) {
  fail(e.message);
}
