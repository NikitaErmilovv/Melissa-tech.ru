(function () {
  var ALBUMS = [
  {
    "id": "rooms",
    "href": "komnaty.html",
    "title": "Комнаты",
    "kicker": "Внутри",
    "lead": "Интерьер",
    "folder": "Комнаты внутри дома",
    "preview": "../photoHouse/Комнаты внутри дома/01.jpg?v=royal-house-photos-20261201"
  },
  {
    "id": "leisure",
    "href": "dosug.html",
    "title": "Досуг",
    "kicker": "Игры",
    "lead": "Развлечения",
    "folder": "Досуг и развлечения",
    "preview": "../photoHouse/Досуг и развлечения/01.jpg?v=royal-house-photos-20261201"
  },
  {
    "id": "banket",
    "href": "banketnyy-zal.html",
    "title": "Банкет",
    "kicker": "Зал",
    "lead": "Мероприятия",
    "folder": "Банкетный зал для мероприятий",
    "preview": "../photoHouse/Банкетный зал для мероприятий/01.jpg?v=royal-house-photos-20261201"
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