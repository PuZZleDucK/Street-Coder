// Canal Exceptions • Amsterdam, 138 BPM. The organ grinds in 3+3+2 against
// the club's four beats. A slip in the cylinder interrupts every eighth bar.
(() => {
  'use strict';
  // Pedal and close-voiced pipe stops. Borrow the D natural of F Dorian
  // for the turn towards B♭ and raise E♭ to E over the dominant.
  const stops = {
    f: [41, 53, 56, 60, 65], D: [37, 53, 56, 61, 65],
    A: [32, 51, 56, 60, 63], E: [39, 51, 55, 58, 63],
    B: [34, 53, 58, 62, 65], c: [36, 51, 55, 60, 63],
    C: [36, 52, 55, 58, 64]
  };
  const chart = 'fDAEfBDC' + 'fDAEfBDE' + 'BAcEDABC' + 'fDAEDEBC';
  // Pickups and clipped notes, following the uneven teeth of the cylinder.
  const pins = {at:[2,8,12,15,18], gate:[3,2,1.5,1.4,3]};
  // Eighths from F4; a dash ties. Leave space at each return for the
  // five-note signature. The second half of each verse answers the first.
  const scale = [65, 67, 68, 70, 72, 73, 75, 77, 79, 80];
  const tune = [
    '........ ........ ........ ......14 .2..7-42 .3..7-43 .5..27-5 4---.1.^',
    '........ ....4-57 9--8.6-4 3---.1-6 7-4.2-47 8-+3.78- 9--875-4 6---.3-6',
    '7---+--3 4---2--6 8---6--4 3-----.. 5-7-9-75 6-8-9-86 7-8-7-+3 4--1^...',
    '........ ....7-89 9-8.6-42 3--16-8- 9--875-4 8--63-16 7-3.+7-8 4---^...'
  ].join(' ').split(' ');
  // A second organ on the far bank answers in the space between lead notes.
  const answer = ['..12.3..', '.34..1.2', '..43.2..', '.21..3.2'];
  const spiral = [1, 3, 2, 4, 3, 2, 1, 2, 3, 4, 2, 3, 4, 3, 2, 1];
  // Three short pedal notes in the space after each kick. Slide back
  // down into the next beat; the pedal climbs higher each round.
  const rolls = [
    [0,12,0, 0,11,0, 0,12,0, 7,12,7],
    [0,12,7, 0,11,12, 7,12,0, 0,7,12],
    [0,12,19, 12,11,0, 7,19,12, 7,12,11]
  ];

  music.arrange('guido', ({b, dt, round, low}, step, t, synth) => {
    const {note, noise, hat, kick, tom, snare, motif} = synth;
    const bar = (step >> 4) % 32, p = step % 16, cell = p >> 1, beat = p % 4;
    const row = bar % 8, bridge = bar >= 16 && bar < 20, build = bar >= 20 && bar < 24;
    const pipes = stops[chart[bar]], bass = pipes[0];
    const club = bar>=8 && (row >= 4) !== (bar < 16);
    const finale = round === 3, lift = (row * 16 + p) / 128;

    // The crank skips a tooth. Catch it with two spiralling pinball chirps,
    // then leave a fraction of silence before the kick and the new chord.
    if (row === 7 && p >= 13) {
      if (p < 15) note(b.dub, 'glass', t, pipes[3] + 12 + (p-13)*5, dt*1.4, .09,
        p === 13 ? -.54 : .54, {from: 5, slide: .16, h: .24});
      return;
    }

    // Canal air and the breath of the bellows. The string dyads swell
    // between kicks; under the bridge the whole chord hangs in the air.
    if (!p) {
      const side = bar % 2 ? -.68 : .68;
      if (!(bar % 2)) noise(b.room, t, 32*dt, .067, side, 280, 3300, 1.7, 17*dt, .23);
      if (bar && !row) noise(b.room, t, 13*dt, .117, .22, 8200, 2200, .6, .04, .2);
      if (row === 7 || build) noise(b.room, t, 14*dt, .124, -side, 560, 9500, 1, 12*dt);
      if (bar>=2) for (let i = 1; i <= 4; i++)
        note(b.room, 'mist', t, pipes[i] + side*.07, 19*dt, bridge ? .058 : .029,
          i % 2 ? side : -side, {a: .32, h: .63, s: .72});
      if (bridge) note(b.room, 'sub', t, bass, dt*16, .117, 0, {a:.09, h:.53});
    }
    if (!bridge && (p === 0 || p === 6 || p === 12)) {
      for (let i = 1; i <= 3; i++)
        note(b.room, 'reed', t + .005*i, pipes[i], dt*(low ? .88 : 1.86), .049, -.37,
          {a:.021, from:-.45, h:.47, lp:1700, end:880});
      noise(b.room, t, .07, .052, -.36, 3700, 1150);
    }

    // Let kick, offbeat bass and 3+3+2 bellows turn on their own. The first
    // melody grows from the pipe stops; the hook skips between canal banks.
    if (bar>=8 && bar<10) {
      const slot=step%128, pin=motif(slot,77,pins);
      if (pin) {
        const pipe=slot===2 || slot===12 || slot===18;
        note(pipe ? b.room : b.dub,pipe ? 'reed' : 'glass',t,pin[0],dt*pin[1],.09,
          pipe ? -.31 : .48,{a:.018,h:.51,lp:2200,end:880,from:-.36});
      }
    }
    const call = bar>=24 && motif(step % 128, 77);
    const line = tune[bar], part = line[cell];
    if (!(p % 2) && (call || part !== '.' && part !== '-')) {
      let span = 1;
      while (line[cell + span] === '-') span++;
      const n = call ? call[0] : part === '+' ? 74 : part === '^' ? 76 : scale[part];
      const len = (call ? call[1] : span*2) * dt;
      // Broad detuned trance lead trades places with the chiff and octave
      // whistle of the street organ. Both carry the hook, not just texture.
      if (club) {
        for (const side of [-1, 1])
          note(side < 0 ? b.dub : b.room, 'wire', t, n + side*.083, len, .094, side*.32,
            {a:.016, h:.78, s:.74, from:-.85, slide:.085, lp:1800 + 3500*lift, end:1180});
      } else {
        note(b.dub, 'reed', t, n, len, call || bar<6 ? .083 : .119, -.09,
          {a:.014, h:.72, s:.79, from:-.34, slide:.068,lp:bar<6 ? 1800 : 4700,end:1200});
        if (!call && bar>=5) {
          note(b.room, 'round', t+.009, n+12.05, len*.86, .036, .2, {a:.024, h:.64});
          note(b.room, 'glass', t, n+12, .074, .047, -.14, {from:3, to:-.06});
        }
      }
      if (finale && !call && bar>=6) {
        const lower = pipes.findLast(k => k <= n-3);
        note(b.room, club ? 'reed' : 'brass', t+.013, lower, len, .076, .42,
          {a:.022, h:.68, s:.8, lp:3000, end:1200});
      }
    }
    if (round > 1 && bar>=2 && p % 2 === 1) {
      const finger = answer[bar % 4][cell];
      if (finger !== '.') note(b.dub, club ? 'reed' : 'glass', t, pipes[finger]+12, dt*2.4,
        .083, .53, {h:.49, from:.7, slide:.11, lp:3200, end:1230});
    }
    if (!bridge && bar>=2 && (bar>=4 ? beat || finale : beat===2)) {
      const k = spiral[bar % 2 ? 15-p : p];
      note(b.dub, 'glass', t, pipes[k]+12, dt*1.68, .047, .69*Math.sin(step*.8),
        {h:.29, lp:1100 + 4400*lift, q:1.25, end:690});
    }

    // Low health: a stuck reed snaps back down a semitone and the drum
    // gets impatient. In the decider, gate more and more of the final beat.
    if (low) {
      if (beat === 1 || beat === 3) {
        const up = beat === 1;
        note(b.dry, 'reed', t, pipes[2] + (up ? 1 : 0) + (p%8 < 4 ? 12 : 0),
          dt*(up ? 1.35 : .81), up ? .116 : .094, up ? -.39 : .39,
          {h:.56, lp:3700, end:820, q:1.4});
      }
      if (round > 1 && p === 11) kick(b, t, .47);
      if (finale && p >= 12) {
        note(b.dub, 'reed', t, pipes[4]+12, dt*.85, .071, (p-13.5)*.48, {h:.42});
        if (p > 12) return;
      }
    }
    if (bridge) {
      if (beat === 2) hat(b, t, false, .05);
      return;
    }

    // The kick owns beat one, the bass takes the offbeat. Add octave
    // pickups, then let the bass roll continuously around the kick.
    if (low) {
      if (beat) {
        const offset = rolls[round-1][(p >> 2)*3 + beat-1];
        note(b.dry, beat === 2 ? 'wire' : 'sub', t, bass + offset, dt*.97,
          beat === 2 ? .179 : .216, 0, {h:.58, s:.74, lp:1450+2900*lift, end:300,
            q:2.4, from:beat === 3 ? 5 : 0, slide:.22});
      }
    } else if (beat === 2 || (round > 1 && p % 8 === 7) || (finale && beat === 1)) {
      const main = beat === 2;
      note(b.dry, 'sub', t, main ? bass : bass + (beat === 1 ? 7 : 12),
        dt*(main ? 2.15 : 1.09), main ? .253 : .156, 0,
        {h:.51, s:.66, lp:700 + round*350, end:175, q:1.25});
    }
    if (!beat) kick(b, t, 1.04);
    if (beat === 2) hat(b, t, bar>=2, bar>=2 ? .111 : .083);
    if (bar && (p === 4 || p === 12)) {
      snare(b, t, .71);
      for (let j = 0; j < 3; j++)
        noise(b.room, t+j*.013, .092, .124, (j-1)*.37, 2700, 1400, .69, .002, .18);
    }
    if ((row === 7 || (finale && row === 3)) && [8,10,11,12].includes(p))
      tom(b, t, 60-(p-8)*3, (p-10)*.31, .158);
    if (build && p%2 && p > 14-(bar-19)*4) snare(b, t, .44);
  });
})();
