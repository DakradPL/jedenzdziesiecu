const test = require('node:test');
const assert = require('node:assert/strict');
const Gra = require('../src/js/gra.js');
const PYTANIA = require('../src/js/pytania.js');

const pula = Array.from({ length: 50 }, (_, i) => ({ k: 'K', p: 'P' + i, o: 'O' + i }));
const nazwy = (n) => Array.from({ length: n }, (_, i) => 'Gracz ' + (i + 1));
const graj = (s, ...akcje) => akcje.reduce((a, x) => Gra.wykonaj(a, pula, x), s);
const D = { typ: 'dalej' };
const OK = { typ: 'ocen', dobrze: true };
const ZLE = { typ: 'ocen', dobrze: false };
const wybierz = (gracz) => ({ typ: 'wybierz', gracz });
const zglos = (gracz) => ({ typ: 'zglos', gracz });

// Etap I przechodzą wszyscy bez straty.
function poEtapie1(n, opcje) {
  let s = Gra.nowaGra(nazwy(n), opcje);
  for (let i = 0; i < 2 * n; i++) s = graj(s, D, OK);
  return graj(s, D);
}
function wFinale() {
  return graj(poEtapie1(3), D);
}

test('etap I: jeden błąd zabiera szansę, dwa błędy eliminują', () => {
  let s = Gra.nowaGra(nazwy(4));
  s = graj(s, D, ZLE, D, ZLE, D, OK, D, OK);
  assert.deepEqual(s.gracze.map((g) => g.szanse), [2, 2, 3, 3]);
  s = graj(s, D, ZLE, D, OK, D, OK, D, ZLE);
  assert.deepEqual(s.gracze.map((g) => g.szanse), [0, 2, 3, 2]);
  s = graj(s, D);
  assert.equal(s.etap, 'final');
  assert.deepEqual(s.gracze.map((g) => g.punkty), [0, 2, 3, 2]);
  assert.deepEqual(s.gracze.map((g) => g.szanse), [0, 3, 3, 3]);
});

test('etap I: gdy odpadną wszyscy, gra kończy się bez zwycięzcy', () => {
  let s = Gra.nowaGra(nazwy(2));
  s = graj(s, D, ZLE, D, ZLE, D, ZLE, D, ZLE, D);
  assert.equal(s.etap, 'koniec');
  assert.deepEqual(s.zwyciezcy, []);
});

test('etap II: pierwsze wskazanie na przeciwną połowę, potem dowolne', () => {
  let s = graj(poEtapie1(10), D);
  assert.equal(s.aktualny, 1);
  s = graj(s, OK, D);
  assert.deepEqual(Gra.mozliwiDoWyboru(s), [6, 7, 8, 9, 10]);
  assert.equal(graj(s, wybierz(2)).krok, 'wybor');
  s = graj(s, wybierz(7), OK, D);
  assert.equal(s.wyznacza, 7);
  assert.equal(Gra.mozliwiDoWyboru(s).length, 10);
});

test('etap II: po złej odpowiedzi nadal wyznacza ten sam zawodnik', () => {
  let s = graj(poEtapie1(10), D, OK, D, wybierz(7), ZLE, D);
  assert.equal(s.krok, 'wybor');
  assert.equal(s.wyznacza, 1);
  assert.equal(Gra.gracz(s, 7).szanse, 2);
});

test('etap II: dopóki nikt nie odpowie dobrze, pytani są kolejni', () => {
  const s = graj(poEtapie1(5), D, ZLE, D);
  assert.equal(s.krok, 'pytanie');
  assert.equal(s.aktualny, 2);
});

test('etap II: spóźnione wskazanie zabiera szansę i oddaje głos poprzedniemu', () => {
  const s = graj(poEtapie1(10), D, OK, D, wybierz(7), OK, D, { typ: 'spoznionyWybor' }, D);
  assert.equal(Gra.gracz(s, 7).szanse, 2);
  assert.equal(s.wyznacza, 1);
});

test('finał: trzecia dobra odpowiedź daje prawo wyznaczania', () => {
  let s = graj(wFinale(), zglos(2), OK, D, zglos(1), OK, D, zglos(2), OK, D);
  assert.equal(s.krok, 'zgloszenie');
  s = graj(s, zglos(2), OK, D);
  assert.equal(s.krok, 'wybor');
  assert.equal(s.wyznacza, 2);
  assert.equal(Gra.gracz(s, 2).punkty, 33);
  const na = graj(s, wybierz(2), OK);
  assert.equal(Gra.gracz(na, 2).punkty, 53);
  const przejecie = graj(s, wybierz(1), OK, D);
  assert.equal(przejecie.wyznacza, 1);
  assert.equal(Gra.gracz(przejecie, 1).punkty, 23);
});

test('finał: błąd na siebie otwiera pytanie dla wszystkich, a kto odpowie, ten wyznacza', () => {
  let s = wFinale();
  for (let i = 0; i < 3; i++) s = graj(s, zglos(2), OK, D);
  s = graj(s, wybierz(2), ZLE, D);
  assert.equal(s.krok, 'zgloszenie');
  s = graj(s, zglos(3), OK, D);
  assert.equal(s.wyznacza, 3);
});

test('finał: brak zgłoszenia nie zabiera szans', () => {
  const s = graj(wFinale(), { typ: 'nikt' }, D);
  assert.equal(s.nrPytania, 2);
  assert.deepEqual(s.gracze.map((g) => g.szanse), [3, 3, 3]);
});

