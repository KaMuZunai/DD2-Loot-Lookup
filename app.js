"use strict";

const PAGE = 48;          // item cards per page
const ENTRY_CAP = 25;     // entries shown per card before "show all"

const $search = document.getElementById("search");
const $results = document.getElementById("results");
const $count = document.getElementById("count");
const $more = document.getElementById("more");

let shown = 0;
let current = [];

const esc = (s) => String(s).replace(/[&<>"]/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function fmtPct(v) {
  if (!v) return "—";
  const p = v * 100;
  if (p >= 10) return p.toFixed(0) + "%";
  if (p >= 1) return (Math.round(p * 10) / 10) + "%";
  if (p >= 0.01) return (Math.round(p * 100) / 100) + "%";
  return "<0.01%";
}

function entryHtml(e) {
  const [d, m, ev, unlock, , trig, tier, amount] = e;
  const diff = DATA.diffs[d];
  const map = DATA.maps[m][1];
  const event = DATA.events[ev];
  const sub = [];
  if (tier) sub.push("Tier " + tier);
  if (amount) sub.push("×" + amount);
  return `<div class="entry">
    <span class="diff">${esc(diff)}</span>
    <span class="map">${esc(map)}</span>
    <span class="pct">${fmtPct(trig)}<small>unlock ${fmtPct(unlock)}</small></span>
    <span class="ev">${esc(event)}</span>
    <span class="tier">${esc(sub.join(" · "))}</span>
  </div>`;
}

function cardHtml(it) {
  const icon = it.icon
    ? `<img class="icon" src="${it.icon}" alt="" loading="lazy" onerror="this.outerHTML='<div class=\\'icon-ph\\'></div>'">`
    : `<div class="icon-ph">${esc(it.name.charAt(0))}</div>`;
  const badges = [];
  if (it.cls) badges.push(`<span class="badge cls">${esc(it.cls)}</span>`);
  if (it.src) badges.push(`<span class="badge">${esc(it.src)}</span>`);
  badges.push(`<span class="badge n">${it.e.length} ${it.e.length === 1 ? "drop" : "drops"}</span>`);
  const entries = it.e.slice(0, ENTRY_CAP).map(entryHtml).join("");
  const moreBtn = it.e.length > ENTRY_CAP
    ? `<button class="expand" data-n="${it.e.length}">show all ${it.e.length} drops ▾</button>` : "";
  return `<div class="card">
    <div class="card-head">${icon}
      <div class="card-title">
        <div class="name">${esc(it.name)}</div>
        <div class="badges">${badges.join("")}</div>
      </div>
    </div>
    <div class="entries">${entries}${moreBtn}</div>
  </div>`;
}

function rank(it, q) {
  const n = it.name.toLowerCase();
  if (n === q) return 0;
  if (n.startsWith(q)) return 1;
  const w = n.split(/[^a-z0-9]+/).some((w) => w.startsWith(q));
  if (w) return 2;
  return 3;
}

function render(reset) {
  if (reset) { shown = 0; $results.innerHTML = ""; }
  const q = $search.value.trim().toLowerCase();
  current = q
    ? DATA.items
        .map((it) => [rank(it, q), it])
        .filter((r) => r[0] < 3)
        .sort((a, b) => a[0] - b[0] || a[1].name.localeCompare(b[1].name))
        .map((r) => r[1])
    : DATA.items.filter((it) => !it.name.startsWith("(")).concat(
        DATA.items.filter((it) => it.name.startsWith("(")));

  const batch = current.slice(shown, shown + PAGE);
  $results.insertAdjacentHTML("beforeend", batch.map(cardHtml).join(""));
  shown += batch.length;

  $count.textContent = current.length
    ? `${current.length} ${current.length === 1 ? "item" : "items"}` +
      (q ? ` for “${$search.value.trim()}”` : "")
    : (q ? `no items match “${$search.value.trim()}”` : "");
  $more.classList.toggle("hidden", shown >= current.length);
}

let deb;
$search.addEventListener("input", () => { clearTimeout(deb); deb = setTimeout(() => render(true), 120); });

$more.addEventListener("click", () => render(false));

$results.addEventListener("click", (ev) => {
  const btn = ev.target.closest(".expand");
  if (!btn) return;
  const card = btn.closest(".card");
  const it = DATA.items.find((i) => i.name === card.querySelector(".name").textContent);
  if (!it) return;
  card.querySelector(".entries").innerHTML = it.e.map(entryHtml).join("");
});

render(true);