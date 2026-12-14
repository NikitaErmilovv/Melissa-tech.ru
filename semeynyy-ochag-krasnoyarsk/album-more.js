(function () {
  var ALBUMS = [
    { id: 'a1', href: 'dom.html', title: 'Дом', kicker: 'Дом', lead: 'Дом', preview: '../photoHouse/Дом/01.jpg?v=semeynyy-ochag-krasnoyarsk-photos-20261214' },
    { id: 'a2', href: 'komnaty-vnutri-doma.html', title: 'Комнаты', kicker: 'Комнаты', lead: 'Комнаты внутри дома', preview: '../photoHouse/Комнаты внутри дома/01.jpg?v=semeynyy-ochag-krasnoyarsk-photos-20261214' },
    { id: 'a3', href: 'chan-i-banya-dlya-nashih-gostey.html', title: 'Чан', kicker: 'Чан', lead: 'Чан и баня для наших гостей', preview: '../photoHouse/Чан и баня для наших гостей/01.jpg?v=semeynyy-ochag-krasnoyarsk-photos-20261214' }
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