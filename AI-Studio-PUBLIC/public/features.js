const types4 = {
  giveaway: "Çekiliş",
  poll: "Anket",
  teams: "Turnuva",
  queue: "Oyun sırası",
};
const action4 = {
  eventCreate: "Etkinlik oluştur",
  eventClose: "Etkinliği bitir",
  eventNext: "Sıradaki oyuncu",
  eventAdvance: "Turu sonuçlandır",
  backup: "Yedek al",
  restore: "Yedekten geri yükle",
  lock: "Acil kilitle",
  unlock: "Kilidi kaldır",
  shield: "Korumayı kaydet",
  art: "Kartı uygula",
};
const sampleNames = [
  "Luna",
  "Eren",
  "Melis",
  "Can",
  "Atlas",
  "Nehir",
  "Mira",
  "Su",
];
const sampleEntries = () =>
  sampleNames.map((name, i) => ({ name, id: String(i), vote: i % 2 }));
function demo4() {
  return {
    activities: Object.keys(types4).map((kind, i) => ({
      id: "e" + i,
      kind,
      title: [
        "Yayıncı kulaklığı",
        "Bu akşam ne oynayalım?",
        "Takım ligi",
        "Birlikte oynayalım",
      ][i],
      people: sampleEntries(),
      end: Date.now() + 3600000,
      options: kind === "poll" ? ["Minecraft", "Valorant"] : [],
      size: 2,
      closed: false,
    })),
    art: {},
    security: {
      locked: false,
      config: { raid: false, threshold: 6, age: 7, words: [], domains: [] },
      suspects: [{ name: "Luna", age: 2, at: Date.now(), id: "10000" }],
      backups: [],
    },
  };
}
let chosen = "",
  lastWinner = "";
