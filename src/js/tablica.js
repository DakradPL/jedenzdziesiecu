/* Okno na telewizor: rysuje to, co przyśle panel prowadzącego, i oddaje mu kliknięcia. */
(function () {
  'use strict';

  const el = (id) => document.getElementById(id);
  const { Efekty, postac } = window;
  const doPanelu = (dane) => {
    if (window.opener && !window.opener.closed) window.opener.postMessage({ app: '1z10', ...dane }, '*');
  };

  const NAZWY = { lobby: '', etap1: 'Etap pierwszy', etap2: 'Etap drugi', final: 'Finał', koniec: 'Koniec gry' };
  const OPISY = {
    etap1: 'Po dwa pytania dla każdego. Dwa błędy oznaczają koniec gry.',
    etap2: 'Kto odpowie dobrze, wyznacza następnego.',
    final: 'Trzy szanse od nowa. Kto pierwszy się zgłosi, ten odpowiada.',
  };
  const PRZYCISKI_FINALISTOW = ['A', 'G', 'L']; // te same co w panelu
  const DIOD = 40;
  const stanowiska = new Map();
  let w = null; // ostatni widok
  let koniecCzasu = null;

  el('zegar').innerHTML = '<i></i>'.repeat(DIOD);

  // ---- Położenie postaci na ekranie ----
  function glowa(id) {
    const st = stanowiska.get(id);
    if (!st) return null;
    const r = st.querySelector('.osoba').getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height * 0.15 };
  }
  function falaOd(rodzaj, id, trwa) {
    const g = id && glowa(id);
    Efekty.fala(rodzaj, g ? g.x / innerWidth : 0.5, g ? 0.95 : 0.5, trwa);
  }

  // ---- Stanowiska ----
  function noweStanowisko(g, i, ile) {
    const st = document.createElement('button');
    st.type = 'button';
    st.innerHTML = '<div class="osoba"></div><div class="klawisz"></div><div class="pulpit"><div class="blat"></div><div class="front">'
      + '<div class="lampki"><i></i><i></i><i></i></div><div class="numer"></div><div class="imie"></div></div></div>';
    // Stanowiska stoją na lekkim łuku, środkowe najdalej od widza.
    const x = ile > 1 ? (2 * i) / (ile - 1) - 1 : 0;
    st.style.setProperty('--luk', (x * x * 2 - 3.2).toFixed(2));
    st.style.setProperty('--opoznienie', (-1.37 * g.id).toFixed(2) + 's');
    st.addEventListener('click', (e) => {
      e.stopPropagation();
      st.blur();
      if (w.etap === 'lobby') doPanelu({ typ: 'wyglad', gracz: g.id });
      else if (st.classList.contains('wybieralny')) doPanelu({ typ: 'klik', gracz: g.id });
      falaOd('uwaga', g.id, 900);
      st.classList.remove('skacze');
      void st.offsetWidth; // ponawia animację skoku
      st.classList.add('skacze');
    });
    const najedz = () => {
      if (w.krok === 'wybor' && st.classList.contains('wybieralny') && g.id !== w.wyznacza) Efekty.pokazLuk(glowa(w.wyznacza), glowa(g.id));
    };
    const zjedz = () => Efekty.pokazLuk(null);
    st.addEventListener('pointerenter', najedz);
    st.addEventListener('focus', najedz);
    st.addEventListener('pointerleave', zjedz);
    st.addEventListener('blur', zjedz);
    return st;
  }

  function licz(pole, od, dokad) {
    const start = performance.now();
    pole.dataset.cel = dokad;
    const krok = (t) => {
      if (pole.dataset.cel !== String(dokad)) return;
      const p = Math.min(1, (t - start) / 700);
      pole.textContent = Math.round(od + (dokad - od) * p);
      if (p < 1) requestAnimationFrame(krok);
    };
    requestAnimationFrame(krok);
  }

  function pokazStanowiska(przed) {
    const finalisci = w.gracze.filter((g) => g.wFinale);
    const final = (w.etap === 'final' || w.etap === 'koniec') && finalisci.length > 0;
    const lista = final ? finalisci : w.gracze;
    const kontener = el('stanowiska');
    const klucz = lista.map((g) => g.id).join() + final;
    const odNowa = kontener.dataset.klucz !== klucz;
    if (odNowa) {
      kontener.dataset.klucz = klucz;
      kontener.classList.toggle('final', final);
      kontener.classList.toggle('malo', !final && lista.length <= 6);
      stanowiska.clear();
      lista.forEach((g, i) => stanowiska.set(g.id, noweStanowisko(g, i, lista.length)));
      kontener.replaceChildren(...stanowiska.values());
    }

    for (const g of lista) {
      const st = stanowiska.get(g.id);
      const dawny = !odNowa && przed && przed.gracze.find((x) => x.id === g.id);
      const wynik = w.wynik && w.wynik.gracz === g.id ? w.wynik.rodzaj : null;
      const czeka = w.krok === 'zgloszenie' && g.szanse > 0;
      const klasy = ['stanowisko'];
      if (g.szanse === 0) klasy.push('odpadl');
      if (w.krok === 'pytanie' && w.aktualny === g.id) klasy.push('aktywny');
      if (w.krok === 'wybor' && w.wyznacza === g.id) klasy.push('aktywny', 'wyznacza');
      if (w.etap === 'koniec' && w.zwyciezcy.includes(g.id)) klasy.push('aktywny', 'wygrywa');
      if (wynik === 'dobrze') klasy.push('dobrze');
      if (wynik === 'zle' || wynik === 'spozniony') klasy.push('zle');
      const mozna = w.doWyboru.includes(g.id) || czeka;
      if (mozna) klasy.push('wybieralny');
      if (czeka) klasy.push('czeka');
      if (st.classList.contains('skacze')) klasy.push('skacze');
      st.className = klasy.join(' ');
      st.tabIndex = mozna ? 0 : -1;

      const osoba = st.querySelector('.osoba');
      if (osoba.dataset.wyglad !== String(g.wyglad)) {
        osoba.dataset.wyglad = g.wyglad;
        osoba.innerHTML = postac(g.wyglad, g.id);
      }
      const imie = st.querySelector('.imie');
      imie.textContent = g.imie;
      imie.style.setProperty('--liter', g.imie.length);
      st.querySelector('.klawisz').textContent = final ? PRZYCISKI_FINALISTOW[lista.indexOf(g)] : '';
      const numer = st.querySelector('.numer');
      if (final && dawny && dawny.punkty !== g.punkty) licz(numer, dawny.punkty, g.punkty);
      else if (!final || numer.dataset.cel !== String(g.punkty)) {
        numer.dataset.cel = final ? g.punkty : '';
        numer.textContent = final ? g.punkty : g.id;
      }
      st.querySelectorAll('.lampki i').forEach((lampka, i) => {
        lampka.classList.toggle('pali', i < g.szanse);
        lampka.classList.toggle('gasnie', !!wynik && wynik !== 'dobrze' && i === g.szanse);
      });
    }
  }

  // ---- Telebim ----
  function tresc() {
    const imie = (id) => (w.gracze.find((g) => g.id === id) || {}).imie;
    if (w.etap === 'lobby') return ['Jeden z dziesięciu', w.gracze.length ? 'Kliknij swoją postać, żeby zmienić wygląd' : 'Za chwilę zaczynamy'];
    if (w.krok === 'wstep') return [NAZWY[w.etap], OPISY[w.etap]];
    if (w.krok === 'pytanie') return [imie(w.aktualny), w.naSiebie && w.etap === 'final' && !w.oRekord ? 'Gra na siebie, za 20 punktów' : ''];
    if (w.krok === 'zgloszenie') return ['Kto się zgłosi?', ''];
    if (w.krok === 'wybor') return [imie(w.wyznacza) + ' wyznacza', 'Kto odpowiada?'];
    if (w.krok === 'wynik' && w.wynik) {
      const r = w.wynik;
      const odp = r.odpowiedz ? 'Odpowiedź: ' + r.odpowiedz : '';
      if (r.rodzaj === 'nikt') return ['Brak zgłoszeń', odp];
      if (r.rodzaj === 'dobrze') return ['Dobrze!', odp];
      return [r.odpada ? imie(r.gracz) + ' odpada' : r.rodzaj === 'zle' ? 'Źle' : 'Za późno', odp];
    }
    if (w.etap === 'koniec') {
      const kto = w.zwyciezcy.map(imie);
      if (!kto.length) return ['Nikt nie wygrał', 'Wszyscy stracili szanse'];
      if (kto.length > 1) return ['Remis!', kto.join(' i ')];
      return ['Wygrywa ' + kto[0] + '!', ''];
    }
    return ['', ''];
  }

  function pokazTelebim() {
    const [komunikat, szczegol] = tresc();
    const rodzaj = { obraz: 'Pytanie graficzne', muzyka: 'Pytanie muzyczne' }[w.rodzaj] || '';
    const klucz = komunikat + '|' + w.krok + '|' + (w.pytanie || '');
    el('komunikat').textContent = komunikat;
    el('szczegol').textContent = szczegol;
    el('pytanie').textContent = w.pytanie || '';
    el('pytanie').hidden = !w.pytanie;
    el('rodzaj').textContent = rodzaj;
    el('rodzaj').hidden = !rodzaj;
    el('plyta').hidden = w.rodzaj !== 'muzyka';
    const obraz = el('obraz');
    if (w.obraz && obraz.getAttribute('src') !== w.obraz) obraz.src = w.obraz;
    if (!w.obraz) obraz.removeAttribute('src');
    obraz.hidden = !w.obraz;
    document.body.classList.toggle('ma-pytanie', !!w.pytanie);
    document.body.classList.toggle('z-obrazem', !!w.obraz);
    document.body.classList.toggle('z-muzyka', w.rodzaj === 'muzyka');
    el('ekran').className = w.wynik ? (w.wynik.rodzaj === 'dobrze' ? 'dobrze' : w.wynik.rodzaj === 'nikt' ? '' : 'zle') : '';
    if (el('napisy').dataset.klucz !== klucz) {
      el('napisy').dataset.klucz = klucz;
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const wstep = w.krok === 'wstep' || w.krok === 'koniec';
        el('komunikat').animate(
          [{ transform: wstep ? 'scale(2.4)' : 'translateY(40%)', opacity: 0 }, { transform: 'none', opacity: 1 }],
          { duration: wstep ? 520 : 280, easing: 'cubic-bezier(.2,.9,.3,1)' },
        );
      }
    }
    el('etap').textContent = w.etap === 'lobby' || w.krok === 'wstep' ? '' : NAZWY[w.etap];
    const zostalo = w.gracze.filter((g) => g.szanse > 0).length;
    const licznik = w.etap === 'final' && w.nrPytania ? [w.nrPytania, 'pytanie z ' + w.pytanWFinale]
      : w.etap === 'etap2' && w.krok !== 'wstep' ? [zostalo, 'w grze'] : null;
    el('licznik').hidden = !licznik;
    if (licznik) [el('licznik').firstElementChild.textContent, el('licznik').lastElementChild.textContent] = licznik;
  }

  // ---- Światło prowadzące i efekty ----
  let szukanie = null;
  let poRuchu = null;
  function swiecNa(id) {
    const g = glowa(id);
    el('snop').classList.toggle('swieci', !!g);
    if (g) el('snop').style.transform = 'translateX(' + g.x + 'px)';
  }
  function prowadzSwiatlo() {
    clearInterval(szukanie);
    clearTimeout(poRuchu);
    if (w.krok === 'wybor') {
      // Reflektor krąży po zawodnikach, dopóki ktoś nie zostanie wskazany.
      let i = 0;
      const krok = () => { swiecNa(w.doWyboru[i % w.doWyboru.length]); i += 1; };
      swiecNa(w.wyznacza);
      szukanie = setInterval(krok, 700);
    } else {
      const kto = w.etap === 'koniec' ? w.zwyciezcy[0] : w.krok === 'wynik' && w.wynik ? w.wynik.gracz : w.aktualny;
      swiecNa(kto);
      // Stanowiska przesuwają się, gdy telebim rośnie, więc światło trafia w nie jeszcze raz.
      poRuchu = setTimeout(() => swiecNa(kto), 650);
    }
  }

  function efekty(przed) {
    if (!przed) return;
    const zmiana = przed.krok !== w.krok || przed.etap !== w.etap;
    if (!zmiana) return;
    Efekty.pokazLuk(null);
    if (przed.krok === 'wybor' && w.krok === 'pytanie') {
      const a = glowa(przed.wyznacza);
      const b = glowa(w.aktualny);
      if (a && b && w.aktualny !== przed.wyznacza) Efekty.wyslijKule(a, b);
    }
    if (przed.krok === 'zgloszenie' && w.krok === 'pytanie') falaOd('uwaga', w.aktualny, 900);
    if (w.krok === 'wstep') Efekty.fala('uwaga', 0.5, 0.4, 1500);
    if (w.krok === 'wynik' && w.wynik && w.wynik.gracz) {
      const { rodzaj, gracz, punkty } = w.wynik;
      falaOd(rodzaj === 'dobrze' ? 'dobrze' : 'zle', gracz);
      const g = glowa(gracz);
      if (rodzaj === 'dobrze' && g) Efekty.konfetti(w.naSiebie ? 40 : 14, g.x, g.y, 8);
      if (punkty) {
        const plus = document.createElement('div');
        plus.className = 'plus';
        plus.textContent = '+' + punkty;
        stanowiska.get(gracz).append(plus);
        plus.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-60%)', opacity: 1, offset: 0.6 }, { transform: 'translateY(-110%)', opacity: 0 }], { duration: 1500 })
          .onfinish = () => plus.remove();
      }
    }
  }

  let fajerwerki = null;
  function swietuj() {
    clearInterval(fajerwerki);
    if (w.etap !== 'koniec' || !w.zwyciezcy.length) return;
    let salwy = 0;
    const salwa = () => {
      Efekty.fala('zloto', Math.random(), Math.random() * 0.7, 1500);
      if (salwy < 12) for (const x of [0.08, 0.92]) Efekty.konfetti(28, innerWidth * x, innerHeight * 0.75, 15);
      salwy += 1;
    };
    salwa();
    fajerwerki = setInterval(salwa, 900);
  }

  function rysuj(nowy) {
    const przed = w;
    w = nowy;
    koniecCzasu = w.zegar;
    document.body.dataset.etap = w.etap;
    document.body.classList.toggle('lobby', w.etap === 'lobby');
    Efekty.ustawEtap(w.etap);
    pokazTelebim();
    pokazStanowiska(przed);
    efekty(przed);
    const klucz = [w.etap, w.krok, w.aktualny, w.wyznacza, w.nrPytania].join();
    if (rysuj.klucz !== klucz) {
      rysuj.klucz = klucz;
      prowadzSwiatlo();
      swietuj();
    }
  }

  function klatka() {
    const z = el('zegar');
    z.classList.toggle('widoczny', !!koniecCzasu);
    if (koniecCzasu) {
      const zostalo = Math.max(0, Math.min(1, (koniecCzasu.koniec - Date.now()) / koniecCzasu.ms));
      // Diody gasną od brzegów do środka.
      const pali = Math.ceil((zostalo * DIOD) / 2);
      [...z.children].forEach((d, i) => d.classList.toggle('pali', Math.abs(i - (DIOD - 1) / 2) < pali));
      z.classList.toggle('konczy', zostalo < 0.34);
      z.classList.toggle('po-czasie', zostalo === 0);
    }
    requestAnimationFrame(klatka);
  }

  window.addEventListener('message', (e) => {
    if (e.source !== window.opener || !e.data || e.data.app !== '1z10') return;
    if (e.data.typ === 'widok') rysuj(e.data.widok);
    if (e.data.typ === 'poziomy') {
      Efekty.ustawPoziomy(e.data.poziomy);
      document.body.classList.toggle('gra-muzyka', !!e.data.poziomy);
    }
  });

  // Przyciski zawodników działają także wtedy, gdy aktywne jest okno tablicy.
  window.addEventListener('keydown', (e) => {
    if (e.repeat || e.ctrlKey || e.altKey || e.metaKey || /^F\d+$|^Tab$|^Escape$/.test(e.key)) return;
    if (e.target.closest('button') && ['Enter', 'Space'].includes(e.code)) return;
    e.preventDefault();
    doPanelu({ typ: 'klawisz', code: e.code });
  });
  window.addEventListener('resize', () => { if (w) prowadzSwiatlo(); });

  // Dotknięcie ściany puszcza falę światła.
  document.addEventListener('click', (e) => Efekty.fala('uwaga', e.clientX / innerWidth, Math.min(1, e.clientY / innerHeight / 0.66), 1100));

  el('pelny').addEventListener('click', (e) => {
    e.stopPropagation();
    document.documentElement.requestFullscreen().catch(() => {});
  });
  document.addEventListener('fullscreenchange', () => { el('pelny').hidden = !!document.fullscreenElement; });

  doPanelu({ typ: 'gotowa' });
  setInterval(() => doPanelu({ typ: 'zyje' }), 1000);
  klatka();
})();
