/* Okno na telewizor: rysuje to, co przyśle panel prowadzącego. */
(function () {
  'use strict';

  const el = (id) => document.getElementById(id);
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
  const pulpity = new Map();
  let koniecCzasu = null;

  function pokazPulpity(w) {
    const wszyscy = w.etap === 'final' || w.etap === 'koniec'
      ? w.gracze.filter((g) => g.wFinale) : w.gracze;
    const lista = wszyscy.length ? wszyscy : w.gracze;
    const final = lista[0] ? lista[0].wFinale : false;
    const kontener = el('pulpity');
    kontener.classList.toggle('final', final);
    kontener.classList.toggle('malo', lista.length <= 6);

    const klucz = lista.map((g) => g.id).join() + final;
    if (kontener.dataset.klucz !== klucz) {
      kontener.dataset.klucz = klucz;
      pulpity.clear();
      kontener.replaceChildren(...lista.map((g, i) => {
        const p = document.createElement('button');
        p.type = 'button';
        p.innerHTML = '<div class="imie"></div><div class="blat"></div><div class="front">'
          + '<div class="lampki"><i></i><i></i><i></i></div><div class="numer"></div><div class="punkty"></div></div>';
        // Pulpity stoją na lekkim łuku, środkowe najdalej od widza.
        const x = lista.length > 1 ? (2 * i) / (lista.length - 1) - 1 : 0;
        p.style.setProperty('--luk', (x * x * 2.5 - 3.5).toFixed(2));
        p.addEventListener('click', () => {
          p.blur();
          if (p.classList.contains('wybieralny')) doPanelu({ typ: 'klik', gracz: g.id });
        });
        pulpity.set(g.id, p);
        return p;
      }));
    }

    for (const g of lista) {
      const p = pulpity.get(g.id);
      const wynik = w.wynik && w.wynik.gracz === g.id ? w.wynik.rodzaj : null;
      const mozna = w.doWyboru.includes(g.id) || (w.krok === 'zgloszenie' && g.szanse > 0);
      const klasy = ['pulpit'];
      if (g.szanse === 0) klasy.push('odpadl');
      if (w.krok === 'pytanie' && w.aktualny === g.id) klasy.push('aktywny');
      if (w.krok === 'wybor' && w.wyznacza === g.id) klasy.push('aktywny', 'wyznacza');
      if (w.zwyciezcy.includes(g.id) && w.etap === 'koniec') klasy.push('aktywny');
      if (wynik === 'dobrze') klasy.push('dobrze');
      if (wynik === 'zle' || wynik === 'spozniony') klasy.push('zle');
      if (mozna) klasy.push('wybieralny');
      p.className = klasy.join(' ');
      p.tabIndex = mozna ? 0 : -1;
      p.querySelector('.imie').textContent = g.imie;
      p.querySelector('.numer').textContent = final ? g.punkty : g.id;
      p.querySelector('.punkty').textContent = !final ? ''
        : w.krok === 'zgloszenie' && g.szanse > 0 ? 'klawisz ' + PRZYCISKI_FINALISTOW[lista.indexOf(g)] : 'pkt';
      p.querySelectorAll('.lampki i').forEach((lampka, i) => lampka.classList.toggle('pali', i < g.szanse));
    }
  }

  function tresc(w) {
    const imie = (id) => (w.gracze.find((g) => g.id === id) || {}).imie;
    if (w.etap === 'lobby') return ['Jeden z dziesięciu', w.gracze.length ? '' : 'Za chwilę zaczynamy'];
    if (w.krok === 'wstep') return [NAZWY[w.etap], OPISY[w.etap]];
    if (w.krok === 'pytanie') return [imie(w.aktualny), w.naSiebie && !w.oRekord ? 'Gra na siebie, za 20 punktów' : ''];
    if (w.krok === 'zgloszenie') return ['Kto się zgłosi?', ''];
    if (w.krok === 'wybor') return [imie(w.wyznacza) + ' wyznacza', ''];
    if (w.krok === 'wynik' && w.wynik) {
      const r = w.wynik;
      const odp = r.odpowiedz ? 'Odpowiedź: ' + r.odpowiedz : '';
      if (r.rodzaj === 'nikt') return ['Brak zgłoszeń', odp];
      if (r.rodzaj === 'dobrze') return [r.punkty ? 'Dobrze! +' + r.punkty : 'Dobrze!', odp];
      const tytul = r.odpada ? imie(r.gracz) + ' odpada' : r.rodzaj === 'zle' ? 'Źle' : 'Za późno';
      return [tytul, odp];
    }
    if (w.etap === 'koniec') {
      const kto = w.zwyciezcy.map(imie);
      if (!kto.length) return ['Nikt nie wygrał', 'Wszyscy stracili szanse'];
      if (kto.length > 1) return ['Remis!', kto.join(' i ')];
      return ['Wygrywa ' + kto[0] + '!', ''];
    }
    return ['', ''];
  }

  function rysuj(w) {
    const [komunikat, szczegol] = tresc(w);
    el('etap').textContent = w.etap === 'lobby' || w.krok === 'wstep' ? '' : NAZWY[w.etap];
    el('licznik').textContent = w.etap === 'final' && w.nrPytania ? 'Pytanie ' + w.nrPytania + ' z ' + w.pytanWFinale : '';
    el('komunikat').textContent = komunikat;
    el('szczegol').textContent = szczegol;
    el('pytanie').textContent = w.pytanie || '';
    el('pytanie').hidden = !w.pytanie;
    document.body.classList.toggle('ma-pytanie', !!w.pytanie);
    koniecCzasu = w.zegar;
    pokazPulpity(w);
  }

  function klatka() {
    const z = el('zegar');
    z.classList.toggle('widoczny', !!koniecCzasu);
    if (koniecCzasu) {
      const zostalo = Math.max(0, Math.min(1, (koniecCzasu.koniec - Date.now()) / koniecCzasu.ms));
      z.firstElementChild.style.transform = 'scaleX(' + zostalo + ')';
      z.classList.toggle('po-czasie', zostalo === 0);
    }
    requestAnimationFrame(klatka);
  }

  window.addEventListener('message', (e) => {
    if (e.source !== window.opener || !e.data || e.data.app !== '1z10') return;
    if (e.data.typ === 'widok') rysuj(e.data.widok);
  });

  // Przyciski zawodników działają także wtedy, gdy aktywne jest okno tablicy.
  window.addEventListener('keydown', (e) => {
    if (e.repeat || e.ctrlKey || e.altKey || e.metaKey || /^F\d+$|^Tab$|^Escape$/.test(e.key)) return;
    e.preventDefault();
    doPanelu({ typ: 'klawisz', code: e.code });
  });

  el('pelny').addEventListener('click', () => document.documentElement.requestFullscreen().catch(() => {}));
  document.addEventListener('fullscreenchange', () => { el('pelny').hidden = !!document.fullscreenElement; });

  doPanelu({ typ: 'gotowa' });
  setInterval(() => doPanelu({ typ: 'zyje' }), 1000);
  klatka();
})();