function activity() {
  return d.activities?.find((x) => x.id === chosen) || d.activities?.[0];
}
function newEvent() {
  dlg.innerHTML = `<div class="row"><h3>Yeni etkinlik</h3><button id="closeNew">${icon("x")}</button></div><form id="createEvent">
 <label>Tür<select name="kind">${Object.entries(types4)
   .map(([value, title]) => `<option value="${value}">${title}</option>`)
   .join("")}</select></label>
 <label>Başlık<input name="title" required maxlength="100"></label>
 <label>Discord kanalı<select required name="channel">${options([0, 5], d.settings.etkinlik||d.settings.yayin)}</select></label>
 <label id="pollOptions">Seçenekler · Her satıra bir seçenek<textarea name="choices" rows="4"></textarea></label>
 <label id="teamSize">Takım başına kişi<input type="number" value="2" min="2" max="10" name="size"></label>
 <label>Katılım bitişi<input type="datetime-local" required name="end"></label>
 <button class="primary">Etkinlik oluştur</button></form>`;
  const f = $("#createEvent"),
    els = f.elements;
  $("#closeNew").onclick = () => dlg.close();
  els.kind.onchange = () => {
    $("#pollOptions").hidden = els.kind.value !== "poll";
    $("#teamSize").hidden = els.kind.value !== "teams";
  };
  els.kind.onchange();
  const end = new Date(Date.now() + 3600000);
  els.end.value = new Date(+end - end.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
  f.onsubmit = (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(f)),
      opts = data.choices
        .split("\n")
        .map((x) => x.trim())
        .filter(Boolean);
    const when = +new Date(data.end);
    if (
      !data.title.trim() ||
      when < Date.now() + 30000 ||
      when > Date.now() + 31 * 86400000
    )
      return alert(
        tt(
          "31 gün içinde bir bitiş zamanı ve başlık seç.",
          "Enter a title and an end time within 31 days.",
        ),
      );
    if (
      data.kind === "poll" &&
      (opts.length < 2 ||
        opts.length > 5 ||
        opts.some((x) => x.length > 60) ||
        new Set(opts).size !== opts.length)
    )
      return alert(
        tt("2–5 farklı seçenek gir.", "Enter 2–5 distinct choices."),
      );
    dlg.close();
    chosen = "";
    confirmAction(
      {
        action: "eventCreate",
        kind: data.kind,
        title: data.title,
        channel: data.channel,
        end: when,
        size: +data.size,
        options: data.kind === "poll" ? opts : [],
      },
      tt("Discord’da yayınla", "Post to Discord") + " · " + data.title,
    );
  };
  dlg.showModal();
}
function eventPage() {
  return `<div class="row wrap spaceRow"><select id="activityList" aria-label="Etkinlikler">${eventOptions()}</select><button class="primary" id="newEvent">${icon("plus")} Yeni etkinlik</button></div><div id="eventBody">${eventContent()}</div>`;
}
function eventOptions() {
  return (d.activities || [])
    .map(
      (x) =>
        `<option value="${esc(x.id)}" ${x.id === chosen ? "selected" : ""}>${esc(x.title)} · ${types4[x.kind]}</option>`,
    )
    .join("");
}
function eventContent() {
  const e = activity();
  if (!e)
    return "<section>Henüz etkinlik yok. Fun botunu aç ve bir etkinlik oluştur.</section>";
  const people = e.people;
  let main = "";
  if (e.kind === "giveaway")
    main = `<div class="wheelBox"><canvas width="620" height="620" id="wheel"></canvas></div><div id="winner"></div>`;
  if (e.kind === "poll")
    main = e.options
      .map((x, i) => {
        const n = people.filter((p) => p.vote === i).length;
        return `<p class="row"><strong>${esc(x)}</strong>${n} · ${Math.round((100 * n) / Math.max(1, people.length))}%</p><progress max="${Math.max(1, people.length)}" value="${n}"></progress>`;
      })
      .join("");
  if (e.kind === "queue")
    main = `<article><strong>Şu an oynayan</strong><p>${esc(e.current?.name || "—")}</p></article><p>Sıradaki oyuncu · ${esc(people[0]?.name || "—")}</p>${!e.closed && people.length ? '<button id="nextPlayer" class="primary">Sıradaki oyuncu</button>' : ""}`;
  if (e.kind === "teams")
    main = e.teams?.length
      ? `<h3>${e.teams.length === 1 ? "🏆 Kazanan" : "Tur " + e.round}</h3>${e.teams.map((team, i) => `<label class="team"><input type="radio" name="pair${Math.floor(i / 2)}" value="${i % 2}" ${i % 2 === 0 && i === e.teams.length - 1 ? "checked disabled" : ""}> ${i + 1} · ${team.map((x) => esc(x.name)).join(" + ")}</label>${i % 2 ? "<hr>" : ""}`).join("")}${e.teams.length > 1 ? '<p>Her eşleşmenin kazananını seç.</p><button id="advance" class="primary">Turu sonuçlandır</button>' : ""}`
      : `<p>Takım başına kişi · ${e.size}</p><p>Katılım bitince takımlar rastgele oluşturulur.</p>`;
  return `<div class="eventLayout"><section><div class="row"><h3>${esc(e.title)}</h3><small>${types4[e.kind]}</small></div>
 <p>${e.closed ? "Tamamlandı" : "Katılım bitişi · " + timeLabel(e.end)}</p>${main}
 <div class="row wrap spaceRow">${!e.closed ? `<button class="primary" id="endEvent">${e.kind === "giveaway" ? "Çarkı çevir" : "Katılımı bitir"}</button>` : ""}${preview && !e.closed ? '<button id="demoJoin">Örnek katılım</button>' : ""}</div></section>
 <section><div class="row"><h3>Katılımcılar</h3><span class="badge">${people.length}</span></div><div class="attendees">${people.map((p, i) => `<div class="event"><small>${i + 1}</small><strong>${esc(p.name)}</strong></div>`).join("") || "<p>Discord üzerinden katılım bekleniyor.</p>"}</div></section></div>`;
}
function wheel() {
  const canvas = $("#wheel"),
    e = activity();
  if (!canvas) return;
  const ctx = canvas.getContext("2d"),
    n = e.people.length || 1,
    step = (Math.PI * 2) / n;
  ctx.translate(310, 310);
  for (let i = 0; i < n; i++) {
    ctx.save();
    ctx.rotate(i * step);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 304, -step / 2, step / 2);
    ctx.closePath();
    ctx.fillStyle = [
      "#9770ed",
      "#d75aa8",
      "#5569cb",
      "#319e9c",
      "#8955b5",
      "#c45f87",
      "#4956b0",
    ][i % 7];
    ctx.fill();
    ctx.strokeStyle = "#ffffff36";
    ctx.lineWidth = 2;
    ctx.stroke();
    if (n <= 60) {
      ctx.textAlign = "right";
      ctx.fillStyle = "white";
      ctx.font = "bold " + Math.min(27, 850 / n) + "px Manrope";
      ctx.fillText(e.people[i]?.name || "✦", 275, 7, 180);
    }
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 56, 0, Math.PI * 2);
  ctx.fillStyle = "#281946";
  ctx.fill();
  ctx.strokeStyle = "white";
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = "white";
  ctx.font = "44px sans-serif";
  ctx.fillText("✦", 0, 15);
  if (e.winner) {
    const i = e.people.findIndex((x) => x.id === e.winner.id),
      end = 1800 - 90 - (360 * i) / n;
    const spin =
      e.id !== lastWinner &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches;
    lastWinner = e.id;
    const reveal = () => {
      if (canvas.isConnected) $("#winner").textContent = "🏆 " + e.winner.name;
    };
    canvas.style.rotate = end + "deg";
    if (spin)
      canvas.animate([{ rotate: "0deg" }, { rotate: end + "deg" }], {
        duration: 3500,
        easing: "cubic-bezier(.12,.63,.12,1)",
      }).onfinish = reveal;
    else reveal();
  }
}
function bindEvent() {
  $("#newEvent").onclick = newEvent;
  $("#activityList").onchange = (e) => {
    chosen = e.target.value;
    render();
  };
  const item = activity();
  if (!item) return;
  wheel();
  if ($("#demoJoin"))
    $("#demoJoin").onclick = () => {
      item.people.push({
        name: "Pati " + (item.people.length + 1),
        id: crypto.randomUUID(),
        vote: 0,
      });
      render();
    };
  if ($("#endEvent"))
    $("#endEvent").onclick = () =>
      confirmAction(
        { action: "eventClose", id: item.id },
        tt("Katılımı bitir", "Close entries") + " · " + item.title,
      );
  if ($("#nextPlayer"))
    $("#nextPlayer").onclick = () =>
      confirmAction({ action: "eventNext", id: item.id });
  if ($("#advance"))
    $("#advance").onclick = () => {
      const choices = Array.from(
        { length: Math.floor(item.teams.length / 2) },
        (_, i) => $("input[name=pair" + i + "]:checked")?.value,
      )
        .filter(Boolean)
        .map(Number);
      if (choices.length !== Math.floor(item.teams.length / 2))
        return toast(tt("Kazananları seç.", "Choose the winners."));
      confirmAction({ action: "eventAdvance", id: item.id, choices });
    };
}
function eventDemo(j) {
  const e = activity();
  if (j.action === "eventCreate") {
    d.activities.unshift({
      ...j,
      id: crypto.randomUUID(),
      people: [],
      closed: false,
    });
    chosen = "";
  }
  if (j.action === "eventNext") e.current = e.people.shift();
  if (j.action === "eventClose") {
    e.closed = true;
    if (e.kind === "giveaway" && e.people.length)
      e.winner = e.people[Math.floor(Math.random() * e.people.length)];
    if (e.kind === "teams") {
      e.round = 1;
      e.teams = Array.from(
        { length: Math.ceil(e.people.length / e.size) },
        () => [],
      );
      e.people
        .slice()
        .sort(() => Math.random() - 0.5)
        .forEach((p, i) => e.teams[i % e.teams.length].push(p));
    }
  }
  if (j.action === "eventAdvance") {
    e.teams = e.teams.filter(
      (t, i) =>
        (i === e.teams.length - 1 && i % 2 === 0) ||
        j.choices[Math.floor(i / 2)] === i % 2,
    );
    e.round++;
  }
}

