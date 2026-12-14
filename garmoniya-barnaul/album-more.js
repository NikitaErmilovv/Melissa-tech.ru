(function () {
  var ALBUMS = [
    { id: 'a1', href: 'usadba.html', title: 'Усадьба', kicker: 'Усадьба', lead: 'Усадьба', preview: '../photoHouse/Усадьба/01.jpg?v=garmoniya-barnaul-photos-20261214' },
    { id: 'a2', href: 'vnutri-usadby.html', title: 'Внутри', kicker: 'Внутри', lead: 'Внутри усадьбы', preview: '../photoHouse/Внутри усадьбы/01.jpg?v=garmoniya-barnaul-photos-20261214' },
    { id: 'a3', href: 'banya-dlya-nashih-gostey.html', title: 'Баня', kicker: 'Баня', lead: 'Баня для наших гостей', preview: '../photoHouse/Баня для наших гостей/01.jpg?v=garmoniya-barnaul-photos-20261214' },
    { id: 'a4', href: 'territoriya-vokrug-usadby.html', title: 'Территория', kicker: 'Территория', lead: 'Территория вокруг усадьбы', preview: '../photoHouse/Территория вокруг усадьбы/01.jpg?v=garmoniya-barnaul-photos-20261214' }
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