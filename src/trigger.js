/**
 * A small, deterministic stand-in for "would an agent pick this skill?".
 * It scores a prompt against each skill's name and description using
 * TF-IDF cosine similarity. It is a heuristic: it cannot understand meaning,
 * but it reliably exposes descriptions that are vague, generic, or that
 * overlap with another skill.
 */

const STOP = new Set(
  ('a an and are as at be been but by can could do does for from had has have how i if in into is it its me my ' +
    'of on or our so than that the their then there these they this to up use used using was we were what when ' +
    'where which while will with would you your').split(' ')
);

export function stem(word) {
  let w = word;
  if (w.length > 5 && w.endsWith('ing')) w = undouble(w.slice(0, -3));
  else if (w.length > 4 && w.endsWith('ed')) w = undouble(w.slice(0, -2));
  else if (/(s|x|z|ch|sh)es$/.test(w) && w.length > 4) w = w.slice(0, -2);
  else if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) w = w.slice(0, -1);
  if (w.length > 4 && w.endsWith('e')) w = w.slice(0, -1);
  return w;
}

const undouble = (w) => (/([bdgmnprt])\1$/.test(w) ? w.slice(0, -1) : w);

export function tokenize(text) {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length > 1 && !STOP.has(t))
    .map(stem);
}

/** Tokens an agent would see for a skill: its name and its description. */
export const skillTokens = (skill) => tokenize(`${skill.name.replace(/-/g, ' ')} ${skill.description}`);

function buildIdf(docs) {
  const df = new Map();
  for (const tokens of docs) for (const t of new Set(tokens)) df.set(t, (df.get(t) ?? 0) + 1);
  const n = docs.length;
  return (t) => Math.log((n + 1) / ((df.get(t) ?? 0) + 1)) + 1;
}

function vectorize(tokens, idf) {
  const tf = new Map();
  for (const t of tokens) tf.set(t, (tf.get(t) ?? 0) + 1);
  const vec = new Map();
  for (const [t, c] of tf) vec.set(t, c * idf(t));
  return vec;
}

export function cosine(a, b) {
  let dot = 0, na = 0, nb = 0;
  for (const [t, w] of a) { na += w * w; if (b.has(t)) dot += w * b.get(t); }
  for (const w of b.values()) nb += w * w;
  return na && nb ? dot / Math.sqrt(na * nb) : 0;
}

/** Build a matcher over a set of skills. */
export function createMatcher(skills) {
  const docs = skills.map(skillTokens);
  const idf = buildIdf(docs);
  const vectors = skills.map((_, i) => vectorize(docs[i], idf));

  return {
    /** Rank all skills for a prompt, best first. */
    rank(prompt) {
      const pv = vectorize(tokenize(prompt), idf);
      return skills
        .map((s, i) => ({ name: s.name, score: cosine(pv, vectors[i]) }))
        .sort((x, y) => y.score - x.score || x.name.localeCompare(y.name));
    },
    /** How similar two skills' descriptions are (0 to 1). */
    similarity(i, j) {
      return cosine(vectors[i], vectors[j]);
    },
  };
}