function secSummary() {
  const s = d.security;
  return `<div class="row wrap"><h3>${s.locked ? "Kilit etkin" : "Acil durum"}</h3><button class="red" data-security="${s.locked ? "unlock" : "lock"}">${icon(s.locked ? "unlock" : "lock")}${s.locked ? "Kilidi kaldır" : "Sunucuyu kilitle"}</button></div><p>Metin gönderimini ve yeni ses bağlantılarını sınırlar. Yöneticiler etkilenmez.</p>
 <div class="row wrap"><h3>Yerel yedekler</h3><button data-security="backup" ${s.locked ? "disabled" : ""}>${icon("plus")}Yedek al</button></div>
 ${s.backups.map((b) => `<div class="event"><div><strong>${timeLabel(b.at)}</strong><small>${b.rooms} kanal · ${b.roles} rol</small></div><button data-security="restore" data-backup="${b.id}" ${s.locked ? "disabled" : ""}>${icon("rotate-ccw")}Geri yükle</button></div>`).join("") || "<p>Yedek yok.</p>"}
 <p>Eksik kanallar ve temel roller geri oluşturulur. Mesajlar, üye atamaları ve yüksek yetkili roller geri yüklenmez.</p>`;
}
function suspectRows() {
  return (
    d.security.suspects
      .map(
        (p) =>
          `<div class="event">${chip(0, "#fea98d")}<div><strong>${esc(p.name)}</strong><small>${esc(p.id)} · ${p.age} gün · ${timeLabel(p.at)}</small></div><small>${p.surge ? "Yoğun giriş" : "Yeni hesap"}</small></div>`,
      )
      .join("") || "<p>Şüpheli giriş yok.</p>"
  );
}
function securityPage() {
  const x = d.security.config;
  return `<div class="pair"><section><h3>Anti-raid</h3><p>Eşik aşılınca yeni katılanlara 5 dakika zaman aşımı uygular.</p>
 <form id="shield"><label class="team"><input type="checkbox" name="raid" ${x.raid ? "checked" : ""}> Otomatik müdahale</label>
 <label>30 saniyede giriş eşiği<input name="threshold" type="number" required min="3" max="100" value="${x.threshold}"></label>
 <label>Şüpheli hesap yaşı (gün)<input name="age" type="number" required min="0" max="365" value="${x.age}"></label>
 <h3>Discord AutoMod</h3><label>Yasaklı kelimeler<textarea name="words" rows="3" placeholder="Her satıra bir kelime">${esc(x.words.join("\n"))}</textarea></label>
 <label>Engellenecek alan adları<textarea name="domains" rows="3" placeholder="example.org">${esc(x.domains.join("\n"))}</textarea></label>
 <button class="primary">Korumayı kaydet</button></form></section>
 <div class="side"><section id="secSummary">${secSummary()}</section><section><h3>Şüpheli hesaplar</h3><div id="suspects">${suspectRows()}</div></section></div></div>`;
}
function bindSecurity() {
  $("#shield").onsubmit = (e) => {
    e.preventDefault();
    const f = e.target.elements,
      split = (x) => [
        ...new Set(
          x.value
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean),
        ),
      ];
    const words = split(f.words),
      domains = split(f.domains);
    if (
      [...words, ...domains].some((x) => x.length > 55 || x.includes("*")) ||
      Math.max(words.length, domains.length) > 100
    )
      return toast(
        tt(
          "En fazla 100 satır, 55 karakter. * kullanma.",
          "Max 100 lines of 55 characters each. No * allowed.",
        ),
      );
    confirmAction({
      action: "shield",
      raid: f.raid.checked,
      age: +f.age.value,
      threshold: +f.threshold.value,
      words,
      domains,
    });
  };
  $("#secSummary").onclick = (e) => {
    const b = e.target.closest("[data-security]");
    if (!b) return;
    const action = b.dataset.security;
    const prompts = {
      lock: tt(
        "Yazmayı ve yeni ses bağlantılarını kilitle?",
        "Lock messaging and new voice connections?",
      ),
      restore: tt(
        "Kanal ayarlarını ve temel rolleri seçilen yedekten geri yükle?",
        "Restore channel settings and ordinary roles from this backup?",
      ),
    };
    confirmAction({ action, id: b.dataset.backup }, prompts[action]);
  };
}
function preview4(j) {
  eventDemo(j);
  const s = d.security;
  if (j.action === "backup")
    s.backups.unshift({
      id: crypto.randomUUID(),
      at: Date.now(),
      rooms: 23,
      roles: 10,
    });
  if (j.action === "shield") s.config = j;
  if (["lock", "unlock"].includes(j.action)) s.locked = j.action === "lock";
  if (j.action === "art")
    d.art[j.kind] = j.disabled
      ? null
      : { name: j.design.name, channel: j.channel };
}
function refresh4(before, force) {
  if (tab === 11) {
    if (JSON.stringify(d.activities) !== JSON.stringify(before.activities))
      render();
    return true;
  }
  if (tab === 12 && $("#secSummary")) {
    if (JSON.stringify(d.security) !== JSON.stringify(before.security)) {
      $("#secSummary").innerHTML = secSummary();
      $("#suspects").innerHTML = suspectRows();
    }
    return true;
  }
  if (tab === 13) {
    if ($("#applied")) $("#applied").innerHTML = applied();
    return true;
  }
  return editing && tab === 0;
}

