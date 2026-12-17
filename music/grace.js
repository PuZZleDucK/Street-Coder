// Full Steam Ahead • Compiler Quay. D Dorian; borrow B♭ and A7 as the sea rises.
(() => {
  'use strict';
  // Bass, then four close-voiced horns. Hold common tones across changes.
  const fleet = {
    d: [38, 50, 57, 62, 65], F: [41, 53, 57, 60, 65],
    G: [43, 55, 59, 62, 67], C: [36, 52, 55, 60, 64],
    B: [34, 53, 58, 62, 65], g: [43, 55, 58, 62, 67],
    e: [40, 52, 55, 59, 64], A: [33, 52, 57, 61, 67]
  };
  const route = 'dFGCdGdA' + 'dFCGBCGA' + 'dFeGBFgA' + 'dFGCBCAA';
  const semaphore = {at:[0,6,10,12,16], gate:[4,3,1.5,3,5]};
  // Eighth notes. B = B♭, # = C♯. Leave the quay to the drum corps;
  // the first full brass fanfare comes after the ship answers.
  const key = {d:62, e:64, f:65, g:67, a:69, B:70, b:71, c:72, '#':73, D:74, E:76, F:77, G:79};
  const fanfare = [
    '........ ........ ........ ........ ........ ........ ........ ........',
    'a-.da-D- F--.c-aD E--Dce-g b---.agD F--D-BaB c--EG-ED b--ga-bD #----.ea',
    'd----.fa ....f-ed e--g--be g---.gaD B---a-fD c--af-ed g--DB-gf e---.ea#',
    '........ ...ac-DF G--Db-ag E---g-ac F--DB-fB E--Dc-ge a--#E-D# a----...'
  ].join(' ').split(' ');
  // Sixteenths: root / fifth / octave, with room for snare strokes.
  const engines = ['0...7.o.0..7o...', '0..7o.0.07.0o.7.', '0.07o.0.07.0o.7o'];
  const flankSpeed = ['0.o.0.70.o0.7.o.', '0.070.o.0.7o0.7.', '0o0.70.o07o.070.'];
  const reply = ['..12.3..', '4.32.1..', '.2.3.4.3', '21..3.21'];

  music.arrange('grace', ({b, dt, round, low}, step, t, synth) => {
    const {note, noise, kick, snare, tom, hat, hz, motif} = synth;
    const bar = (step >> 4) % 32, p = step % 16, cell = p >> 1;
    const chord = fleet[route[bar]], root = chord[0];
    const mist = bar >= 16 && bar < 20, flag = bar % 8 === 0;
    const broadside = bar % 8 === 7 || (round === 3 && bar % 4 === 3);

    // The bow rises, then spray breaks across the stereo field. In the
    // bridge the engine falls away; the distant foghorn carries the call.
    if (!p) {
      for (let i = 1; i <= 4; i++) {
        const side = i % 2 ? -.64 : .64;
        note(b.room, 'mist', t, chord[i] + side * .08, 20 * dt, mist ? .046 : .032, side,
          {a: .44, h: .62, s: .74});
      }
      if (!(bar % 2)) noise(b.room, t, 31*dt, .082, -.52, 180, 2700, 1, 16*dt, .12);
      else noise(b.room, t, 18*dt, .061, .62, 2900, 290, 1, 2*dt, .18);
      if (flag && bar) {
        note(b.room, 'brass', t, 50, 13*dt, .078, -.28, {a:.11, h:.59, from:-1, lp:740, end:340});
        noise(b.room, t, 10*dt, .105, .12, 8100, 3400, .72, .014);
      }
    }
    if (p === 5 && (mist || !(bar % 2))) {
      const echo = chord[2] + 24;
      note(b.dub, 'sine', t, echo, 10*dt, .067, .73, {from:3, slide:.012});
      note(b.room, 'sine', t+1.5*dt, echo-.09, 6*dt, .033, -.72);
    }

    // A passing hull sounds two low chords across the marching snares.
    // First a pair of short blasts, then a longer answer from starboard.
    if (bar>=2 && bar<6 && (bar%2 ? p===6 : p===2 || p===8)) {
      const gate=bar%2 ? 8 : 3;
      for (const n of [chord[1],chord[2]])
        note(b.room,'brass',t,n,gate*dt,.073,bar%2 ? .38 : -.38,
          {a:.06,h:.55,from:-.6,lp:bar<4 ? 710 : 1300,end:420});
    }
    // Signal across the water: the low horn asks, sonar takes the last
    // three notes. The brass section only quotes all five together at sea.
    if (bar===6 || bar===7) {
      const offset=(bar-6)*16+p, signal=motif(offset,62,semaphore);
      if (signal) {
        const [n,gate]=signal;
        if (offset<10) note(b.room,'brass',t,n,dt*gate,.092,-.31,{a:.043,h:.63,lp:1480,end:690});
        else note(b.dub,'sine',t,n+12,dt*(gate+1.5),.084,.49,{a:.011,h:.38,from:1,slide:.04});
      }
    }
    // Salute, reply and final massed brass. The lower horn follows the
    // nearest chord tone at least a minor third beneath the melody.
    const call = bar>=24 && motif(step % 128, 74), line = fanfare[bar];
    if (!(p % 2) && (call || key[line[cell]])) {
      const n = call ? call[0] : key[line[cell]];
      let eighths = 1;
      while (line[cell + eighths] === '-') eighths++;
      const len = (call ? call[1] : eighths * 2) * dt;
      const lip = {a:.022, h:.78, s:.72, from:len>.5 ? -1.65 : -.4, slide:.072, lp:3900, end:1650};
      note(b.dub, 'brass', t, n, len, call || bar===8 ? .096 : .128, -.14, lip);
      note(b.room, mist ? 'mist' : 'round', t+.011, n+.08, len, .047, .29, lip);
      if (round === 3 && !call) {
        const lower = chord.findLast(x => x <= n - 3);
        note(b.room, 'brass', t+.008, lower-.04, len, .092, .36, lip);
      }
    }
    if (round > 1 && bar>=3 && !(p % 2)) {
      const part = reply[bar % 4][cell];
      if (part !== '.') note(b.dub, 'reed', t, chord[part], dt*2.5, .084, -.51,
        {a:.014, h:.46, from:.6, lp:2400, end:630});
    }

    // Wet, rippling tops above the propellers. Low-health versions introduce
    // a two-stroke distress pulse, a chromatic pickup, then a spinning rotor.
    if ((bar>=2 && p % 4 === 2) || (bar >= 24 && p % 4 === 0)) {
      const n = chord[[1,3,4,2,1,2,3,4][cell]] + 12;
      note(b.dub, 'glass', t, n, 4*dt, .047, .69*Math.sin(step*.42),
        {h:.14, lp:1600+1150*Math.sin(step*.043), end:730, q:1.4});
    }
    if (low) {
      const tick = p % 8;
      if (tick === 1 || tick === 3) {
        note(b.dry, 'brass', t, chord[2] + (tick === 1 ? 7 : 12), dt*(tick === 1 ? 1 : 1.65), .132,
          -.16, {a:.01, h:.54, from:-1, lp:3500, end:970});
        note(b.dub, 'glass', t, chord[3]+(tick === 1 ? 13 : 12), 1.65*dt, .061, tick === 1 ? -.5 : .5,
          {a:.012,h:.36,lp:2400,end:1300});
      }
      if (round >= 2 && p === 15)
        note(b.dry, 'sub', t, fleet[route[(bar+1)%32]][0]-1, dt, .162, 0, {h:.61, lp:820, end:320});
      if (round === 3 && p % 2) {
        note(b.room, 'wire', t, chord[1+cell%4], 1.15*dt, .061, .5*Math.sin(step*.8),
          {lp:1900, end:410, q:1.6, h:.3});
      }
    }
    const engine = (low ? flankSpeed : engines)[round-1][p];
    if (!low && (mist || bar===0)) {
      if (!p) note(b.dry,'sub',t,root,17*dt,.128,0,{a:.17,h:.52,lp:410,end:185});
    } else if (engine !== '.' && !(broadside && p >= 12) && !(low && p === 15)) {
      const n = root + (engine === 'o' ? 12 : +engine);
      note(b.dry, 'sub', t, n, dt*(low ? 1.22 : round === 1 ? 3.5 : 1.95), p%4 ? .172 : .226, 0,
        {h:.46, s:.66, lp:570+round*360, q:1.1, end:hz(n)*2});
    }

    // March in half time. A pair of grace strokes before the snare, rolling
    // into a descending run of deck toms from starboard to port.
    if (broadside && p >= 9) {
      if (p !== 11 && (p !== 13 || round === 3)) tom(b, t, 61-(p-9)*4, .78-(p-9)*.26, .214);
      if (p === 10) noise(b.room, t, 7*dt, .16, 0, 490, 8800, .8, 6*dt);
    } else {
      // Double the march with a rolling side drum. Keep the accents even
      // in the fog, then clear the deck for the existing broadside fill.
      if (low) {
        if (p%8===0 || p%8===6 || round>1 && p%8===5) kick(b,t,p%4 ? .74 : 1);
        if (p%4===2) snare(b,t,.65);
        if (p%4===3) snare(b,t,.39);
        if (p%8===7) snare(b,t+dt*.48,.52);
      } else if (!mist && (!p || p===6 || p===8 || (p===14 && round>1))) kick(b,t,p%4 ? .68 : 1);
      if (p===4 || p===12) snare(b,t,mist ? .46 : .99);
      if (p===3 || p===11 || (p===7 && round===3)) {
        noise(b.dry,t+dt*.38,.075,.144,-.32,4600,2100,.57);
        noise(b.dry,t+dt*.78,.064,.172,.32,4200,2300,.57);
      }
      if (!mist && bar>=2 && p%2===0) hat(b,t,p===14,p%4 ? .085 : .056);
      if (round===3 && (p===2 || p===10)) tom(b,t,p===2 ? 50 : 45,p===2 ? -.48 : .48,.143);
    }
  });
})();
