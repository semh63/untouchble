const templates = [
  [
    "Yayın",
    "oyun",
    "🔴 Yayın başladı!",
    "Kahveni kap, sohbete bekliyorum! 💜\n\nhttps://kick.com/",
    "#b48bff",
  ],
  [
    "Oyun gecesi",
    "cool",
    "🎮 Bu akşam birlikte oynuyoruz",
    "Oyunu siz seçin! Katılmak isteyenler oyun odasında buluşsun.",
    "#59d3ba",
  ],
  [
    "Topluluk",
    "kalp",
    "💜 Haftanın sohbeti",
    "Bu hafta en çok hangi oyunu izlemek istiyorsun? Önerilerini sohbet kanalına bırak.",
    "#ff85b5",
  ],
];
const timeLabel = (t) =>
  new Date(t).toLocaleString("tr-TR", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
const targetLabel = (id) =>
  d.channels.find((ch) => ch.id === id)?.name || "Kanal bulunamadı";
const planLabels = {
  pending: "Planlandı",
  sent: "Gönderildi",
  cancelled: "İptal edildi",
  expired: "Süresi geçti",
  failed: "Hata",
  unknown: "Kontrol et",
};
function planList() {
  return (
    (d.announcements || [])
      .map(
        (row) =>
          `<div class="event plan">${chip(3)}<div><strong>${esc(row.title)}</strong><small>#${esc(targetLabel(row.channel))} · ${timeLabel(row.when)}</small></div><span class="status ${row.status}">${planLabels[row.status]}</span>${row.status === "pending" ? `<button data-cancel="${esc(row.id)}" title="Planı iptal et" aria-label="Planı iptal et">${icon("x")}</button>` : ""}</div>`,
      )
      .join("") || "<p>Henüz planlanmış duyuru yok.</p>"
  );
}
function studio() {
  return `<div class="templates">${templates.map(([label, face, , , color], i) => `<button data-template="${i}" style="--accent:${color}"><img src="/ut_${face}.png" alt="">${label}${icon("chevron-right")}</button>`).join("")}</div>
 <div class="split studio"><section><div class="row"><h3>Yeni duyuru</h3><button id="clear">Temizle</button></div>
 <form id="send"><label>Metin kanalı<select required name="channel"><option value="">Kanal seç</option>${options([0, 5], d.settings.yayin)}</select></label>
 <label>Başlık<input required name="title" maxlength="200" placeholder="Bu akşam yayındayız!"></label>
 <label>Mesaj<textarea required maxlength="3500" name="text" rows="5" placeholder="Duyurunu yaz…"></textarea></label>
 <div id="blocks"></div><button id="addBlock" type="button">+ Embed alanı ekle</button><div class="row paints"><label>Vurgu rengi<input name="color" type="color" value="#b48bff"></label><small id="length"></small></div>
 <label>Gönderim<select name="mode"><option value="send">Şimdi gönder</option><option value="schedule">Tarih ve saat seç</option></select></label>
 <div id="later" hidden><label>Tarih ve saat · ${esc(Intl.DateTimeFormat().resolvedOptions().timeZone)}<input type="datetime-local" name="when"></label><small>Bot bilgisayarı açık olmalı. 5 dakikadan fazla geciken duyurular gönderilmez.</small></div>
 <button type="submit" class="primary">${icon("send")}<span>Gönder</span></button></form></section>
 <div class="side"><section><h3>Discord önizlemesi</h3><p id="destination"></p><div class="author"><img src="/Profil.gif" alt="">UnTouchble <b>BOT</b></div><article><strong></strong><p></p><div id="blockView"></div><small>UnTouchble ✦ Duyuru</small></article><small>Gönderim sırasında toplu etiketler bildirim oluşturmaz.</small></section>
 <section><div class="row"><h3>Duyuru takvimi</h3>${icon("clock")}</div><div id="plans">${planList()}</div></section></div></div>`;
}
let draft = {};
function bindStudio() {
  const f = $("#send"),
    el = f.elements;
  function paint() {
    const data = Object.fromEntries(new FormData(f));
    draft = data;
    $("#blockView").innerHTML = blocks
      .map(
        (b) =>
          "<strong>" + esc(b.name) + "</strong><p>" + esc(b.value) + "</p>",
      )
      .join("");
    const later = data.mode === "schedule";
    $("#later").hidden = !later;
    el.when.required = later;
    $("#send button span").textContent = later
      ? "Duyuruyu planla"
      : "Duyuruyu gönder";
    $("article").style.borderColor = data.color;
    $("article strong").textContent = data.title || "Başlık";
    $("article p").textContent = data.text || "Mesajın burada görünecek.";
    $("#length").textContent = data.text.length + " / 3500";
    $("#destination").textContent =
      el.channel.selectedOptions[0]?.textContent || "Kanal seç";
  }
  for (const key of Object.keys(draft)) if (el[key]) el[key].value = draft[key];
  const redraw = bindBlocks(paint);
  f.oninput = paint;
  $("#clear").onclick = () => {
    f.reset();
    blocks = [];
    redraw();
    paint();
  };
  document.querySelectorAll("[data-template]").forEach(
    (b) =>
      (b.onclick = () => {
        const [, , title, text, color] = templates[b.dataset.template];
        el.title.value = title;
        el.text.value = text;
        el.color.value = color;
        paint();
      }),
  );
  $("#plans").onclick = (e) => {
    const id = e.target.closest("[data-cancel]")?.dataset.cancel;
    if (id) confirmAction({ action: "cancel", id });
  };
  f.onsubmit = (e) => {
    e.preventDefault();
    const { mode, when, ...job } = Object.fromEntries(new FormData(f));
    if (!job.title.trim() || !job.text.trim())
      return toast("Başlık ve mesaj gir.");
    if (mode === "schedule") {
      job.when = new Date(when).getTime();
      if (!(
        job.when >= Date.now() + 60000 && job.when <= Date.now() + 31 * 86400000
      ))
        return toast("En az 1 dakika, en fazla 31 gün sonrası için saat seç.");
    }
    if (blocks.some((b) => !b.name.trim() || !b.value.trim()))
      return toast("Alan bilgisi eksik.");
    confirmAction({ action: mode, ...job, blocks: structuredClone(blocks) });
  };
  paint();
}
let oldest = true;
function requests() {
  const list = [...(d.requests || [])].sort(
    (a, b) => (oldest ? 1 : -1) * (a.created - b.created),
  );
  const age = (t) => Math.max(0, Math.floor((Date.now() - t) / 60000));
  const wait = (t) =>
    age(t) >= 60
      ? Math.floor(age(t) / 60) + " sa. " + (age(t) % 60) + " dk."
      : age(t) + " dk.";
  const max = list.length ? Math.min(...list.map((x) => x.created)) : 0;
  return `<section class="desk"><div class="row wrap"><h3>Açık destek talepleri</h3><button id="sort">${icon("clock")}${oldest ? "Önce en eski" : "Önce en yeni"}</button></div>
 <div class="summary">${[
   ["Açık talep", list.length],
   ["1 saati geçen", list.filter((r) => age(r.created) >= 60).length],
   ["En uzun bekleme", max ? wait(max) : "—"],
 ]
   .map(([name, val]) => `<div><small>${name}</small><b>${val}</b></div>`)
   .join("")}</div>
 ${list.map((r) => `<div class="event">${chip(5, age(r.created) > 59 ? "#ff946b" : "#b393ff")}<div><strong>${esc(r.name)}</strong><small>${timeLabel(r.created)} · ${wait(r.created)}</small></div>${preview ? '<button class="sample">Örnek ' + icon("arrow-up-right") + "</button>" : '<a target="_blank" rel="noopener" href="https://discord.com/channels/demo/' + encodeURIComponent(r.id) + '">Discord ' + icon("arrow-up-right") + "</a>"}</div>`).join("") || "<p>Açık talep bulunmuyor.</p>"}
 </section>`;
}
function updateStudio(job) {
  if (job.action === "schedule")
    d.announcements.unshift({
      ...job,
      status: "pending",
      id: String(Date.now()),
    });
  if (job.action === "cancel")
    d.announcements.find((x) => x.id === job.id).status = "cancelled";
}
