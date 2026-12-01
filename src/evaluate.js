import fs from 'node:fs';
import path from 'node:path';
import { collectSkills } from './index-builder.js';
import { createMatcher, skillTokens } from './trigger.js';

/** A prompt must score at least this much for a skill to count as "triggered". */
export const MIN_SCORE = 0.1;
/** Two skills this similar are likely to be confused with each other. */
export const OVERLAP_LIMIT = 0.5;

const VAGUE = /\b(various|stuff|things?|etc|misc|general|generally|helps?|helpful|anything|everything|some)\b/i;
const WHEN_CUE = /\b(when|whenever|before|after|if|while)\b/i;

/** Description quality checks that need no eval file. Returns warning strings. */
export function lintDescription(skill, index, matcher, skills) {
  const warnings = [];
  const d = skill.description;

  if (/<[^>]+>/.test(d)) warnings.push('description still contains a template placeholder like <...>');
  const vague = d.match(VAGUE);
  if (vague) warnings.push(`vague word "${vague[0]}": say what actually triggers the skill`);
  if (!WHEN_CUE.test(d)) warnings.push('description never says when to use the skill (no "when", "before", "after")');
  if (new Set(skillTokens(skill)).size < 5) warnings.push('description has very few specific words; agents may never match it');

  skills.forEach((other, j) => {
    if (j === index) return;
    const sim = matcher.similarity(index, j);
    if (sim >= OVERLAP_LIMIT) {
      warnings.push(`description overlaps with "${other.name}" (similarity ${sim.toFixed(2)}); agents may pick the wrong one`);
    }
  });
  return warnings;
}

function loadEval(evalsDir, name) {
  const file = path.join(evalsDir, `${name}.json`);
  if (!fs.existsSync(file)) return { missing: true };
  let data;
  try {
    data = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    return { error: `evals/${name}.json is not valid JSON: ${e.message}` };
  }
  const ok = (v) => v === undefined || (Array.isArray(v) && v.every((p) => typeof p === 'string' && p.trim()));
  if (!ok(data.should_trigger) || !ok(data.should_not_trigger)) {
    return { error: `evals/${name}.json: "should_trigger" and "should_not_trigger" must be arrays of non-empty strings` };
  }
  return { data };
}

/**
 * Run lint and trigger cases for every skill.
 * Each case: { kind, prompt, pass, detail }.
 */
export function evaluateSkills(skillsDir, evalsDir) {
  const skills = collectSkills(skillsDir);
  if (!skills.length) throw new Error(`no valid skills found in ${skillsDir}`);
  const matcher = createMatcher(skills);

  const results = skills.map((skill, i) => {
    const warnings = lintDescription(skill, i, matcher, skills);
    const cases = [];
    const loaded = loadEval(evalsDir, skill.name);

    if (loaded.missing) {
      warnings.push(`no eval file: add evals/${skill.name}.json with example prompts`);
    } else if (loaded.error) {
      cases.push({ kind: 'config', prompt: '', pass: false, detail: loaded.error });
    } else {
      const { should_trigger = [], should_not_trigger = [] } = loaded.data;
      if (!should_trigger.length && !should_not_trigger.length) warnings.push('eval file has no prompts');

      for (const prompt of should_trigger) {
        const ranked = matcher.rank(prompt);
        const mine = ranked.findIndex((r) => r.name === skill.name);
        const top = ranked[0];
        const pass = mine === 0 && top.score >= MIN_SCORE;
        cases.push({
          kind: 'trigger', prompt, pass,
          detail: pass
            ? `score ${top.score.toFixed(2)}`
            : mine === 0
              ? `score ${top.score.toFixed(3)} is below the ${MIN_SCORE} threshold; the description shares too few words with this prompt`
              : `ranked #${mine + 1}; "${top.name}" won (${top.score.toFixed(2)} vs ${ranked[mine].score.toFixed(2)})`,
        });
      }
      for (const prompt of should_not_trigger) {
        const ranked = matcher.rank(prompt);
        const top = ranked[0];
        const pass = !(top.name === skill.name && top.score >= MIN_SCORE);
        cases.push({
          kind: 'ignore', prompt, pass,
          detail: pass ? 'correctly not selected' : `wrongly selected (score ${top.score.toFixed(2)})`,
        });
      }
    }
    return { name: skill.name, warnings, cases };
  });

  const failed = results.reduce((n, r) => n + r.cases.filter((c) => !c.pass).length, 0);
  const warningCount = results.reduce((n, r) => n + r.warnings.length, 0);
  const total = results.reduce((n, r) => n + r.cases.length, 0);
  return { results, failed, warningCount, total };
}
