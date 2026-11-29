/* Napi Funfact - demo. Small cards: the fact on the front, the stories it
   comes from on the back. The source is where the agent checked the fact. */
(function () {
  const S = "https://postnews.hu/story/";
  const FACTS = [
    {
      text: "Amikor 1946. augusztus 1-jén bevezették a forintot, egy forint 400 ezer kvadrillió pengőt ért – ez egy 4-es, utána 29 nullával.",
      src: "https://hvg.hu/gazdasag/20080731_forint_szuletesnap_augusztus_1_1946",
      stories: [
        ["Jegybanki szigor és hitelminősítői javítás erősítette a forintot", "szigorubb-jegybanki-uzenetek-es-a-javulo-hitelminositoi-kilatasok-mellett-local-9564027540"],
        ["Fontos gazdasági adatok érkeznek: kiderül, merre tart a magyar gazdaság", "vegleges-adatok-0-2-szazalekkal-zsugorodott-a-francia-gazdasag-a-harmadik-hun-285100"],
      ],
    },
    {
      text: "A „Black Friday” nevet nem a kereskedők, hanem a philadelphiai rendőrök adták az 1960-as évek elején – a hálaadás utáni nap reménytelen dugóira.",
      src: "https://www.britannica.com/story/why-is-it-called-black-friday",
      stories: [
        ["Apple Watch Series 12: Rekordalacsony áron az új generáció a Black Friday alatt", "rekordalacsony-aron-kaphatok-az-apple-watch-legujabb-modelljei-a-fekete-penteken-eng-12224822"],
        ["Nagy kedvezményekkel indult a 2026-os fekete pénteki tévévásár a nemzetközi piacon", "nagy-kedvezmenyekkel-indult-a-2026-os-fekete-penteki-tevevasar-a-nemzetkozi-eng-12226251"],
      ],
    },
    {
      text: "A varjak megjegyzik az emberi arcot: egy seattle-i kísérletben évekkel később is rárikácsoltak arra, aki a befogásukkor viselt maszkot hordta.",
      src: "https://nwf.org/Magazines/National-Wildlife/2013/DecJan/Animals/Crows-Recognizing-Faces",
      stories: [
        ["Kaposvár fészekrombolással űzné el a varjakat a városból", "feszekleveressel-probaljak-eluzni-a-varjakat-kaposvaron-local-9564066781"],
      ],
    },
    {
      text: "Jedlik Ányos már 1827–28 körül megépítette az egyik első elektromotort, a „villamdelejes forgonyt” – csak évtizedekkel később tette közzé.",
      src: "https://www.sztnh.gov.hu/en/print/2767",
      stories: [
        ["Hétfőn lejár a határidő: le kell cserélni a plug-in hibridek zöld rendszámát", "november-vegeig-kotelezo-a-plug-in-hibridek-zold-rendszamanak-csereje-hun-285173"],
        ["Az EU 2030-ig halasztaná a plug-in hibridek kibocsátási besorolásának szigorítását", "haladekot-kaphatnak-a-legalabb-80-kilometeres-elektromos-hatotavu-plug-in-local-9563700768"],
      ],
    },
    {
      text: "A BBC rendszeres tévéadása 1936. november 2-án indult Londonban – a nyitónapon pénzfeldobás döntötte el, melyik technika sugározza elsőként a műsort.",
      src: "https://en.wikipedia.org/wiki/First_day_of_BBC_television",
      stories: [
        ["Brit terv: A Netflix- és Disney+-előfizetőknek is fizetniük kellene a BBC-díjat", "brit-terv-a-netflix-es-disney-elofizetoknek-is-fizetniuk-kellene-a-bbc-dijat-eng-12230241"],
        ["Nagy kedvezményekkel indult a 2026-os fekete pénteki tévévásár a nemzetközi piacon", "nagy-kedvezmenyekkel-indult-a-2026-os-fekete-penteki-tevevasar-a-nemzetkozi-eng-12226251"],
      ],
    },
    {
      text: "Amikor egy kedvenc zenénk libabőrös pillanatához érünk, az agy dopamint szabadít fel – sőt már a várakozás közben is, csak egy másik agyterületen.",
      src: "https://www.mcgill.ca/channels/node/11057",
      stories: [
        ["Rohamtempó a Megasztárban: öt kieső után megvan a négy döntős", "megvannak-a-megasztar-dontosei-oten-bucsuztak-az-elso-elo-show-vegen-local-9563958712"],
      ],
    },
    {
      text: "Hogy ki állította az első karácsonyfát Magyarországon, máig vitatott: Brunszvik Teréz, József nádor felesége vagy egy pesti nemesasszony – valamikor 1819 és 1828 között.",
      src: "https://index.hu/tudomany/tortenelem/2012/12/24/honnan_jott_a_karacsonyfa",
      stories: [
        ["„Karácsonytalanították” az Operaházat: elmarad a fenyőállítás és több ünnepi darab", "karacsonytalanitottak-az-operahazat-elmarad-a-fenyoallitas-es-tobb-unnepi-darab-local-9564020558"],
        ["Tudatos tervezéssel és feladatmegosztással lehet idén valóban békés a karácsony", "stresszmentes-karacsony-ot-praktikus-tanacs-a-bekesebb-unnepi-keszulodeshez-local-9563596176"],
      ],
    },
  ];

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const track = document.getElementById("ff-track");
  if (!track) return;

  track.innerHTML = FACTS.map((f, i) => `<li class="ff-item">
    <div class="ff-card" role="button" tabindex="0" aria-pressed="false" aria-label="Érdekesség ${i + 1}, fordítsd meg a kapcsolódó hírekért">
      <div class="ff-face ff-front">
        <p class="ff-text">${esc(f.text)}</p>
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
