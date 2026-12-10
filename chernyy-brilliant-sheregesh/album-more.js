(function () {
  var ALBUMS = [
  {
    "id": "gray",
    "href": "gray-house.html",
    "title": "Серый барнхаус",
    "kicker": "Gray House",
    "lead": "Панорамные окна и вид на горы",
    "folder": "gray-house",
    "preview": "../photoHouse/gray-house/01.webp?chernyy-brilliant-photos-20261210"
  },
  {
    "id": "brown",
    "href": "brown-house.html",
    "title": "Коричневый барнхаус",
    "kicker": "Brown House",
    "lead": "Уют и терраса с мангалом",
    "folder": "brown-house",
    "preview": "../photoHouse/brown-house/01.webp?chernyy-brilliant-photos-20261210"
  },
  {
    "id": "territory",
    "href": "territoriya.html",
    "title": "Территория",
    "kicker": "Вокруг",
    "lead": "Парковка и беседки",
    "folder": "territoriya",
    "preview": "../photoHouse/territoriya/01.webp?chernyy-brilliant-photos-20261210"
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
