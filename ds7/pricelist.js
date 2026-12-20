(function () {
  var root = document.getElementById("pricelist-root");
  if (!root) return;

  var iconBase = "img/icons/vehicles/";
  var icons = [
    { src: iconBase + "compact.png", alt: "Компактные авто" },
    { src: iconBase + "midsize.png", alt: "Средний размер" },
    { src: iconBase + "business.png", alt: "Бизнес" },
    { src: iconBase + "crossover.png", alt: "Кроссоверы" },
    { src: iconBase + "suv.png", alt: "Большой кроссовер / внедорожник" },
    { src: iconBase + "minibus.svg", alt: "Микроавтобусы" },
  ];

  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function fmtNum(n) {
    return Number(n).toLocaleString("ru-RU") + " ₽";
  }

  function cellHtml(row, col, data) {
    if (row.contract) return "договорная";
    if (row.cells && row.cells[col]) {
      var c = row.cells[col];
      if (c.text) return (row.from ? "от " : "") + esc(c.text) + (c.text.indexOf("₽") >= 0 ? "" : " ₽");
      var parts = [];
      if (c.time) parts.push('<span class="pricelist-duration">' + esc(c.time) + "</span>");
      var price = c.price != null ? fmtNum(c.price) : c.text;
      if (row.from) price = "от " + price;
      parts.push('<span class="pricelist-amount">' + price + "</span>");
      return parts.join(" ");
    }
    if (row.prices && row.prices[col] != null) {
      var p = fmtNum(row.prices[col]);
      return (row.from ? "от " : "") + p;
    }
    return "—";
  }

  function rowClass(row) {
    return row.tone ? " pricelist-row--" + row.tone : "";
  }

  function buildTable(data) {
    var cls = data.classes;
    var th =
      '<th class="pricelist-th-service">Услуги</th>' +
      cls
        .map(function (label, i) {
          return (
            '<th class="pricelist-th-class"><img src="' +
            esc(icons[i].src) +
            '" width="40" height="40" alt="' +
            esc(icons[i].alt) +
            '"><span>' +
            esc(label) +
            "</span></th>"
          );
        })
        .join("");

    var body = data.rows
      .map(function (row) {
        var cells;
        if (row.contract) {
          cells =
            '<td colspan="' +
            cls.length +
            '" class="pricelist-contract">договорная</td>';
        } else {
          cells = cls
            .map(function (_, i) {
              return "<td>" + cellHtml(row, i, data) + "</td>";
            })
            .join("");
        }
        return (
          '<tr id="' +
          esc(row.id) +
          '" class="pricelist-row' +
          rowClass(row) +
          '"><td class="pricelist-service-name">' +
          esc(row.name) +
          "</td>" +
          cells +
          "</tr>"
        );
      })
      .join("");

    return (
      '<div class="pricelist-table-wrap" tabindex="0" aria-label="Прайс-лист, прокрутка по горизонтали">' +
      '<table class="pricelist-table pricelist-table--matrix"><thead><tr>' +
      th +
      "</tr></thead><tbody>" +
      body +
      "</tbody></table></div>"
    );
  }

  function buildCards(data) {
    var keys = data.classKeys || data.classes.map(function (_, i) {
      return "c" + i;
    });
    return (
      '<div class="pricelist-cards" aria-label="Прайс по классам авто">' +
      data.rows
        .map(function (row) {
          var items = data.classes
            .map(function (label, i) {
              return (
                '<div class="pricelist-card-line"><span class="pricelist-card-class">' +
                esc(label) +
                '</span><span class="pricelist-card-price">' +
                cellHtml(row, i, data) +
                "</span></div>"
              );
            })
            .join("");
          return (
            '<article class="pricelist-card' +
            rowClass(row) +
            '" id="card-' +
            esc(row.id) +
            '"><h3 class="pricelist-card-title">' +
            esc(row.name) +
            "</h3>" +
            items +
            "</article>"
          );
        })
        .join("") +
      "</div>"
    );
  }

  fetch("data/ds7-pricelist.json?v=20261216")
    .then(function (r) {
      if (!r.ok) throw new Error("pricelist load failed");
      return r.json();
    })
    .then(function (data) {
      root.setAttribute("aria-busy", "false");
      root.innerHTML =
        '<p class="pricelist-lead">' +
        esc(data.note) +
        "</p>" +
        buildTable(data) +
        buildCards(data) +
        '<ul class="pricelist-notes"><li>Позиции «договорная» — после осмотра и согласования объёма.</li>' +
        "<li>Запись: <a href=\"tel:+79108724004\">+7 (910) 872-40-04</a>.</li></ul>";
    })
    .catch(function () {
      root.innerHTML =
        '<p class="pricelist-error">Не удалось загрузить прайс. Позвоните в студию: <a href="tel:+79108724004">+7 (910) 872-40-04</a>.</p>';
    });
})();