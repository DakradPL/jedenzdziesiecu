/* Odtwarzanie fragmentu utworu i pomiar głośności pasm dla ściany świateł. */
(function (root) {
  'use strict';

  const PASMA = 16;
  let ctx = null;
  let gra = null; // { zrodlo, analizator, start, dlugosc }
  let nr = 0;

  function bajty(dataUrl) {
    const tekst = atob(dataUrl.slice(dataUrl.indexOf(',') + 1));
    const dane = new Uint8Array(tekst.length);
    for (let i = 0; i < tekst.length; i++) dane[i] = tekst.charCodeAt(i);
    return dane.buffer;
  }

  function stop() {
    nr += 1;
    if (!gra) return;
    const { zrodlo } = gra;
    gra = null;
    zrodlo.onended = null;
    zrodlo.stop();
  }

  async function start(dataUrl, poKoncu) {
    stop();
    const moj = nr;
    ctx = ctx || new (root.AudioContext || root.webkitAudioContext)();
    ctx.resume();
    const bufor = await ctx.decodeAudioData(bajty(dataUrl));
    if (moj !== nr) return; // w międzyczasie zatrzymano albo zmieniono pytanie
    const zrodlo = ctx.createBufferSource();
    const analizator = ctx.createAnalyser();
    analizator.fftSize = 1024;
    analizator.smoothingTimeConstant = 0.6;
    zrodlo.buffer = bufor;
    zrodlo.connect(analizator).connect(ctx.destination);
    zrodlo.onended = () => { gra = null; poKoncu(); };
    zrodlo.start();
    gra = { zrodlo, analizator, start: ctx.currentTime, dlugosc: bufor.duration };
  }

  // Głośność pasm od basów do sopranów, każda od 0 do 1.
  function poziomy() {
    if (!gra) return null;
    const widmo = new Uint8Array(gra.analizator.frequencyBinCount);
    gra.analizator.getByteFrequencyData(widmo);
    return Array.from({ length: PASMA }, (_, i) => {
      const od = Math.floor(1.32 ** i + i * 0.4);
      const ile = Math.max(1, Math.floor(1.32 ** (i + 1) + (i + 1) * 0.4) - od);
      let suma = 0;
      for (let k = 0; k < ile; k++) suma += widmo[od + k] || 0;
      return Math.min(1, (suma / ile / 255) ** 1.4 * (1 + i * 0.05));
    });
  }

  root.Muzyka = {
    start, stop, poziomy,
    trwa: () => !!gra,
    postep: () => (gra ? Math.min(1, (ctx.currentTime - gra.start) / gra.dlugosc) : 0),
  };
})(window);
