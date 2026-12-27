const $ = (s) => document.querySelector(s),
  app = $("#app"),
  dlg = $("dialog");
const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (ch) => "&#" + ch.charCodeAt(0) + ";");
const icon = (n) =>
  '<svg class="ic" aria-hidden="true"><use href="/icons.svg#' + n + '"/></svg>';
const tabs = [
  "Genel bakış",
  "Botlar",
  "Olay kayıtları",
  "Duyurular",
  "Ayarlar",
  "Destek",
  "Üyeler",
  "İstatistikler",
  "Yayın merkezi",
  "Erişim",
  "Tasarım",
  "Etkinlikler",
  "Güvenlik",
  "Kart stüdyosu",
  "Kontrol merkezi",
];
const symbols = [
  "layout-dashboard",
  "bot",
  "scroll-text",
  "radio",
  "settings-2",
  "ticket",
  "users",
  "chart-no-axes-column",
  "radio",
  "shield-check",
  "sparkles",
  "party-popper",
  "shield-alert",
  "palette",
  "activity",
];
const bots = [
  "Guard",
  "Moderation",
  "Welcome",
  "Stream",
  "Stats",
  "Support",
  "Fun",
  "Voice",
];
const titles = [
  "Güvenlik",
  "Moderasyon",
  "Üyelik",
  "Yayın",
  "Mesaj",
  "Destek",
  "Ekonomi",
  "Ses",
  "Sistem",
];
const icons = [
  "shield-check",
  "shield",
  "heart",
  "radio",
  "chart-no-axes-column",
  "ticket",
  "gamepad-2",
  "headphones",
  "moon",
];
const colors = [
  "#b393ff",
  "#ff908a",
  "#fc91c4",
  "#df8df7",
  "#8db8ff",
  "#ffbf77",
  "#e7cc6d",
  "#55ddc8",
  "#aeadff",
];
const slugs = [
  "guvenlik",
  "moderasyon",
  "uye",
  "yayin",
  "mesaj",
  "destek",
  "ekonomi",
  "ses",
  "sistem",
];
const all = [...bots, "Panel"];
const labels = {
  on: "Çevrimiçi",
  waiting: "Bağlanıyor",
  error: "Hata",
  off: "Kapalı",
  missing: "Token eksik",
};
const fields = {
  kayit:"Kayıt",destekPanel:"Destek paneli",etkinlik:"Etkinlikler",seviye:"Seviye",hosGeldin: "Hoş geldin",
  yayin: "Yayın bildirimi",
  destekKategori: "Destek kategorisi",
  odaOlusturSes: "Oda oluşturma kanalı",
  odaKategori: "Ses kategorisi",
};
const preview = true;
let d,
  username,
  tab = 0,
  period = 24,
  filter = "all",
  query = "",
  toastTimer;
