/*
 * Postnews Vibe Pick - demo.
 *
 * A two-answer question per card. Before you vote: the question, how many
 * readers voted, the two answers. After: the trend of the "Igen" share since
 * the question opened, which way it went this week, and where it stands now.
 * One vote per question.
 *
 * Demo only: the numbers are made up, your votes live in localStorage.
 */
(function () {
  "use strict";

  const STORE = "vibepick-demo-v2";
  const DAY = 864e5;

  // The questions, as an editor would set them up. p = share of "Igen" so far.
  const MARKETS = [
    {
      id: "ai", img: "img/ai.jpg", pos: "50% 50%", q: "Kidurran az AI-lufi 2027-ben?",
      end: "2027-12-31T23:59:59", early: true, p: 0.31, votes: 50218, opened: "2026-06-02", drift: 0.10,
      rule: "Igen, ha 2027. december 31-ig a Nasdaq-100 index legalább 30%-ot esik a csúcsáról, vagy a vezető AI-cégek (Nvidia, Microsoft, Alphabet, Meta) együttes piaci értéke harmadával csökken.",
    },
    {
      id: "eur", img: "img/eur.jpg", pos: "88% 40%", q: "Lesz 400 forintos euró 2027-ben?",
      end: "2027-12-31T23:59:59", early: true, p: 0.19, votes: 41377, opened: "2026-07-14", drift: -0.06,
      rule: "Igen, ha az MNB hivatalos EUR/HUF árfolyama 2027. december 31-ig bármelyik napon eléri vagy meghaladja a 400 forintot.",
    },
    {
      id: "gta", img: "img/gta.png", pos: "50% 30%", q: "Eléri a GTA VI a 10 milliárd dolláros bevételt az év végéig?",
      end: "2026-12-31T23:59:59", early: true, p: 0.14, votes: 36904, opened: "2026-09-01", drift: -0.12,
      rule: "Igen, ha a kiadó Take-Two hivatalos közlése vagy elismert iparági adat szerint a GTA VI bevétele 2026. december 31-ig eléri a 10 milliárd dollárt.",
    },
    {
      id: "ua", img: "img/ua.jpg", pos: "62% 25%", q: "Lesz orosz–ukrán tűzszünet 2027 végéig?",
      end: "2027-12-31T23:59:59", early: true, p: 0.42, votes: 47652, opened: "2026-05-20", drift: 0.07,
      rule: "Igen, ha 2027. december 31-ig Oroszország és Ukrajna hivatalosan tűzszünetet köt, és az legalább 30 napig érvényben marad.",
    },
    {
      id: "lfc", img: "img/lfc.jpg", pos: "50% 6%", q: "Megnyeri a Liverpool Szoboszlai Dominikkal a 2026/27-es Premier League-et?",
      end: "2027-05-30T23:59:59", early: false, p: 0.24, votes: 33481, opened: "2026-08-10", drift: -0.05,
      rule: "Igen, ha a Liverpool megnyeri a 2026/27-es Premier League-szezont, és Szoboszlai Dominik a szezon végén a keret tagja.",
    },
  ];
  const TOTAL_READERS = 50218;

  // ---- made-up history: a daily walk from opening day to today, ending on p ----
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
  function makeHistory(mk) {
    const r = rng(mk.id);
    const days = Math.max(10, Math.round((Date.now() - new Date(mk.opened).getTime()) / DAY));
    const start = Math.min(0.9, Math.max(0.08, mk.p - mk.drift));
    const pts = [];
    let x = start;
    for (let i = 0; i <= days; i++) {
      const trend = start + ((mk.p - start) * i) / days;
      x += (trend - x) * 0.12 + (r() - 0.5) * 0.018;
      if (r() < 0.025) x += (r() - 0.5) * 0.07;
      pts.push(Math.min(0.97, Math.max(0.03, x)));
    }
    pts[pts.length - 1] = mk.p;
    return pts;
  }

  // ---- state: the votes so far and yours ----
  function fresh() {
    const s = { markets: {} };
    for (const mk of MARKETS) {
      const yes = Math.round(mk.votes * mk.p);
      s.markets[mk.id] = { yes, no: mk.votes - yes, mine: null };
    }
    return s;
  }
  let state;
  try { state = JSON.parse(localStorage.getItem(STORE)) || fresh(); } catch (e) { state = fresh(); }
  for (const mk of MARKETS) if (!state.markets[mk.id]) state.markets[mk.id] = fresh().markets[mk.id];
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) {} };
  const histories = Object.fromEntries(MARKETS.map((mk) => [mk.id, makeHistory(mk)]));

  const share = (id) => { const s = state.markets[id]; return s.yes / (s.yes + s.no); };
  const votes = (id) => state.markets[id].yes + state.markets[id].no;

  // ---- formatting ----
  const fmt = (n) => n.toLocaleString("hu-HU", { maximumFractionDigits: 0 });
  const pct = (p) => fmt(Math.round(p * 100)) + "%";
  const MONTHS = ["jan.", "febr.", "márc.", "ápr.", "máj.", "jún.", "júl.", "aug.", "szept.", "okt.", "nov.", "dec."];
  const dateHu = (t) => { const d = new Date(t); return `${d.getFullYear()}. ${MONTHS[d.getMonth()]} ${d.getDate()}.`; };
  /** "399 nap 12:21" - days, hours and minutes left. */
  function countdown(end) {
    let ms = new Date(end).getTime() - Date.now();
    if (ms <= 0) return "lezárult";
    const d = Math.floor(ms / DAY); ms -= d * DAY;
    const h = Math.floor(ms / 36e5); ms -= h * 36e5;
    const m = Math.floor(ms / 6e4);
    return `${d > 0 ? fmt(d) + " nap " : ""}${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  }
  const clockText = (mk) => `Ekkor zárul: ${mk.early ? "legkésőbb " : ""}${countdown(mk.end)}`;
  const MONTHS_SHORT = ["jan", "febr", "márc", "ápr", "máj", "jún", "júl", "aug", "szept", "okt", "nov", "dec"];
  /** Under the chart: when the question opened ("2026 szept"), then each month after it ("okt", "nov"). */
  function axis(mk) {
    const from = new Date(mk.opened).getTime();
    const span = Date.now() - from;
    const o = new Date(from);
    const labels = [`<span style="left:0">${o.getFullYear()} ${MONTHS_SHORT[o.getMonth()]}</span>`];
    const d = new Date(o.getFullYear(), o.getMonth() + 1, 1);
    for (; d.getTime() < Date.now(); d.setMonth(d.getMonth() + 1)) {
      const x = (d.getTime() - from) / span;
      if (x < 0.22 || x > 0.94) continue; // room for the first label, and none against the edge
      labels.push(`<span style="left:${(x * 100).toFixed(1)}%">${d.getMonth() === 0 ? d.getFullYear() + " " : ""}${MONTHS_SHORT[d.getMonth()]}</span>`);
    }
    return `<div class="vp-axis" aria-hidden="true">${labels.join("")}</div>`;
  }
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  // ---- the trend line ----
  function spark(mk) {
    const pts = histories[mk.id].concat([share(mk.id)]);
    const W = 200, H = 40;
    const lo = Math.max(0, Math.min(...pts) - 0.03);
    const hi = Math.min(1, Math.max(...pts) + 0.03);
    const X = (i) => (i / (pts.length - 1)) * W;
    const Y = (p) => H - ((p - lo) / (hi - lo)) * H;
    const d = pts.map((p, i) => `${i ? "L" : "M"}${X(i).toFixed(1)},${Y(p).toFixed(1)}`).join("");
    const y = Y(pts[pts.length - 1]).toFixed(1);
    return `<svg class="vp-spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
      <path class="area" d="${d}L${W},${H}L0,${H}Z"/><path class="line" d="${d}"/>
      <circle class="pulse" cx="${W}" cy="${y}" r="3"/><circle class="dot" cx="${W}" cy="${y}" r="3"/></svg>`;
  }
  function weekDirection(mk) {
    const h = histories[mk.id];
    const d = share(mk.id) - h[Math.max(0, h.length - 8)];
    return Math.abs(d) < 0.002 ? 0 : d > 0 ? 1 : -1;
  }

  // ---- cards ----
  const track = document.getElementById("vp-track");

  function cardHtml(mk) {
    const mine = state.markets[mk.id].mine;
    const head = `
      <div class="vp-head">
        <img class="vp-pic" src="${mk.img}" alt="" style="object-position:${mk.pos}">
        <h3 class="vp-q">${esc(mk.q)}</h3>
      </div>`;
    if (!mine) {
      return `<div class="vp-card" data-id="${mk.id}">${head}
        <p class="vp-count">${fmt(votes(mk.id))} szavazat</p>
        <div class="vp-answers">
          <button type="button" class="vp-ans" data-vote="yes">Igen</button>
          <button type="button" class="vp-ans" data-vote="no">Nem</button>
        </div>
      </div>`;
    }
    const dir = weekDirection(mk);
    const arrow = dir > 0 ? '<span class="vp-dir up" title="Emelkedett az elmúlt héten">▲</span>'
      : dir < 0 ? '<span class="vp-dir down" title="Csökkent az elmúlt héten">▼</span>' : "";
    return `<div class="vp-card voted" data-id="${mk.id}">${head}
      <p class="vp-clock" data-clock="${mk.id}">${clockText(mk)}</p>
      <div class="vp-result">
        <div>${spark(mk)}${axis(mk)}</div>
        <div class="vp-chance">${arrow}<b>${pct(share(mk.id))}</b> esély az Igenre <small class="vp-mine">(${mine === "yes" ? "igenre" : "nemre"} szavaztál)</small></div>
      </div>
    </div>`;
  }

  function moreCardHtml() {
    const done = MARKETS.filter((mk) => state.markets[mk.id].mine).length;
    return `<div class="vp-card vp-more-card">
      <div class="vp-head"><h3 class="vp-q">Mutasd az összes Vibe Picket</h3></div>
      <p class="vp-clock">${MARKETS.length} kérdés · ${done ? `${done} kérdésre szavaztál` : "még egyikre sem szavaztál"}</p>
      <div class="vp-answers one"><button type="button" class="vp-ans" data-open-all>Megnézem mind <span aria-hidden="true">→</span></button></div>
    </div>`;
  }

  function render() {
    track.innerHTML = MARKETS.map((mk) => `<li class="vp-item">${cardHtml(mk)}</li>`).join("") +
      `<li class="vp-item">${moreCardHtml()}</li>`;
  }
  function renderCard(id) {
    const card = track.querySelector(`.vp-card[data-id="${id}"]`);
    const mk = MARKETS.find((m) => m.id === id);
    if (card && mk) card.parentElement.innerHTML = cardHtml(mk);
    const more = track.querySelector(".vp-more-card");
    if (more) more.parentElement.innerHTML = moreCardHtml();
  }

  function vote(id, side) {
    const s = state.markets[id];
    if (s.mine) return; // one vote per question
    s[side] += 1;
    s.mine = side;
    save();
    total();
    flip(id);
  }

  /** The card turns over: the front's half turn, then the result's. */
  function flip(id) {
    const card = track.querySelector(`.vp-card[data-id="${id}"]`);
    const mk = MARKETS.find((m) => m.id === id);
    if (!card || !mk || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return renderCard(id);
    flipping.add(id);
    card.classList.add("vp-flip-out");
    card.addEventListener("animationend", () => {
      const li = card.parentElement;
      li.innerHTML = cardHtml(mk);
      const back = li.firstElementChild;
      back.classList.add("vp-flip-in");
      back.addEventListener("animationend", () => { back.classList.remove("vp-flip-in"); flipping.delete(id); }, { once: true });
      const more = track.querySelector(".vp-more-card");
      if (more) more.parentElement.innerHTML = moreCardHtml();
    }, { once: true });
  }
  const flipping = new Set();

  track.addEventListener("click", (e) => {
    if (e.target.closest("[data-open-all]")) return openAll();
    const btn = e.target.closest("[data-vote]");
    if (btn) vote(btn.closest(".vp-card").dataset.id, btn.dataset.vote);
  });

  // ---- help, next to the title ----
  const helpBtn = document.querySelector("[data-help]");
  const helpPop = document.getElementById("vp-help");
  const setHelp = (open) => { helpPop.hidden = !open; helpBtn.setAttribute("aria-expanded", String(open)); };
  helpBtn.addEventListener("click", (e) => { e.stopPropagation(); setHelp(helpPop.hidden); });
  helpPop.addEventListener("click", (e) => { if (e.target.closest("[data-help-close]")) setHelp(false); e.stopPropagation(); });
  document.addEventListener("click", () => setHelp(false));
  if (window.matchMedia("(hover: hover)").matches) {
    const wrap = helpBtn.closest(".vp-help-wrap");
    wrap.addEventListener("mouseenter", () => setHelp(true));
    wrap.addEventListener("mouseleave", () => setHelp(false));
  }

  // ---- all questions ----
  const sheet = document.getElementById("vp-all");
  function openAll() {
    document.getElementById("vp-list").innerHTML = MARKETS.map((mk) => {
      const mine = state.markets[mk.id].mine;
      return `<li class="vp-row">
        <img class="vp-pic" src="${mk.img}" alt="" style="object-position:${mk.pos}">
        <div>
          <h3>${esc(mk.q)}</h3>
          <div class="vp-row-meta">${fmt(votes(mk.id))} szavazat · lezárul ${mk.early ? "legkésőbb " : ""}${dateHu(mk.end)}</div>
          <div class="vp-row-pos">${mine
            ? `Te: <span class="tag">${mine === "yes" ? "Igen" : "Nem"}</span> · az olvasók szerint <b>${pct(share(mk.id))}</b> esély az Igenre`
            : `<span class="none">Még nem szavaztál.</span> <button type="button" class="vp-row-go" data-go="${mk.id}">Szavazok</button>`}</div>
          <details><summary>Mikor számít Igennek?</summary>${esc(mk.rule)}</details>
        </div>
      </li>`;
    }).join("");
    sheet.hidden = false;
    document.body.classList.add("vp-lock");
    sheet.querySelector(".vp-x").focus();
  }
  function closeAll() { sheet.hidden = true; document.body.classList.remove("vp-lock"); }
  sheet.addEventListener("click", (e) => {
    if (e.target.closest("[data-close-all]")) return closeAll();
    const go = e.target.closest("[data-go]");
    if (go) {
      closeAll();
      track.querySelector(`.vp-card[data-id="${go.dataset.go}"]`)?.parentElement.scrollIntoView({ behavior: "smooth", inline: "start", block: "center" });
      return;
    }
    if (e.target.closest("[data-reset]")) { state = fresh(); save(); closeAll(); render(); total(); }
  });
  document.querySelector(".vp-section [data-open-all]")?.addEventListener("click", openAll);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { if (!sheet.hidden) closeAll(); setHelp(false); } });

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

  // ---- live feel: other readers vote now and then ----
  function total() {
    const extra = MARKETS.reduce((n, mk) => n + votes(mk.id) - mk.votes, 0);
    document.getElementById("vp-total").textContent = fmt(TOTAL_READERS + Math.round(extra / 3));
  }
  function liveTick() {
    const mk = MARKETS[Math.floor(Math.random() * MARKETS.length)];
    const s = state.markets[mk.id];
    // In proportion to the set share, so the numbers flicker rather than drift.
    const n = 1 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) s[Math.random() < mk.p ? "yes" : "no"] += 1;
    save();
    if (!flipping.has(mk.id)) renderCard(mk.id);
    total();
    setTimeout(liveTick, 4000 + Math.random() * 7000);
  }

  // The countdowns, every few seconds (they show minutes).
  setInterval(() => {
    track.querySelectorAll("[data-clock]").forEach((el) => {
      const mk = MARKETS.find((m) => m.id === el.dataset.clock);
      if (mk) el.textContent = clockText(mk);
    });
  }, 5000);

  render();
  total();
  setTimeout(syncArrows, 0);
  setTimeout(liveTick, 5000);
})();
