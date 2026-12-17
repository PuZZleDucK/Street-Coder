// Sea of Tranquility • 126 BPM • E-flat minor, with a Dorian sunrise.
(() => {
  'use strict';
  // One bass note and four upper strings. The A-flat major sixth lifts
  // C-flat to C; the B-flat dominant raises D-flat just before touchdown.
  const sky = {
    e: [39, 54, 58, 61, 65], B: [35, 54, 58, 63, 66],
    D: [37, 53, 56, 61, 63], G: [42, 53, 58, 61, 66],
    A: [32, 56, 60, 63, 65], a: [32, 54, 59, 63, 70],
    s: [34, 53, 56, 58, 63], V: [34, 53, 56, 62, 65],
    m: [34, 53, 56, 61, 65], F: [41, 53, 57, 60, 63]
  };
  const orbit = 'eeBBDAsV' + 'eeGmBaFV' + 'BBGGeasV' + 'eeBDGABV';
  const tones = {0:63, 1:65, 2:66, 3:68, 4:70, 5:71, 6:73, 7:75, 8:77, 9:78,
    a:80, b:82, c:72, d:74, f:69};
  // Eighth notes, dash = hold. Four arcs: ascent, separation, radio shadow,
  // Earthrise. Give the five notes two whole bars to drift past the lander.
  const drift = {at:[0,10,16,20,24], gate:[9,5,4,4,7]};
  const melody = [
    '........ ........ ........ ........ ......1- c---4-3- 4---.7-4 d-----..',
    '2----.04 8--24-67 ........ ........ 2---0-25 7--9-a-7 8--7-c-f 4---d---',
    '5---.420 2---.... 4---.642 1---.... 0--24-67 5--37-9- a---7-4- d---.48d',
    '........ ....4-67 9---7-54 8--a-86- b----a-9 a---8-7- 9-754-20 1---.14d'
  ].join(' ').split(' ');
  const flight = [1, 3, 2, 4, 3, 1, 2];
  const engines = ['0...7..20..7..2.', '0.27..070.2.70.2', '0.272.070.207.72'];
  const thrust = ['0.2...7.0.2...7.', '0.2.7..20.2.7..2', '0.27..720.27..72'];
  const horns = ['..12.3..', '43..2.1.', '..2.34..', '3..2..1.'];

  music.arrange('margaret', ({b, dt, round, low}, step, t, synth) => {
    const {note, noise, kick, snare, tom, hat, motif, hz} = synth;
    const tick = step % 512, bar = tick >> 4, p = tick % 16, cell = p >> 1;
    const row = bar % 8, chord = sky[orbit[bar]], root = chord[0];
    const shadow = bar >= 16 && bar < 20, final = round === 3;
    // On overload, drop clocks and percussion in order of priority.
    // The pilot's top line and navigation pulse must always get through.
    const shed = low && row % 2 && p >= 16 - round * 2;
    const swell = .5 - .5 * Math.cos(tick * Math.PI / 32);
    if (!p) {
      for (let i = 1; i <= 4; i++) {
        const pan = i % 2 ? -.72 : .72;
        const v = shadow ? .047 : .031;
        note(b.room, 'mist', t, chord[i] - .066, dt*21, v, pan, {a:.61,h:.59,s:.87});
        note(b.room, 'mist', t, chord[i] + .066, dt*21, v*.77, -pan, {a:.78,h:.53,s:.81});
      }
      if (!(row % 2)) {
        noise(b.room, t, 34*dt, .077, -.68, 120, 3500, 2.2, dt*19, .15);
        noise(b.room, t+dt*6, 26*dt, .054, .68, 5700, 140, 2.4, dt*11, .29);
      }
      if (!row && bar) {
        note(b.room, 'brass', t, root+12, dt*14, .086, .14,
          {a:.12,h:.57,s:.76,from:-5,slide:.12,lp:720,end:2400});
        noise(b.dub, t, dt*13, .096, .28, 8300, 780, .65, .034);
      }
      if (row === 7) noise(b.room, t, dt*17, .16, -.17, 200, 11500, 1.6, dt*15);
    }

    // The first pass is a slow, single mist voice crossing the field.
    // No transient, octave doubling or massed horns on this horizon.
    if (bar===10 || bar===11) {
      const offset=tick-160, arc=motif(offset,75,drift);
      if (arc) note(b.room,'mist',t,arc[0],dt*(arc[1]+2),.096,offset/24-.5,
        {a:dt*1.7,h:.61,s:.82,from:-.3,slide:.24,lp:1720,end:940});
    }
    // A breath of portamento on the long vowels, glass on the consonants.
    const call = bar>=24 && motif(tick % 128, 75);
    const line = melody[bar], n = call ? call[0] : tones[line[cell]];
    if (!(p % 2) && n) {
      let hold = 1;
      while (line[cell+hold] === '-') hold++;
      const len = dt * ((call ? call[1] : hold*2) + .43);
      const bend = {a:.026,h:.79,s:.8,from:len>.62 ? -2.4 : -.48, slide:.08,
        tail:.84,to:len>.62 ? -1.1 : -.08};
      note(b.dub, 'mist', t, n, len, call || bar<7 ? .092 : .128, -.14, bend);
      if (!call && bar>=6) note(b.room, 'glass', t+.012, n+.081, len, .061, .28, bend);
      if (final && !call && bar>=7) {
        // Nearest consonant chord tone under the melody, not a parallel octave.
        const below = chord.findLast(x => x <= n-3);
        note(b.room, 'brass', t+.009, below, len, .09, -.33,
          {...bend, lp:2550, end:1010});
      }
    }
    if (round >= 2 && bar>=4 && !(p % 2) && bar!==10 && bar!==11) {
      const part = horns[row % 4][cell];
      if (part !== '.') {
        const len = low ? 1.63 : 2.83;
        note(b.room, 'brass', t, chord[part], dt*len, .102, .43,
          {a:.027,h:.66,s:.73,from:-1.2,slide:.18,lp:940,end:3300});
        if (low) note(b.dub, 'reed', t+dt*.93, chord[part]+12, dt, .05, -.53,
          {from:2,slide:.31,lp:1900,end:730});
      }
    }

    // The guidance computer counts in sevens against the thrust pattern.
    // A bent beacon high on one side is answered down an octave on the other.
    if (!shed && (!(p % 2) || (!low && !shadow && bar>=2))) {
      const slot = tick % 7, pan = .72 * Math.sin(tick*Math.PI/16);
      const pitch = chord[flight[slot]] + (slot === 5 || final && slot === 2 ? 12 : 0);
      note(b.dub, 'glass', t, pitch, dt*(bar<2 ? 4 : 2.32), slot ? .054 : .079, pan,
        {h:.23, s:.53, lp:910+(bar<2 ? 1200 : 3500)*swell, end:600, q:1.5});
    }
    if (!shed && p === 3 && !(bar % 2)) {
      const high = chord[2]+24;
      note(b.dub, 'sine', t, high, .32, .053, .81, {from:12,slide:.16,h:.22});
      note(b.room, 'glass', t+dt*1.5, high-12, .48, .042, -.78, {from:-5,slide:.14});
    }
    if (low) {
      // 1 / 2 / 0 / 2: pitched groups of pulses rather than a siren.
      if (p===1 || p===5 || p===6 || p===13 || p===14) {
        const edge = p===6 || p===14;
        note(b.dry, 'wire', t, root+12+(edge ? 1 : 0), dt*1.22, .158, 0,
          {from:4,slide:.09,h:.5,lp:2800,end:360,q:1.4});
        note(b.room, 'glass', t, chord[2]+(edge ? 13 : 12), dt*(edge ? 1.88 : .94), .105, edge ? .6 : -.6,
          {h:.54,lp:3800,end:1300});
      }
      if (final && p % 2) note(b.room, 'reed', t, 63+(p%4===1 ? -1 : 12), dt*.95,
        .064, .5*Math.sin(tick*.72), {h:.31,lp:3200,end:540});
    }

    // Low, sustained lunar gravity in the shadow; clipped rocket engines
    // elsewhere. A hollow two-part shell strike sits above the backbeat.
    const fill = p>=10 && (row===7 || final && row===3);
    if (!low && (shadow || bar===0)) {
      if (!p) note(b.dry, 'sub', t, root, dt*18, .137, 0, {a:.13,h:.61,lp:460,end:180});
    } else if (!fill) {
      const code = (low ? thrust : engines)[round-1][p];
      if (code !== '.') {
        const bass = root + (code==='2' ? 12 : +code);
        note(b.dry, 'sub', t, bass, dt*(low ? 1.52 : round===1 ? 3.1 : 1.95), p%4 ? .17 : .225, 0,
          {h:.51,s:.71,lp:630+round*330+310*swell,end:hz(bass)*2,q:1.22});
      }
    }
    if (shed) return;
    if (fill) {
      if (!(p%2) || final) tom(b, t, 62-(p-10)*4, -.73+(p-10)*.29, .198);
    } else {
      // First a heartbeat under the guidance computer, then engine
      // syncopation, then bring the hollow backbeat into focus.
      if (low) {
        // A two-part heartbeat, with a long gap for the guidance signal.
        if (p%8===0 || p%8===2) kick(b, t, p%8 ? .75 : 1.06);
        if (p%8===2) tom(b, t, 45, p<8 ? -.32 : .32, .18);
      } else if (!p || !shadow && (bar>=2 && (p===7 || p===10) || round>1 && p===14 || final && p===3))
        kick(b, t, bar<2 ? .63 : p%4 ? .75 : .98);
      if (low ? p%8===7 : shadow || bar<4 ? p===8 : p===4 || p===12) {
        if (bar>=2) snare(b, t, shadow ? .48 : .83);
        note(b.room, 'round', t, 55, .29, .144, -.19, {from:17,slide:.07,to:-8,h:.17});
        note(b.dub, 'sine', t+.023, 71.4, .33, .055, .43, {from:8,to:-14});
      }
      if (!shadow && bar>=3 && !(p%2)) hat(b,t,p===6 || p===14,p%4 ? .10 : .055);
    }
  });
})();