test('finał: rekord 803 punktów, w tym gra solo do końca puli', () => {
  let s = wFinale();
  for (let i = 0; i < 3; i++) s = graj(s, zglos(1), OK, D);
  while (s.etap === 'final') s = graj(s, wybierz(1), OK, D);
  assert.equal(s.nrPytania, 40);
  assert.equal(Gra.gracz(s, 1).punkty, 803);
  assert.deepEqual(s.zwyciezcy, [1]);
});

test('ostatni w grze wygrywa bez względu na punkty i może grać o rekord', () => {
  let s = wFinale();
  for (let i = 0; i < 2; i++) s = graj(s, zglos(1), OK, D);
  for (const id of [1, 1, 1, 2, 2, 2]) s = graj(s, zglos(id), ZLE, D);
  assert.equal(s.etap, 'koniec');
  assert.deepEqual(s.zwyciezcy, [3]);
  assert.equal(Gra.gracz(s, 3).punkty, 33);
  s = graj(s, { typ: 'graORekord' });
  assert.equal(s.aktualny, 3);
  for (let i = 0; i < 3; i++) s = graj(s, ZLE, D);
  assert.equal(s.etap, 'koniec');
  assert.deepEqual(s.zwyciezcy, [3]);
  assert.equal(Gra.gracz(s, 3).punkty, 3);
});

test('tablica nigdy nie dostaje odpowiedzi przed oceną', () => {
  const s = graj(Gra.nowaGra(nazwy(4)), D);
  for (const tryb of ['nic', 'pytanie', 'pytanie-i-odpowiedz']) {
    assert.ok(!JSON.stringify(Gra.widokTablicy(s, tryb)).includes(s.pytanie.o + '"'));
  }
  assert.equal(Gra.widokTablicy(s, 'nic').pytanie, null);
  const po = graj(s, OK);
  assert.equal(Gra.widokTablicy(po, 'pytanie').wynik.odpowiedz, null);
  assert.equal(Gra.widokTablicy(po, 'pytanie-i-odpowiedz').wynik.odpowiedz, 'O0');
});

test('losowe rozgrywki zawsze dochodzą do końca', () => {
  let ziarno = 1;
  const los = () => (ziarno = (ziarno * 48271) % 2147483647) / 2147483647;
  for (let gra = 0; gra < 1500; gra++) {
    const n = 2 + Math.floor(los() * 9);
    let s = Gra.nowaGra(nazwy(n), { finalistow: los() < 0.3 ? 2 : 3 });
    let ruchy = 0;
    while (s.etap !== 'koniec') {
      assert.ok(++ruchy < 3000, 'gra się zapętliła');
      const zywi = Gra.wGrze(s).map((g) => g.id);
      const zKtorych = s.krok === 'wybor' ? Gra.mozliwiDoWyboru(s) : zywi;
      const ktos = zKtorych[Math.floor(los() * zKtorych.length)];
      if (s.krok === 'wstep' || s.krok === 'wynik') s = graj(s, D);
      else if (s.krok === 'pytanie') s = graj(s, los() < 0.6 ? OK : ZLE);
      else if (s.krok === 'zgloszenie') s = graj(s, los() < 0.1 ? { typ: 'nikt' } : zglos(ktos));
      else if (s.krok === 'wybor') s = graj(s, los() < 0.05 ? { typ: 'spoznionyWybor' } : wybierz(ktos));
      assert.ok(s.nrPytania <= 40);
    }
  }
});

test('baza pytań jest kompletna i bez powtórek', () => {
  assert.ok(PYTANIA.length >= 300, 'pytań: ' + PYTANIA.length);
  for (const q of PYTANIA) assert.ok(q.k && q.p && q.o, JSON.stringify(q));
  assert.equal(new Set(PYTANIA.map((q) => q.p)).size, PYTANIA.length);
});

test('pula: w każdej dwudziestce 1 pytanie muzyczne, 2 graficzne i 17 zwykłych', () => {
  const { ulozPule } = require('../src/js/pula.js');
  const media = [
    ...Array.from({ length: 5 }, (_, i) => ({ typ: 'muzyka', plik: 'm' + i, p: 'Co to?', o: 'x' })),
    ...Array.from({ length: 9 }, (_, i) => ({ typ: 'obraz', plik: 'g' + i, p: 'Co to?', o: 'x' })),
  ];
  const pula = ulozPule([...PYTANIA, ...media], ['m0', PYTANIA[0].p]);
  for (let i = 0; i + 20 <= pula.length; i += 20) {
    const typy = pula.slice(i, i + 20).map((q) => q.typ);
    assert.equal(typy.filter((t) => t === 'muzyka').length, 1);
    assert.equal(typy.filter((t) => t === 'obraz').length, 2);
  }
  assert.equal(pula.filter((q) => !q.typ).length, PYTANIA.length);
  // Użyte wracają dopiero po wszystkich nowych.
  assert.equal(pula.filter((q) => q.typ === 'muzyka')[4].plik, 'm0');
  assert.ok(pula.slice(-20).includes(PYTANIA[0]));
  assert.equal(ulozPule(PYTANIA).length, PYTANIA.length);
});

test('index.html jest aktualny i nie potrzebuje innych plików', () => {
  const html = require('node:fs').readFileSync(require('node:path').join(__dirname, '../index.html'), 'utf8');
  assert.equal(html, require('../zbuduj.js')(), 'uruchom: node zbuduj.js');
  assert.ok(!/(src|href)=\\"/.test(html));
});
