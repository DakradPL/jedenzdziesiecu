/*
 * Kolejność pytań w grze. W każdej dwudziestce jest 1 pytanie muzyczne (5%),
 * 2 graficzne (10%) i 17 zwykłych, w losowej kolejności.
 */
(function (root) {
  'use strict';

  const DWUDZIESTKA = { muzyka: 1, obraz: 2, zwykle: 17 };

  // Pytania z mediami mają powtarzalną treść, więc rozpoznaje je plik.
  const klucz = (q) => q.plik || q.p;

  function tasuj(lista, los = Math.random) {
    const t = [...lista];
    for (let i = t.length - 1; i > 0; i--) {
      const j = Math.floor(los() * (i + 1));
      [t[i], t[j]] = [t[j], t[i]];
    }
    return t;
  }

  // Najpierw pytania, które nie padły w poprzednich grach.
  function ulozPule(pytania, uzyte = [], los = Math.random) {
    const byly = new Set(uzyte);
    const rodzaje = {};
    for (const rodzaj of Object.keys(DWUDZIESTKA)) {
      const lista = tasuj(pytania.filter((q) => (q.typ || 'zwykle') === rodzaj), los);
      rodzaje[rodzaj] = [...lista.filter((q) => !byly.has(klucz(q))), ...lista.filter((q) => byly.has(klucz(q)))];
    }
    const zwykle = rodzaje.zwykle;

    const pula = [];
    const pozycja = { muzyka: 0, obraz: 0, zwykle: 0 };
    for (let blok = 0; blok < Math.ceil(zwykle.length / DWUDZIESTKA.zwykle); blok++) {
      const dwudziestka = [];
      for (const [rodzaj, ile] of Object.entries(DWUDZIESTKA)) {
        const lista = rodzaje[rodzaj];
        for (let i = 0; i < ile && lista.length; i++) {
          // Pytań z mediami jest mniej, więc mogą wrócić. Zwykłe padają w puli raz.
          if (rodzaj === 'zwykle' && pozycja.zwykle === lista.length) break;
          dwudziestka.push(lista[pozycja[rodzaj]++ % lista.length]);
        }
      }
      pula.push(...tasuj(dwudziestka, los));
    }
    return pula;
  }

  const api = { ulozPule, tasuj, klucz };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Pula = api;
})(typeof window !== 'undefined' ? window : globalThis);