function demo() {
  const at = Date.now(),
    hour = Math.floor(at / 3600000);
  return {
    time: at,
    name: "UnTouchble",
    mode: "izle",
    members: 2486,
    voice: 36,
    ...extraDemo(),
    ...demo4(),
    v5:sample5(),
    tickets: 4,
    requests: [8, 23, 65, 106].map((v, i) => ({
      id: String(i),
      name: "destek-00" + (9 - i),
      created: at - v * 60000,
    })),
    announcements: [
      {
        id: "demo1",
        title: "Topluluk oyun gecesi",
        status: "pending",
        channel: "2",
        when: at + 7200000,
      },
      {
        id: "demo2",
        title: "Haftalık yayın takvimi",
        status: "sent",
        channel: "3",
        when: at - 3600000,
      },
    ],
    settings: { yayin: "2" },
    channels: ["sohbet", "duyurular", "yayınlar"].map((name, i) => ({
      name,
      id: String(i + 1),
      type: 0,
    })),
    logs: {},
    bots: bots.map((name, i) => ({
      name,
      state: i === 6 ? "off" : "on",
      ping: 29 + i * 3,
    })),
    events: [
      ["Welcome", "Aramıza katıldı", "Luna • 2.486 üye", "ok"],
      ["Voice", "Sese katıldı", "Eren → Oyun odası"],
      ["Support", "Talep açıldı", "Nehir • destek-024"],
      ["Guard", "Rol güncellendi", "Manager • Yetki değişikliği", "warn"],
      ["Moderation", "Uyarı verildi", "Sohbet • Spam", "danger"],
      ["Stream", "Kick yayını duyuruldu", "UnTouchble canlı yayında"],
      ["Fun", "Günlük ödül", "Melis • +100 Pati"],
      ["Stats", "Mesaj düzenlendi", "Sohbet kanalı"],
    ].map(([type, title, text, level], i) => ({
      type,
      title,
      text,
      level,
      at: at - (i * i + 1) * 60000,
    })),
    hours: Object.fromEntries(
      Array.from({ length: 168 }, (_, i) => [
        hour - i,
        [
          390, 445, 305, 365, 210, 220, 155, 280, 350, 190, 167, 230, 165, 100,
          75, 165, 143, 70, 30, 40, 25, 55, 70, 110,
        ][i % 24] +
          (i % 7) * 7,
      ]),
    ),
  };
}
function toast(msg) {
  $("#toast").textContent = msg;
  $("#toast").className = "show";
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($("#toast").className = ""), 4400);
}
async function api(){throw Error("Demo")}
const online = () => preview || (d && Date.now() - d.time < 45000);
const chip = (i, color = colors[i]) =>
  '<span class="chip" style="--accent:' +
  color +
  '">' +
  icon(icons[i]) +
  "</span>";
