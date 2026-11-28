// Lightbox
const lb = document.getElementById('lb');
document.addEventListener('click', e => {
  const img = e.target.closest('img.zoom');
  if (img) { lb.querySelector('img').src = img.src; lb.querySelector('img').alt = img.alt; lb.classList.add('on'); return; }
  if (e.target.closest('#lb')) lb.classList.remove('on');
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') lb.classList.remove('on'); });

// GitHub : instantané local, rafraîchi par l'API publique si elle répond
const GROUPS = [
  ['Data engineering', ['retail-etl-pipeline', 'velib-data-collector', 'dq-check']],
  ['IRIS et projets d\'application', ['BTS-2025', 'UperMedClean', 'UperMed', 'Porte-Acoustique', 'PorteAcoustique-test', 'Calculatricedevmvco']],
  ['Formation web 2022', null]
];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = d => new Date(d).toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' });

function render(user, repos, source) {
  repos = repos.filter(r => r.name !== user.login);
  document.getElementById('gh-repos').textContent = user.public_repos ?? repos.length;
  document.getElementById('f-repos').textContent = user.public_repos ?? repos.length;
  document.getElementById('gh-since').textContent = new Date(user.created_at).getFullYear();
  if (user.bio) document.getElementById('gh-bio').textContent = user.bio;
  document.getElementById('gh-langs').textContent = new Set(repos.map(r => r.language).filter(Boolean)).size;
  const used = new Set();
  const html = GROUPS.map(([title, names]) => {
    const list = names ? names.map(n => repos.find(r => r.name === n)).filter(Boolean) : repos.filter(r => !used.has(r.name));
    list.forEach(r => used.add(r.name));
    if (!list.length) return '';
    return `<div class="repo-group"><h4>${esc(title)}</h4><div class="repos">${list.map(r => `
      <a class="repo" href="${esc(r.html_url)}" rel="noopener"><b>${esc(r.name)}</b>
      <p>${esc(r.description || 'Sans description')}</p>
      <small>${esc(r.language || '—')} · mis à jour ${fmt(r.updated_at)}</small></a>`).join('')}</div></div>`;
  }).join('');
  document.getElementById('gh-groups').innerHTML = html;
  document.getElementById('gh-src').textContent = source;
}

(async () => {
  let snap;
  try { snap = await (await fetch('data/github.json')).json(); render(snap.user, snap.repos, `Instantané de l'API GitHub du ${new Date(snap.snapshot).toLocaleDateString('fr-FR')}.`); } catch (e) {}
  try {
    const [u, r] = await Promise.all([
      fetch('https://api.github.com/users/DevMaco').then(x => x.ok ? x.json() : Promise.reject()),
      fetch('https://api.github.com/users/DevMaco/repos?per_page=100&sort=updated').then(x => x.ok ? x.json() : Promise.reject())
    ]);
    render(u, r, 'Données lues à l\'instant sur l\'API GitHub publique.');
  } catch (e) { /* on garde l'instantané */ }
})();
