(function () {
  var ALBUMS = [
    { id: 'banya', href: 'banya.html', title: 'Баня', kicker: 'Парная', lead: 'Баня на дровах', preview: '../photoHouse/Баня/01.jpg?v=siyay-dusha-photos-20261201' },
    { id: 'chan', href: 'chan.html', title: 'Чан', kicker: 'На дровах', lead: 'Горячий чан', preview: '../photoHouse/Чан/01.jpg?v=siyay-dusha-photos-20261201' },
    { id: 'banket', href: 'banket-zal.html', title: 'Банкетный зал', kicker: 'Торжества', lead: 'Зал и комнаты', preview: '../photoHouse/Банкетный зал и комнаты/01.jpg?v=siyay-dusha-photos-20261201' },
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