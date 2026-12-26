/*
 * Składa pliki z src/ w jeden samodzielny index.html.
 * Użycie: node zbuduj.js
 *
 * Ten sam plik jest panelem prowadzącego i, z dopiskiem #tablica, oknem na telewizor.
 */
const fs = require('node:fs');
const path = require('node:path');

const src = path.join(__dirname, 'src');
const czytaj = (p) => fs.readFileSync(path.join(src, p), 'utf8');

// Moduł z pytaniami medialnymi powstaje ze spisu i plików w src/media.
function mediaJs() {
  const spis = JSON.parse(czytaj('media/spis.json'));
  const media = {};
  for (const m of spis) {
    const dane = fs.readFileSync(path.join(src, 'media', m.plik)).toString('base64');
    media[m.plik] = { dane: `data:${m.typ === 'obraz' ? 'image/jpeg' : 'audio/mpeg'};base64,${dane}`, zrodlo: m.zrodlo };
  }
  const pytania = spis.map(({ typ, plik, p, o }) => ({
    k: typ === 'obraz' ? 'Pytanie graficzne' : 'Pytanie muzyczne', p, o, typ, plik,
  }));
  return `window.MEDIA = ${JSON.stringify(media)};\nwindow.PYTANIA_MEDIALNE = ${JSON.stringify(pytania)};`;
}

function css(plik) {
  return czytaj(plik).replace(/url\(\.\.\/(fonts\/[^)]+)\)/g, (_, font) => {
    const dane = fs.readFileSync(path.join(src, font)).toString('base64');
    return `url(data:font/woff2;base64,${dane})`;
  });
}

function strona(plik) {
  return czytaj(plik)
    .replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, p) => `<style>${css(p)}</style>`)
    .replace(/<script src="([^"]+)"><\/script>/g, (_, p) => `<script>${p === 'js/pytania-medialne.js' ? mediaJs() : czytaj(p)}</script>`)
    .replace(/^[\s\S]*?(<title>)/, '$1') // początek dokumentu jest już w pliku wynikowym
    .replace(/<\/body>\s*<\/html>\s*$/, '');
}

function zbuduj() {
  // „<” zapisane jako \u003c, żeby treść stron nie zamknęła zewnętrznego skryptu.
  const strony = JSON.stringify({ panel: strona('panel.html'), tablica: strona('tablica.html') }).replace(/</g, '\\u003c');
  return `<!DOCTYPE html>
<html lang="pl">
<!-- Plik wygenerowany przez zbuduj.js. Zmiany wprowadzaj w src/. -->
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<noscript>Ta gra potrzebuje włączonego JavaScriptu. Pobierz plik i otwórz go w Chrome lub Edge.</noscript>
<script>
window.ADRES_TABLICY = location.href.split('#')[0] + '#tablica';
(function (strony) {
  document.write(location.hash === '#tablica' ? strony.tablica : strony.panel);
})(${strony});
</script>
</head>
</html>
`;
}

if (require.main === module) fs.writeFileSync(path.join(__dirname, 'index.html'), zbuduj());
module.exports = zbuduj;
