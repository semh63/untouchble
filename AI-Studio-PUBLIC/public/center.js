function sample5() {
  return {
    limits: {
      admin: ["kick", "ban", "send", "logs", "theme", "timeout"],
      mod: ["timeout", "untimeout"],
    },
    commands: [
      "istatistik",
      "profil",
      "siralama",
      "market",
      "gorev",
      "destekpanel",
      "oda",
      "top",
      "guard",
      "zar",
    ],
    config: {
      flows: [
        { event: "join", channel: "1", text: "Aramıza hoş geldin {uye}!" },
      ],
    },
    lines: bots.map((name, i) => ({
      name,
      line: i === 6 ? "Durduruldu" : "Bağlantı kuruldu",
      at: Date.now() - i * 6400,
    })),
    tickets: "12 talep • Ortalama ilk yanıt 4 dk",
  };
}
function demoChange5(j) {
  const cfg = d.v5.config;
  if (j.kind === "permission") {
    cfg.disabled ??= {};
    const denied = new Set(cfg.disabled[j.group] || []);
    if (j.off) denied.add(j.operation);
    else denied.delete(j.operation);
    cfg.disabled[j.group] = [...denied];
  } else if (j.kind === "rule") {
    cfg.rules ??= {};
    cfg.rules[j.command] = { role: j.role, off: j.off };
  } else if (j.kind === "flows") cfg.flows = j.flows;
  else Object.assign(cfg, j);
}
function role5(selected) {
  return (d.roles || [])
    .map(
      (r) =>
        '<option value="' +
        esc(r.id) +
        '" ' +
        (r.id === selected ? "selected" : "") +
        ">" +
        esc(r.name) +
        "</option>",
    )
    .join("");
}
function live5() {
  if (!$("#terminal5")) return;
  const active = d.bots.filter((b) => b.state === "on"),
    ping = active.map((b) => b.ping).filter((p) => p >= 0);
  $("#health5").innerHTML = [
    ["Aktif bot", active.length + " / " + d.bots.length],
    ["CPU", d.resources.cpu + "%"],
    ["Bellek", d.resources.ram + " MB"],
    [
      "Ortalama ping",
      ping.length
        ? Math.round(ping.reduce((a, b) => a + b, 0) / ping.length) + " ms"
        : "—",
    ],
    ["Hata", d.v5.lines.filter((r) => r.line.startsWith("Hata")).length],
  ]
    .map(
      ([name, value]) =>
        "<div><small>" + name + "</small><b>" + value + "</b></div>",
    )
    .join("");
  const filter = $("#stream5").value;
  $("#terminal5").innerHTML =
    d.v5.lines
      .filter((r) => !filter || r.name === filter)
      .map(
        (r) =>
          "<div><time>" +
          new Date(r.at).toLocaleTimeString("tr-TR") +
          "</time> <b>" +
          esc(r.name) +
          "</b> " +
          esc(r.line) +
          "</div>",
      )
      .join("") || "Henüz kayıt yok.";
  $("#notice5").innerHTML = events(5);
}
function center5() {
  if (!d.v5) return "<section>Güncel bot sürümü bekleniyor.</section>";
  const cfg = d.v5.config,
    channels = d.channels || [];
  const cats = [
    { id: null, name: "Kategorisiz" },
    ...channels.filter((x) => x.type === 4),
  ];
  const map = cats
    .map((cat) => {
      const items = channels.filter(
        (x) => x.type !== 4 && (x.parent || null) === cat.id,
      );
      return items.length || cat.id
        ? "<details open><summary>" +
            esc(cat.name) +
            " · " +
            items.length +
            "</summary>" +
            items
              .map(
                (x) =>
                  "<div>└ " +
                  (x.type === 2 ? "♫ " : "# ") +
                  esc(x.name) +
                  "</div>",
              )
              .join("") +
            "</details>"
        : "";
    })
    .join("");
  return (
    '<div id="ops5"><div class="row wrap">' +
    [
      [1, "Botlar"],
      [10, "Tema"],
      [13, "Kartlar"],
      [12, "Yedek ve kilit"],
      [9, "Oturumlar"],
    ]
      .map(([n, t]) => '<button data-tab="' + n + '">' + t + "</button>")
      .join("") +
    '</div><div class="summary" id="health5"></div>' +
    '<div class="split"><section><div class="row"><h3>Canlı konsol</h3><select id="stream5"><option value="">Tüm botlar</option>' +
    bots.map((n) => "<option>" + n + "</option>").join("") +
    '</select></div><div id="terminal5"></div></section><section><h3>Bildirimler</h3><div id="notice5"></div></section></div>' +
    '<div class="split"><section><h3>Otomasyonlar</h3><p>Guard seçilen olayda kanala mesaj gönderir.</p><form id="flow5"><label>Olay<select name="event"><option value="join">Üye katıldı</option><option value="leave">Üye ayrıldı</option><option value="boost">Takviye başladı</option></select></label><label>Hedef<select required name="channel">' +
    options([0]) +
    '</select></label><label>Mesaj<textarea required maxlength="500" name="text" placeholder="Hoş geldin {uye}! Artık {sayi} kişiyiz."></textarea></label><button class="primary">Akış ekle</button></form>' +
    (cfg.flows || [])
      .map(
        (f, j) =>
          '<div class="row"><p>' +
          esc(
            { join: "Katılım", leave: "Ayrılış", boost: "Takviye" }[f.event],
          ) +
          " → #" +
          esc(channels.find((ch) => ch.id === f.channel)?.name || "Eksik") +
          "<br>" +
          esc(f.text) +
          '</p><button data-remove5="' +
          j +
          '">Sil</button></div>',
      )
      .join("") +
    "</section>" +
    '<section><h3>Komut ve rol izinleri</h3><form id="cmd5"><label>Komut<select name="command">' +
    d.v5.commands
      .map(
        (n) =>
          '<option value="' +
          esc(n) +
          '">/' +
          esc(n) +
          (cfg.rules?.[n]?.off ? " · kapalı" : "") +
          "</option>",
      )
      .join("") +
    '</select></label><label>Gerekli rol<select name="role"></select></label><label><input type="checkbox" name="off"> Komutu kapat</label><p>Discord izinleri de geçerli kalır. /panel bu listeden değiştirilemez.</p><button class="primary">İzni kaydet</button></form><h3>Panel yetkileri</h3><form id="rights5"><label>Panel rolü<select name="group"><option value="admin">Yönetici</option><option value="mod">Moderatör</option></select></label><label>İşlem<select name="operation"></select></label><label><input type="checkbox" name="off"> İşleme izin verme</label><button class="primary">Yetkiyi kaydet</button></form><h3>Destek ekibi</h3><p style="white-space:pre-wrap">' +
    esc(d.v5.tickets) +
    "</p></section></div>" +
    '<div class="split"><section><h3>Koruma ve market</h3><form id="guard5">' +
    [
      ["swear", "Küfür filtresi"],
      ["spam", "Spam · 6 saniyede 6 mesaj"],
      ["ads", "Reklam · davet ve web bağlantıları"],
      ["quarantine", "Yeni hesapları 5 dakika sustur"],
    ]
      .map(
        ([k, s]) =>
          '<label><input type="checkbox" name="' +
          k +
          '" ' +
          (cfg[k] ? "checked" : "") +
          "> " +
          s +
          "</label>",
      )
      .join("") +
    '<label>Güvenilir ID’ler · virgülle ayır<textarea name="trusted" placeholder="Kullanıcı veya bot ID">' +
    esc((cfg.trusted || []).join(", ")) +
    '</textarea></label><label>500 UT Coin · izinsiz kozmetik rol<select name="shop"><option value="">Satış kapalı</option>' +
    role5(cfg.shop) +
    '</select></label><button class="primary">Ayarları kaydet</button></form></section><section><h3>Sunucu haritası</h3><div id="map5">' +
    map +
    "</div></section></div></div>"
  );
}
function mount5() {
  if (!$("#ops5")) return;
  const save = (payload) => confirmAction({ action: "v5", ...payload });
  const cfg = d.v5.config,
    flows = cfg.flows || [];
  $("#stream5").onchange = live5;
  live5();
  $("#flow5").onsubmit = (e) => {
    e.preventDefault();
    if (flows.length >= 12) return toast("En fazla 12 akış.");
    save({
      kind: "flows",
      flows: [...flows, Object.fromEntries(new FormData(e.target))],
    });
  };
  document
    .querySelectorAll("[data-remove5]")
    .forEach(
      (b) =>
        (b.onclick = () =>
          save({
            kind: "flows",
            flows: flows.filter((_, i) => i !== +b.dataset.remove5),
          })),
    );
  const rf = $("#rights5"),
    r = rf.elements;
  r.operation.onchange = () => {
    r.off.checked = !!cfg.disabled?.[r.group.value]?.includes(
      r.operation.value,
    );
  };
  r.group.onchange = () => {
    r.operation.innerHTML = d.v5.limits[r.group.value]
      .map(
        (op) =>
          '<option value="' +
          esc(op) +
          '">' +
          esc(operationsText[op] || op) +
          "</option>",
      )
      .join("");
    r.operation.onchange();
  };
  r.group.onchange();
  rf.onsubmit = (e) => {
    e.preventDefault();
    save({
      kind: "permission",
      group: r.group.value,
      operation: r.operation.value,
      off: r.off.checked,
    });
  };
  const form = $("#cmd5"),
    f = form.elements;
  f.command.onchange = () => {
    const r = cfg.rules?.[f.command.value];
    f.role.innerHTML =
      '<option value="">Standart Discord izinleri</option>' + role5(r?.role);
    f.off.checked = !!r?.off;
  };
  f.command.onchange();
  form.onsubmit = (e) => {
    e.preventDefault();
    save({
      kind: "rule",
      command: f.command.value,
      role: f.role.value,
      off: f.off.checked,
    });
  };
  $("#guard5").onsubmit = (e) => {
    e.preventDefault();
    const x = e.target.elements,
      trusted = x.trusted.value
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean);
    if (trusted.some((id) => !/^\d{17,20}$/.test(id)))
      return toast("ID listesini kontrol et.");
    save({
      kind: "guard",
      trusted,
      shop: x.shop.value,
      spam: x.spam.checked,
      swear: x.swear.checked,
      ads: x.ads.checked,
      quarantine: x.quarantine.checked,
    });
  };
}