const fmt = (v) => (v == null ? "—" : v.toLocaleString("tr-TR"));
function frame() {
  app.innerHTML = `<aside><div class="brand"><img src="/ut_kralice.png" alt=""><div>UnTouchble<small>YÖNETİM PANELİ</small></div></div>
 <div class="navlabel">SUNUCU</div>${preview ? rolePicker() : ""}<nav>${navItems()
   .map(
     (i) =>
       `<button data-tab="${i}">${icon(symbols[i])}${tabs[i]}${i === 1 ? "<b>8</b>" : ""}</button>`,
   )
   .join("")}</nav>
 <div class="bottom"><button id="install">${icon("download")} Uygulamayı yükle</button><div class="linkstatus"></div><button data-act="logout">${icon("log-out")}${preview ? "Demoyu sıfırla" : "Çıkış yap"}</button></div></aside>
 <main><header><button data-act="menu" aria-label="Menü" class="menu">${icon("menu")}</button><h1></h1><div class="tools"><button id="arrange" aria-label="Düzenle"></button><button id="locale" title="Türkçe / English">${english ? "TR" : "EN"}</button><span class="badge"></span><button title="Yenile" data-act="refresh">${icon("refresh-cw")}</button><button title="Bildirimler" class="bell" data-alerts="1">${icon("bell")}</button><img src="/Profil.gif" alt="Profil"><strong>${esc(username)}<small>${rankNames[rank]}</small></strong></div></header><div id="page"></div></main>`;
  if (preview)
    $("#demoRank").onchange = (e) => {
      rank = e.target.value;
      tab = 0;
      frame();
    };
  render();
}
const hour = () => Math.floor((d.time || Date.now()) / 3600000);
function graph() {
  const n = period === 24 ? 24 : 7,
    k = period === 24 ? 1 : 24;
  const values = Array.from({ length: n }, (_, i) =>
    Array.from(
      { length: k },
      (_, j) => d.hours[hour() - (n - i - 1) * k - j] || 0,
    ).reduce((a, b) => a + b, 0),
  );
  const max = Math.max(4, Math.ceil(Math.max(...values) / 40) * 40);
  const pts = values.map((v, i) => [
    42 + (i * 543) / (n - 1),
    173 - (v / max) * 153,
  ]);
  let path = "M" + pts[0];
  for (let i = 1; i < n; i++) {
    const [a, b] = pts[i - 1],
      [x, y] = pts[i],
      m = (a + x) / 2;
    path += " C" + m + " " + b + " " + m + " " + y + " " + x + " " + y;
  }
  const format = (i) =>
    new Date((hour() - (n - i - 1) * k) * 3600000).toLocaleString(
      "tr-TR",
      n === 7 ? { weekday: "short" } : { hour: "2-digit", minute: "2-digit" },
    );
  return `<svg class="graph" viewBox="0 0 605 206" role="img" aria-label="Mesaj sayısı grafiği"><defs><linearGradient id="grad" x2="0" y2="1"><stop stop-color="#ad7aff" stop-opacity=".42"/><stop offset="1" stop-color="#a975ff" stop-opacity=".02"/></linearGradient></defs>
 ${[0, 1, 2, 3, 4].map((i) => `<text x="0" y="${177 - i * 38.25}">${(max * i) / 4}</text><path d="M42 ${173 - i * 38.25}h543" stroke="#393449" stroke-dasharray="4 5"/>`).join("")}
 <path d="${path} V173 H42Z" fill="url(#grad)"/><path d="${path}" stroke="#b58aff" fill="none" stroke-width="3"/>
 ${pts.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i === n - 1 ? 5 : 3}" fill="#c19aff" stroke="#302449"><title>${format(i)} • ${values[i]} mesaj</title></circle>${n === 7 || i % 4 === 0 || i === n - 1 ? `<text x="${x}" y="201" text-anchor="middle">${format(i)}</text>` : ""}`).join("")}</svg>`;
}
function events(limit = 75) {
  return (
    d.events
      .filter(
        (e) =>
          (limit !== 75 || filter === "all" || filter === e.type) &&
          (limit !== 75 ||
            (e.title + " " + e.text)
              .toLocaleLowerCase("tr")
              .includes(query.toLocaleLowerCase("tr"))),
      )
      .slice(0, limit)
      .map((e) => {
        const i = all.indexOf(e.type);
        return `<div class="event">${chip(i, { danger: "#ff7489", warn: "#ffc267", ok: "#66dfbe" }[e.level])}<div><strong>${esc(e.title)}</strong><small>${esc(e.text)}</small></div><time>${new Date(e.at).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })}</time></div>`;
      })
      .join("") || "<p>Gösterilecek kayıt yok.</p>"
  );
}
function overview() {
  const count = d.bots.filter((b) => b.state === "on").length;
  const amount = Object.entries(d.hours).reduce(
    (sum, [h, v]) => sum + (+h > hour() - 24 ? v : 0),
    0,
  );
  return `<section class="hero"><div><span>✦ &nbsp; ${esc(d.name)}</span><h2>Hoş geldin, UnTouchble!</h2><p>Son 24 saatteki hareketleri takip et.</p><div class="shortcuts"><button data-tab="3">${icon("plus")} Duyuru</button><button data-tab="5">${icon("ticket")} ${fmt(d.tickets)} açık talep</button></div></div><img src="/ut_selam.png" alt=""></section>
 <div class="metrics">${[
   ["users", "Toplam üye", d.members, 0],
   ["audio-lines", "Seste", d.voice, 7],
   ["messages-square", "Mesaj · 24 sa.", amount, 2],
   ["bot", "Aktif bot", count + " / 8", 5],
 ]
   .map(
     ([ic, label, val, i]) =>
       `<section><span class="chip" style="--accent:${colors[i]}">${icon(ic)}</span><div><small>${label}</small><b>${fmt(val)}</b></div></section>`,
   )
   .join("")}</div>
 <div class="split"><section class="chart"><div class="row"><h3>Mesaj trafiği</h3><select id="period" aria-label="Zaman aralığı"><option value="24">Son 24 saat</option><option value="168" ${period === 168 ? "selected" : ""}>Son 7 gün</option></select></div>${graph()}</section>
 <section class="feed"><div class="row"><h3>Son olaylar</h3><button data-tab="2">Tümü ${icon("chevron-right")}</button></div>${events(4)}</section></div>
 <div class="row sub"><h3>Bot durumu</h3><button data-tab="1">Botları yönet ${icon("chevron-right")}</button></div>${botCards(false)}`;
}
function botCards(full = true) {
  return (
    '<div class="grid">' +
    d.bots
      .map(
        ({ name, state, ping, avatar }, i) =>
          `<section><div class="bot">${avatar ? `<img width="40" height="40" style="border-radius:50%" src="${esc(avatar)}">` : chip(i)}<div><strong>${name}</strong><small class="${state}">● &nbsp;${labels[state]}</small></div></div>${full ? `<p>${titles[i]} · ${ping > 0 ? ping + " ms" : "—"}</p><div class="row"><button data-act="${state === "on" ? "stop" : "start"}" data-bot="${name}" ${state === "missing" ? "disabled" : ""}>${icon("power")}${state === "on" ? "Durdur" : "Başlat"}</button><button title="Yeniden başlat" data-act="restart" data-bot="${name}" ${state === "missing" ? "disabled" : ""}>${icon("refresh-cw")}</button></div>` : ""}</section>`,
      )
      .join("") +
    "</div>"
  );
}

function options(types, id) {
  return d.channels
    .filter((ch) => types.includes(ch.type))
    .map(
      (ch) =>
        `<option value="${esc(ch.id)}" ${ch.id === id ? "selected" : ""}># ${esc(ch.name)}</option>`,
    )
    .join("");
}
function render() {
  $("aside").classList.remove("open");
  document
    .querySelectorAll("nav button")
    .forEach((b) => b.classList.toggle("active", +b.dataset.tab === tab));
  $("h1").textContent = tabs[tab];
  $(".badge").textContent = preview
    ? "Önizleme"
    : online()
      ? "Canlı"
      : "Bağlantı yok";
  $(".linkstatus").innerHTML =
    icon("activity") +
    (preview
      ? "Örnek veriler"
      : online()
        ? "Bağlantı açık"
        : "Bağlantı kapalı");
  if (!d && tab !== 9) {
    $("#arrange").hidden = true;
    $("#page").innerHTML =
      "<section><h2>Botlardan veri bekleniyor</h2><p>Bilgisayarında panel.env ayarlarını kontrol et ve baslat.bat dosyasını çalıştır.</p></section>";
    return;
  }
  const pages = [
    overview,
    () => botCards(),
    () =>
      `<section><div class="row wrap"><input id="query" placeholder="Kayıtlarda ara" value="${esc(query)}"><select id="filter" aria-label="Olay türü"><option value="all">Tüm olaylar</option>${all.map((n, i) => `<option ${filter === n ? "selected" : ""} value="${n}">${titles[i]}</option>`).join("")}</select><button data-act="logs" class="primary">${icon("plus")} Log kanallarını kur</button></div><div id="events">${events()}</div></section>`,
    studio,
    () =>
      `<div class="split"><section><h3>Kanal ayarları</h3><form id="settings">${Object.keys(
        fields,
      )
        .map(
          (k) =>
            `<label>${fields[k]}<select name="${k}"><option value="">Seçilmedi</option>${options(k.endsWith("Kategori") ? [4] : k === "odaOlusturSes" ? [2] : [0, 5], d.settings[k])}</select></label>`,
        )
        .join(
          "",
        )}<button class="primary">Değişiklikleri kaydet</button></form></section><section><h3>Özel log kanalları</h3>${all.map((n, i) => `<p class="row">${titles[i]} <span>${d.logs[n] ? "# " + slugs[i] + "-log" : "Kurulmadı"}</span></p>`).join("")}<button class="primary" data-act="logs">Kanalları kur / tamamla</button><p>Guard modu • ${esc(d.mode)}</p></section></div>`,
  ];
  pages.push(
    requests,
    personPage,
    analytics,
    broadcastPage,
    accessPage,
    customize,
    eventPage,
    securityPage,
    studio4,
    center5,
  );
  $("#page").innerHTML = pages[tab]();
  paintTheme(d?.theme);
  document.querySelectorAll("#page [data-tab]").forEach((b) => {
    if (!visible(+b.dataset.tab)) b.hidden = true;
  });
  if (!can("logs"))
    document
      .querySelectorAll('[data-act="logs"]')
      .forEach((b) => (b.hidden = true));
  chromeUI();
  if(tab===14)return mount5();
  if (tab === 11) return bindEvent();
  if (tab === 12) return bindSecurity();
  if (tab === 13) return bindArt();
  if (tab >= 6) return bindExtra();
  if (tab === 3) return bindStudio();
  if (tab === 5) {
    $("#sort").onclick = () => {
      oldest = !oldest;
      render();
    };
    document
      .querySelectorAll(".sample")
      .forEach(
        (b) =>
          (b.onclick = () =>
            toast("Canlı panelde bu bağlantı Discord kanalını açar.")),
      );
    return;
  }
  if ($("#period"))
    $("#period").onchange = (e) => {
      period = +e.target.value;
      render();
    };
  if ($("#filter")) {
    $("#filter").onchange = (e) => {
      filter = e.target.value;
      $("#events").innerHTML = events();
    };
    $("#query").oninput = (e) => {
      query = e.target.value;
      $("#events").innerHTML = events();
    };
  }
  const f = $("#settings");
  if (f)
    f.onsubmit = (e) => {
      e.preventDefault();
      confirmAction({
        action: "settings",
        settings: Object.fromEntries(new FormData(f)),
      });
    };
}
function confirmAction(job, prompt) {
  if (!can(job.action)) return toast("Bu işlem için erişimin yok.");
  const { action, bot } = job;
  if (!online()) return toast("Bot bilgisayarı bağlı değil.");
  const msg = {
    start: "başlatılsın mı?",
    stop: "durdurulsun mu?",
    restart: "yeniden başlatılsın mı?",
    logs: "Guard 9 özel log kanalını kursun mu?",
    send: "Duyuru #" + targetLabel(job.channel) + " kanalına gönderilsin mi?",
    schedule:
      "#" +
      targetLabel(job.channel) +
      " için " +
      timeLabel(job.when || Date.now()) +
      " tarihinde gönderim planlansın mı?",
    cancel: "Planlanan duyuru iptal edilsin mi?",
    settings:
      "Kanal seçimleri bilgisayarındaki config.json dosyasına kaydedilsin mi?",
  };
  dlg.innerHTML = `<h3>${esc(bot)} ${esc(prompt || msg[action] || operationsText[action])}</h3><p>${preview ? "Bu deneme Discord’u etkilemez." : "İşlem botlara iletilecek."}</p><div class="row"><button id="cancel">Vazgeç</button><button class="primary" id="yes">Onayla</button></div>`;
  dlg.showModal();
  $("#cancel").onclick = () => dlg.close();
  $("#yes").onclick = async () => {
    dlg.close();
    try {
      if (preview) {
        if(action==="v5")demoChange5(job);
        preview4(job);
        mutateDemo(job);
        if (bot && action !== "avatar")
          d.bots.find((b) => b.name === bot).state =
            action === "stop" ? "off" : "on";
        if (action === "logs") all.forEach((n) => (d.logs[n] = "demo"));
        updateStudio(job);
        if (action === "settings") d.settings = job.settings;
        d.events.unshift({
          type: "Panel",
          title: "İşlem denendi",
          text: job.title || bot || msg[action] || operationsText[action],
          at: Date.now(),
        });
        render();
        toast("Önizleme güncellendi.");
      } else {
        await api("command", job);
        toast("İşlem sıraya alındı. Sonucu olay kayıtlarından kontrol et.");
        setTimeout(() => refresh(true), 7200);
      }
    } catch (e) {
      toast(e.message);
    }
  };
}
app.onclick = async (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  const { tab: t, act, bot } = b.dataset;
  if (b.dataset.alerts) return d ? openAlerts() : toast("Veri bekleniyor.");
  if (t != null && visible(+t)) {
    tab = +t;
    render();
    window.scrollTo(0, 0);
  } else if (act === "menu") $("aside").classList.toggle("open");
  else if (act === "logout") {
    if (!preview) await api("logout", {});
    
    location.reload();
  } else if (act === "refresh") {
    await refresh(true);
    if (preview) toast("Örnek veriler gösteriliyor.");
  } else if (act) confirmAction({ action: act, bot });
};
async function refresh(){}
username="UnTouchble";Object.assign(operationsText,action4);d=demo();frame();
