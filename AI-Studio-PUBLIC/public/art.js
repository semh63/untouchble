const kindNames = { join: "Hoş geldin", leave: "Veda", level: "Seviye atlama" };
function template(kind) {
  const [title, face, bg, sub] = {
    join: ["Hoş geldin, {uye}!", "selam", "#713cbb", "Seninle {sayi} kişiyiz."],
    leave: ["Görüşürüz, {uye}!", "kalp", "#a44576", "Yolun açık olsun."],
    level: ["Seviye {seviye}", "oyun", "#1c7180", "Tebrikler, {uye}!"],
  }[kind];
  const text = (value, x, y, size, color) => ({
    type: "text",
    text: value,
    x,
    y,
    size,
    color,
  });
  return {
    name: kindNames[kind],
    kind,
    bg,
    layers: [
      text("✦   U N T O U C H B L E", 42, 49, 20, "#ffe6b0"),
      text(title, 42, 121, 43, "#ffffff"),
      text(sub, 45, 198, 26, "#dfcaff"),
      { type: "image", src: "/ut_" + face + ".png", x: 526, y: 23, size: 260 },
    ],
  };
}
let design4 = template("join"),
  selected4 = 1,
  savedId,
  artChannel = "",
  fontFamily = "",
  undo4 = [];
function library(mode, obj) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open(storeKey("art"), 1);
    open.onupgradeneeded = () =>
      open.result.createObjectStore("cards", { keyPath: "id" });
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result,
        txn = db.transaction(
          "cards",
          mode === "getAll" ? "readonly" : "readwrite",
        ),
        s = txn.objectStore("cards");
      const req = mode === "getAll" ? s.getAll() : s[mode](obj);
      txn.oncomplete = () => {
        db.close();
        resolve(req.result);
      };
      txn.onabort = () => reject(txn.error);
    };
  });
}
function applied() {
  const x = d.art?.[design4.kind];
  return x
    ? esc(x.name) + " · #" + esc(targetLabel(x.channel))
    : tt("Etkin kart yok.", "No active card.");
}
function studio4() {
  return `<div class="templates">${Object.keys(kindNames)
    .map(
      (k, i) =>
        `<button data-kind="${k}" style="--accent:${colors[i]}"><img src="/ut_${["selam", "kalp", "oyun"][i]}.png">${kindNames[k]}${icon("chevron-right")}</button>`,
    )
    .join("")}</div>
 <div class="artGrid"><div class="side"><section>
 <div class="row wrap"><input id="artName" aria-label="Tasarım adı" maxlength="60" value="${esc(design4.name)}"><button id="undo">${icon("rotate-ccw")} Geri al</button></div>
 <div class="toolbar"><button id="addText">${icon("type")} Yazı</button><label>${icon("image")} Görsel / GIF<input hidden type="file" id="imageFile" accept="image/gif,image/png,image/webp,image/jpeg"></label>
 <label>${icon("plus")} Font<input hidden type="file" id="fontFile" accept=".ttf,.otf"></label>
 <input type="color" id="bg" title="Arka plan" value="${esc(design4.bg)}"></div>
 <div id="board"></div>
 <p>800 × 320 · {uye} · {sayi} · {seviye}</p>
 <div class="row wrap"><button id="saveArt" class="primary">${icon("save")} Kaydet</button><button id="copyArt">${icon("copy")} Çoğalt</button><button id="exportArt">${icon("download")} PNG</button></div>
 </section>
 <section><h3>Kayıtlı tasarımlar</h3><small>Bu tarayıcıya kaydedilir.</small><div id="library"></div></section></div>
 <div class="side"><section><h3>Katmanlar</h3><div id="layers"></div><div id="props"></div></section>
 <section><h3>${kindNames[design4.kind]}</h3><p id="applied">${applied()}</p>
 <select id="artChannel"><option value="">Kanal seç</option>${options([0, 5], artChannel || d.art?.[design4.kind]?.channel || (design4.kind==="level"?d.settings.seviye:d.settings.hosGeldin))}</select><div class="row wrap spaceRow"><button id="applyArt" class="primary">Uygula</button><button id="disableArt">Devre dışı</button></div></section></div></div>`;
}
function sampleText(s) {
  return s
    .replaceAll("{uye}", "Luna")
    .replaceAll("{sayi}", String(d.members || 42))
    .replaceAll("{seviye}", "12");
}
function remember() {
  undo4.push(structuredClone(design4));
  if (undo4.length > 12) undo4.shift();
}
function drawBoard() {
  const board = $("#board");
  if (!board) return;
  board.style.background =
    "linear-gradient(to bottom right," + design4.bg + ",#100d25)";
  board.innerHTML = "";
  design4.layers.forEach((l, i) => {
    const el = document.createElement(l.type === "image" ? "img" : "div");
    el.className = "layer" + (selected4 === i ? " picked" : "");
    function place() {
      el.style.left = l.x / 8 + "%";
      el.style.top = l.y / 3.2 + "%";
    }
    place();
    if (l.type === "image") {
      el.src = l.src;
      el.style.width = l.size / 8 + "%";
      el.draggable = false;
    } else {
      el.textContent = sampleText(l.text);
      el.style.color = l.color;
      el.style.font =
        "bold " + l.size / 8 + 'cqw "' + (fontFamily || "Arial") + '"';
    }
    el.onpointerdown = (ev) => {
      ev.preventDefault();
      remember();
      selected4 = i;
      const box = board.getBoundingClientRect(),
        x = l.x,
        y = l.y;
      el.setPointerCapture(ev.pointerId);
      board
        .querySelectorAll(".picked")
        .forEach((a) => a.classList.remove("picked"));
      el.classList.add("picked");
      el.onpointermove = (e) => {
        l.x = Math.max(
          0,
          Math.min(
            790,
            Math.round(x + ((e.clientX - ev.clientX) * 800) / box.width),
          ),
        );
        l.y = Math.max(
          0,
          Math.min(
            310,
            Math.round(y + ((e.clientY - ev.clientY) * 320) / box.height),
          ),
        );
        place();
      };
      el.onlostpointercapture = () => {
        el.onpointermove = null;
        properties();
      };
    };
    board.append(el);
  });
}
function properties() {
  const l = design4.layers[selected4];
  $("#layers").innerHTML = design4.layers
    .map(
      (v, i) =>
        `<button data-index="${i}" class="${i === selected4 ? "active" : ""}">${icon(v.type === "text" ? "type" : "image")} ${v.type === "text" ? esc(v.text.slice(0, 24)) : "Görsel"}</button>`,
    )
    .reverse()
    .join("");
  $("#layers").onclick = (e) => {
    const n = e.target.closest("[data-index]")?.dataset.index;
    if (n != null) {
      selected4 = +n;
      drawBoard();
      properties();
    }
  };
  $("#props").innerHTML = !l
    ? ""
    : `${l.type === "text" ? `<label>Yazı<input id="layerText" maxlength="150" value="${esc(l.text)}"></label><input id="ink" aria-label="Renk" type="color" value="${l.color}">` : ""}<label>Boyut<input id="scale" type="range" min="8" max="${l.type === "text" ? 110 : 800}" value="${l.size}"></label>
 <div class="row"><button id="raise" title="Öne al">${icon("arrow-up")}</button><button id="lower" title="Arkaya al">${icon("arrow-down")}</button><button id="remove" title="Sil">${icon("trash-2")}</button></div>`;
  if (!l) return;
  for (const [id, key] of [
    ["layerText", "text"],
    ["ink", "color"],
    ["scale", "size"],
  ]) {
    const input = $("#" + id);
    if (!input) continue;
    input.onfocus = remember;
    input.oninput = () => {
      l[key] = key === "size" ? +input.value : input.value;
      drawBoard();
      if (key === "text")
        $('#layers [data-index="' + selected4 + '"]').lastChild.textContent =
          " " + l.text.slice(0, 24);
    };
  }
  const move = (delta) => {
    const a = design4.layers,
      target = selected4 + delta;
    if (delta && !a[target]) return;
    remember();
    a.splice(selected4, 1);
    if (delta) a.splice(target, 0, l);
    selected4 = Math.min(target, a.length - 1);
    drawBoard();
    properties();
  };
  $("#raise").onclick = () => move(1);
  $("#lower").onclick = () => move(-1);
  $("#remove").onclick = () => move(0);
}

