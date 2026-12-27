const rankNames = { owner: "Kurucu", admin: "Yönetici", mod: "Moderatör" };
let rank = "owner",
  rights = [],
  seen = 0,
  personQuery = "",
  offset = 0,
  requestNo = 0;
const can = (a) =>
  preview
    ? rank === "owner" ||
      (rank === "admin" &&
        ![
          "v5",
          "start",
          "stop",
          "restart",
          "scene",
          "avatar",
          "lock",
          "unlock",
          "shield",
          "restore",
          "backup",
        ].includes(a)) ||
      ["timeout", "untimeout"].includes(a)
    : rights.includes(a);
const visible = (i) => i===14?rank==="owner":
  rank === "owner" ||
  (rank === "admin" && i !== 1 && i !== 12) ||
  ![1, 3, 4, 8, 10, 11, 12, 13].includes(i);
const navItems = () =>
  [0, 14, 6, 7, 1, 5, 2, 3, 11, 8, 12, 13, 10, 4, 9].filter(visible);
const operationsText = {
  v5:"Kontrol merkezi ayarlarını kaydet",
  timeout: "Sustur",
  untimeout: "Susturmayı kaldır",
  kick: "Sunucudan çıkar",
  ban: "Yasakla",
  addRole: "Rol ver",
  removeRole: "Rol kaldır",
  theme: "Tema rengini kaydet",
  avatar: "Profil fotoğrafını değiştir",
  scene: "Sahneye geç",
  calendar: "Yayın planla",
  unschedule: "Yayını takvimden kaldır",
  welcome: "Karşılamayı kaydet",
  logs: "Log kurulumu",
  restart: "Yeniden başlat",
  stop: "Durdur",
  start: "Başlat",
  send: "Duyuru",
  schedule: "Duyuru planla",
  cancel: "İptal et",
  settings: "Ayarları kaydet",
};
const dateLabel = (t) => (t ? new Date(t).toLocaleDateString("tr-TR") : "—");
const localDay = (t) =>
  new Date(t).toLocaleDateString("sv-SE", { timeZone: "Europe/Istanbul" });
function extraDemo() {
  const at = Date.now();
  return {
    roles: ["Üye", "Dost", "VIP", "Yayıncı"].map((name, i) => ({
      name,
      id: String(i),
      editable: true,
    })),
    theme: "#b58aff",
    resources: { cpu: 4.8, ram: 198 },
    ranks: [
      ["Luna", "Nehir", "Eren", "Mira", "Atlas"],
      ["sohbet", "oyun", "yayın", "medya", "öneri"],
      ["Melis", "Can", "Su", "Onur", "Ece"],
    ].map((a, j) =>
      a.map((name, i) => ({
        name,
        value: [859, 780, 590, 420, 370][i] - (j === 2 ? 350 : 0),
      })),
    ),
    daily: [
      2410, 2416, 2415, 2423, 2431, 2440, 2447, 2455, 2452, 2464, 2470, 2472,
      2480, 2486,
    ].map((v, i) => [localDay(at - (13 - i) * 86400000), v]),
    live: {
      Kick: {
        at,
        live: true,
        viewers: 184,
        peak: 229,
        start: at - 3500000,
        samples: [12, 55, 134, 140, 172, 229, 186, 184],
      },
      TikTok: { at, live: false },
    },
    streams: [
      { name: "Kick", start: at - 86400000, end: at - 79000000, peak: 341 },
      { name: "TikTok", start: at - 169000000, end: at - 165000000, peak: 635 },
    ],
    obs: {
      names: ["Yayın başlıyor", "Sohbet", "Oyun", "Mola", "Kapanış"],
      active: "Sohbet",
    },
    calendar: [
      {
        id: "1",
        title: "Birlikte oyun gecesi",
        platform: "Kick",
        when: at + 86400000,
      },
    ],
    audit: [
      {
        actor: "UnTouchble",
        action: "send",
        at: at - 760000,
        ok: true,
        target: "duyurular",
      },
    ],
  };
}
const samplePeople = () =>
  [
    "Luna",
    "Nehir",
    "Eren",
    "Mira",
    "Atlas",
    "Can",
    "Melis",
    "Su",
    "Ece",
    "Onur",
  ].map((name, i) => ({
    name,
    tag: name.toLowerCase() + "_ut",
    id: String(10000 + i),
    joined: Date.now() - (15 + i) * 86400000,
    created: Date.now() - (500 + i) * 86400000,
    avatar:
      "/ut_" +
      [
        "kalp",
        "cool",
        "oyun",
        "selam",
        "kahve",
        "dusun",
        "onay",
        "sok",
        "kralice",
        "ask",
      ][i] +
      ".png",
    stats: {
      messages: 859 - i * 50,
      minutes: 379 - i * 28,
      xp: 5380 - i * 300,
    },
    roles: ["0", String(1 + (i % 3))],
    history: i % 3 ? [] : ["Sohbet • Uyarı • Spam"],
  }));
