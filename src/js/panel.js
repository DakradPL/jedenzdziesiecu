/* Panel prowadzącego: ustawienia, pytania, ocenianie i sterowanie tablicą. */
(function () {
  'use strict';

  const el = (id) => document.getElementById(id);
  const PRZYCISKI_FINALISTOW = ['KeyA', 'KeyG', 'KeyL'];
  const NAZWY = { etap1: 'Etap pierwszy', etap2: 'Etap drugi', final: 'Finał', koniec: 'Koniec gry' };

  // ---- Pamięć przeglądarki ----
  const pamiec = {
    czytaj(klucz, domyslnie) {
      try {
        const v = localStorage.getItem('1z10.' + klucz);
        return v === null ? domyslnie : JSON.parse(v);
      } catch { return domyslnie; }
    },
    zapisz(klucz, v) {
      try { localStorage.setItem('1z10.' + klucz, JSON.stringify(v)); } catch { /* gra działa też bez zapisu */ }
    },
  };

  let ustawienia = { imiona: [], czas: '3', finalistow: '3', pokazuj: 'nic', zrodlo: 'wbudowane', dzwieki: true, media: true, wyglad: {}, ...pamiec.czytaj('ustawienia', {}) };
  let wlasne = pamiec.czytaj('wlasne', '');
  let rozgrywka = pamiec.czytaj('rozgrywka', null); // { pula, stan, historia }
  let zegar = null;
  let zegarPoCzasie = false;
  let poprawianie = false;
  let tablica = null;
  let ostatniZnakZycia = 0;

  const graj = (nazwa) => { if (ustawienia.dzwieki) window.zagraj(nazwa); };

  // ---- Muzyka ----
  function wyslijPoziomy(poziomy) {
    if (tablica && !tablica.closed) tablica.postMessage({ app: '1z10', typ: 'poziomy', poziomy }, '*');
  }

  function zatrzymajMuzyke() {
    window.Muzyka.stop();
    wyslijPoziomy(null);
    odswiezOdtwarzacz();
  }

  function przelaczMuzyke() {
    if (window.Muzyka.trwa()) { zatrzymajMuzyke(); return; }
    zegar = null;
    wyslijNaTablice();
    window.Muzyka.start(window.MEDIA[rozgrywka.stan.pytanie.plik].dane, zatrzymajMuzyke)
      .then(odswiezOdtwarzacz, () => { el('wskazowka').textContent = 'Nie udało się odtworzyć nagrania. Wybierz inne pytanie.'; });
  }

  function odswiezOdtwarzacz() {
    const b = document.querySelector('#akcje .muzyka');
    if (b) b.firstChild.textContent = window.Muzyka.trwa() ? 'Zatrzymaj' : 'Odtwórz fragment';
  }

  setInterval(() => { if (window.Muzyka.trwa()) wyslijPoziomy(window.Muzyka.poziomy()); }, 45);

  // ---- Pytania ----
  function wybranePytania() {
    const moje = window.czytajPytania(wlasne).pytania;
    if (ustawienia.zrodlo === 'wlasne') return moje;
    const zwykle = ustawienia.zrodlo === 'razem' ? [...moje, ...window.PYTANIA] : window.PYTANIA;
    return ustawienia.media ? [...zwykle, ...window.PYTANIA_MEDIALNE] : zwykle;
  }

  function zapamietajUzyte() {
    const uzyte = new Set(pamiec.czytaj('uzyte', []));
    const { pula, stan } = rozgrywka;
    pula.slice(0, stan.nastepnePytanie).forEach((q) => uzyte.add(window.Pula.klucz(q)));
    pamiec.zapisz('uzyte', [...uzyte]);
  }

  // ---- Tablica ----
  function wyslijNaTablice() {
    if (!tablica || tablica.closed) return;
    const widok = rozgrywka
      ? window.Gra.widokTablicy(rozgrywka.stan, ustawienia.pokazuj)
      : {
        etap: 'lobby', krok: 'wstep', doWyboru: [], zwyciezcy: [],
        gracze: czytajImiona().map((imie, i) => ({ id: i + 1, imie, szanse: 3, punkty: 0, wFinale: false })),
      };
    const q = rozgrywka && rozgrywka.stan.pytanie;
    const obraz = q && q.typ === 'obraz' ? window.MEDIA[q.plik].dane : null;
    const gracze = widok.gracze.map((g) => ({ ...g, wyglad: wyglad(g.imie) }));
    tablica.postMessage({ app: '1z10', typ: 'widok', widok: { ...widok, gracze, obraz, zegar } }, '*');
  }

  // Wygląd postaci: wybrany na tablicy albo stały dla danego imienia.
  function wyglad(imie) {
    if (imie in ustawienia.wyglad) return ustawienia.wyglad[imie];
    return [...imie].reduce((h, z) => (h * 31 + z.codePointAt(0)) % 9973, 7);
  }

  function zmienWyglad(id) {
    const imie = czytajImiona()[id - 1];
    if (!imie) return;
    ustawienia.wyglad[imie] = wyglad(imie) + 1;
    pamiec.zapisz('ustawienia', ustawienia);
    wyslijNaTablice();
  }

  function pokazStanTablicy() {
    const jest = !!tablica && !tablica.closed && Date.now() - ostatniZnakZycia < 5000;
    const tekst = jest ? 'Tablica połączona' : 'Tablica zamknięta';
    if (el('stan-tablicy').textContent !== tekst) el('stan-tablicy').textContent = tekst;
    el('otworz-tablice').hidden = jest;
  }

  window.addEventListener('message', (e) => {
    if (!e.data || e.data.app !== '1z10' || !e.source || e.source === window) return;
    const zPliku = location.protocol === 'file:';
    if (!zPliku && e.origin !== location.origin) return;
    const nowa = tablica !== e.source;
    tablica = e.source; // po odświeżeniu panelu tablica sama się odnajduje
    ostatniZnakZycia = Date.now();
    if (nowa || e.data.typ === 'gotowa') wyslijNaTablice();
    if (e.data.typ === 'klik' && rozgrywka) wskazZawodnika(e.data.gracz);
    if (e.data.typ === 'wyglad' && !rozgrywka) zmienWyglad(e.data.gracz);
    if (e.data.typ === 'klawisz') skrot(e.data.code);
    pokazStanTablicy();
  });

  // ---- Zegar ----
  function ustawZegar() {
    const ms = Number(ustawienia.czas) * 1000;
    zegar = { koniec: Date.now() + ms, ms };
    zegarPoCzasie = false;
  }

  function wlaczCzas() {
    if (window.Muzyka.trwa()) zatrzymajMuzyke();
    ustawZegar();
    wyslijNaTablice();
  }

  function klatka() {
    const pasek = el('zegar-panelu');
    pasek.hidden = !zegar;
    if (zegar) {
      const zostalo = Math.max(0, (zegar.koniec - Date.now()) / zegar.ms);
      pasek.firstElementChild.style.transform = 'scaleX(' + Math.min(1, zostalo) + ')';
      pasek.classList.toggle('po-czasie', zostalo === 0);
    }
    requestAnimationFrame(klatka);
  }

  // Osobno od rysowania, bo przeglądarka wstrzymuje klatki w zasłoniętym oknie.
  setInterval(() => {
    if (zegar && !zegarPoCzasie && Date.now() >= zegar.koniec) {
      zegarPoCzasie = true;
      graj('czas');
    }
    pokazStanTablicy();
  }, 100);

  // ---- Przebieg gry ----
  function zapisz() {
    pamiec.zapisz('rozgrywka', rozgrywka);
  }

  function akcja(a) {
    const przed = rozgrywka.stan;
    const po = window.Gra.wykonaj(przed, rozgrywka.pula, a);
    if (JSON.stringify(po) === JSON.stringify(przed)) return;
    rozgrywka.historia.push(przed);
    if (rozgrywka.historia.length > 60) rozgrywka.historia.shift();
    rozgrywka.stan = po;
    zegar = null;
    if (window.Muzyka.trwa()) zatrzymajMuzyke();
    if (a.typ === 'zglos') {
      ustawZegar();
      graj('zgloszenie');
    } else if (a.typ === 'ocen') graj(a.dobrze ? 'dobrze' : 'zle');
    else if (a.typ === 'spoznionyWybor') graj('zle');
    else if (po.etap === 'koniec' && przed.etap !== 'koniec' && po.zwyciezcy.length) graj('wygrana');
    if (po.nastepnePytanie !== przed.nastepnePytanie) zapamietajUzyte();
    zapisz();
    rysuj();
  }

  function cofnij() {
    if (!rozgrywka || !rozgrywka.historia.length) return;
    rozgrywka.stan = rozgrywka.historia.pop();
    zegar = null;
    zatrzymajMuzyke();
    zapisz();
    rysuj();
  }

  function wskazZawodnika(id) {
    const krok = rozgrywka.stan.krok;
    if (krok === 'wybor') akcja({ typ: 'wybierz', gracz: id });
    else if (krok === 'zgloszenie') akcja({ typ: 'zglos', gracz: id });
  }

  function start() {
    const imiona = czytajImiona();
    const pytania = wybranePytania();
    let blad = '';
    if (imiona.length < 2) blad = 'Wpisz co najmniej dwa imiona.';
    else if (!pytania.length) blad = 'Dodaj własne pytania albo wybierz wbudowane.';
    el('blad').textContent = blad;
    if (blad) return;
    rozgrywka = {
      pula: window.Pula.ulozPule(pytania, pamiec.czytaj('uzyte', [])),
      stan: window.Gra.nowaGra(imiona, { finalistow: Number(ustawienia.finalistow) }),
      historia: [],
    };
    zegar = null;
    zapisz();
    rysuj();
  }

  // ---- Widok gry ----
  // Przyciski opisane razem ze skrótem, więc klawiatura i mysz robią to samo.
  function dostepneAkcje(s) {
    const imie = (id) => window.Gra.gracz(s, id).imie;
    const czas = { tekst: 'Start czasu', klawisz: 'Space', skrot: 'Spacja', rob: wlaczCzas };
    const inne = { tekst: 'Inne pytanie', klasa: 'boczny', rob: () => akcja({ typ: 'zmienPytanie' }) };
    const muzyka = s.pytanie && s.pytanie.typ === 'muzyka' ? [{ tekst: 'Odtwórz fragment', klasa: 'glowny muzyka', klawisz: 'KeyM', skrot: 'M', rob: przelaczMuzyke }] : [];
    switch (s.krok) {
      case 'wstep':
        return [{ tekst: 'Zaczynamy', klasa: 'glowny', klawisz: 'Enter', skrot: 'Enter', rob: () => akcja({ typ: 'dalej' }) }];
      case 'wynik':
        return [
          { tekst: 'Dalej', klasa: 'glowny', klawisz: 'Enter', skrot: 'Enter', rob: () => akcja({ typ: 'dalej' }) },
          ...muzyka.map((m) => ({ ...m, klasa: 'boczny muzyka' })),
        ];
      case 'pytanie':
        return [
          ...muzyka,
          { tekst: 'Dobrze', klasa: 'dobrze', klawisz: 'KeyT', skrot: 'T', rob: () => akcja({ typ: 'ocen', dobrze: true }) },
          { tekst: 'Źle', klasa: 'zle', klawisz: 'KeyN', skrot: 'N', rob: () => akcja({ typ: 'ocen', dobrze: false }) },
          czas, inne,
        ];
      case 'zgloszenie':
        return [
          ...muzyka,
          ...s.gracze.filter((g) => g.wFinale).map((g, i) => ({
            tekst: g.imie, klasa: 'zolty', klawisz: PRZYCISKI_FINALISTOW[i], skrot: PRZYCISKI_FINALISTOW[i].slice(3),
            niedostepny: g.szanse === 0, rob: () => akcja({ typ: 'zglos', gracz: g.id }),
          })),
          czas,
          { tekst: 'Nikt', klawisz: 'KeyN', skrot: 'N', rob: () => akcja({ typ: 'nikt' }) },
          inne,
        ];
      case 'wybor':
        return [
          ...window.Gra.mozliwiDoWyboru(s).map((id) => ({
            tekst: id === s.wyznacza ? imie(id) + ' (na siebie)' : imie(id),
            klasa: 'zolty', klawisz: 'Digit' + (id % 10), skrot: String(id % 10), rob: () => akcja({ typ: 'wybierz', gracz: id }),
          })),
          czas,
          { tekst: 'Nie zdążył(a) wskazać', klasa: 'boczny', rob: () => akcja({ typ: 'spoznionyWybor' }) },
        ];
      case 'koniec':
        return [
          { tekst: 'Nowa gra', klasa: 'glowny', rob: doUstawien },
          ...(window.Gra.moznaGracORekord(s) ? [{ tekst: 'Graj dalej o rekord', rob: () => akcja({ typ: 'graORekord' }) }] : []),
        ];
      default:
        return [];
    }
  }

  function opis(s) {
    const imie = (id) => window.Gra.gracz(s, id).imie;
    const w = s.wynik;
    const polecenie = s.pytanie && s.pytanie.typ === 'muzyka' ? 'Przeczytaj pytanie, odtwórz fragment i włącz czas.' : 'Przeczytaj pytanie i włącz czas.';
    switch (s.krok) {
      case 'wstep':
        return [NAZWY[s.etap], {
          etap1: 'Każdy dostaje po dwa pytania. Błąd to utrata szansy, a dwa błędy eliminują.',
          etap2: 'Kto odpowie dobrze, wyznacza następnego. Gramy, aż zostanie ' + (s.finalistow === 2 ? 'dwóch' : 'trzech') + ' zawodników.',
          final: 'Każdy ma znów trzy szanse. Najpierw odpowiada ten, kto pierwszy się zgłosi. Po trzeciej dobrej odpowiedzi zawodnik zaczyna wyznaczać.',
        }[s.etap]];
      case 'pytanie':
        return ['Odpowiada ' + imie(s.aktualny), s.naSiebie && s.etap === 'final'
          ? 'Pytanie na siebie, za 20 punktów. ' + polecenie : polecenie];
      case 'zgloszenie':
        return ['Kto się zgłosi?', 'Zawodnicy zgłaszają się klawiszami na tej klawiaturze. Możesz też kliknąć imię.'];
      case 'wybor':
        return [imie(s.wyznacza) + ' wyznacza', s.etap === 'etap2' && s.pierwszeWskazanie
          ? 'Pierwsze wskazanie musi paść na przeciwną połowę stanowisk.' : 'Kto odpowiada na następne pytanie?'];
      case 'wynik':
        if (w.rodzaj === 'nikt') return ['Brak zgłoszeń', 'Nikt nie traci szansy.'];
        if (w.rodzaj === 'dobrze') return ['Dobrze', imie(w.gracz) + (w.punkty ? ' zdobywa ' + w.punkty + ' punktów.' : ' odpowiada poprawnie.')];
        return [w.rodzaj === 'zle' ? 'Źle' : 'Za późno', imie(w.gracz) + (w.odpada ? ' odpada z gry.' : ' traci szansę.')];
      case 'koniec': {
        const kto = s.zwyciezcy.map(imie);
        const tytul = !kto.length ? 'Nikt nie wygrał' : kto.length > 1 ? 'Remis: ' + kto.join(' i ') : 'Wygrywa ' + kto[0];
        return [tytul, s.premia ? 'Doliczono po 10 punktów za każdą zachowaną szansę.' : ''];
      }
      default:
        return ['', ''];
    }
  }

  function przycisk(a) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = a.klasa || '';
    b.textContent = a.tekst;
    b.disabled = !!a.niedostepny;
    if (a.skrot) {
      const k = document.createElement('kbd');
      k.textContent = a.skrot;
      b.append(k);
    }
    b.addEventListener('click', () => { b.blur(); a.rob(); });
    return b;
  }

  function wiersz(s, g) {
    const tr = document.createElement('tr');
    const teraz = s.krok === 'wybor' ? s.wyznacza : s.krok === 'koniec' ? null : s.aktualny;
    tr.className = [g.id === teraz ? 'teraz' : '', g.szanse === 0 ? 'odpadl' : ''].join(' ');
    const td = () => tr.appendChild(document.createElement('td'));
    td().textContent = g.id;
    const osoba = td();
    osoba.className = 'osoba';
    osoba.textContent = g.imie;
    const szanse = td();
    szanse.setAttribute('aria-label', 'Szanse: ' + g.szanse);
    for (let i = 0; i < 3; i++) {
      const k = document.createElement('span');
      k.className = 'kropka' + (i < g.szanse ? ' pali' : '');
      szanse.append(k);
    }
    const punkty = td();
    punkty.textContent = g.wFinale ? g.punkty : '';
    if (poprawianie && s.krok !== 'koniec') {
      const dodaj = (komorka, pole, o) => {
        const b = przycisk({ tekst: o > 0 ? '+' : '−', rob: () => akcja({ typ: 'popraw', gracz: g.id, pole, o }) });
        b.setAttribute('aria-label', g.imie + ', ' + pole + (o > 0 ? ' więcej' : ' mniej'));
        komorka.append(b);
      };
      dodaj(szanse, 'szanse', -1);
      dodaj(szanse, 'szanse', 1);
      if (g.wFinale) { dodaj(punkty, 'punkty', -10); dodaj(punkty, 'punkty', 10); }
    }
    return tr;
  }

  function rysuj() {
    el('ustawienia').hidden = !!rozgrywka;
    el('gra').hidden = !rozgrywka;
    if (rozgrywka) {
      const s = rozgrywka.stan;
      const [kto, wskazowka] = opis(s);
      el('gdzie').textContent = NAZWY[s.etap] + (s.etap === 'final' && s.nrPytania ? ', pytanie ' + s.nrPytania + ' z ' + window.Gra.PYTAN_W_FINALE : '');
      el('kto').textContent = kto;
      el('wskazowka').textContent = wskazowka;
      el('karta').hidden = !s.pytanie;
      if (s.pytanie) {
        el('kategoria').textContent = s.pytanie.k;
        el('tresc').textContent = s.pytanie.p;
        el('odpowiedz').textContent = s.pytanie.o;
      }
      const obraz = s.pytanie && s.pytanie.typ === 'obraz';
      el('podglad').hidden = !obraz;
      if (obraz) el('podglad').src = window.MEDIA[s.pytanie.plik].dane;
      el('akcje').replaceChildren(...dostepneAkcje(s).map(przycisk));
      odswiezOdtwarzacz();
      el('lista').replaceChildren(...s.gracze.map((g) => wiersz(s, g)));
      el('cofnij').disabled = !rozgrywka.historia.length;
      el('popraw').setAttribute('aria-pressed', String(poprawianie));
      el('popraw').textContent = poprawianie ? 'Gotowe' : 'Popraw wynik';
    } else {
      rysujUstawienia();
    }
    wyslijNaTablice();
  }

  // ---- Klawiatura ----
  function skrot(code) {
    if (!rozgrywka || document.querySelector('dialog[open]')) return false;
    if (code === 'KeyU') { cofnij(); return true; }
    const znormalizowany = code.replace('Numpad', 'Digit').replace('DigitEnter', 'Enter');
    const a = dostepneAkcje(rozgrywka.stan).find((x) => x.klawisz === znormalizowany && !x.niedostepny);
    if (a) a.rob();
    return !!a;
  }

  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey || e.target.closest('input,select,textarea,dialog')) return;
    // Enter i spacja na zaznaczonym przycisku działają zwyczajnie.
    if (e.target.closest('button') && ['Enter', 'Space'].includes(e.code)) return;
    if (e.repeat) return;
    if (skrot(e.code)) e.preventDefault();
  });

  // ---- Ustawienia ----
  function czytajImiona() {
    return ustawienia.imiona.map((x) => (x || '').trim()).filter(Boolean);
  }

  function rysujUstawienia() {
    const ile = wybranePytania();
    const uzyte = new Set(pamiec.czytaj('uzyte', []));
    const nowe = ile.filter((q) => !uzyte.has(window.Pula.klucz(q))).length;
    el('ile-pytan').textContent = 'W puli: ' + ile.length + ', jeszcze nieużytych: ' + nowe + '.';
    el('zeruj-uzyte').disabled = nowe === ile.length;
    document.querySelectorAll('#imiona input').forEach((pole, i) => {
      if (document.activeElement !== pole) pole.value = ustawienia.imiona[i] || '';
    });
  }

  function doUstawien() {
    rozgrywka = null;
    zegar = null;
    zatrzymajMuzyke();
    poprawianie = false;
    zapisz();
    rysuj();
  }

  for (let i = 0; i < 10; i++) {
    const li = document.createElement('li');
    const pole = document.createElement('input');
    pole.id = 'imie-' + (i + 1);
    pole.maxLength = 20;
    pole.autocomplete = 'off';
    pole.setAttribute('aria-label', 'Zawodnik ' + (i + 1));
    pole.addEventListener('input', () => {
      ustawienia.imiona[i] = pole.value;
      pamiec.zapisz('ustawienia', ustawienia);
      wyslijNaTablice();
    });
    li.append(String(i + 1), pole);
    el('imiona').append(li);
  }

  for (const id of ['czas', 'finalistow', 'pokazuj', 'zrodlo']) {
    el(id).value = ustawienia[id];
    el(id).addEventListener('change', () => {
      ustawienia[id] = el(id).value;
      pamiec.zapisz('ustawienia', ustawienia);
      rysujUstawienia();
    });
  }
  el('dzwieki').checked = ustawienia.dzwieki;
  el('dzwieki').addEventListener('change', () => {
    ustawienia.dzwieki = el('dzwieki').checked;
    pamiec.zapisz('ustawienia', ustawienia);
  });

  el('media').checked = ustawienia.media;
  el('media').addEventListener('change', () => {
    ustawienia.media = el('media').checked;
    pamiec.zapisz('ustawienia', ustawienia);
    rysujUstawienia();
  });
  el('pokaz-zrodla').addEventListener('click', () => {
    el('lista-zrodel').replaceChildren(...window.PYTANIA_MEDIALNE.map((q) => {
      const li = document.createElement('li');
      li.textContent = q.o + ': ' + window.MEDIA[q.plik].zrodlo;
      return li;
    }));
    el('okno-zrodel').showModal();
  });
  el('zamknij-zrodla').addEventListener('click', () => el('okno-zrodel').close());

  el('losuj').addEventListener('click', () => {
    ustawienia.imiona = window.Pula.tasuj(czytajImiona());
    pamiec.zapisz('ustawienia', ustawienia);
    rysuj();
  });
  el('zeruj-uzyte').addEventListener('click', () => { pamiec.zapisz('uzyte', []); rysujUstawienia(); });
  el('start').addEventListener('click', () => { el('start').blur(); start(); });
  el('cofnij').addEventListener('click', () => { el('cofnij').blur(); cofnij(); });
  el('popraw').addEventListener('click', () => { el('popraw').blur(); poprawianie = !poprawianie; rysuj(); });
  el('nowa').addEventListener('click', () => el('okno-nowej').showModal());
  el('nie-nowa').addEventListener('click', () => el('okno-nowej').close());
  el('tak-nowa').addEventListener('click', () => { el('okno-nowej').close(); doUstawien(); });

  el('otworz-tablice').addEventListener('click', () => {
    el('otworz-tablice').blur();
    tablica = window.open(window.ADRES_TABLICY || 'tablica.html', 'tablica-1z10', 'popup,width=1280,height=720');
    if (!tablica) el('stan-tablicy').textContent = 'Przeglądarka zablokowała okno. Zezwól na wyskakujące okna.';
  });

  // Własne pytania
  function stanWlasnych() {
    const { pytania, bledy } = window.czytajPytania(el('tekst-wlasnych').value);
    el('stan-wlasnych').textContent = 'Rozpoznane pytania: ' + pytania.length + '.'
      + (bledy.length ? ' Pominięte linie bez odpowiedzi: ' + bledy.slice(0, 8).join(', ') + (bledy.length > 8 ? '…' : '') + '.' : '');
  }
  el('edytuj-wlasne').addEventListener('click', () => {
    el('tekst-wlasnych').value = wlasne;
    stanWlasnych();
    el('okno-wlasnych').showModal();
  });
  el('tekst-wlasnych').addEventListener('input', stanWlasnych);
  el('plik').addEventListener('change', async () => {
    const plik = el('plik').files[0];
    if (!plik) return;
    const tekst = await plik.text();
    const pole = el('tekst-wlasnych');
    pole.value = pole.value.trim() ? pole.value.trimEnd() + '\n' + tekst : tekst;
    el('plik').value = '';
    stanWlasnych();
  });
  el('anuluj-wlasne').addEventListener('click', () => el('okno-wlasnych').close());
  el('zapisz-wlasne').addEventListener('click', () => {
    wlasne = el('tekst-wlasnych').value;
    pamiec.zapisz('wlasne', wlasne);
    if (ustawienia.zrodlo === 'wbudowane' && window.czytajPytania(wlasne).pytania.length) {
      ustawienia.zrodlo = 'razem';
      el('zrodlo').value = 'razem';
      pamiec.zapisz('ustawienia', ustawienia);
    }
    el('okno-wlasnych').close();
    rysujUstawienia();
  });

  pokazStanTablicy();
  rysuj();
  klatka();
})();
