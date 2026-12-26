/* Krótkie sygnały syntezowane w przeglądarce, bez plików dźwiękowych. */
(function (root) {
  'use strict';
  let ctx = null;

  // [częstotliwość, początek w s, długość w s]
  const SYGNALY = {
    dobrze: ['sine', [[660, 0, 0.14], [880, 0.13, 0.3]]],
    zle: ['sawtooth', [[150, 0, 0.45]]],
    zgloszenie: ['square', [[990, 0, 0.18]]],
    czas: ['square', [[440, 0, 0.1], [440, 0.16, 0.1], [440, 0.32, 0.22]]],
    wygrana: ['triangle', [[523, 0, 0.18], [659, 0.16, 0.18], [784, 0.32, 0.18], [1047, 0.48, 0.7]]],
  };

  root.zagraj = function (nazwa) {
    const Audio = root.AudioContext || root.webkitAudioContext;
    if (!Audio) return;
    ctx = ctx || new Audio();
    ctx.resume();
    const [fala, nuty] = SYGNALY[nazwa];
    for (const [hz, start, ile] of nuty) {
      const t = ctx.currentTime + start;
      const osc = ctx.createOscillator();
      const glosnosc = ctx.createGain();
      osc.type = fala;
      osc.frequency.value = hz;
      glosnosc.gain.setValueAtTime(fala === 'sine' || fala === 'triangle' ? 0.3 : 0.12, t);
      glosnosc.gain.exponentialRampToValueAtTime(0.001, t + ile);
      osc.connect(glosnosc).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + ile);
    }
  };
})(window);
