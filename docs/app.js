(() => {
  const $ = (id) => document.getElementById(id);
  const list = $('list'), status = $('status'), input = $('q');

  // On GitHub Pages the URL is <owner>.github.io/<repo>/, so we can infer the repo.
  const host = location.hostname;
  const owner = host.endsWith('.github.io') ? host.split('.')[0] : 'MUKUL RAJ';
  const repo = location.pathname.split('/')[1] || 'SkillSmith';
  const slug = `${owner}/${repo}`;
  const repoUrl = `https://github.com/${slug}`;

  $('repo-link').href = repoUrl;
  $('contrib-link').href = `${repoUrl}/blob/main/CONTRIBUTING.md`;
  $('cmd-all').textContent = `npx github:${slug} install`;
  $('cmd-plugin').textContent =
    `/plugin marketplace add ${slug}\n/plugin install skillsmith@skillsmith-marketplace`;

  async function copy(text, button, done) {
    const original = button.textContent;
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = done;
    } catch {
      button.textContent = 'Copy failed';
    }
    setTimeout(() => (button.textContent = original), 1600);
  }

  $('copy-all').addEventListener('click', (e) => copy($('cmd-all').textContent, e.currentTarget, 'Copied'));

  let skills = [];

  function render(items) {
    list.replaceChildren();
    for (const s of items) {
      const li = document.createElement('li');

      const h = document.createElement('h3');
      h.textContent = s.name;

      const p = document.createElement('p');
      p.textContent = s.description;

      const a = document.createElement('a');
      a.className = 'src';
      a.href = `${repoUrl}/blob/main/${s.path}`;
      a.textContent = 'Read the skill';

      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = 'Copy install';
      b.setAttribute('aria-label', `Copy install command for ${s.name}`);
      b.addEventListener('click', () => copy(`npx github:${slug} install --only ${s.name}`, b, 'Copied'));

      li.append(h, p, a, b);
      list.append(li);
    }
  }

  function filter() {
    const q = input.value.trim().toLowerCase();
    const items = q
      ? skills.filter((s) => `${s.name} ${s.description}`.toLowerCase().includes(q))
      : skills;
    render(items);
    status.textContent = items.length
      ? `${items.length} of ${skills.length} skills`
      : `No skills match "${input.value.trim()}". Try a shorter word, or add this skill yourself.`;
  }

  input.addEventListener('input', filter);
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement !== input) {
      e.preventDefault();
      input.focus();
    }
  });

  fetch('skills.json')
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((data) => { skills = data.skills; filter(); })
    .catch(() => { status.textContent = 'Could not load skills.json. Reload the page to try again.'; });
})();
