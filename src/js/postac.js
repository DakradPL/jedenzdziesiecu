/* Rysunek zawodnika. Numer wyglądu wybiera włosy, karnację i dodatki, miejsce wybiera kolor ubrania. */
(function (root) {
  'use strict';

  const SKORA = [['#ffd9bd', '#eeb592'], ['#f6c49c', '#dd9f72'], ['#d99c6c', '#b97a4b'], ['#a86c42', '#87512d'], ['#7a4a2c', '#5c341d']];
  const WLOSY = [['#3a2418', '#22130b'], ['#8a5426', '#653a17'], ['#e6b654', '#c08f32'], ['#1d1b26', '#0c0b12'], ['#b9482a', '#8b3019'], ['#c9ccd6', '#9a9fae']];
  const UBRANIA = ['#ff5a47', '#ffc52e', '#21b783', '#ff8a2b', '#f15bb5', '#38b6ff', '#9be15d', '#f4f1e8', '#b28dff', '#ff7d7d'];

  // Każda fryzura to [tył za głową, przód na głowie].
  const FRYZURY = [
    ['', 'M57 78C52 40 76 24 102 26c30 0 46 20 41 53-4-14-10-21-18-25-18 8-42 8-54 2-7 5-11 12-14 22Z'],
    ['M52 84C40 34 74 18 102 20c36 0 56 24 47 66l4 48c-14 8-26 6-32 2H78c-8 5-20 5-31-2Z', 'M57 82C54 46 76 30 104 32c26 1 42 18 39 50-8-10-14-20-18-32-16 14-42 20-68 32Z'],
    ['M50 88C36 32 72 16 100 18c38 0 60 26 50 72 2 40 10 58 14 76-18 6-32 2-38-6H74c-8 8-22 10-38 4 8-22 14-40 14-76Z', 'M57 84C52 48 72 30 100 31c30 0 46 20 43 53-6-22-20-36-43-44-20 8-36 22-43 44Z'],
    ['M100 10c18-6 34 2 40 14 16 4 24 20 20 36 6 14 0 30-14 34H54c-14-6-20-22-13-35-4-17 6-31 20-34 6-13 22-20 39-15Z', 'M58 74c-4-16 4-30 16-34 10-12 38-13 50-1 14 4 22 18 18 35-8-6-14-10-18-16-14 6-38 6-50 0-4 7-9 12-16 16Z'],
    ['M100 2a20 20 0 1 1 0 40 20 20 0 0 1 0-40Z', 'M57 80C52 44 74 28 100 28s48 16 43 52c-6-18-22-32-43-32S63 62 57 80Z'],
    ['', 'M56 76 50 48l14 4 0-20 16 10 10-20 14 16 16-14 6 20 18-4-6 18 8 18c-10-8-20-14-26-20-18 4-36 2-46-2-8 6-14 14-18 22Z'],
    ['M140 50c26-4 34 24 26 48-4 18-14 26-22 28 6-24-2-46-10-60Z', 'M57 80C52 42 76 26 102 27c28 1 46 20 41 51-10-10-34-16-44-30-10 18-30 24-42 32Z'],
    ['', 'M57 74c-3-8-1-18 3-24 2 8 2 14 0 22Zm86 0c3-8 1-18-3-24-2 8-2 14 0 22Z'],
  ];

  root.postac = function (wyglad, miejsce) {
    const n = Math.abs(Math.floor(wyglad)) || 0;
    const fryzura = n % FRYZURY.length;
    const [skora, cien] = SKORA[(n * 7 + (n >> 3)) % SKORA.length];
    const [wlosy, wlosyCien] = WLOSY[(n * 5 + (n >> 2)) % WLOSY.length];
    const ubranie = UBRANIA[(miejsce - 1) % UBRANIA.length];
    const [tyl, przod] = FRYZURY[fryzura];
    const okulary = n % 4 === 1;
    const broda = fryzura === 7 || (n % 8 === 0 && n % 3 !== 1);
    return `<svg class="postac" viewBox="0 0 200 210" aria-hidden="true">
<g class="reka lewa"><path d="M44 176 18 122" stroke="${ubranie}" stroke-width="24" stroke-linecap="round"/><circle cx="14" cy="112" r="13" fill="${skora}"/></g>
<g class="reka prawa"><path d="M156 176 182 122" stroke="${ubranie}" stroke-width="24" stroke-linecap="round"/><circle cx="186" cy="112" r="13" fill="${skora}"/></g>
<path d="M22 214c0-46 24-64 56-68h44c32 4 56 22 56 68Z" fill="${ubranie}"/>
<path d="M122 146c32 4 56 22 56 68h-38c2-28-4-50-18-68Z" fill="#000" opacity=".16"/>
<g class="glowa">
<path d="${tyl}" fill="${wlosyCien}"/>
<path d="M84 118h32v30c-4 14-28 14-32 0Z" fill="${cien}"/>
<circle cx="57" cy="88" r="9" fill="${cien}"/><circle cx="143" cy="88" r="9" fill="${cien}"/>
<path d="M58 78c0-28 18-42 42-42s42 14 42 42c0 32-18 56-42 56S58 110 58 78Z" fill="${skora}"/>
<path d="M124 45c12 7 18 18 18 33 0 32-18 56-42 56 20-14 30-50 24-89Z" fill="${cien}" opacity=".55"/>
${broda ? `<path d="M59 88c2 28 18 50 41 50s39-22 41-50c-8 14-20 18-41 18s-33-4-41-18Z" fill="${wlosy}"/>` : ''}
<path d="${przod}" fill="${wlosy}"/>
<g class="brwi" stroke="${wlosyCien}" stroke-width="4" stroke-linecap="round" fill="none"><path d="M74 72q8-5 16-1"/><path d="M110 71q8-4 16 1"/></g>
<g class="oczy"><circle cx="83" cy="86" r="5.5" fill="#1a1530"/><circle cx="117" cy="86" r="5.5" fill="#1a1530"/><circle cx="85" cy="84" r="1.8" fill="#fff"/><circle cx="119" cy="84" r="1.8" fill="#fff"/></g>
${okulary ? '<g fill="#ffffff30" stroke="#1a1530" stroke-width="3.5"><circle cx="83" cy="86" r="13"/><circle cx="117" cy="86" r="13"/><path d="M96 86h8"/></g>' : ''}
<path d="M100 92q5 9-2 10" fill="none" stroke="${cien}" stroke-width="3" stroke-linecap="round"/>
<path class="usta zwykle" d="M89 114q11 7 22 0" fill="none" stroke="#7a2b2b" stroke-width="3.5" stroke-linecap="round"/>
<path class="usta radosc" d="M84 110h32c-2 20-30 20-32 0Z" fill="#7a1f2b"/>
<path class="usta smutek" d="M89 120q11-10 22 0" fill="none" stroke="#7a2b2b" stroke-width="3.5" stroke-linecap="round"/>
</g></svg>`;
  };
})(window);
