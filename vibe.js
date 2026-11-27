/*
 * Postnews Vibe Pick - demo.
 *
 * Every question is a small two-answer market (LMSR, Hanson's logarithmic
 * market scoring rule): each answer has a price between 0 and 1, which is the
 * readers' combined estimate of its chance. Tipping X credits on an answer
 * buys "shares" of it at the current price; each share pays 1 credit back if
 * the answer comes true. The more readers back one side, the dearer it gets -
 * so an early, right call earns more than a late one. B (liquidity) sets how
 * far one tip moves the price: large here, as 50 000 readers have tipped.
 *
 * Demo only: the numbers are made up, the state lives in localStorage.
 */
(function () {
  "use strict";

  const STORE = "vibepick-demo-v1";
  const START_BALANCE = 1000;
  const AMOUNTS = [10, 50, 100];
  const B = 3000;
  const DAY = 864e5;


  // The questions, as an editor would set them up. p = readers' current chance of "Igen".
  const MARKETS = [
    {
      id: "ai", img: "img/ai.jpg", pos: "50% 50%", q: "Kidurran az AI-lufi 2027-ben?",
      end: "2027-12-31T23:59:59", early: true, p: 0.31, votes: 50218, opened: "2026-06-02",
      rule: "Igen, ha 2027. december 31-ig a Nasdaq-100 index legalább 30%-ot esik a csúcsáról, vagy a vezető AI-cégek (Nvidia, Microsoft, Alphabet, Meta) együttes piaci értéke harmadával csökken. Ha ez korábban bekövetkezik, a kérdés akkor lezárul.",
      drift: 0.10,
    },
    {
      id: "eur", img: "img/eur.jpg", pos: "88% 40%", q: "Lesz 400 forintos euró 2027-ben?",
      end: "2027-12-31T23:59:59", early: true, p: 0.19, votes: 41377, opened: "2026-07-14",
      rule: "Igen, ha az MNB hivatalos EUR/HUF árfolyama 2027. december 31-ig bármelyik napon eléri vagy meghaladja a 400 forintot. Ha ez korábban bekövetkezik, a kérdés akkor lezárul.",
      drift: -0.06,
    },
    {
      id: "gta", img: "img/gta.png", pos: "50% 30%", q: "Eléri a GTA VI a 10 milliárd dolláros bevételt az év végéig?",
      end: "2026-12-31T23:59:59", early: true, p: 0.14, votes: 36904, opened: "2026-09-01",
      rule: "Igen, ha a kiadó Take-Two hivatalos közlése vagy elismert iparági adat szerint a GTA VI bevétele 2026. december 31-ig eléri a 10 milliárd dollárt.",
      drift: -0.12,
    },
    {
      id: "ua", img: "img/ua.jpg", pos: "62% 25%", q: "Lesz orosz–ukrán tűzszünet 2027 végéig?",
      end: "2027-12-31T23:59:59", early: true, p: 0.42, votes: 47652, opened: "2026-05-20",
      rule: "Igen, ha 2027. december 31-ig Oroszország és Ukrajna hivatalosan tűzszünetet köt, és az legalább 30 napig érvényben marad. Ha ez korábban bekövetkezik, a kérdés akkor lezárul.",
      drift: 0.07,
    },
    {
      id: "lfc", img: "img/lfc.jpg", pos: "50% 6%", q: "Megnyeri a Liverpool Szoboszlai Dominikkal a 2026/27-es Premier League-et?",
      end: "2027-05-30T23:59:59", early: false, p: 0.24, votes: 33481, opened: "2026-08-10",
      rule: "Igen, ha a Liverpool megnyeri a 2026/27-es Premier League-szezont, és Szoboszlai Dominik a szezon végén a keret tagja.",
      drift: -0.05,
    },
  ];

  // ---- LMSR ------------------------------------------------------------
  const cost = (y, n) => {
    const m = Math.max(y, n) / B;
    return B * (m + Math.log(Math.exp(y / B - m) + Math.exp(n / B - m)));
  };
  const priceYes = (s) => 1 / (1 + Math.exp((s.n - s.y) / B));
  /** Shares `credits` buys on a side. */
  function sharesFor(s, side, credits) {
    const c = cost(s.y, s.n) + credits;
    const other = side === "y" ? s.n : s.y;
    const mine = side === "y" ? s.y : s.n;
    // e^{c/B} = e^{(mine+x)/B} + e^{other/B}
    const m = Math.max(c, other) / B;
    const target = B * (m + Math.log(Math.exp(c / B - m) - Math.exp(other / B - m)));
    return target - mine;
  }
  /** Credits selling `shares` of a side would bring back now. */
  function valueOf(s, side, shares) {
    if (shares <= 0) return 0;
    const after = side === "y" ? cost(s.y - shares, s.n) : cost(s.y, s.n - shares);
    return cost(s.y, s.n) - after;
  }

  // ---- deterministic randomness for the made-up history ------------------
  function rng(seed) {
    let h = 2166136261;
    for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    return () => {
      h += 0x6d2b79f5;
      let t = h;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  /** A daily random walk from opening day to today, ending on p. */
  function makeHistory(mk) {
    const r = rng(mk.id);
    const days = Math.max(10, Math.round((Date.now() - new Date(mk.opened).getTime()) / DAY));
    const start = Math.min(0.9, Math.max(0.08, mk.p - mk.drift));
    const pts = [];
    let x = start;
    for (let i = 0; i <= days; i++) {
      const trend = start + ((mk.p - start) * i) / days;
      x += (trend - x) * 0.12 + (r() - 0.5) * 0.018;
      if (r() < 0.025) x += (r() - 0.5) * 0.07; // the odd news day
      x = Math.min(0.97, Math.max(0.03, x));
      pts.push({ t: new Date(mk.opened).getTime() + i * DAY, p: x });
    }
    pts[pts.length - 1].p = mk.p;
    return pts;
  }

  // ---- state ------------------------------------------------------------
  function fresh() {
    const s = { balance: START_BALANCE, amount: 10, markets: {} };
    for (const mk of MARKETS) {
      s.markets[mk.id] = { y: B * Math.log(mk.p / (1 - mk.p)), n: 0, votes: mk.votes, mine: { y: 0, n: 0, spent: 0 }, extra: [] };
    }
    return s;
  }
  let state;
  try {
    state = JSON.parse(localStorage.getItem(STORE)) || fresh();
  } catch (e) {
    state = fresh();
  }
  for (const mk of MARKETS) if (!state.markets[mk.id]) state.markets[mk.id] = fresh().markets[mk.id];
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) {} };
  const histories = Object.fromEntries(MARKETS.map((mk) => [mk.id, makeHistory(mk)]));

  // ---- formatting ---------------------------------------------------------
  const fmt = (n, d = 0) => n.toLocaleString("hu-HU", { minimumFractionDigits: d, maximumFractionDigits: d });
  const pct = (p) => fmt(p * 100, 1).replace(/,0$/, "") + "%";
  const MONTHS = ["jan.", "febr.", "márc.", "ápr.", "máj.", "jún.", "júl.", "aug.", "szept.", "okt.", "nov.", "dec."];
  const dateHu = (t) => { const d = new Date(t); return `${d.getFullYear()}. ${MONTHS[d.getMonth()]} ${d.getDate()}.`; };
  const shortDate = (t) => { const d = new Date(t); return `${MONTHS[d.getMonth()]} ${d.getDate()}.`; };
  function countdown(end) {
    let ms = new Date(end).getTime() - Date.now();
    if (ms <= 0) return "Lezárult";
    const d = Math.floor(ms / DAY); ms -= d * DAY;
    const h = Math.floor(ms / 36e5); ms -= h * 36e5;
    const m = Math.floor(ms / 6e4); ms -= m * 6e4;
    const s = Math.floor(ms / 1e3);
    const hms = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    return d > 0 ? `${fmt(d)} nap ${hms}` : hms;
  }
  /** "2,9-es szorzó": the suffix follows the last digit read out (kilenc -> kilences). */
  function multiplier(x) {
    const r = Math.round(x * 10) / 10;
    const text = Number.isInteger(r) ? String(r) : fmt(r, 1);
    const ONES = { 1: "es", 2: "es", 3: "as", 4: "es", 5: "ös", 6: "os", 7: "es", 8: "as", 9: "es" };
    const TENS = { 1: "es", 2: "as", 3: "as", 4: "es", 5: "es", 6: "as", 7: "es", 8: "as", 9: "es" };
    const digits = text.replace(",", "");
    const last = Number(digits[digits.length - 1]);
    let suffix;
    if (last !== 0) suffix = ONES[last];
    else if (Number.isInteger(r) && r % 100 === 0) suffix = "as";
    else suffix = TENS[Number(digits[digits.length - 2])] || "es";
    return `${text}-${suffix} szorzó`;
  }
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  // ---- chart ---------------------------------------------------------------
  function spark(mk) {
    const s = state.markets[mk.id];
    const pts = histories[mk.id].concat(s.extra.map((e) => ({ t: e.t, p: e.p })));
    const W = 200, H = 62;
    const lo = Math.max(0, Math.min(...pts.map((x) => x.p)) - 0.05);
    const hi = Math.min(1, Math.max(...pts.map((x) => x.p)) + 0.05);
    const X = (i) => (i / (pts.length - 1)) * W;
    const Y = (p) => H - ((p - lo) / (hi - lo)) * H;
    const d = pts.map((x, i) => `${i ? "L" : "M"}${X(i).toFixed(1)},${Y(x.p).toFixed(1)}`).join("");
    const last = pts[pts.length - 1];
    const mid = 0.5 >= lo && 0.5 <= hi ? `<line class="grid" x1="0" x2="${W}" y1="${Y(0.5)}" y2="${Y(0.5)}"/>` : "";
    return `<svg class="vp-spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
      ${mid}<path class="area" d="${d}L${W},${H}L0,${H}Z"/><path class="line" d="${d}"/>
      <circle class="pulse" cx="${W}" cy="${Y(last.p)}" r="3"/><circle class="dot" cx="${W}" cy="${Y(last.p)}" r="3"/></svg>`;
  }
  function weekDelta(mk) {
    const h = histories[mk.id];
    const then = h[Math.max(0, h.length - 8)].p;
    return priceYes(state.markets[mk.id]) - then;
  }

  // ---- cards -----------------------------------------------------------------
  const track = document.getElementById("vp-track");
  const toasts = {};

  function cardHtml(mk) {
    const s = state.markets[mk.id];
    const p = priceYes(s);
    const amt = state.amount;
    const yesBack = sharesFor(s, "y", amt);
    const noBack = sharesFor(s, "n", amt);
    const dl = weekDelta(mk) * 100;
    const dCls = Math.abs(dl) < 0.05 ? "flat" : dl > 0 ? "up" : "down";
    const dTxt = dl > 0 ? "▲" : dl < 0 ? "▼" : "";
    const custom = !AMOUNTS.includes(amt);
    const m = s.mine;
    const voted = m.spent > 0 ? (m.y > 0 ? "Igen" : "Nem") : null;
    return `
      <div class="vp-card" data-id="${mk.id}">
        <div class="vp-top">
          <img class="vp-pic" src="${mk.img}" alt="" style="object-position:${mk.pos}">
          <span class="vp-clock">Lezárul: <b data-clock="${mk.end}">${countdown(mk.end)}</b><br>${mk.early ? "legkésőbb " : ""}${dateHu(mk.end)}</span>
        </div>
        <h3 class="vp-q">${esc(mk.q)}</h3>
        <div>
          <div class="vp-chart">
            <div class="vp-now">
              <div class="vp-now-pct">${pct(p)}<span class="vp-delta ${dCls}" title="Az elmúlt héthez képest">${dTxt}</span></div>
              <div class="vp-now-lbl">esély az Igenre</div>
            </div>
            <div>${spark(mk)}<div class="vp-axis"><span>${shortDate(mk.opened)}</span><span>ma</span></div></div>
          </div>
        </div>
        <div>
          <div class="vp-stats"><span>${fmt(s.votes)} tipp</span><span>Igen ${pct(p)} · Nem ${pct(1 - p)}</span></div>
          <div class="vp-bar" style="margin-top:6px"><i style="width:${(p * 100).toFixed(1)}%"></i></div>
        </div>
        ${voted ? `<div class="vp-voted">Már tippeltél: <b>${voted}</b> · ${fmt(m.spent)} kredit<br><span>Ha bejön, ${fmt(m.y || m.n)} kreditet kapsz</span></div>` : `
        <div class="vp-answers">
          <button type="button" class="vp-ans" data-side="y" aria-label="${amt} kredit tipp: Igen">
            <span class="vp-ans-name">Igen</span>
            <span class="vp-ans-pay">${multiplier(yesBack / amt)}</span>
          </button>
          <button type="button" class="vp-ans" data-side="n" aria-label="${amt} kredit tipp: Nem">
            <span class="vp-ans-name">Nem</span>
            <span class="vp-ans-pay">${multiplier(noBack / amt)}</span>
          </button>
        </div>
        <div class="vp-amounts">
          <span>Egy tipp:</span>
          ${AMOUNTS.map((a) => `<button type="button" class="vp-chip" data-amount="${a}" aria-pressed="${a === amt}">${a}</button>`).join("")}
          ${custom
            ? `<input class="vp-custom" type="number" inputmode="numeric" min="1" max="${state.balance}" value="${amt}" aria-label="Egyéni összeg" data-custom>`
            : `<button type="button" class="vp-chip" data-amount="custom" aria-pressed="false">Egyéni</button>`}
        </div>`}
      </div>`;
  }

  function moreCardHtml() {
    const rows = MARKETS.map((mk) => `<span><span class="vp-more-q">${esc(mk.q)}</span><b>${pct(priceYes(state.markets[mk.id]))}</b></span>`).join("");
    return `<button type="button" class="vp-more" data-open-all>
      <span class="vp-more-title">Mutasd az összes Vibe Picket</span>
      <span class="vp-more-list">${rows}</span>
      <span class="vp-more-cta">Tippjeim és az összes kérdés <span aria-hidden="true">→</span></span>
    </button>`;
  }

  function render() {
    track.innerHTML =
      MARKETS.map((mk) => `<li class="vp-item">${cardHtml(mk)}</li>`).join("") +
      `<li class="vp-item">${moreCardHtml()}</li>`;
    document.getElementById("vp-balance").textContent = fmt(state.balance);
    for (const id of Object.keys(toasts)) showToast(id, toasts[id].text, false);
  }
  function renderCard(id) {
    const li = track.querySelector(`.vp-card[data-id="${id}"]`)?.parentElement;
    const mk = MARKETS.find((m) => m.id === id);
    if (li && mk) li.innerHTML = cardHtml(mk);
    if (toasts[id]) showToast(id, toasts[id].text, false);
  }
  function renderAllCards() {
    for (const mk of MARKETS) renderCard(mk.id);
    const more = track.querySelector(".vp-more");
    if (more) more.outerHTML = moreCardHtml();
    document.getElementById("vp-balance").textContent = fmt(state.balance);
  }

  // ---- tipping ------------------------------------------------------------------
  function tip(id, side) {
    const amt = Math.floor(state.amount);
    if (!(amt > 0)) return;
    if (state.markets[id].mine.spent > 0) return; // one tip per question
    if (amt > state.balance) {
      flash(id, `Nincs ennyi kredited (${fmt(state.balance)} van).`);
      return;
    }
    const s = state.markets[id];
    const shares = sharesFor(s, side, amt);
    s[side] += shares;
    s.mine[side] += shares;
    s.mine.spent += amt;
    s.votes += 1;
    s.extra.push({ t: Date.now(), p: priceYes(s) });
    state.balance -= amt;
    save();
    toasts[id] = {
      text: `Tipp rögzítve: ${side === "y" ? "Igen" : "Nem"}, ${fmt(amt)} kredit`,
      undo: { side, shares, amt },
    };
    clearTimeout(toasts[id].timer);
    toasts[id].timer = setTimeout(() => { delete toasts[id]; renderCard(id); }, 5000);
    renderAllCards();
    total();
  }
  function undo(id) {
    const t = toasts[id];
    if (!t?.undo) return;
    const s = state.markets[id];
    const { side, shares, amt } = t.undo;
    s[side] -= shares;
    s.mine[side] -= shares;
    s.mine.spent -= amt;
    s.votes -= 1;
    s.extra.pop();
    state.balance += amt;
    save();
    clearTimeout(t.timer);
    delete toasts[id];
    renderAllCards();
    total();
  }
  function showToast(id, text, withUndo = true) {
    const card = track.querySelector(`.vp-card[data-id="${id}"]`);
    if (!card) return;
    card.querySelector(".vp-toast")?.remove();
    const el = document.createElement("div");
    el.className = "vp-toast";
    el.setAttribute("role", "status");
    el.innerHTML = `<span>${esc(text)}</span>${toasts[id]?.undo ? '<button type="button" data-undo>Visszavonás</button>' : ""}`;
    card.appendChild(el);
  }
  function flash(id, text) {
    toasts[id] = { text };
    clearTimeout(toasts[id].timer);
    toasts[id].timer = setTimeout(() => { delete toasts[id]; renderCard(id); }, 3000);
    showToast(id, text);
  }

  // ---- help, next to the title ---------------------------------------------------
  const helpBtn = document.querySelector("[data-help]");
  const helpPop = document.getElementById("vp-help");
  const setHelp = (open) => {
    helpPop.hidden = !open;
    helpBtn.setAttribute("aria-expanded", String(open));
  };
  helpBtn.addEventListener("click", (e) => { e.stopPropagation(); setHelp(helpPop.hidden); });
  helpPop.addEventListener("click", (e) => { if (e.target.closest("[data-help-close]")) setHelp(false); e.stopPropagation(); });
  document.addEventListener("click", () => setHelp(false));
  if (window.matchMedia("(hover: hover)").matches) {
    const wrap = helpBtn.closest(".vp-help-wrap");
    wrap.addEventListener("mouseenter", () => setHelp(true));
    wrap.addEventListener("mouseleave", () => setHelp(false));
  }

  // ---- events ------------------------------------------------------------------------
  track.addEventListener("click", (e) => {
    const card = e.target.closest(".vp-card");
    const t = e.target;
    if (t.closest("[data-open-all]")) return openAll();
    if (!card) return;
    if (t.closest("[data-undo]")) return undo(card.dataset.id);
    const ans = t.closest("[data-side]");
    if (ans) return tip(card.dataset.id, ans.dataset.side);
    const chip = t.closest("[data-amount]");
    if (chip) {
      if (chip.dataset.amount === "custom") {
        state.amount = 25;
        save();
        renderAllCards();
        const input = track.querySelector(`.vp-card[data-id="${card.dataset.id}"] [data-custom]`);
        input?.focus();
        input?.select();
      } else {
        state.amount = Number(chip.dataset.amount);
        save();
        renderAllCards();
      }
    }
  });
  track.addEventListener("change", (e) => {
    if (!e.target.matches("[data-custom]")) return;
    const v = Math.max(1, Math.min(state.balance || 1, Math.floor(Number(e.target.value) || 0)));
    state.amount = v;
    save();
    const id = e.target.closest(".vp-card").dataset.id;
    renderAllCards();
    const input = track.querySelector(`.vp-card[data-id="${id}"] [data-custom]`);
    input?.focus();
  });
  track.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.matches("[data-custom]")) e.target.blur();
  });

  // ---- all picks -------------------------------------------------------------------------
  const sheet = document.getElementById("vp-all");
  function openAll() {
    let spent = 0, now = 0, max = 0;
    for (const mk of MARKETS) {
      const s = state.markets[mk.id];
      spent += s.mine.spent;
      now += valueOf(s, "y", s.mine.y) + valueOf(s, "n", s.mine.n);
      max += Math.max(s.mine.y, s.mine.n);
    }
    document.getElementById("vp-summary").innerHTML = [
      [fmt(state.balance), "szabad kredit"],
      [fmt(spent), "kredit a tippjeidben"],
      [fmt(now), "ennyit érnek most"],
      [fmt(max), "ha minden bejön"],
    ].map(([b, l]) => `<div class="vp-sum"><b>${b}</b><span>${l}</span></div>`).join("");
    document.getElementById("vp-list").innerHTML = MARKETS.map((mk) => {
      const s = state.markets[mk.id];
      const p = priceYes(s);
      const m = s.mine;
      const pos = m.spent > 0
        ? [m.y > 0 ? `<span class="tag">Igen</span>${fmt(m.y)} kreditet kapsz, ha bejön` : "", m.n > 0 ? `<span class="tag">Nem</span>${fmt(m.n)} kreditet kapsz, ha bejön` : ""].filter(Boolean).join("<br>") +
          `<br>Rátettél ${fmt(m.spent)} kreditet · most ér ${fmt(valueOf(s, "y", m.y) + valueOf(s, "n", m.n))}`
        : `<span class="none">Erre még nem tippeltél.</span>`;
      return `<li class="vp-row">
        <img class="vp-pic" src="${mk.img}" alt="" style="object-position:${mk.pos}">
        <div>
          <h3>${esc(mk.q)}</h3>
          <div class="vp-row-meta">Igen <b>${pct(p)}</b> · Nem <b>${pct(1 - p)}</b> · ${fmt(s.votes)} tipp · lezárul: <b data-clock="${mk.end}">${countdown(mk.end)}</b></div>
          <div class="vp-row-pos">${pos}</div>
          <details><summary>Mikor számít Igennek?</summary>${esc(mk.rule)}</details>
          ${m.spent > 0 ? "" : `<button type="button" class="vp-row-go" data-go="${mk.id}">Tippelek</button>`}
        </div>
      </li>`;
    }).join("");
    sheet.hidden = false;
    document.body.classList.add("vp-lock");
    sheet.querySelector(".vp-x").focus();
  }
  function closeAll() {
    sheet.hidden = true;
    document.body.classList.remove("vp-lock");
  }
  sheet.addEventListener("click", (e) => {
    if (e.target.closest("[data-close-all]")) return closeAll();
    const go = e.target.closest("[data-go]");
    if (go) {
      closeAll();
      const card = track.querySelector(`.vp-card[data-id="${go.dataset.go}"]`);
      card?.parentElement.scrollIntoView({ behavior: "smooth", inline: "start", block: "center" });
      return;
    }
    if (e.target.closest("[data-reset]")) {
      state = fresh();
      save();
      closeAll();
      render();
      total();
    }
  });
  document.querySelector("[data-open-all]")?.addEventListener("click", openAll);
  // Arrows (mouse screens): one card's width at a time.
  const arrows = document.querySelectorAll("[data-scroll]");
  const syncArrows = () => {
    arrows[0].disabled = track.scrollLeft <= 2;
    arrows[1].disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
  };
  arrows.forEach((b) => b.addEventListener("click", () => {
    const step = (track.querySelector(".vp-item")?.getBoundingClientRect().width ?? 300) + 16;
    track.scrollBy({ left: step * Number(b.dataset.scroll), behavior: "smooth" });
  }));
  track.addEventListener("scroll", syncArrows, { passive: true });
  setTimeout(syncArrows, 0);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!sheet.hidden) closeAll();
      setHelp(false);
    }
  });

  // ---- live feel: other readers tip now and then --------------------------------------------
  function total() {
    const base = 50218;
    const extra = MARKETS.reduce((n, mk) => n + state.markets[mk.id].votes - mk.votes, 0);
    document.getElementById("vp-total").textContent = fmt(base + Math.max(0, Math.round(extra / 3)));
  }
  function liveTick() {
    const mk = MARKETS[Math.floor(Math.random() * MARKETS.length)];
    const s = state.markets[mk.id];
    // Small tips, drawn back towards where the editors set the question, so the
    // live movement stays a flicker rather than a drift.
    // (Neutral when P(yes tip) equals the price; less than that above the set level.)
    const side = Math.random() < Math.min(0.95, Math.max(0.05, 2 * mk.p - priceYes(s))) ? "y" : "n";
    const credits = [5, 10, 10, 15, 25][Math.floor(Math.random() * 5)];
    s[side] += sharesFor(s, side, credits);
    s.votes += 1 + Math.floor(Math.random() * 3);
    save();
    if (!toasts[mk.id] && document.activeElement?.matches?.("[data-custom]") !== true) renderCard(mk.id);
    total();
    setTimeout(liveTick, 4000 + Math.random() * 7000);
  }

  setInterval(() => {
    document.querySelectorAll("[data-clock]").forEach((el) => { el.textContent = countdown(el.dataset.clock); });
  }, 1000);

  // The chart gradient, once for every card.
  document.body.insertAdjacentHTML("beforeend",
    '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="vp-grad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fcf07f" stop-opacity=".28"/><stop offset="1" stop-color="#fcf07f" stop-opacity="0"/></linearGradient></defs></svg>');

  render();
  total();
  setTimeout(liveTick, 5000);
})();
