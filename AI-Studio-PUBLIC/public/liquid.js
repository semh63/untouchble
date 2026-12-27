const english = localStorage.utLanguage === "en";
function tt(tr, en) {
  return english ? en : tr;
}
const storeKey = (key) => "ut4." + (preview ? "demo" : username) + "." + key;
const widgetNames = [
  "Karşılama",
  "Özet",
  "Mesaj trafiği",
  "Son olaylar",
  "Bot durumu",
  "Yayınlar",
];
let editing = false,
  layout,
  held = null,
  lastPage = -1;
function readLayout() {
  try {
    const x = JSON.parse(localStorage.getItem(storeKey("layout")));
    if (
      x?.order?.length === 6 &&
      new Set(x.order).size === 6 &&
      x.order.every((i) => widgetNames[i]) &&
      Array.isArray(x.hide)
    )
      return x;
  } catch {}
  return { order: [0, 1, 2, 3, 4, 5], hide: [5] };
}
function dashboard() {
  layout = readLayout();
  const page = $("#page"),
    hero = $(".hero"),
    metrics = $(".metrics"),
    feed = $(".feed"),
    chart = $(".chart"),
    sub = $(".sub"),
    grid = $(".grid");
  const botWrap = document.createElement("div");
  botWrap.append(sub, grid);
  const live = document.createElement("div");
  live.className = "pair";
  live.innerHTML = liveCards();
  const items = [hero, metrics, chart, feed, botWrap, live];
  const area = document.createElement("div");
  area.className = "widgets" + (editing ? " editing" : "");
  page.replaceChildren(area);
  function save() {
    localStorage.setItem(storeKey("layout"), JSON.stringify(layout));
    render();
  }
  function swap(source, target) {
    const from = layout.order.indexOf(source),
      to = layout.order.indexOf(target);
    if (from < 0 || to < 0) return;
    layout.order.splice(from, 1);
    layout.order.splice(to, 0, source);
    save();
  }
  for (const [pos, i] of layout.order.entries()) {
    const off = layout.hide.includes(i);
    if (!editing && off) continue;
    const div = document.createElement("div");
    div.className = "widget widget-" + i + (off ? " faded" : "");
    div.dataset.key = i;
    if (editing) {
      div.draggable = true;
      div.innerHTML = `<div class="handle">${icon("grip-vertical")}<strong>${widgetNames[i]}</strong><button title="Yukarı" ${pos === 0 ? "disabled" : ""}>${icon("arrow-up")}</button><button title="Aşağı" ${pos === 5 ? "disabled" : ""}>${icon("arrow-down")}</button><button>${off ? "Göster" : "Gizle"}</button></div>`;
      const b = div.querySelectorAll("button");
      b[0].onclick = () => swap(i, layout.order[pos - 1]);
      b[1].onclick = () => swap(i, layout.order[pos + 1]);
      b[2].onclick = () => {
        if (!off && layout.hide.length === 5)
          return toast(
            tt("En az bir bölüm açık kalmalı.", "Keep one widget visible."),
          );
        layout.hide = off
          ? layout.hide.filter((n) => n !== i)
          : [...layout.hide, i];
        save();
      };
      div.ondragstart = (e) => {
        held = i;
        e.dataTransfer.setData("text/plain", String(i));
        div.classList.add("moving");
      };
      div.ondragend = () => {
        held = null;
        div.classList.remove("moving");
      };
      div.ondragover = (e) => {
        e.preventDefault();
        div.classList.add("over");
      };
      div.ondragleave = () => div.classList.remove("over");
      div.ondrop = (e) => {
        e.preventDefault();
        swap(held, i);
        held = null;
      };
    }
    if (!off) div.append(items[i]);
    area.append(div);
  }
}
function chromeUI() {
  const page = $("#page");
  if (lastPage !== tab) {
    lastPage = tab;
    editing = false;
    page.getAnimations().forEach((a) => a.cancel());
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      page.animate(
        [
          { opacity: 0, transform: "translateY(14px) scale(.99)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 290, easing: "cubic-bezier(.21,.88,.2,1)" },
      );
  }
  $("#arrange").hidden = tab !== 0 || !d;
  $("#arrange").innerHTML =
    icon(editing ? "check" : "sliders-horizontal") +
    "<span>" +
    (editing ? "Bitti" : "Düzenle") +
    "</span>";
  $("#arrange").classList.toggle("active", editing);
  if (tab === 0 && d) dashboard();
}
function glassSetup() {
  const bg = document.createElement("div");
  bg.id = "space";
  bg.setAttribute("aria-hidden", "true");
  bg.innerHTML = Array.from(
    { length: 96 },
    (_, i) =>
      `<i style="left:${(i * 31.47) % 100}%;top:${(i * 17.361) % 100}%;animation-delay:-${i % 13}s;--cycle:${4 + (i % 7)}s"></i>`,
  ).join("");
  document.body.prepend(bg);
  document.addEventListener("pointermove", (e) => {
    const b = e.target.closest("button,.hero,section");
    if (!b) return;
    const box = b.getBoundingClientRect();
    b.style.setProperty("--mx", e.clientX - box.left + "px");
    b.style.setProperty("--my", e.clientY - box.top + "px");
  });
  document.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b && !matchMedia("(prefers-reduced-motion: reduce)").matches)
      b.animate([{ scale: ".94" }, { scale: "1.035" }, { scale: "1" }], {
        duration: 340,
        easing: "ease-out",
      });
    if (b?.id === "arrange") {
      editing = !editing;
      render();
    }
    if (b?.id === "locale") {
      localStorage.utLanguage = english ? "tr" : "en";
      location.reload();
    }
    if (b?.id === "install") installPanel();
    if ($("aside.open") && !e.target.closest("aside,.menu"))
      $("aside").classList.remove("open");
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") $("aside")?.classList.remove("open");
  });
}
let installPrompt;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  installPrompt = e;
});
async function installPanel() {
  if (installPrompt) {
    await installPrompt.prompt();
    installPrompt = null;
    return;
  }
  toast(
    tt(
      "Tarayıcı menüsünden “Ana ekrana ekle” seçeneğini kullan. iPhone’da Safari → Paylaş menüsünü aç.",
      "Use Add to Home Screen in the browser menu. On iPhone open Share in Safari.",
    ),
  );
}
if ("serviceWorker" in navigator)
  navigator.serviceWorker.register("/sw.js").catch(() => {});
window.addEventListener("DOMContentLoaded", glassSetup);
