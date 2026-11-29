/* Postnews Quiz - demo of the Sabotiq quiz engine in PostNews colours.
   Points instead of coins, no shop, the result stays on the card. */
(function () {
  const STORE = "pnquiz-demo-v1";
  const BASE_POINTS = 240; // what the demo reader has from earlier quizzes
  const PER_RIGHT = 10;

  const N = (name, male) => ({ name, a: ["Fiúnév", "Lánynév"], c: male ? 0 : 1,
    exp: `${name} ${male ? "fiúnév" : "lánynév"}.` });

  const QUIZZES = [
    {
      id: "nevek", title: "Fiú vagy lánynév?", lead: "Nyolc ritka magyar utónév. Ráismersz, melyik kié?",
      img: "img/quiz/nevek.jpg",
      avg: 47,
      qs: [N("Csobánc", true), N("Özséb", true), N("Celesztin", true), N("Aglája", false),
           N("Ráfis", true), N("Nyék", true), N("Szinisa", true), N("Zanót", false)],
    },
    {
      id: "hajok", title: "Legendás hajók és hajózásos sztorik", lead: "Kalózzászló, szupertankerek, a Titanic jegyárai.",
      img: "img/quiz/hajok-cover.jpg", avg: 52,
      qs: [
        { q: "Hány méter hosszú volt a világ valaha épített legnagyobb hajója, a Seawise Giant szupertanker?", img: "img/quiz/seawise.jpg",
          slider: { min: 300, max: 600, step: 10, c: 458, tol: 15, unit: "m" }, expImg: ["img/quiz/seawise-scale.jpg", "img/quiz/prelude.jpg"],
          exp: "458 méter. A fordulóköre meghaladta a 3 kilométert, és ha a kapitány teljes gőznél kiadta a „stop” parancsot, a hajónak 9 kilométerre volt szüksége ahhoz, hogy a nyílt vízen teljesen megálljon. 2013-ban a Shell vízre bocsátotta a 30 méterrel hosszabb Prelude-ot, de az egy cseppfolyósított földgáz kitermelésére szolgáló úszó platform." },
        { q: "A világ napi tengeri olajszállítmányának körülbelül mekkora része halad át az Irán és Omán közötti Hormuzi-szoroson?", img: "img/quiz/hormuz.jpg",
          a: ["10%", "20-30%", "Több mint 50%"], c: 1,
          exp: "20-30% (közel egyharmad), naponta kb. 20-21 millió hordó olaj. Bár a szoros a legkeskenyebb pontján is 33 km széles, a szupertankerek számára a vízmélység miatt mindössze két, egyenként alig 3 km széles sáv hajózható." },
        { q: "Mi volt a rettegett kalózkínzás, a „keelhauling”?", img: "img/quiz/keelhauling.jpg",
          a: ["Az áldozatot az árbócon karóba húzták, de életben tartották, akár napokig", "A vélt bűnöst vízbe dobták, és csak annyival haladtak előtte, hogy épp ne érje utol a hajót", "Az áldozatot kötéllel végighúzták a hajógerinc alatt"], c: 2,
          expImg: ["img/quiz/barnacles.jpg"],
          exp: "A matrózt a hajógerinc alatt átvezetett kötéllel a vízbe dobták, majd a hajófenék alatt áthúzták. Gyakran halálos volt: fulladás, a hajó aljára tapadt éles kagylók vágásai vagy a fertőzések miatt." },
        { q: "Honnan ered a híres kalózzászló, a „Jolly Roger” elnevezése?", img: "img/quiz/jolly-roger.jpg",
          a: ["Feketeszakáll eredeti beceneve volt", "A francia „szép piros” vagy az ördögöt jelentő angol szlengből", "Egy ősi karibi törzs szimbólumából"], c: 1,
          expImg: ["img/quiz/blackbeard.jpg"],
          exp: "A francia „Joli Rouge” vagy az angol „Old Roger” szavakból. A korai kalózok piros („véres”) zászlót használtak, ezt hívták a franciák Joli Rouge-nak. A fekete alapon fehér koponya csak a kalóz-aranykor végén lett általános." },
        { q: "A hajózás történetének talán leghátborzongatóbb esete a Mary Celeste. Mi volt az 1872-es eset furcsasága?", img: "img/quiz/mary-celeste.jpg",
          a: ["A legénység összes tagját vízbe fojtották a kalózok", "A hajó 10 évig sodródott a tengeren, mégis volt túlélő", "Eltűnt a teljes legénység, de a rakományból és az élelemből semmi sem hiányzott"], c: 2,
          exp: "Hat hónapra elég étel és víz, érintetlen rakomány, a helyükön lévő személyes tárgyak és pénzek – csak a mentőcsónak és a hajónapló hiányzott. A mai napig rejtély, mi elől menekült el a legénység egy teljesen biztonságos hajóról." },
        { q: "Mai áron kb. mennyi forintba kerülne a Titanic legolcsóbb, 3. osztályú jegye?", img: "img/quiz/titanic.jpg",
          slider: { min: 150000, max: 2000000, step: 20000, c: 400000, tol: 20, unit: "Ft" },
          exp: "Kb. 350-400 ezer forint. 1912-ben kb. 35 dollár (7 font) volt, ma ez 900-1000 dollár. A Titanic 3. osztálya a korabeli kivándorlóhajókhoz képest luxus volt: folyóvíz, napi háromszori étkezés, tiszta ágynemű." },
        { q: "Az UNESCO becslése szerint körülbelül hány hajóroncs hever a világ tengereinek fenekén?", img: "img/quiz/bermuda.jpg",
          a: ["10-20 ezer", "Kb. 500 ezer", "Körülbelül 3 millió"], c: 2,
          exp: "Körülbelül 3 millió. A roncsok idővel mesterséges zátonyokká válnak, sűrű mélytengeri ökoszisztémáknak és ritka fajoknak adnak otthont." },
        { q: "Körülbelül mennyi árut szállítanak teherhajók Ázsiából Európába egyetlen átlagos nap alatt?",
          a: ["Kb. 5 000 konténert", "Kb. 15 000 konténert", "Kb. 45 000 konténert"], c: 2,
          exp: "Több mint 45 000 konténert – ez egy nagyjából 270 km-es kamionsor, mint Budapest-Bécs. Amikor 2021-ben az Ever Given beszorult a Szuezi-csatornába, óránként 400 millió dollárnyi áru akadt el." },
        { q: "Mi az alapvető „KRESZ” a nyílt vízen, amikor két hajó találkozik?",
          a: ["A nagyobb teljesítményű hajónak van elsőbbsége", "A nehezebben manőverezhető hajónak van elsőbbsége", "Az autós közlekedéshez hasonló jobbkézszabály"], c: 1,
          exp: "Létezik jobbkézszabály, de a gyakorlatban a manőverezőképesség dönt: egy vitorlásnak szinte mindig elsőbbsége van a motorosokkal szemben, az óriási teherhajóknak pedig szinte „teljhatalmuk” van." },
        { q: "Mi történik, ha egy baba a nyílt óceánon, nemzetközi vizeken születik?",
          a: ["Annak az országnak lesz állampolgára, ahová a hajó tart", "Annak az országnak lesz állampolgára, ahonnan a hajó indult", "Általában a hajó lobogója szerinti ország állampolgárságát kapja"], c: 2,
          exp: "A hajó fedélzete kvázi annak az államnak a területe, amelynek a lobogója alatt hajózik. Érdekesség: a kalózokat a nyílt vízen bármelyik ország hadihajója elfoghatja és a saját bírósága elé állíthatja." },
      ],
    },
    {
      id: "autok", title: "Legendás autók a filmvászonról", lead: "DeLorean, K.I.T.T., General Lee. Felismered őket?",
      img: "img/quiz/general-lee.jpg", avg: 58,
      qs: [
        { q: "Melyik autóból készült a „Vissza a jövőbe” időgépe?", img: "img/quiz/bttf.jpg", a: ["Pontiac Firebird", "Lotus Esprit", "DeLorean"], c: 2,
          exp: "A sirályszárnyas DeLorean a filmnek köszönhetően lett ikon. Az eredeti forgatókönyvben még egy átalakított hűtőszekrény volt az időgép." },
        { q: "Milyen autóval menekült O. J. Simpson a rendőrök elől 1994-ben?", img: "img/quiz/bronco.jpg", a: ["Chevrolet Tahoe", "Ford Bronco", "Toyota Land Cruiser"], c: 1,
          exp: "Egy fehér Ford Bronco. Valójában nem O. J., hanem a barátja, Al Cowlings vezette. Az élő közvetítést kb. 95 millió amerikai nézte." },
        { q: "Melyik James Bond-autó tudott tengeralattjáróvá alakulni?", img: "img/quiz/lotus.jpg", a: ["Lotus Esprit S1", "Aston Martin DB5", "BMW Z1"], c: 0,
          exp: "A kém, aki szeretett engem című filmben a hófehér Lotus Esprit S1 gombnyomásra kétéltűvé változott." },
        { q: "Milyen autóból építették K.I.T.T.-et a Knight Riderben?", img: "img/quiz/kitt.jpg", a: ["Pontiac Firebird", "Dodge Charger", "Chevrolet Camaro"], c: 0,
          exp: "Egy módosított, 1982-es fekete Pontiac Firebird Trans Amből. David Hasselhoff és K.I.T.T. hangja, William Daniels hónapokig nem is találkoztak a forgatás alatt." },
        { q: "Milyen autót épített újjá Brian O'Conner az első Halálos iramban filmben?", img: "img/quiz/supra.jpg", a: ["Nissan Skyline GT-R", "Toyota Supra", "Mitsubishi Lancer"], c: 1,
          exp: "Toyota Suprát – és nem stúdiódíszletet: a film technikai tanácsadójától, Craig Liebermantől kérték kölcsön a saját autóját." },
        { q: "Milyen alapautóból alakították ki a Szellemirtók Ecto-1-ét?", img: "img/quiz/ecto1.jpg", a: ["Cadillac Miller-Meteor", "Chevrolet Suburban", "Ford Country Squire"], c: 0,
          exp: "Egy 1959-es Cadillac Miller-Meteor kombinált halottas- és mentőautóból." },
        { q: "Mi volt a General Lee, a Duke fivérek narancssárga autójának típusa a Hazárd megye lordjaiban?", img: "img/quiz/general-lee.jpg", a: ["1970-es Ford Mustang", "1968-as Chevrolet Camaro", "1969-es Dodge Charger"], c: 2,
          exp: "A '69-es Charger a tévétörténelem legtöbbet ugratott autója. Annyit törtek össze belőle, hogy a végén alig lehetett használt Chargert találni az USA-ban." },
        { q: "Milyen járművekkel közlekednek a látogatók a Jurassic Parkban?", img: "img/quiz/jurassic.jpg", a: ["Ford Explorer", "Jeep Cherokee", "Mercedes-Benz ML"], c: 0,
          exp: "A zöld-sárga, üvegtetős túraautók Ford Explorerek voltak. A személyzet Jeep Wranglerekkel járt." },
      ],
    },
  ];

  // ---- state: points and finished quizzes are kept, a game in progress isn't ----
  let state = load();
  function load() {
    try { const s = JSON.parse(localStorage.getItem(STORE)); if (s && s.done) return s; } catch (e) {}
    return { done: {} };
  }
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) {} };
  const games = {}; // id -> { step, score, right, answered: null | {pick, ok, val} }

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const num = (n) => Math.round(n).toLocaleString("hu-HU").replace(/ /g, " ");
  const points = () => BASE_POINTS + Object.values(state.done).reduce((n, d) => n + d.score, 0) + Object.values(games).reduce((n, g) => n + (g.counts ? g.score : 0), 0);
  const maxOf = (qz) => qz.qs.length * PER_RIGHT;

  // ---- cards ----
  function coverHtml(qz) {
    const done = state.done[qz.id];
    return `<article class="vp-card qz-card qz-cover" data-id="${qz.id}">
      ${qz.img ? `<img class="qz-img" src="${qz.img}" alt="">` : `<div class="qz-typo" aria-hidden="true">${qz.qs.slice(0, 4).map((x) => esc(x.name)).join(" · ")}…</div>`}
      <h3 class="qz-title">${esc(qz.title)}</h3>
      <p class="qz-lead">${esc(qz.lead)}</p>
      <p class="vp-count">${qz.qs.length} kérdés${done ? ` · <b>legutóbb: ${done.score} pont</b>` : ""}</p>
      <div class="vp-answers one"><button type="button" class="vp-ans qz-cta" data-start>${done ? "Újra játszom" : "Indulhat a kvíz"} <span aria-hidden="true">→</span></button></div>
    </article>`;
  }

  function sliderVal(s, v) { return `${num(v)} ${s.unit}`; }

  function questionHtml(qz) {
    const g = games[qz.id];
    const q = qz.qs[g.step];
    const ans = g.answered;
    const head = `<div class="qz-top"><span>${esc(qz.title)}</span><span class="qz-step">${g.step + 1} / ${qz.qs.length}</span></div>
      <div class="qz-bar" aria-hidden="true"><i style="width:${((g.step + (ans ? 1 : 0)) / qz.qs.length) * 100}%"></i></div>`;
    const body = q.name
      ? `<h3 class="qz-name">${esc(q.name)}</h3>`
      : `${q.img ? `<img class="qz-img" src="${q.img}" alt="">` : ""}<h3 class="vp-q qz-q">${esc(q.q)}</h3>`;
    let input;
    if (q.slider) {
      const s = q.slider;
      const v = ans ? ans.val : g.sliderVal ?? s.min;
      input = `<div class="qz-slider">
        <output class="qz-slider-val">${sliderVal(s, v)}</output>
        <input type="range" min="${s.min}" max="${s.max}" step="${s.step}" value="${v}" ${ans ? "disabled" : ""} aria-label="Tipped">
        <div class="qz-slider-ends"><span>${sliderVal(s, s.min)}</span><span>${sliderVal(s, s.max)}</span></div>
        ${ans ? "" : `<div class="vp-answers one"><button type="button" class="vp-ans" data-tip>Ez a tippem</button></div>`}
      </div>`;
    } else {
      input = `<div class="qz-answers ${q.name ? "two" : ""}">${q.a.map((t, i) => {
        let cls = "";
        if (ans) cls = i === q.c ? "ok" : i === ans.pick ? "bad" : "dim";
        return `<button type="button" class="vp-ans qz-ans ${cls}" data-pick="${i}" ${ans ? "disabled" : ""}>${esc(t)}</button>`;
      }).join("")}</div>`;
    }
    let fb = "";
    if (ans) {
      const last = g.step === qz.qs.length - 1;
      const s = q.slider;
      const right = s ? `<p class="qz-right">Helyes válasz: <b>${sliderVal(s, s.c)}</b> (±${s.tol}% elfogadva)</p>` : "";
      fb = `<div class="qz-feedback ${ans.ok ? "ok" : "bad"}">
        <p class="qz-verdict">${ans.ok ? `Helyes! <span>+${PER_RIGHT} pont</span>` : "Sajnos nem talált."}</p>
        ${right}
        <p class="qz-exp">${esc(q.exp)}</p>
        ${q.expImg ? `<div class="qz-exp-imgs">${q.expImg.map((src) => `<img src="${src}" alt="">`).join("")}</div>` : ""}
      </div>
      <div class="vp-answers one"><button type="button" class="vp-ans qz-cta" data-next>${last ? "Lássuk az eredményt" : "Következő kérdés"} <span aria-hidden="true">→</span></button></div>`;
    }
    return `<article class="vp-card qz-card qz-play" data-id="${qz.id}">${head}${body}${input}${fb}</article>`;
  }

  function resultHtml(qz) {
    const d = games[qz.id];
    const diff = d.score - qz.avg;
    const verdict = diff > 0 ? "Jobb lettél az olvasók átlagánál." : diff === 0 ? "Pont az olvasók átlagát hoztad." : "Most az olvasók átlaga alatt maradtál.";
    return `<article class="vp-card qz-card qz-result" data-id="${qz.id}">
      <div class="qz-top"><span>${esc(qz.title)}</span><span>Eredmény</span></div>
      <div class="qz-final"><b>${d.score}</b><span>/ ${maxOf(qz)} pont</span></div>
      <p class="qz-sub">${d.right} helyes válasz ${qz.qs.length} kérdésből</p>
      <div class="qz-compare" aria-hidden="true">
        <div class="qz-compare-row"><span>Te</span><i><b style="width:${(d.score / maxOf(qz)) * 100}%"></b></i><span>${d.score}</span></div>
        <div class="qz-compare-row avg"><span>Átlag</span><i><b style="width:${(qz.avg / maxOf(qz)) * 100}%"></b></i><span>${qz.avg}</span></div>
      </div>
      <p class="qz-avg">Az olvasók átlagosan <b>${qz.avg} pontot</b> érnek el. ${verdict}</p>
      <div class="vp-answers one"><button type="button" class="vp-ans" data-start>Újra játszom</button></div>
    </article>`;
  }

  function moreHtml() {
    const played = Object.keys(state.done).length;
    return `<article class="vp-card qz-card qz-more-card">
      <div class="vp-more-title qz-more-title">Lássuk az összes Postnews Quiz-t</div>
      <p class="qz-lead">${QUIZZES.length} kvíz, ${played ? `ebből ${played}-t már kitöltöttél` : "még egyiket sem töltötted ki"}.</p>
      <div class="vp-answers one"><button type="button" class="vp-ans" data-qz-all>Mutasd mind <span aria-hidden="true">→</span></button></div>
    </article>`;
  }

  function cardHtml(qz) {
    const g = games[qz.id];
    if (g && !g.finished) return questionHtml(qz);
    if (g && g.finished) return resultHtml(qz);
    return coverHtml(qz);
  }

  const track = document.getElementById("qz-track");
  function render() {
    track.innerHTML = QUIZZES.map((qz) => `<li class="qz-item" data-item="${qz.id}">${cardHtml(qz)}</li>`).join("")
      + `<li class="qz-item">${moreHtml()}</li>`;
    syncPoints();
  }
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function replace(id, anim) {
    const li = track.querySelector(`[data-item="${id}"]`);
    const qz = QUIZZES.find((x) => x.id === id);
    if (!li) return;
    if (anim !== "flip" || reduced()) {
      li.innerHTML = cardHtml(qz);
      if (anim === "fade" && !reduced()) li.firstElementChild.classList.add("qz-fade");
      return;
    }
    const card = li.firstElementChild;
    card.classList.add("vp-flip-out");
    card.addEventListener("animationend", () => {
      li.innerHTML = cardHtml(qz);
      const back = li.firstElementChild;
      back.classList.add("vp-flip-in");
      back.addEventListener("animationend", () => back.classList.remove("vp-flip-in"), { once: true });
    }, { once: true });
  }

  function syncPoints() { document.getElementById("qz-points").textContent = num(points()); }
  function bump(n) {
    syncPoints();
    const pill = document.querySelector(".qz-points");
    const pop = document.createElement("span");
    pop.className = "qz-pop";
    pop.textContent = `+${n}`;
    pill.appendChild(pop);
    setTimeout(() => pop.remove(), 1100);
  }

  function start(id) {
    // A replay doesn't earn points twice: only the first run counts.
    games[id] = { step: 0, score: 0, right: 0, answered: null, counts: !state.done[id] };
    replace(id, "flip");
  }
  function answer(id, ok, extra) {
    const g = games[id];
    if (!g || g.answered) return;
    g.answered = { ok, ...extra };
    if (ok) { g.score += PER_RIGHT; g.right += 1; }
    replace(id);
    if (ok && g.counts) bump(PER_RIGHT);
  }
  function next(id) {
    const g = games[id];
    const qz = QUIZZES.find((x) => x.id === id);
    if (g.step < qz.qs.length - 1) {
      g.step += 1; g.answered = null; g.sliderVal = null;
      replace(id, "fade");
      return;
    }
    g.finished = true;
    // Only the first run earns points; a replay just shows its own result.
    if (g.counts) { state.done[id] = { score: g.score, right: g.right }; g.counts = false; }
    save();
    replace(id, "flip");
    const more = track.querySelector(".qz-more-card");
    if (more) more.parentElement.innerHTML = moreHtml();
  }

  track.addEventListener("click", (e) => {
    if (e.target.closest("[data-qz-all]")) return openAll();
    const card = e.target.closest(".qz-card[data-id]");
    if (!card) return;
    const id = card.dataset.id;
    const qz = QUIZZES.find((x) => x.id === id);
    if (e.target.closest("[data-start]")) return start(id);
    if (e.target.closest("[data-next]")) return next(id);
    const pick = e.target.closest("[data-pick]");
    if (pick) {
      const i = Number(pick.dataset.pick);
      return answer(id, i === qz.qs[games[id].step].c, { pick: i });
    }
    if (e.target.closest("[data-tip]")) {
      const q = qz.qs[games[id].step];
      const v = Number(card.querySelector('input[type="range"]').value);
      return answer(id, Math.abs(v - q.slider.c) <= q.slider.c * q.slider.tol / 100, { val: v });
    }
  });
  track.addEventListener("input", (e) => {
    if (e.target.type !== "range") return;
    const card = e.target.closest(".qz-card");
    const g = games[card.dataset.id];
    const q = QUIZZES.find((x) => x.id === card.dataset.id).qs[g.step];
    g.sliderVal = Number(e.target.value);
    card.querySelector(".qz-slider-val").textContent = sliderVal(q.slider, g.sliderVal);
  });

  // While a slider is being dragged the row stays put (touch screens would
  // otherwise take a sideways drag for a swipe to the next card).
  const hold = (on) => track.classList.toggle("qz-hold", on);
  track.addEventListener("pointerdown", (e) => { if (e.target.type === "range") hold(true); });
  track.addEventListener("touchstart", (e) => { if (e.target.type === "range") { hold(true); e.stopPropagation(); } }, { passive: true });
  ["pointerup", "pointercancel", "touchend", "touchcancel"].forEach((t) => document.addEventListener(t, () => hold(false), { passive: true }));

  // ---- all quizzes ----
  const sheet = document.getElementById("qz-all");
  function openAll() {
    document.getElementById("qz-list").innerHTML = QUIZZES.map((qz) => {
      const d = state.done[qz.id];
      return `<li class="vp-row">
        ${qz.img ? `<img class="vp-pic" src="${qz.img}" alt="">` : `<span class="vp-pic qz-pic-typo" aria-hidden="true">Aa</span>`}
        <div>
          <h3>${esc(qz.title)}</h3>
          <div class="vp-row-meta">${qz.qs.length} kérdés · az olvasók átlaga ${qz.avg} pont</div>
          <div class="vp-row-pos">${d
            ? `Te: <span class="tag">${d.score} / ${maxOf(qz)} pont</span> · ${d.right} helyes válasz`
            : `<span class="none">Még nem töltötted ki.</span> <button type="button" class="vp-row-go" data-qz-go="${qz.id}">Játszom</button>`}</div>
        </div>
      </li>`;
    }).join("");
    sheet.hidden = false;
    document.body.classList.add("vp-lock");
    sheet.querySelector(".vp-x").focus();
  }
  function closeAll() { sheet.hidden = true; document.body.classList.remove("vp-lock"); }
  sheet.addEventListener("click", (e) => {
    if (e.target.closest("[data-qz-close]")) return closeAll();
    const go = e.target.closest("[data-qz-go]");
    if (go) {
      closeAll();
      const li = track.querySelector(`[data-item="${go.dataset.qzGo}"]`);
      li?.scrollIntoView({ behavior: "smooth", inline: "start", block: "center" });
      return;
    }
    if (e.target.closest("[data-qz-reset]")) {
      state = { done: {} }; save();
      Object.keys(games).forEach((k) => delete games[k]);
      closeAll(); render();
    }
  });
  document.querySelector(".qz-section [data-qz-all]").addEventListener("click", openAll);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !sheet.hidden) closeAll(); });

  // Arrows (mouse screens): one card's width at a time.
  const arrows = document.querySelectorAll("[data-qz-scroll]");
  const syncArrows = () => {
    arrows[0].disabled = track.scrollLeft <= 2;
    arrows[1].disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
  };
  arrows.forEach((b) => b.addEventListener("click", () => {
    const step = (track.querySelector(".qz-item")?.getBoundingClientRect().width ?? 360) + 16;
    track.scrollBy({ left: step * Number(b.dataset.qzScroll), behavior: "smooth" });
  }));
  track.addEventListener("scroll", syncArrows, { passive: true });

  // ---- demo switch: Szavazás / Quiz, in the same slot under Legfrissebb ----
  const sections = { vibe: document.getElementById("vibe-pick"), quiz: document.getElementById("pn-quiz"), funfact: document.getElementById("pn-funfact") };
  const switches = document.querySelectorAll("[data-demo]");
  function setDemo(which, scroll) {
    Object.entries(sections).forEach(([k, el]) => { if (el) el.hidden = k !== which; });
    switches.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.demo === which)));
    history.replaceState(null, "", which === "vibe" ? location.pathname + location.search : "#" + which);
    if (which === "quiz") syncArrows();
    window.dispatchEvent(new CustomEvent("demo:shown", { detail: which }));
    if (scroll) sections[which]?.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "start" });
  }
  switches.forEach((b) => b.addEventListener("click", () => setDemo(b.dataset.demo, true)));

  render();
  const fromHash = location.hash.slice(1);
  setDemo(sections[fromHash] ? fromHash : "vibe", !!sections[fromHash] && fromHash !== "vibe");
})();
