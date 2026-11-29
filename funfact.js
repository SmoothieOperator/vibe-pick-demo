/* Napi Funfact - demo. Small cards: the fact on the front, the stories it
   comes from on the back. The source is where the agent checked the fact. */
(function () {
  const S = "https://postnews.hu/story/";
  const FACTS = [
    {
      icon: "forint",
      text: "Amikor 1946. augusztus 1-jén bevezették a forintot, egy forint 400 ezer kvadrillió pengőt ért: ez egy 4-es és utána 29 nulla. A Guinness-rekordok könyve szerint a magyar hiperinfláció 1946 júliusában volt a valaha mért legmagasabb havi pénzromlás.",
      src: "https://hvg.hu/gazdasag/20080731_forint_szuletesnap_augusztus_1_1946",
      stories: [
        ["Jegybanki szigor és hitelminősítői javítás erősítette a forintot", "szigorubb-jegybanki-uzenetek-es-a-javulo-hitelminositoi-kilatasok-mellett-local-9564027540"],
        ["Fontos gazdasági adatok érkeznek: kiderül, merre tart a magyar gazdaság", "vegleges-adatok-0-2-szazalekkal-zsugorodott-a-francia-gazdasag-a-harmadik-hun-285100"],
      ],
    },
    {
      icon: "bag",
      text: "A „Black Friday” nevet nem a kereskedők, hanem a philadelphiai rendőrök adták az 1960-as évek elején, a hálaadás utáni nap reménytelen dugóira. Az a magyarázat, hogy a boltok ilyenkor kerülnek nyereségbe („in the black”), csak 1981 körül tűnt fel.",
      src: "https://www.britannica.com/story/why-is-it-called-black-friday",
      stories: [
        ["Apple Watch Series 12: Rekordalacsony áron az új generáció a Black Friday alatt", "rekordalacsony-aron-kaphatok-az-apple-watch-legujabb-modelljei-a-fekete-penteken-eng-12224822"],
        ["Nagy kedvezményekkel indult a 2026-os fekete pénteki tévévásár a nemzetközi piacon", "nagy-kedvezmenyekkel-indult-a-2026-os-fekete-penteki-tevevasar-a-nemzetkozi-eng-12226251"],
      ],
    },
    {
      icon: "crow",
      text: "A varjak felismerik és megjegyzik az emberi arcot. Egy seattle-i kísérletben a kutatók maszkban fogtak be varjakat, és a madarak évekkel később is rárikácsoltak arra, aki ugyanazt a maszkot viselte – azok a varjak is, amelyeket sosem fogtak be.",
      src: "https://nwf.org/Magazines/National-Wildlife/2013/DecJan/Animals/Crows-Recognizing-Faces",
      stories: [
        ["Kaposvár fészekrombolással űzné el a varjakat a városból", "feszekleveressel-probaljak-eluzni-a-varjakat-kaposvaron-local-9564066781"],
      ],
    },
    {
      icon: "bolt",
      text: "Jedlik Ányos már 1827–28 körül megépítette az egyik első elektromotort, a „villamdelejes forgonyt”, amelyben a mai egyenáramú motorok mindhárom fő része megvolt. Csak évtizedekkel később tette közzé, így az elsőségéről máig vita van.",
      src: "https://www.sztnh.gov.hu/en/print/2767",
      stories: [
        ["Hétfőn lejár a határidő: le kell cserélni a plug-in hibridek zöld rendszámát", "november-vegeig-kotelezo-a-plug-in-hibridek-zold-rendszamanak-csereje-hun-285173"],
        ["Az EU 2030-ig halasztaná a plug-in hibridek kibocsátási besorolásának szigorítását", "haladekot-kaphatnak-a-legalabb-80-kilometeres-elektromos-hatotavu-plug-in-local-9563700768"],
      ],
    },
    {
      icon: "tv",
      text: "A BBC rendszeres tévéadása 1936. november 2-án indult a londoni Alexandra Palace-ból. Két rivális technika váltotta egymást, és a nyitónapon pénzfeldobás döntötte el, melyik sugározza elsőként a műsort – a Baird-rendszer nyert.",
      src: "https://en.wikipedia.org/wiki/First_day_of_BBC_television",
      stories: [
        ["Brit terv: A Netflix- és Disney+-előfizetőknek is fizetniük kellene a BBC-díjat", "brit-terv-a-netflix-es-disney-elofizetoknek-is-fizetniuk-kellene-a-bbc-dijat-eng-12230241"],
        ["Nagy kedvezményekkel indult a 2026-os fekete pénteki tévévásár a nemzetközi piacon", "nagy-kedvezmenyekkel-indult-a-2026-os-fekete-penteki-tevevasar-a-nemzetkozi-eng-12226251"],
      ],
    },
    {
      icon: "music",
      text: "Amikor egy kedvenc zenénk libabőrös pillanatához érünk, az agy dopamint szabadít fel. Egy 2011-es kanadai kutatás szerint ez már a várakozás közben is megtörténik, csak egy másik agyterületen.",
      src: "https://www.mcgill.ca/channels/node/11057",
      stories: [
        ["Rohamtempó a Megasztárban: öt kieső után megvan a négy döntős", "megvannak-a-megasztar-dontosei-oten-bucsuztak-az-elso-elo-show-vegen-local-9563958712"],
      ],
    },
    {
      icon: "tree",
      text: "Hogy ki állította az első karácsonyfát Magyarországon, máig vitatott. Legtöbbször Brunszvik Teréz neve és az 1824-es év kerül elő, de a források József nádor feleségét és egy pesti nemesasszonyt is említik, valamikor 1819 és 1828 között.",
      src: "https://index.hu/tudomany/tortenelem/2012/12/24/honnan_jott_a_karacsonyfa",
      stories: [
        ["„Karácsonytalanították” az Operaházat: elmarad a fenyőállítás és több ünnepi darab", "karacsonytalanitottak-az-operahazat-elmarad-a-fenyoallitas-es-tobb-unnepi-darab-local-9564020558"],
        ["Tudatos tervezéssel és feladatmegosztással lehet idén valóban békés a karácsony", "stresszmentes-karacsony-ot-praktikus-tanacs-a-bekesebb-unnepi-keszulodeshez-local-9563596176"],
      ],
    },
  ];

  const ICONS = {
    forint: '<circle cx="24" cy="27" r="14"/><circle cx="24" cy="27" r="10"/><text x="24" y="31.5" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor" stroke="none" font-family="Georgia, serif">Ft</text><path d="M24 4v4M12 7l2 3.5M36 7l-2 3.5M5 16l3.5 1.5M43 16l-3.5 1.5"/>',
    bag: '<rect x="11" y="17" width="26" height="25" rx="2"/><path d="M18 17v-3a6 6 0 0 1 12 0v3"/><path d="M11 24h26v5H11z" fill="currentColor"/><path d="M6 10l3 2.5M42 10l-3 2.5M24 3v3"/>',
    crow: '<path d="M4 36l11-7c3-7 11-10 16-9 2-4 6-5.5 9.5-3.5l5.5 1.5-5.5 2c-.5 6-5.5 11-12.5 12.5l-10 .5z" fill="currentColor"/><circle cx="38.6" cy="17.8" r="1.2" fill="#fcf07f" stroke="none"/><path d="M24 33l-1 8M28 32.5l1 8.5M15 41.5h20"/>',
    bolt: '<path d="M27 7L14 27h9l-3 15 14-23h-9z" fill="currentColor"/><path d="M8 14l4 2M40 14l-4 2M6 26h4M42 26h-4M10 37l3-2M38 37l-3-2"/>',
    tv: '<rect x="7" y="15" width="34" height="23" rx="4"/><rect x="11" y="19" width="20" height="15" rx="3" fill="currentColor"/><circle cx="36" cy="22" r="1.8"/><circle cx="36" cy="29" r="1.8"/><path d="M24 15l-7-9M24 15l7-9M12 38l-2 4M36 38l2 4"/>',
    music: '<path d="M19 33V12l18-4v21"/><path d="M19 12l18-4v5l-18 4z" fill="currentColor"/><ellipse cx="15" cy="34" rx="4.5" ry="3.5" fill="currentColor"/><ellipse cx="33" cy="30" rx="4.5" ry="3.5" fill="currentColor"/><path d="M6 14l3 2M43 20l-3 1M42 38l-3-1"/>',
    tree: '<path d="M24 11l-9 11h5l-8 10h24l-8-10h5z"/><rect x="21" y="32" width="6" height="7" fill="currentColor"/><path d="M24 4l1.2 2.6 2.8.3-2.1 1.9.6 2.8-2.5-1.4-2.5 1.4.6-2.8-2.1-1.9 2.8-.3z" fill="currentColor"/><path d="M14 6l2 2M34 6l-2 2M10 42h28"/>',
  };
  const icon = (k) => `<svg class="ff-icon" viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${ICONS[k]}</svg>`;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const track = document.getElementById("ff-track");
  if (!track) return;

  track.innerHTML = FACTS.map((f, i) => `<li class="ff-item">
    <div class="ff-card" role="button" tabindex="0" aria-pressed="false" aria-label="Érdekesség ${i + 1}, fordítsd meg a kapcsolódó hírekért">
      <div class="ff-face ff-front">
        ${icon(f.icon)}
        <p class="ff-text"><b>Tudtad?</b> ${esc(f.text)}</p>
        <a class="ff-src" href="${f.src}" target="_blank" rel="noopener">forrás</a>
      </div>
      <div class="ff-face ff-back" aria-hidden="true">
        <p class="ff-label">Ehhez a hírhez kapcsolódik</p>
        <ul class="ff-stories">${f.stories.map(([t, slug]) => `<li><a href="${S}${slug}" target="_blank" rel="noopener" tabindex="-1">${esc(t)}</a></li>`).join("")}</ul>
      </div>
    </div>
  </li>`).join("");

  function toggle(card) {
    const on = !card.classList.contains("is-flipped");
    card.classList.toggle("is-flipped", on);
    card.setAttribute("aria-pressed", String(on));
    card.querySelector(".ff-front").setAttribute("aria-hidden", String(on));
    card.querySelector(".ff-back").setAttribute("aria-hidden", String(!on));
    card.querySelectorAll(".ff-back a").forEach((a) => (a.tabIndex = on ? 0 : -1));
    card.querySelector(".ff-src").tabIndex = on ? -1 : 0;
  }
  track.addEventListener("click", (e) => {
    if (e.target.closest("a")) return; // links open, the card stays as it is
    const card = e.target.closest(".ff-card");
    if (card) toggle(card);
  });
  track.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && e.target.classList.contains("ff-card")) { e.preventDefault(); toggle(e.target); }
  });

  // Arrows (mouse screens): one card's width at a time.
  const arrows = document.querySelectorAll("[data-ff-scroll]");
  const sync = () => {
    arrows[0].disabled = track.scrollLeft <= 2;
    arrows[1].disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
  };
  arrows.forEach((b) => b.addEventListener("click", () => {
    const step = (track.querySelector(".ff-item")?.getBoundingClientRect().width ?? 240) + 12;
    track.scrollBy({ left: step * Number(b.dataset.ffScroll), behavior: "smooth" });
  }));
  track.addEventListener("scroll", sync, { passive: true });
  window.addEventListener("demo:shown", (e) => { if (e.detail === "funfact") sync(); });
})();