let examples = samplePeople();
function personPage() {
  return `<section><div class="row wrap"><input type="search" id="memberSearch" value="${esc(personQuery)}" placeholder="İsim, kullanıcı adı veya ID"><small id="memberTotal"></small></div><div id="people">Üyeler alınıyor…</div><div class="row" id="pager"></div></section>`;
}
async function loadPeople() {
  const n = ++requestNo;
  try {
    let result;
    if (preview) {
      const rows = examples.filter((m) =>
        (m.name + " " + m.tag + " " + m.id)
          .toLocaleLowerCase("tr")
          .includes(personQuery.toLocaleLowerCase("tr")),
      );
      result = { rows, total: rows.length };
    } else
      result = await api(
        "people&q=" + encodeURIComponent(personQuery) + "&offset=" + offset,
      );
    if (n !== requestNo || !$("#people")) return;
    $("#memberTotal").textContent = fmt(result.total) + " üye";
    $("#people").innerHTML =
      result.rows
        .map(
          (m, i) =>
            `<button class="person" data-view="${i}"><img src="${esc(m.avatar)}"><div><strong>${esc(m.name)}</strong><small>@${esc(m.tag)}</small></div><span>${fmt(m.stats.messages || 0)} mesaj</span><small>${dateLabel(m.joined)}</small>${icon("chevron-right")}</button>`,
        )
        .join("") ||
      "<p>Üye bulunamadı. Bağlantı ve Server Members Intent ayarını kontrol et.</p>";
    document
      .querySelectorAll("[data-view]")
      .forEach((b) => (b.onclick = () => profile(result.rows[b.dataset.view])));
    $("#pager").innerHTML =
      `<button id="prev" ${offset ? "" : "disabled"}>Önceki</button><span>${1 + offset / 24}</span><button id="next" ${offset + 24 >= result.total ? "disabled" : ""}>Sonraki</button>`;
    $("#prev").onclick = () => {
      offset -= 24;
      loadPeople();
    };
    $("#next").onclick = () => {
      offset += 24;
      loadPeople();
    };
  } catch (e) {
    toast(e.message);
  }
}
function profile(m) {
  const roles = d.roles || [];
  const history = m.history
    .map(
      (s) =>
        "<li>" +
        esc(s.replace(/<t:(\d+):d>/g, (_, v) => dateLabel(v * 1000))) +
        "</li>",
    )
    .join("");
  dlg.innerHTML = `<div class="row"><div class="author"><img src="${esc(m.avatar)}"><div>${esc(m.name)}<small>@${esc(m.tag)} · ${esc(m.id)}</small></div></div><button id="closeProfile">${icon("x")}</button></div>
 <p>Hesap · ${dateLabel(m.created)} &nbsp; Katılım · ${dateLabel(m.joined)}</p>
 <div class="tags">${
   roles
     .filter((r) => m.roles.includes(r.id))
     .map((r) => "<span>" + esc(r.name) + "</span>")
     .join("") || "Rol yok"
 }</div>
 <div class="summary">${["messages", "minutes", "xp"].map((x, i) => "<div><small>" + ["Mesaj", "Ses (dk)", "XP"][i] + "</small><b>" + fmt(m.stats[x] || 0) + "</b></div>").join("")}</div>
 ${m.timeout > Date.now() ? "<p>Susturma bitişi · " + timeLabel(m.timeout) + "</p>" : ""}
 <details><summary>Ceza geçmişi · ${m.history.length}</summary><ul>${history || "Kayıt yok"}</ul></details>
 <form id="discipline"><label>İşlem<select name="action">${[
   "timeout",
   "untimeout",
   "addRole",
   "removeRole",
   "kick",
   "ban",
 ]
   .filter(can)
   .map((a) => '<option value="' + a + '">' + operationsText[a] + "</option>")
   .join("")}</select></label>
 <label id="duration">Dakika<input type="number" min="1" max="40320" value="10" name="minutes"></label>
 <label id="pickRole">Rol<select name="role"></select></label><label>Gerekçe<input required name="reason" maxlength="300"></label><button class="primary">İşlemi incele</button></form>`;
  $("#closeProfile").onclick = () => dlg.close();
  const f = $("#discipline"),
    el = f.elements;
  function switchAction() {
    const a = el.action.value,
      role = a.endsWith("Role");
    $("#duration").hidden = a !== "timeout";
    el.minutes.disabled = a !== "timeout";
    $("#pickRole").hidden = !role;
    el.role.required = role;
    el.role.innerHTML = roles
      .filter(
        (r) => r.editable && m.roles.includes(r.id) === (a === "removeRole"),
      )
      .map(
        (r) => '<option value="' + esc(r.id) + '">' + esc(r.name) + "</option>",
      )
      .join("");
  }
  el.action.onchange = switchAction;
  switchAction();
  f.onsubmit = (e) => {
    e.preventDefault();
    const action = el.action.value,
      role = el.role.value;
    if (!el.reason.value.trim()) return;
    dlg.close();
    confirmAction(
      {
        action,
        reason: el.reason.value.trim(),
        target: m.id,
        minutes: +el.minutes.value,
        role: action.endsWith("Role") ? role : undefined,
      },
      operationsText[action] +
        " · " +
        m.name +
        " (@" +
        m.tag +
        ") " +
        (action === "timeout"
          ? el.minutes.value + " dk"
          : action.endsWith("Role")
            ? el.role.selectedOptions[0].textContent
            : "") +
        " • " +
        el.reason.value,
    );
  };
  dlg.showModal();
}
function analytics() {
  const daily = d.daily || [],
    res = d.resources || {},
    first = daily[0]?.[1] || 0;
  const changes = daily.map(([date, n], i) => [
    date,
    n,
    i ? n - daily[i - 1][1] : 0,
  ]);
  const max = Math.max(1, ...changes.map((x) => Math.abs(x[2])));
  return `<div class="summary"><div><small>Üye farkı · ${daily.length} ölçüm</small><b>${daily.length > 1 ? daily.at(-1)[1] - first : "—"}</b></div><div><small>CPU · toplam</small><b>%${fmt(res.cpu)}</b></div><div><small>RAM · toplam</small><b>${fmt(res.ram)} MB</b></div></div>
 <section><h3>Günlük üye değişimi</h3><p>İstanbul saatiyle son 30 ölçüm · İlk gün başlangıç değeridir.</p>
 <div class="bars">${changes.map(([date, n, v], i) => `<div title="${date} · ${n} üye"><b>${i ? (v > 0 ? "+" + v : v) : "—"}</b><i style="height:${Math.max(3, (Math.abs(v) / max) * 105)}px;background:${v < 0 ? "#ff8898" : "var(--purple)"}"></i><small>${date.slice(5).split("-").reverse().join(".")}</small></div>`).join("")}</div></section>
 <div class="rankings">${(d.ranks || []).map((rows, i) => `<section><h3>${["Üyeler", "Kanallar", "Yetkililer"][i]}</h3><p>${i === 2 ? "Kayıtlı yönetim işlemleri" : "Toplam mesaj"}</p>${rows.map(({ name, value }, j) => `<div class="row score"><small>${j + 1}</small><strong>${esc(name)}</strong><b>${fmt(value)}</b></div>`).join("") || "Veri bekleniyor"}</section>`).join("")}</div>`;
}
function liveCards() {
  return ["Kick", "TikTok"]
    .map((name) => {
      const s = d.live?.[name],
        known = s && (preview || Date.now() - s.at < 300000);
      return `<section><div class="row"><h3>${name}</h3><small class="${known && s.live ? "on" : ""}">● ${!known ? "Veri yok" : s.live ? "Yayında" : "Çevrimdışı"}</small></div><div class="summary"><div><small>İzleyici</small><b>${known ? fmt(s.viewers) : "—"}</b></div><div><small>Zirve</small><b>${known ? fmt(s.peak) : "—"}</b></div><div><small>Yayın</small><b>${known && s.live ? Math.floor((Date.now() - s.start) / 60000) + " dk" : "—"}</b></div></div><small>${s?.at ? "Son kontrol · " + timeLabel(s.at) : "Stream bağlantısı bekleniyor"}</small></section>`;
    })
    .join("");
}
function broadcastPage() {
  return `<div class="pair" id="liveCards">${liveCards()}</div><div class="pair"><section><h3>Yayın takvimi</h3><p>Cihaz saati · ${esc(Intl.DateTimeFormat().resolvedOptions().timeZone)}</p>
 <form id="calendar"><label>Başlık<input name="title" required maxlength="100"></label><label>Platform<select name="platform"><option>Kick</option><option>TikTok</option></select></label><label>Yayın zamanı<input required type="datetime-local" name="when"></label><button class="primary">Takvime ekle</button></form><div id="agenda">${agenda()}</div></section>
 <div class="side">${can("scene") ? '<section><h3>OBS sahneleri</h3><div id="scenes">' + sceneButtons() + "</div></section>" : ""}
 <section><h3>Yayın geçmişi</h3><div id="past">${past()}</div></section></div></div>`;
}
function past() {
  return (
    (d.streams || [])
      .map(
        (s) =>
          `<div class="event"><div><strong>${esc(s.name)} · ${timeLabel(s.start)}</strong><small>${Math.round((s.end - s.start) / 60000)} dk · Zirve ${fmt(s.peak)}</small></div></div>`,
      )
      .join("") || "<p>Tamamlanan yayın yok.</p>"
  );
}
function sceneButtons() {
  return (
    (d.obs?.names || [])
      .map(
        (name, i) =>
          `<button data-scene="${i}" class="${name === d.obs.active ? "active" : ""}">${icon("radio")}${esc(name)}</button>`,
      )
      .join("") || "<p>Yerel OBS bağlantısı kapalı.</p>"
  );
}
function agenda() {
  return (
    (d.calendar || [])
      .filter((x) => x.when > Date.now())
      .map(
        (x) =>
          `<div class="event"><div><strong>${esc(x.title)}</strong><small>${esc(x.platform)} · ${timeLabel(x.when)}</small></div><button title="Kaldır" data-unschedule="${esc(x.id)}">${icon("x")}</button></div>`,
      )
      .join("") || "<p>Yaklaşan yayın yok.</p>"
  );
}
function updateLive() {
  if (!$("#liveCards")) return;
  $("#liveCards").innerHTML = liveCards();
  $("#agenda").innerHTML = agenda();
  $("#past").innerHTML = past();
  if ($("#scenes")) $("#scenes").innerHTML = sceneButtons();
}

function auditRows() {
  return (
    (d?.audit || [])
      .map(
        (x) =>
          `<div class="event">${chip(0, x.ok ? "#70dbc0" : "#ff788c")}<div><strong>${esc(operationsText[x.action] || x.action)} · ${x.ok ? "Başarılı" : "Başarısız"}</strong><small>${esc(x.actor)} → ${esc(x.target)}</small></div><time>${timeLabel(x.at)}</time></div>`,
      )
      .join("") || "<p>Kayıt yok.</p>"
  );
}
function accessPage() {
  return `<div class="pair"><div class="side"><section><h3>${rankNames[rank]} yetkileri</h3><p>Discord ile giriş yapan hesabın işlem izinleri</p><div class="tags">${Object.keys(
    operationsText,
  )
    .filter(can)
    .map((k) => "<span>" + operationsText[k] + "</span>")
    .join(
      "",
    )}</div></section><section><h3>Aktif oturumlar</h3><div id="sessions"></div></section></div><section><h3>Yönetici işlem geçmişi</h3><div id="auditRows">${auditRows()}</div></section></div>`;
}
let sessionDemo = [
  {
    sid: "1",
    current: true,
    name: "UnTouchble",
    role: "owner",
    started: Date.now() - 400000,
  },
  { sid: "2", name: "Luna", role: "mod", started: Date.now() - 940000 },
];
async function sessions() {
  try {
    const { rows } = preview
      ? {
          rows: sessionDemo
            .filter((s) => rank === "owner" || s.current)
            .map((s) => (s.current ? { ...s, role: rank } : s)),
        }
      : await api("sessions");
    if (!$("#sessions")) return;
    $("#sessions").innerHTML = rows
      .map(
        (x) =>
          `<div class="event"><div><strong>${esc(x.name)} · ${esc(rankNames[x.role])}</strong><small>${timeLabel(x.started)} ${x.current ? " · Bu cihaz" : ""}</small></div><button data-revoke="${esc(x.sid)}">Kapat</button></div>`,
      )
      .join("");
    $("#sessions").onclick = async (e) => {
      const sid = e.target.closest("[data-revoke]")?.dataset.revoke;
      if (!sid || !confirm("Seçili oturumu kapatmak istiyor musun?")) return;
      try {
        if (preview) sessionDemo = sessionDemo.filter((s) => s.sid !== sid);
        else await api("revoke", { sid });
        if (rows.find((x) => x.sid === sid)?.current) {
          location.href = "/";
          location.reload();
          return;
        }
        await sessions();
      } catch (e) {
        toast(e.message);
      }
    };
  } catch (e) {
    toast(e.message);
  }
}
function customize() {
  const w = d.welcome || {
    title: "Hoş geldin, {uye}!",
    text: "Seninle birlikte {sayi} kişiyiz. 💜",
    color: "#c68aff",
    face: "selam",
  };
  return `<div class="pair"><section><h3>Hoş geldin kartı</h3><p>{uye} kullanıcı adını, {sayi} üye sayısını gösterir.</p>
 <form id="welcome"><label>Başlık<input required maxlength="110" name="title" value="${esc(w.title)}"></label><label>Mesaj<textarea rows="3" required maxlength="1200" name="text">${esc(w.text)}</textarea></label><label>Karakter<select name="face">${["selam", "kalp", "oyun", "cool"].map((f, i) => "<option " + (f === w.face ? "selected" : "") + ' value="' + f + '">' + ["Selam", "Kalp", "Oyun", "Gözlük"][i] + "</option>").join("")}</select></label><label>Vurgu<input type="color" name="color" value="${esc(w.color)}"></label><article id="card"></article><button class="primary">Kartı kaydet</button></form></section>
 <div class="side"><section><h3>Panel teması</h3><form id="theme"><label>Vurgu rengi<input type="color" name="color" value="${esc(d.theme || "#b58aff")}"></label><button class="primary">Temayı kaydet</button></form></section>
 ${can("avatar") ? `<section><h3>Bot profil fotoğrafı</h3><form id="avatar"><label>Bot<select name="bot">${bots.map((b) => "<option>" + b + "</option>").join("")}</select></label><label>Görsel<input type="file" accept="image/png,image/jpeg,image/webp" required></label><canvas width="256" height="256"></canvas><button class="primary" disabled>Profil fotoğrafını değiştir</button></form></section>` : ""}</div></div>`;
}
function paintTheme(color) {
  if (/^#[0-9a-f]{6}$/i.test(color))
    document.body.style.setProperty("--purple", color);
}
function design() {
  const w = $("#welcome");
  w.oninput = () => {
    const item = Object.fromEntries(new FormData(w));
    const fill = (s) =>
      esc(
        s
          .replaceAll("{uye}", "Luna")
          .replaceAll("{sayi}", String(d.members || 0)),
      );
    $("#card").style.borderColor = item.color;
    $("#card").innerHTML =
      '<img alt="" src="/ut_' +
      item.face +
      '.png"><strong>' +
      fill(item.title) +
      "</strong><p>" +
      fill(item.text) +
      "</p>";
  };
  w.oninput();
  for (const id of ["welcome", "theme"])
    $("#" + id).onsubmit = (e) => {
      e.preventDefault();
      confirmAction({
        action: id,
        ...Object.fromEntries(new FormData(e.target)),
      });
    };
  $("#theme").oninput = (e) => paintTheme(e.target.value);
  const f = $("#avatar");
  if (!f) return;
  const canvas = $("canvas");
  let image;
  f.onchange = async (e) => {
    if (e.target.type !== "file") return;
    $("#avatar button").disabled = true;
    try {
      const file = e.target.files[0];
      if (
        !file ||
        file.size > 8e6 ||
        !["image/png", "image/jpeg", "image/webp"].includes(file.type)
      )
        throw Error();
      const bitmap = await createImageBitmap(file);
      const size = Math.min(bitmap.width, bitmap.height);
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, 256, 256);
      ctx.drawImage(
        bitmap,
        (bitmap.width - size) / 2,
        (bitmap.height - size) / 2,
        size,
        size,
        0,
        0,
        256,
        256,
      );
      bitmap.close();
      image = canvas.toDataURL("image/png");
      $("#avatar button").disabled = false;
    } catch {
      toast("8 MB altı PNG, JPEG veya WebP seç.");
    }
  };
  f.onsubmit = (e) => {
    e.preventDefault();
    confirmAction({ action: "avatar", image, bot: f.elements.bot.value });
  };
}
function openAlerts() {
  seen = Date.now();
  $(".bell")?.classList.remove("dot");
  dlg.innerHTML =
    '<div class="row"><h3>Bildirim merkezi</h3><button id="closeAlerts">' +
    icon("x") +
    '</button></div><div id="alerts">' +
    events(12) +
    "</div>";
  $("#closeAlerts").onclick = () => dlg.close();
  dlg.showModal();
}
function bindExtra() {
  if (tab === 6) {
    let delay;
    $("#memberSearch").oninput = (e) => {
      personQuery = e.target.value;
      offset = 0;
      clearTimeout(delay);
      delay = setTimeout(loadPeople, 220);
    };
    loadPeople();
  }
  if (tab === 8) {
    $("#calendar").onsubmit = (e) => {
      e.preventDefault();
      const j = Object.fromEntries(new FormData(e.target));
      j.when = new Date(j.when).getTime();
      if (!(j.when > Date.now())) return toast("Gelecek bir zaman seç.");
      confirmAction(
        { ...j, action: "calendar" },
        "Yayını takvime ekle · " + j.title + " · " + timeLabel(j.when),
      );
    };
    $("#agenda").onclick = (e) => {
      const id = e.target.closest("[data-unschedule]")?.dataset.unschedule;
      if (id) confirmAction({ action: "unschedule", id });
    };
    if ($("#scenes"))
      $("#scenes").onclick = (e) => {
        const i = e.target.closest("[data-scene]")?.dataset.scene;
        if (i != null)
          confirmAction(
            { action: "scene", scene: d.obs.names[i] },
            "OBS sahnesine geç · " + d.obs.names[i],
          );
      };
  }
  if (tab === 9) sessions();
  if (tab === 10) design();
}
function mutateDemo(j) {
  const m = examples.find((x) => x.id === j.target);
  if (m) {
    if (j.action === "addRole") m.roles.push(j.role);
    else if (j.action === "removeRole")
      m.roles = m.roles.filter((x) => x !== j.role);
    else {
      m.history.unshift(operationsText[j.action] + " • " + j.reason);
      m.timeout =
        j.action === "timeout" ? Date.now() + j.minutes * 60000 : null;
    }
    if (["kick", "ban"].includes(j.action))
      examples = examples.filter((x) => x !== m);
  }
  if (j.action === "avatar")
    d.bots.find((b) => b.name === j.bot).avatar = j.image;
  if (j.action === "theme") d.theme = j.color;
  if (j.action === "welcome") d.welcome = j;
  if (j.action === "calendar")
    d.calendar.push({ ...j, id: String(Date.now()) });
  if (j.action === "unschedule")
    d.calendar = d.calendar.filter((x) => x.id !== j.id);
  if (j.action === "scene") d.obs.active = j.scene;
  d.audit.unshift({
    at: Date.now(),
    actor: username,
    action: j.action,
    target: j.target || j.bot || j.channel || j.scene,
    ok: true,
  });
}

let blocks = [];
function bindBlocks(paint) {
  const list = $("#blocks");
  let drag;
  function move(from, to) {
    if (to < 0 || to >= blocks.length || from === to) return;
    blocks.splice(to, 0, ...blocks.splice(from, 1));
    draw();
  }
  function draw() {
    list.innerHTML = blocks
      .map(
        (b, i) =>
          `<div draggable="true" class="block" data-pos="${i}"><div class="row">${icon("menu")} Alan ${i + 1}<button type="button" title="Yukarı">↑</button><button type="button" title="Aşağı">↓</button><button type="button" title="Sil">×</button></div><input aria-label="Alan başlığı" placeholder="Alan başlığı" maxlength="60" required value="${esc(b.name)}"><textarea aria-label="Alan içeriği" placeholder="İçerik" required maxlength="400">${esc(b.value)}</textarea></div>`,
      )
      .join("");
    list.querySelectorAll(".block").forEach((el, i) => {
      const buttons = el.querySelectorAll("button");
      buttons[0].onclick = () => move(i, i - 1);
      buttons[1].onclick = () => move(i, i + 1);
      buttons[2].onclick = () => {
        blocks.splice(i, 1);
        draw();
      };
      el.querySelector("input").oninput = (e) =>
        (blocks[i].name = e.target.value);
      el.querySelector("textarea").oninput = (e) =>
        (blocks[i].value = e.target.value);
      el.ondragstart = (e) => {
        drag = i;
        e.dataTransfer.setData("text/plain", String(i));
      };
      el.ondragover = (e) => e.preventDefault();
      el.ondrop = (e) => {
        e.preventDefault();
        if (Number.isInteger(drag)) move(drag, i);
        drag = undefined;
      };
      el.ondragend = () => (drag = undefined);
    });
    $("#addBlock").disabled = blocks.length >= 4;
    paint();
  }
  $("#addBlock").onclick = () => {
    if (blocks.length < 4) blocks.push({ name: "", value: "" });
    draw();
  };
  draw();
  return draw;
}
function rolePicker() {
  return (
    '<select id="demoRank" aria-label="Örnek yetki">' +
    Object.entries(rankNames)
      .map(
        ([value, name]) =>
          '<option value="' +
          value +
          '" ' +
          (value === rank ? "selected" : "") +
          ">" +
          name +
          "</option>",
      )
      .join("") +
    "</select>"
  );
}