async function setFont() {
  fontFamily = "";
  if (design4.font) {
    const name = "UT" + Date.now();
    const font = await new FontFace(name, "url(" + design4.font + ")").load();
    document.fonts.add(font);
    fontFamily = name;
  }
  drawBoard();
}
async function showSaved() {
  const saved = await library("getAll");
  if (!$("#library")) return;
  $("#library").innerHTML =
    saved
      .map(
        (v, i) =>
          `<div class="row"><button data-open="${i}">${icon("layers")}${esc(v.card.name)}</button><button data-del="${i}" title="Sil">${icon("trash-2")}</button></div>`,
      )
      .join("") || "<p>Henüz tasarım yok.</p>";
  $("#library").onclick = async (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.del != null) {
      if (!confirm(tt("Bu tasarım silinsin mi?", "Delete this design?")))
        return;
      const id = saved[b.dataset.del].id;
      await library("delete", id);
      if (id === savedId) savedId = null;
      showSaved();
      return;
    }
    const item = saved[b.dataset.open];
    savedId = item.id;
    design4 = structuredClone(item.card);
    selected4 = 0;
    undo4 = [];
    render();
  };
}
function bindArt() {
  setFont().catch(() => toast("Font yüklenemedi"));
  properties();
  showSaved().catch(() => toast("Yerel depolama kapalı."));
  document.querySelectorAll("[data-kind]").forEach(
    (b) =>
      (b.onclick = () => {
        design4 = template(b.dataset.kind);
        selected4 = 1;
        savedId = null;
        undo4 = [];
        artChannel = "";
        render();
      }),
  );
  $("#artName").oninput = (e) => (design4.name = e.target.value);
  $("#bg").onfocus = remember;
  $("#bg").oninput = (e) => {
    design4.bg = e.target.value;
    drawBoard();
  };
  $("#undo").onclick = () => {
    if (undo4.length) {
      design4 = undo4.pop();
      selected4 = 0;
      render();
    }
  };
  const add = (l) => {
    if (design4.layers.length >= 16) return toast("En fazla 16 katman.");
    remember();
    selected4 = design4.layers.push(l) - 1;
    drawBoard();
    properties();
  };
  $("#addText").onclick = () => {
    add({
      type: "text",
      text: tt("Yeni yazı", "New text"),
      x: 45,
      y: 250,
      size: 24,
      color: "#ffffff",
    });
    $("#layerText")?.select();
  };
  for (const id of ["imageFile", "fontFile"])
    $("#" + id).onchange = async (e) => {
      const file = e.target.files[0];
      e.target.value = "";
      if (!file) return;
      const font = id === "fontFile",
        type = font
          ? /\.ttf$/i.test(file.name)
            ? "font/ttf"
            : "font/otf"
          : file.type;
      if (
        (!font &&
          !["image/jpeg", "image/png", "image/gif", "image/webp"].includes(
            type,
          )) ||
        file.size > 1750000
      )
        return toast(
          tt("Dosya en fazla 1,75 MB olabilir.", "Max file size 1.75 MB."),
        );
      const data = await new Promise((resolve) => {
        const r = new FileReader();
        r.onload = () =>
          resolve("data:" + type + ";base64," + r.result.split(",")[1]);
        r.readAsDataURL(file);
      });
      if (font) {
        remember();
        design4.font = data;
        try {
          await setFont();
        } catch {
          $("#undo").click();
          toast("Font yüklenemedi");
        }
        return;
      }
      if (
        type === "image/gif" &&
        design4.layers.some((x) => x.src?.startsWith("data:image/gif"))
      )
        return toast("Tek GIF kullanabilirsin.");
      add({ type: "image", src: data, x: 320, y: 70, size: 170 });
    };
  for (const id of ["copyArt", "saveArt"])
    $("#" + id).onclick = async () => {
      const card = structuredClone(design4);
      if (id === "copyArt")
        card.name = card.name.slice(0, 50) + tt(" kopya", " copy");
      const key = id === "copyArt" || !savedId ? crypto.randomUUID() : savedId;
      try {
        await library("put", { id: key, card });
        savedId = key;
        design4.name = card.name;
        $("#artName").value = card.name;
        showSaved();
        toast(tt("Tasarım kaydedildi.", "Design saved."));
      } catch {
        toast("Kaydedilemedi.");
      }
    };
  $("#artChannel").onchange = (e) => (artChannel = e.target.value);
  $("#applyArt").onclick = () => {
    const channel = $("#artChannel").value;
    if (!channel || !design4.layers.length)
      return toast(
        tt("Kanal ve katman gerekli.", "Choose a channel and a layer."),
      );
    if (JSON.stringify(design4).length >= 2550000)
      return toast(
        tt(
          "Tasarım fazla büyük. Daha küçük görseller kullan.",
          "Design too large. Use smaller images.",
        ),
      );
    confirmAction(
      {
        action: "art",
        kind: design4.kind,
        channel,
        design: structuredClone(design4),
      },
      tt("Kartı etkinleştir", "Enable card") +
        " · " +
        design4.name +
        " → #" +
        targetLabel(channel),
    );
  };
  $("#disableArt").onclick = () =>
    confirmAction(
      { action: "art", kind: design4.kind, disabled: true },
      tt("Kartı devre dışı bırak", "Disable card") +
        " · " +
        kindNames[design4.kind],
    );
  $("#exportArt").onclick = async () => {
    const canvas = document.createElement("canvas");
    canvas.width = 800;
    canvas.height = 320;
    const ctx = canvas.getContext("2d"),
      grad = ctx.createLinearGradient(0, 0, 800, 320);
    grad.addColorStop(0, design4.bg);
    grad.addColorStop(1, "#100d25");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 800, 320);
    for (const l of design4.layers) {
      if (l.type === "text") {
        ctx.textBaseline = "top";
        ctx.font = "bold " + l.size + 'px "' + (fontFamily || "Arial") + '"';
        ctx.fillStyle = l.color;
        ctx.fillText(sampleText(l.text), l.x, l.y, 800 - l.x);
      } else {
        const img = new Image();
        img.src = l.src;
        await img.decode();
        ctx.drawImage(img, l.x, l.y, l.size, (l.size * img.height) / img.width);
      }
    }
    const a = document.createElement("a");
    a.download = "UnTouchble.png";
    a.href = canvas.toDataURL();
    a.click();
  };
}

