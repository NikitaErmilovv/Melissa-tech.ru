(function () {
  var ALBUMS = [
  {
    "id": "rooms",
    "href": "komnaty.html",
    "title": "Комнаты",
    "kicker": "Внутри",
    "lead": "Интерьер",
    "folder": "Комнаты внутри дома",
    "preview": "../photoHouse/Комнаты внутри дома/01.jpg?v=davay-vmeste-photos-20261201"
  },
  {
    "id": "territory",
    "href": "territoriya.html",
    "title": "Территория",
    "kicker": "Двор",
    "lead": "Участок",
    "folder": "Территория вокруг дома",
    "preview": "../photoHouse/Территория вокруг дома/01.jpg?v=davay-vmeste-photos-20261201"
  },
  {
    "id": "banya",
    "href": "chan-i-parnaya.html",
    "title": "Чан и парная",
    "kicker": "Баня",
    "lead": "Сауна",
    "folder": "Чан и парная для наших гостей",
    "preview": "../photoHouse/Чан и парная для наших гостей/01.png?v=davay-vmeste-photos-20261201"
  }
];
  function escapeHtml(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  document.querySelectorAll('[data-album-more-slot]').forEach(function (slot) {
    var current = slot.getAttribute('data-album-current');
    if (!current) return;
    var others = ALBUMS.filter(function (a) { return a.id !== current; });
    if (!others.length) return;
    var root = document.createElement('div'); root.className = 'album-more';
    var head = document.createElement('div'); head.className = 'album-more-head';
    head.innerHTML = '<div class="kicker">Ещё фото</div><h2 class="album-more-heading">Другие альбомы</h2>';
    root.appendChild(head);
    var grid = document.createElement('div'); grid.className = 'album-more-grid';
    others.forEach(function (album) {
      var a = document.createElement('a'); a.className = 'album-more-card'; a.href = album.href;
      a.setAttribute('aria-label', 'Открыть альбом: ' + album.title);
      a.innerHTML = '<span class="album-more-thumb" style="background-image:url(\'' + escapeHtml(album.preview).replace(/'/g, '%27') + '\')"></span><span class="album-more-meta"><span class="kicker">' + escapeHtml(album.kicker) + '</span><span class="album-more-title">' + escapeHtml(album.title) + '</span><span class="album-more-lead">' + escapeHtml(album.lead) + '</span></span>';
      grid.appendChild(a);
    });
    root.appendChild(grid); slot.appendChild(root);
  });
})();