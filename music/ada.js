/* The Difference Engine • London • 132 BPM
 * A 40-bar waltz in E minor. One punched row = three crotchets.
 * A return to the first card always resolves the dominant on the last.
 */
(() => {
  'use strict';
  // Bass and three stops in the left hand. Keep the inversions low and
  // close so the right hand can fly all the way up to the glass register.
  const chords = {
    e: [40, 52, 55, 59], C: [36, 52, 55, 60], G: [43, 50, 55, 59],
    D: [38, 50, 54, 57], a: [33, 52, 57, 60], g: [43, 52, 55, 59],
    f: [42, 54, 57, 60], B: [35, 51, 57, 59], b: [35, 50, 54, 59],
    A: [33, 52, 57, 61], d: [38, 50, 55, 59]
  };
  // Eighths from E4. A dash ties, a dot lifts the quill. + is the
  // leading note D#; ^ brightens the approach to D major in the trio.
  const scale = [64, 66, 67, 69, 71, 72, 74, 76, 78, 79, 81, 83];
  const cards = [
    ['eCGDagfB', '...... ...... ...... ....14 7-5357 4--762 135387 +--414'],
    ['eCGBCafB', '...... ...... 679-86 8-4-+4 9-8752 3-5753 1-53-1 4--.+4'],
    // The glass gallery: slower bow, relative major, then an open D7.
    ['GdbAeCAD', '2---46 9--86. 8---64 3--^13 4---27 9--752 3-^1-3 6---.8'],
    // Turn the crank back the other way. Rising sequences over falling bass.
    ['GDbgeafB', '9-4689 a-9863 8-2468 9-8752 7-0247 8-7530 1-3587 +--48+'],
    ['eCGBCafB', '...... ...... 4-679b a-8-+4 9-7520 5-3753 1-358a 8-+4.+']
  ].map(([h, tune]) => [h, tune.split(' ')]);
  const sixths = {0: 8, 1: 9, 2: 8, 3: 9, 4: 9, 6: 9, 7: 8, 9: 9, 11: 8};
  const waltz = {at:[4,10,12,16,20], gate:[4,1.5,3,2,3]};
  const walking = ['0.......1...', '0..1..2...1.', '0.10..2.1.20'];
  const runaway = ['0..1..2..1..', '0.01..2.01..', '01.2.01.20.1'];

  music.arrange('ada', ({b, dt, round, low}, step, t, synth) => {
    const {motif, note, noise, kick, tom} = synth;
    const bar = Math.floor(step / 12) % 40, pos = step % 12;
    const section = Math.floor(bar / 8), row = bar % 8, cell = pos >> 1;
    const [h, tune] = cards[section], [bass, l, m, u] = chords[h[row]];
    const trio = section === 2, final = round === 3, duet = round > 1;
    const fill = row === 7;
    const phase = row * 12 + pos, side = bar % 2 ? -.65 : .65;

    // Two ranks on the same key: a short, bright plectrum and a softer
    // speaking tone which outlasts it. Long notes curl down at the very end.
    function quill(n, length, pan, v) {
      const d = dt * length;
      note(b.room, 'wire', t, n, Math.min(.41, d * 1.3), v, pan,
        {a: .002, h: .09, s: .49, lp: 6800, end: 960});
      note(b.dub, trio ? 'mist' : 'glass', t + .006, n - .045, d * 1.12, v * .82, pan * .68,
        {a: .013, h: .67, s: .61, from: -.38, slide: .08, tail: .84, to: length > 4 ? -1 : -.08});
    }
    // A ratchet advances one tooth per beat. Add the second tooth, then
    // open the top of the chord before the right hand comes in on a pickup.
    if (bar < 4 && (pos%4 === 2 || (bar >= 2 && pos%4 === 0))) {
      const wheel = bar % 2 ? [m,u,m,l,m,u] : [l,m,u,m,l,u];
      quill(wheel[cell], pos%4 ? 1.45 : .83, pos%4 ? -.32 : .36, pos%4 ? .093 : .056);
    }
    // The first quotation is on the lower manual, starting on beat two.
    // Reserve the higher octave and the stretto for the last eight bars.
    if (section === 1) {
      const gear = motif(phase, 64, waltz);
      if (gear) quill(gear[0], gear[1], -.34, .088);
    }
    const call = section === 4 && motif(phase, 76);
    let phrase = call;
    if (!phrase && !(pos % 2)) {
      const line = tune[row], ch = line[cell];
      if (ch !== '.' && ch !== '-') {
        let len = 1;
        while (line[cell + len] === '-') len++;
        phrase = [ch === '+' ? 75 : ch === '^' ? 73 : scale[parseInt(ch, 12)], len * 2];
      }
    }
    if (phrase) {
      const [n, len] = phrase;
      quill(n, len, -.22, call ? .103 : bar < 6 ? .099 : final ? .116 : .139);
      if (final && !call && bar >= 5) note(b.room, 'brass', t + .012, n - sixths[n % 12], len * dt * 1.12, .083, .12,
        {a: .021, h: .62, lp: 3400, end: 1200, from: -.26});
    }

    // Second manual enters from the right. It climbs under the first note
    // then takes the entire signature down an octave, two beats behind.
    const echo = duet && section === 4 && motif(phase - 8, 64);
    if (echo) quill(echo[0], echo[1], .59, .072);
    else if (bar >= 4 && !(pos % 2) && !(duet && section === 4 && phase >= 8 && phase < 30)) {
      if (duet) {
        const rising = section === 3 ? row % 2 : !(row % 2);
        const n = (rising ? [l, m, u, l + 12, u, m] : [u, m, l, m, u, m])[cell];
        if (!trio || cell % 2) quill(n, 1.86, .55, .079);
      } else if (cell % 2) {
        note(b.dub, 'reed', t, [l, u, m][cell >> 1], dt * 2.9, .067, .53,
          {lp: 3200, end: 740, h: .19});
      }
    }

    // The engine breathes behind the mechanism. A warm, slowly detuned
    // chord swells between the brass strokes; the steam reverses at cadences.
    if (!pos) {
      if (bar >= 2) for (const [i, n] of [l, m, u].entries()) {
        const pan = i % 2 ? -.75 : .75;
        for (const dir of [-1, 1])
          note(b.room, 'mist', t, n + dir * .061, 16 * dt, trio ? .047 : .031, pan * dir,
            {a: dt * 3.5, h: .54, s: .8});
      }
      if (row % 4 === 0 || fill)
        noise(b.room, t, dt * 14, fill ? .134 : .077, side,
          fill ? 310 : 6900, fill ? 8500 : 310, 1.4, dt * (fill ? 10 : .45), .13);
    }

    // Oom-pah-pah. A walking lower manual replaces the long downbeat
    // in Round 2. Advance the escapement another notch for the decider.
    // On the verge of failure the bass slips into four while the brass
    // still marks the waltz. The extra teeth in II and III miss the accent.
    const part = (low ? runaway : walking)[round-1][pos];
    if (part !== '.') {
      const fifth = h[row] === 'f' ? 6 : 7; // Keep the diminished triad's C natural.
      const pitch = [bass, bass + 12, bass + fifth][part];
      const length = low ? (pos % 3 ? .88 : 1.8) : !duet && !pos ? 6 : 2.6;
      note(b.dry, duet ? 'wire' : 'sub', t, pitch, dt * length,
        pos ? .17 : .25, 0, {lp: low ? 2700 : duet ? 1850 : 800, end: 155, q: 1.08, h: .51, s: .61});
    }
    if (!pos || (low ? pos === 6 : !trio && (pos === 6 && duet || pos === 10 && final)))
      kick(b, t, !pos ? (trio ? .67 : 1.05) : .69);
    if (pos === 4 || pos === 8) {
      const pan = pos === 4 ? -.48 : .48;
      for (const n of [l, m, u])
        note(b.room, 'brass', t, n + .05, dt * (low ? 1.12 : bar < 2 ? 1.6 : 2.62), pos === 4 ? .08 : .068, pan,
          {a: .009, h: .26, lp: bar < 2 ? 1050 : 3200, end: 850});
      noise(b.dry, t, .127, .127, pan, 7200, 1800, .57);
    }
    // Tick, tock, punched card. The two alternating clocks span two bars.
    if (!(pos % 4)) {
      const tick = step % 8 === 0;
      note(b.room, 'sine', t, tick ? 90 : 83, .066, .09, tick ? -.72 : .72, {from: 7, to: -5});
      noise(b.dry, t, .061, .175, tick ? -.65 : .65, 8500, 4000, .95);
    }
    if (pos === 10 || (pos >= 8 && (row % 4 === 3 || final && row % 2)))
      noise(b.room, t, .056, .145, side, 3500, 7800, 1.35);
    if (fill && pos >= 6 && (final || pos % 2 === 0))
      tom(b, t, 62 - (pos - 6) * 4, (pos - 9) * .23, final ? .17 : .12);

    // Failing regulator: a four-against-three pulse with a chromatic
    // upper neighbour. Then sticking teeth and, finally, a runaway spring.
    if (low) {
      if (pos % 3 === 0) {
        if (pos % 6) tom(b, t, pos === 3 ? 60 : 53, pos === 3 ? -.42 : .42, .19);
        note(b.room, 'reed', t, u + (pos % 6 ? 12 : 13), dt * 1.9, .129, pos % 6 ? -.5 : .5,
          {a: .006, h: .27, lp: 4600, end: 1250, q: 1.45});
      } else {
        const pan = pos % 3 === 1 ? -.62 : .62;
        noise(b.dry, t, .048, .136, pan, 6500, 2350, 1.65);
        note(b.dry, 'triangle', t, pos % 3 === 1 ? 86 : 79, .042, .086, pan, {from: 11, to: -8});
      }
      if (duet && pos % 3 === 1)
        note(b.dub, 'wire', t, m - 1, dt * 1.33, .064, side, {from: 1, lp: 1700, end: 420});
      if (final && pos % 2) {
        note(b.dub, 'glass', t, [u, m, l, m, u, l + 12][cell] + 12, dt * 1.48, .055, -side,
          {from: 5, slide: .25, h: .22});
        noise(b.dry, t, .045, .105, side, 7900, 5100);
      }
    }
  });
})();
