// Liste GitHub : la page contient une copie du 28/11/2026, remplacée par l'API si elle répond
(function () {
  var list = document.getElementById('gh-list');
  var old = document.getElementById('gh-old');
  var src = document.getElementById('gh-src');
  if (!list || !window.fetch) return;
  var SKIP = ['DevMaco', 'DevMaco.github.io'];
  var NOTES = { 'BTS-2025': 'Le code de Neige & Soleil.', 'UperMedClean': 'Le front React de Heygo.' };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function month(d) { return new Date(d).toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' }); }
  fetch('https://api.github.com/users/DevMaco/repos?per_page=100&sort=updated')
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (repos) {
      repos = repos.filter(function (r) { return !r.fork && SKIP.indexOf(r.name) < 0; });
      if (!repos.length) return;
      var recent = repos.filter(function (r) { return new Date(r.created_at).getFullYear() > 2022; })
        .sort(function (a, b) { return new Date(b.updated_at) - new Date(a.updated_at); });
      var early = repos.filter(function (r) { return new Date(r.created_at).getFullYear() <= 2022; })
        .sort(function (a, b) { return new Date(a.created_at) - new Date(b.created_at); });
      list.innerHTML = recent.map(function (r) {
        var meta = [r.language, month(r.updated_at)].filter(Boolean).join(', ');
        var d = r.description || NOTES[r.name] || '';
        return '<li><a href="' + esc(r.html_url) + '">' + esc(r.name) + '</a> <span class="muted small">' + esc(meta) + '</span>' + (d ? '<span class="d">' + esc(d) + '</span>' : '') + '</li>';
      }).join('');
      if (old && early.length) old.innerHTML = 'Mes premiers projets web datent de 2022. ' + early.map(function (r) { return '<a href="' + esc(r.html_url) + '">' + esc(r.name) + '</a>'; }).join(', ') + '.';
      if (src) src.textContent = "Liste lue sur l'API GitHub à l'ouverture de la page.";
    })
    .catch(function () {});
})();
