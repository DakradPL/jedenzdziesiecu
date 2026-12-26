/* Efekty sceny: ściana świateł, konfetti i smuga wskazania. */
(function (root) {
  'use strict';

  const spokojnie = matchMedia('(prefers-reduced-motion: reduce)');
  const KOLUMNY = 48;
  const RZEDY = 20;

  // Kolory świateł na ścianie: [spoczynek, pełna jasność] jako RGB.
  const BARWY = {
    lobby: [[26, 58, 190], [120, 190, 255]],
    etap1: [[26, 58, 190], [120, 190, 255]],
    etap2: [[0, 104, 122], [110, 245, 225]],
    final: [[150, 20, 58], [255, 150, 120]],
    koniec: [[176, 92, 6], [255, 232, 130]],
  };
  const FALE = { dobrze: [60, 255, 140], zle: [255, 60, 40], uwaga: [255, 255, 255], zloto: [255, 225, 90] };

  const sciana = document.getElementById('sciana');
  const s = sciana.getContext('2d');
  sciana.width = KOLUMNY * 20;
  sciana.height = RZEDY * 20;

  let barwa = BARWY.lobby.map((k) => [...k]);
  let cel = BARWY.lobby;
  let fale = [];
  let poziomy = null;
  const slupki = new Array(KOLUMNY).fill(0);

  function rysujSciane(t) {
    for (let k = 0; k < 2; k++) for (let i = 0; i < 3; i++) barwa[k][i] += (cel[k][i] - barwa[k][i]) * 0.05;
    fale = fale.filter((f) => t - f.start < f.trwa);
    s.clearRect(0, 0, sciana.width, sciana.height);
    for (let x = 0; x < KOLUMNY; x++) {
      if (poziomy) {
        // Muzyka: basy po bokach, gdzie telebim nie zasłania ściany.
        const pasmo = Math.min(poziomy.length - 1, Math.floor((1 - Math.abs(x - (KOLUMNY - 1) / 2) / (KOLUMNY / 2)) * poziomy.length));
        slupki[x] = Math.max(poziomy[pasmo], slupki[x] * 0.86);
      } else slupki[x] *= 0.85;
      for (let y = 0; y < RZEDY; y++) {
        let j = 0.16 + 0.13 * Math.sin(x * 0.33 + t / 1300) * Math.sin(y * 0.4 - t / 1700) + 0.1 * Math.sin((x + y) * 0.21 - t / 900);
        if (slupki[x] > 0.02 && RZEDY - y <= slupki[x] * RZEDY) j = 0.55 + 0.45 * (1 - y / RZEDY);
        j = Math.max(0.03, Math.min(1, j));
        let r = barwa[0][0] + (barwa[1][0] - barwa[0][0]) * j;
        let g = barwa[0][1] + (barwa[1][1] - barwa[0][1]) * j;
        let b = barwa[0][2] + (barwa[1][2] - barwa[0][2]) * j;
        let moc = 0.3 + j * 0.7;
        for (const f of fale) {
          const wiek = (t - f.start) / f.trwa;
          const odl = Math.hypot(x - f.x * KOLUMNY, (y - f.y * RZEDY) * 1.2);
          const w = Math.max(0, 1 - Math.abs(odl - wiek * 52) / 7) * (1 - wiek);
          r += (f.kolor[0] - r) * w; g += (f.kolor[1] - g) * w; b += (f.kolor[2] - b) * w;
          moc = Math.max(moc, w);
        }
        s.fillStyle = `rgba(${r | 0},${g | 0},${b | 0},${moc.toFixed(2)})`;
        s.fillRect(x * 20 + 2, y * 20 + 2, 16, 16);
      }
    }
  }

  // ---- Konfetti ----
  const plotno = document.getElementById('konfetti');
  const c = plotno.getContext('2d');
  const KOLORY = ['#ffd62e', '#ff5a47', '#38b6ff', '#21b783', '#f15bb5', '#fff'];
  let kawalki = [];

  function rysujKonfetti() {
    if (!kawalki.length) return;
    c.clearRect(0, 0, plotno.width, plotno.height);
    for (const k of kawalki) {
      k.vy += 0.09; k.vx *= 0.99; k.vy *= 0.985;
      k.x += k.vx + Math.sin(k.obrot) * 0.6; k.y += k.vy; k.obrot += k.v;
      c.save();
      c.translate(k.x, k.y);
      c.rotate(k.obrot);
      c.fillStyle = k.kolor;
      c.fillRect(-k.w / 2, (-k.w / 3) * Math.cos(k.obrot * 2), k.w, k.w * 0.66 * Math.cos(k.obrot * 2));
      c.restore();
    }
    kawalki = kawalki.filter((k) => k.y < plotno.height + 20);
    if (!kawalki.length) c.clearRect(0, 0, plotno.width, plotno.height);
  }

  function konfetti(ile, x, y, sila) {
    if (spokojnie.matches) return;
    if (plotno.width !== innerWidth || plotno.height !== innerHeight) {
      plotno.width = innerWidth;
      plotno.height = innerHeight;
    }
    for (let i = 0; i < ile; i++) {
      const kat = -Math.PI / 2 + (Math.random() - 0.5) * 2;
      const v = sila * (0.4 + Math.random() * 0.8) * (innerHeight / 720);
      kawalki.push({
        x, y, vx: Math.cos(kat) * v, vy: Math.sin(kat) * v, obrot: Math.random() * 6, v: (Math.random() - 0.5) * 0.3,
        w: (8 + Math.random() * 9) * (innerHeight / 720), kolor: KOLORY[i % KOLORY.length],
      });
    }
  }

  // ---- Smuga od wyznaczającego do wyznaczonego ----
  const svg = document.getElementById('wskazanie');
  const luk = svg.querySelector('path');
  const kula = svg.querySelector('circle');
  let lot = null;

  function ustawLuk(a, b) {
    const szczyt = Math.min(a.y, b.y) - Math.max(60, Math.abs(a.x - b.x) * 0.22);
    luk.setAttribute('d', `M${a.x} ${a.y}Q${(a.x + b.x) / 2} ${szczyt} ${b.x} ${b.y}`);
  }
  function pokazLuk(a, b) {
    if (lot) return;
    if (!a) { svg.classList.remove('luk'); return; }
    ustawLuk(a, b);
    svg.classList.add('luk');
  }
  function wyslijKule(a, b) {
    if (spokojnie.matches) return;
    ustawLuk(a, b);
    svg.classList.remove('luk');
    svg.classList.add('lot');
    lot = { start: performance.now(), dlugosc: luk.getTotalLength() };
  }
  function rysujLot(t) {
    if (!lot) return;
    const p = Math.min(1, (t - lot.start) / 480);
    const gdzie = luk.getPointAtLength(lot.dlugosc * (1 - (1 - p) ** 2));
    kula.setAttribute('cx', gdzie.x);
    kula.setAttribute('cy', gdzie.y);
    luk.style.strokeDasharray = `${lot.dlugosc * p} ${lot.dlugosc}`;
    if (p === 1) {
      lot = null;
      luk.style.strokeDasharray = '';
      svg.classList.remove('lot');
    }
  }

  let ostatnio = 0;
  function klatka(t) {
    rysujLot(t);
    rysujKonfetti();
    // Ścianie wystarczy około 30 klatek na sekundę.
    if (t - ostatnio > 30 && (!spokojnie.matches || !ostatnio || barwa[0].some((v, i) => Math.abs(v - cel[0][i]) > 1))) {
      ostatnio = t;
      rysujSciane(spokojnie.matches ? 0 : t);
    }
    requestAnimationFrame(klatka);
  }
  requestAnimationFrame(klatka);

  root.Efekty = {
    ustawEtap: (etap) => { cel = BARWY[etap] || BARWY.lobby; },
    fala(rodzaj, x, y, trwa = 1300) {
      if (!spokojnie.matches) fale.push({ kolor: FALE[rodzaj], x, y, start: performance.now(), trwa });
    },
    ustawPoziomy: (p) => { poziomy = p; },
    konfetti, pokazLuk, wyslijKule,
  };
})(window);
