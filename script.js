// All values are stored in cents so the math never has rounding errors.
const COINS = [
  { id: "penny",   name: "Penny",       cents: 1,   label: "1¢",  size: 0.80, metal: "copper" },
  { id: "nickel",  name: "Nickel",      cents: 5,   label: "5¢",  size: 0.88, metal: "silver" },
  { id: "dime",    name: "Dime",        cents: 10,  label: "10¢", size: 0.74, metal: "silver" },
  { id: "quarter", name: "Quarter",     cents: 25,  label: "25¢", size: 0.96, metal: "silver" },
  { id: "half",    name: "Half Dollar", cents: 50,  label: "50¢", size: 1.00, metal: "silver" },
  { id: "dollarc", name: "Dollar Coin", cents: 100, label: "$1",  size: 0.94, metal: "gold" },
];

const BILLS = [
  { id: "b1",   name: "$1 Bill",   cents: 100,   label: "1" },
  { id: "b2",   name: "$2 Bill",   cents: 200,   label: "2" },
  { id: "b5",   name: "$5 Bill",   cents: 500,   label: "5" },
  { id: "b10",  name: "$10 Bill",  cents: 1000,  label: "10" },
  { id: "b20",  name: "$20 Bill",  cents: 2000,  label: "20" },
  { id: "b50",  name: "$50 Bill",  cents: 5000,  label: "50" },
  { id: "b100", name: "$100 Bill", cents: 10000, label: "100" },
];

const METALS = {
  copper: { light: "#f3b07a", mid: "#c46a2f", dark: "#7a3a14", text: "#5a2508" },
  silver: { light: "#ffffff", mid: "#c3c8cf", dark: "#7c838c", text: "#3d434a" },
  gold:   { light: "#fff1a8", mid: "#d9b23a", dark: "#8a6a10", text: "#5a4405" },
};

const ALL = [...COINS, ...BILLS];
const counts = Object.fromEntries(ALL.map(m => [m.id, 0]));
const history = []; // list of {id, delta} for undo

function money(cents) {
  const sign = cents < 0 ? "-" : "";
  cents = Math.abs(cents);
  const dollars = Math.floor(cents / 100).toLocaleString("en-US");
  return `${sign}$${dollars}.${String(cents % 100).padStart(2, "0")}`;
}

// ---------- Drawings (made with SVG so no image files are needed) ----------

function coinSVG(c) {
  const m = METALS[c.metal];
  const r = 48 * c.size;
  const g = `g-${c.id}`;
  // little ridges around the edge
  let ridges = "";
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    const x1 = 50 + Math.cos(a) * (r - 1), y1 = 50 + Math.sin(a) * (r - 1);
    const x2 = 50 + Math.cos(a) * (r - 4), y2 = 50 + Math.sin(a) * (r - 4);
    ridges += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${m.dark}" stroke-width="0.8"/>`;
  }
  return `
  <svg viewBox="0 0 100 100" aria-hidden="true">
    <defs>
      <radialGradient id="${g}" cx="35%" cy="30%" r="75%">
        <stop offset="0%" stop-color="${m.light}"/>
        <stop offset="55%" stop-color="${m.mid}"/>
        <stop offset="100%" stop-color="${m.dark}"/>
      </radialGradient>
    </defs>
    <circle cx="50" cy="50" r="${r}" fill="url(#${g})" stroke="${m.dark}" stroke-width="1.5"/>
    ${ridges}
    <circle cx="50" cy="50" r="${r - 8}" fill="none" stroke="${m.dark}" stroke-width="1" opacity=".6"/>
    <text x="50" y="${50 - r * 0.42}" text-anchor="middle" font-size="${6 * c.size + 2}" font-weight="bold" fill="${m.text}" font-family="Georgia, serif">${c.name.toUpperCase()}</text>
    <text x="50" y="${50 + r * 0.22}" text-anchor="middle" font-size="${26 * c.size}" font-weight="bold" fill="${m.text}" font-family="Georgia, serif">${c.label}</text>
    <text x="50" y="${50 + r * 0.62}" text-anchor="middle" font-size="${5 * c.size + 2}" fill="${m.text}" font-family="Georgia, serif">★ ★ ★</text>
  </svg>`;
}

