/*
 * Silnik gry: czyste reguły, bez dostępu do ekranu.
 * Zasady według regulaminu teleturnieju (TVP), opisane w README.
 *
 * Stan jest zwykłym obiektem, który da się zapisać jako JSON.
 * wykonaj(stan, pula, akcja) zwraca nowy stan i nie zmienia poprzedniego.
 */
(function (root) {
  'use strict';

  const SZANSE = 3;
  const PYTAN_W_FINALE = 40;
  const DOBRYCH_DO_WYZNACZANIA = 3;

  function nowaGra(imiona, opcje = {}) {
    if (imiona.length < 2 || imiona.length > 10) throw new Error('Gra wymaga od 2 do 10 zawodników');
    return {
      etap: 'etap1', // etap1 | etap2 | final | koniec
      krok: 'wstep', // wstep | pytanie | zgloszenie | wybor | wynik | koniec
      gracze: imiona.map((imie, i) => ({
        id: i + 1, imie, szanse: SZANSE, punkty: 0, dobre: 0, zle: 0, wFinale: false, finaloweDobre: 0,
      })),
      finalistow: opcje.finalistow || 3,
      kolejka: [],
      aktualny: null,
      wyznacza: null,
      naSiebie: false,
      poprawni: [], // kolejni zawodnicy, którzy odpowiedzieli dobrze w tym etapie
      pierwszeWskazanie: true,
      pytanie: null,
      nrPytania: 0, // numer pytania w finale
      nastepnePytanie: 0, // pozycja w puli
      wynik: null,
      zwyciezcy: [],
      oRekord: false,
      czescDruga: false, // druga część finału: wyznaczanie zamiast zgłoszeń
      premia: false,
    };
  }

  const gracz = (s, id) => s.gracze.find((g) => g.id === id);
  const wGrze = (s) => s.gracze.filter((g) => g.szanse > 0);

  // Pierwsze wskazanie w etapie II musi paść na przeciwną połowę stanowisk.
  function mozliwiDoWyboru(s) {
    const zywi = wGrze(s);
    if (s.etap !== 'etap2' || !s.pierwszeWskazanie || !s.wyznacza) return zywi.map((g) => g.id);
    const polowa = Math.ceil(s.gracze.length / 2);
    const lewa = s.wyznacza <= polowa;
    const naprzeciw = zywi.filter((g) => (g.id <= polowa) !== lewa);
    return (naprzeciw.length ? naprzeciw : zywi).map((g) => g.id);
  }

  function dobierz(s, pula) {
    s.pytanie = pula[s.nastepnePytanie % pula.length];
    s.nastepnePytanie += 1;
  }

  function pytaj(s, pula, id) {
    s.aktualny = id;
    s.krok = 'pytanie';
    if (s.etap === 'final') s.nrPytania += 1;
    dobierz(s, pula);
  }

  function stracSzanse(g) {
    g.szanse = Math.max(0, g.szanse - 1);
  }

  // Ostatni zawodnik z dobrą odpowiedzią, który wciąż jest w grze.
  function ostatniPoprawny(s, pomin) {
    for (let i = s.poprawni.length - 1; i >= 0; i--) {
      const id = s.poprawni[i];
      if (id !== pomin && gracz(s, id).szanse > 0) return id;
    }
    return null;
  }

  function nastepnyWKolejnosci(s, poId) {
    const zywi = wGrze(s);
    return (zywi.find((g) => g.id > (poId || 0)) || zywi[0]).id;
  }

  function wejdzDoEtapu(s, etap) {
    s.etap = etap;
    s.krok = 'wstep';
    s.aktualny = null;
    s.wyznacza = null;
    s.naSiebie = false;
    s.poprawni = [];
    s.pytanie = null;
    s.wynik = null;
    if (etap === 'final') {
      for (const g of wGrze(s)) {
        g.wFinale = true;
        g.punkty = g.szanse;
        g.szanse = SZANSE;
      }
    }
  }

  function zakoncz(s) {
    const zywi = wGrze(s);
    if (s.etap === 'final' && !s.premia) {
      for (const g of zywi) g.punkty += 10 * g.szanse;
      s.premia = true;
    }
    if (!s.oRekord) {
      const max = Math.max(...zywi.map((g) => g.punkty));
      s.zwyciezcy = zywi.filter((g) => g.punkty === max).map((g) => g.id);
    }
    s.etap = 'koniec';
    s.krok = 'koniec';
    s.aktualny = null;
    s.wyznacza = null;
    s.pytanie = null;
    s.wynik = null;
  }

  function doWyboruAlboDalej(s, pula) {
    s.pytanie = null;
    if (s.wyznacza && gracz(s, s.wyznacza).szanse > 0) {
      s.aktualny = null;
      s.krok = 'wybor';
      return;
    }
    s.wyznacza = null;
    if (s.etap === 'final') {
      s.aktualny = null;
      s.krok = 'zgloszenie';
      s.nrPytania += 1;
      dobierz(s, pula);
    } else {
      pytaj(s, pula, nastepnyWKolejnosci(s, s.aktualny));
    }
  }

  function dalej(s, pula) {
    const zywi = wGrze(s);
    const poprzedni = s.krok;
    if (!['wstep', 'wynik'].includes(poprzedni)) return;
    s.wynik = null;
    s.naSiebie = false;

    if (zywi.length === 0) return zakoncz(s);

    if (s.etap === 'etap1') {
      if (poprzedni === 'wstep') s.kolejka = [...zywi, ...zywi].map((g) => g.id);
      while (s.kolejka.length && gracz(s, s.kolejka[0]).szanse === 0) s.kolejka.shift();
      if (s.kolejka.length) return pytaj(s, pula, s.kolejka.shift());
      if (zywi.length === 1) return zakoncz(s);
      return wejdzDoEtapu(s, zywi.length > s.finalistow ? 'etap2' : 'final');
    }

    if (s.etap === 'etap2') {
      if (zywi.length === 1) return zakoncz(s);
      if (zywi.length <= s.finalistow) return wejdzDoEtapu(s, 'final');
      return doWyboruAlboDalej(s, pula);
    }

    if (s.etap === 'final') {
      if (s.nrPytania >= PYTAN_W_FINALE) return zakoncz(s);
      if (s.oRekord) {
        s.naSiebie = true;
        return pytaj(s, pula, zywi[0].id);
      }
      if (zywi.length === 1) return zakoncz(s);
      return doWyboruAlboDalej(s, pula);
    }
  }

  function ocen(s, dobrze) {
    if (s.krok !== 'pytanie') return;
    const g = gracz(s, s.aktualny);
    let punkty = 0;
    if (dobrze) {
      g.dobre += 1;
      if (s.etap === 'final') {
        g.finaloweDobre += 1;
        punkty = s.naSiebie ? 20 : 10;
        g.punkty += punkty;
      }
      if (s.etap !== 'etap1') s.poprawni.push(g.id);
      if (s.etap === 'etap2') s.wyznacza = g.id;
      // Raz zdobyte prawo wyznaczania przechodzi na każdego, kto odpowie dobrze.
      if (s.etap === 'final' && (s.czescDruga || g.finaloweDobre >= DOBRYCH_DO_WYZNACZANIA)) {
        s.czescDruga = true;
        s.wyznacza = g.id;
      }
    } else {
      g.zle += 1;
      if (s.etap === 'etap1' && g.zle >= 2) g.szanse = 0;
      else stracSzanse(g);
      if (s.etap === 'final' && s.naSiebie) s.wyznacza = null; // pytanie wraca do wszystkich
      else if (s.wyznacza && gracz(s, s.wyznacza).szanse === 0) s.wyznacza = ostatniPoprawny(s);
    }
    s.wynik = {
      rodzaj: dobrze ? 'dobrze' : 'zle', gracz: g.id, punkty, odpada: g.szanse === 0,
      pytanie: s.pytanie.p, odpowiedz: s.pytanie.o,
    };
    s.krok = 'wynik';
  }

  function wykonaj(stan, pula, akcja) {
    const s = JSON.parse(JSON.stringify(stan));
    switch (akcja.typ) {
      case 'dalej':
        dalej(s, pula);
        break;
      case 'ocen':
        ocen(s, akcja.dobrze);
        break;
      case 'zglos':
        if (s.krok !== 'zgloszenie' || !wGrze(s).some((g) => g.id === akcja.gracz)) return stan;
        s.aktualny = akcja.gracz;
        s.krok = 'pytanie';
        break;
      case 'nikt':
        if (s.krok !== 'zgloszenie') return stan;
        s.wynik = { rodzaj: 'nikt', gracz: null, punkty: 0, odpada: false, pytanie: s.pytanie.p, odpowiedz: s.pytanie.o };
        s.krok = 'wynik';
        break;
      case 'wybierz':
        if (s.krok !== 'wybor' || !mozliwiDoWyboru(s).includes(akcja.gracz)) return stan;
        s.naSiebie = akcja.gracz === s.wyznacza;
        s.pierwszeWskazanie = false;
        pytaj(s, pula, akcja.gracz);
        break;
      case 'spoznionyWybor': {
        if (s.krok !== 'wybor') return stan;
        const g = gracz(s, s.wyznacza);
        stracSzanse(g);
        s.wyznacza = ostatniPoprawny(s, g.id);
        s.wynik = { rodzaj: 'spozniony', gracz: g.id, punkty: 0, odpada: g.szanse === 0, pytanie: null, odpowiedz: null };
        s.krok = 'wynik';
        break;
      }
      case 'zmienPytanie':
        if (!['pytanie', 'zgloszenie'].includes(s.krok)) return stan;
        dobierz(s, pula);
        break;
      case 'popraw': {
        const g = gracz(s, akcja.gracz);
        if (akcja.pole === 'szanse') g.szanse = Math.min(SZANSE, Math.max(0, g.szanse + akcja.o));
        else g.punkty = Math.max(0, g.punkty + akcja.o);
        break;
      }
      case 'graORekord': {
        // Zwycięzca odpowiada sam aż do końca puli; premia wraca na koniec.
        if (!moznaGracORekord(s)) return stan;
        const g = wGrze(s)[0];
        g.punkty -= 10 * g.szanse;
        s.premia = false;
        s.oRekord = true;
        s.etap = 'final';
        s.krok = 'wynik';
        dalej(s, pula);
        break;
      }
      default:
        throw new Error('Nieznana akcja: ' + akcja.typ);
    }
    return s;
  }

  function moznaGracORekord(s) {
    return s.etap === 'koniec' && s.premia && !s.oRekord && wGrze(s).length === 1 && s.nrPytania < PYTAN_W_FINALE;
  }

  // To, co wolno zobaczyć na telewizorze. Odpowiedź trafia tam dopiero po ocenie.
  function widokTablicy(s, pokazuj) {
    const pytanieWidoczne = pokazuj !== 'nic';
    const w = s.wynik;
    return {
      etap: s.etap, krok: s.krok, gracze: s.gracze, aktualny: s.aktualny, wyznacza: s.wyznacza,
      naSiebie: s.naSiebie, nrPytania: s.nrPytania, pytanWFinale: PYTAN_W_FINALE,
      zwyciezcy: s.zwyciezcy, oRekord: s.oRekord,
      doWyboru: s.krok === 'wybor' ? mozliwiDoWyboru(s) : [],
      pytanie: pytanieWidoczne && s.pytanie ? (s.krok === 'wynik' && w ? w.pytanie : s.pytanie.p) : null,
      rodzaj: s.pytanie ? s.pytanie.typ || null : null,
      kategoria: pytanieWidoczne && s.pytanie ? s.pytanie.k : null,
      wynik: w && {
        rodzaj: w.rodzaj, gracz: w.gracz, punkty: w.punkty, odpada: w.odpada,
        odpowiedz: pokazuj === 'pytanie-i-odpowiedz' ? w.odpowiedz : null,
      },
    };
  }

  const api = { nowaGra, wykonaj, gracz, wGrze, mozliwiDoWyboru, moznaGracORekord, widokTablicy, SZANSE, PYTAN_W_FINALE };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Gra = api;
})(typeof window !== 'undefined' ? window : globalThis);
