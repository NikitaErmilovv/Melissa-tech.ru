(function () {
  var ALBUMS = [
    { id: 'dom-120', href: 'dom-120.html', title: 'Дом 1', kicker: 'кв.м.', lead: 'большой дом', preview: '../photoHouse/Дом 1 — 120 кв.м./01.jpg?v=podgornyj-photos-20261216-v2' },
    { id: 'dom-80', href: 'dom-80.html', title: 'Дом 2', kicker: 'кв.м.', lead: 'средний дом', preview: '../photoHouse/Дом 2 — 80 кв.м./01.jpg?v=podgornyj-photos-20261216-v2' },
    { id: 'dom-60', href: 'dom-60.html', title: 'Дом 3', kicker: 'кв.м.', lead: 'компактный', preview: '../photoHouse/Дом 3 — 60 кв.м./01.jpg?v=podgornyj-photos-20261216-v2' },
  ];

  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  document.querySelectorAll('[data-album-more-slot]').forEach(function (slot) {
    var current = slot.getAttribute('data-album-current');
    if (!current) return;
    var others = ALBUMS.filter(function (a) { return a.id !== current; });
    if (!others.length) return;
    var root = document.createElement('div');
    root.className = 'album-more';
    var head = document.createElement('div');
    head.className = 'album-more-head';
    head.innerHTML = '<div class="kicker">Ещё фото</div><h2 class="album-more-heading">Другие альбомы</h2>';
    root.appendChild(head);
    var grid = document.createElement('div');
    grid.className = 'album-more-grid';
    others.forEach(function (album) {
      var a = document.createElement('a');
      a.className = 'album-more-card';
      a.href = album.href;
      a.setAttribute('aria-label', 'Открыть альбом: ' + album.title);
      a.innerHTML =
        '<span class="album-more-thumb" style="background-image:url(\'' + escapeHtml(album.preview).replace(/'/g, '%27') + '\')"></span>' +
        '<span class="album-more-meta"><span class="kicker">' + escapeHtml(album.kicker) + '</span>' +
        '<span class="album-more-title">' + escapeHtml(album.title) + '</span>' +
        '<span class="album-more-lead">' + escapeHtml(album.lead) + '</span></span>';
      grid.appendChild(a);
    });
    root.appendChild(grid);
    slot.appendChild(root);
  });
})();