function billSVG(b) {
  const big = b.cents >= 2000;
  const paper = big ? "#d8e6c8" : "#e4ecd6";
  const ink = "#2e5d3a";
  const accent = b.cents === 10000 ? "#3d7f8a" : b.cents >= 2000 ? "#4a7a3a" : "#3b6b45";
  const fs = b.label.length >= 3 ? 15 : 18;
  return `
  <svg viewBox="0 0 220 94" aria-hidden="true">
    <rect x="1" y="1" width="218" height="92" rx="4" fill="${paper}" stroke="${ink}" stroke-width="2"/>
    <rect x="7" y="7" width="206" height="80" rx="3" fill="none" stroke="${accent}" stroke-width="2.5" stroke-dasharray="4 2"/>
    <rect x="12" y="12" width="196" height="70" rx="2" fill="none" stroke="${ink}" stroke-width="0.8"/>
    <!-- center portrait oval -->
    <ellipse cx="110" cy="47" rx="26" ry="31" fill="#f4f8ec" stroke="${accent}" stroke-width="3"/>
    <text x="110" y="${b.label.length >= 3 ? 56 : 59}" text-anchor="middle" font-size="${b.label.length >= 3 ? 26 : 34}" font-weight="bold" fill="${ink}" font-family="Georgia, serif">$</text>
    <!-- corner numbers -->
    <text x="22" y="32" text-anchor="middle" font-size="${fs}" font-weight="bold" fill="${ink}" font-family="Georgia, serif">${b.label}</text>
    <text x="198" y="32" text-anchor="middle" font-size="${fs}" font-weight="bold" fill="${ink}" font-family="Georgia, serif">${b.label}</text>
    <text x="22" y="76" text-anchor="middle" font-size="${fs}" font-weight="bold" fill="${ink}" font-family="Georgia, serif">${b.label}</text>
    <text x="198" y="76" text-anchor="middle" font-size="${fs + 4}" font-weight="bold" fill="${accent}" font-family="Georgia, serif">${b.label}</text>
    <!-- side seals -->
    <circle cx="60" cy="47" r="12" fill="none" stroke="${accent}" stroke-width="2"/>
    <circle cx="60" cy="47" r="7" fill="${accent}" opacity=".35"/>
    <circle cx="160" cy="47" r="12" fill="none" stroke="${ink}" stroke-width="2"/>
    <text x="160" y="51" text-anchor="middle" font-size="10" font-weight="bold" fill="${ink}">${b.label}</text>
    <text x="110" y="89" text-anchor="middle" font-size="6" letter-spacing="2" fill="${ink}" font-family="Georgia, serif">PLAY MONEY · ${b.label} DOLLARS</text>
  </svg>`;
}

// ---------- Build the page ----------

function makeItem(m, svg, extraClass) {
  const div = document.createElement("div");
  div.className = `item ${extraClass}`;
  div.innerHTML = `
    <button class="pic" type="button" title="Add a ${m.name} (${money(m.cents)})">${svg}</button>
    <div class="name">${m.name}</div>
    <div class="row">
      <button class="minus" type="button" title="Remove one">−</button>
      <span class="count" id="count-${m.id}">0</span>
    </div>`;
  const pic = div.querySelector(".pic");
  pic.addEventListener("click", e => change(m.id, +1, e));
  pic.addEventListener("contextmenu", e => { e.preventDefault(); change(m.id, -1, e); });
  div.querySelector(".minus").addEventListener("click", e => change(m.id, -1, e));
  return div;
}

const coinsEl = document.getElementById("coins");
const billsEl = document.getElementById("bills");
COINS.forEach(c => coinsEl.appendChild(makeItem(c, coinSVG(c), "coin-item")));
BILLS.forEach(b => billsEl.appendChild(makeItem(b, billSVG(b), "bill-item")));

const totalEl = document.getElementById("total");
const tbody = document.querySelector("#breakdown tbody");

// ---------- Logic ----------

function change(id, delta, event, record = true) {
  if (delta < 0 && counts[id] === 0) return;
  counts[id] += delta;
  if (record) history.push({ id, delta });
  const m = ALL.find(x => x.id === id);
  if (event && event.clientX !== undefined) floatText(event, (delta > 0 ? "+" : "−") + money(m.cents), delta < 0);
  render();
}

function floatText(e, text, neg) {
  let x = e.clientX, y = e.clientY;
  if (!x && !y) { // keyboard press: use the button's position
    const r = e.currentTarget.getBoundingClientRect();
    x = r.left + r.width / 2; y = r.top;
  }
  const f = document.createElement("div");
  f.className = "float" + (neg ? " neg" : "");
  f.textContent = text;
  f.style.left = x + "px";
  f.style.top = y + "px";
  document.body.appendChild(f);
  f.addEventListener("animationend", () => f.remove());
}

function totalCents() {
  return ALL.reduce((sum, m) => sum + counts[m.id] * m.cents, 0);
}

function render() {
  ALL.forEach(m => { document.getElementById(`count-${m.id}`).textContent = counts[m.id]; });

  totalEl.textContent = money(totalCents());
  totalEl.classList.remove("bump");
  void totalEl.offsetWidth; // restart the animation
  totalEl.classList.add("bump");
  setTimeout(() => totalEl.classList.remove("bump"), 120);

  const rows = ALL.filter(m => counts[m.id] > 0)
    .map(m => `<tr><td>${m.name}</td><td>${counts[m.id]}</td><td>${money(counts[m.id] * m.cents)}</td></tr>`);
  tbody.innerHTML = rows.length
    ? rows.join("") + `<tr><th>Total</th><th></th><th>${money(totalCents())}</th></tr>`
    : `<tr><td colspan="3" class="empty">Nothing yet — click some money!</td></tr>`;

  localStorage.setItem("moneyCounts", JSON.stringify(counts));
}

document.getElementById("undo").addEventListener("click", () => {
  const last = history.pop();
  if (last) change(last.id, -last.delta, null, false);
});

document.getElementById("reset").addEventListener("click", () => {
  if (totalCents() === 0 || confirm("Clear all the money?")) {
    ALL.forEach(m => (counts[m.id] = 0));
    history.length = 0;
    render();
  }
});

// Keyboard shortcut: Ctrl+Z to undo
document.addEventListener("keydown", e => {
  if ((e.ctrlKey || e.metaKey) && e.key === "z") {
    e.preventDefault();
    document.getElementById("undo").click();
  }
});

// Remember the count between visits
try {
  const saved = JSON.parse(localStorage.getItem("moneyCounts") || "{}");
  ALL.forEach(m => { if (Number.isInteger(saved[m.id]) && saved[m.id] > 0) counts[m.id] = saved[m.id]; });
} catch (_) {}
render();
