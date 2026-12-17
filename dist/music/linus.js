// Helsinki Hardcore • Polar Kernel • F♯ minor, 152 BPM
(() => {
  'use strict';
  // Bass, third, fifth. The C♯ dominant borrows E♯ to pull us back to F♯.
  const triad = {
    f:[42,45,49], b:[35,38,42], D:[38,42,45],
    E:[40,44,47], A:[33,37,40], C:[37,41,44]
  };
  const changes = 'ffDEfAbC' + 'fADEbDCC' + 'DAEfDAbC' + 'DEfADbCC' + 'fADEfbDC';
  // Eighth-note tracker rows. Lowercase b is the highest note (C♯6);
  // # is E♯5. Start on the low strings; save the singing call for the reprise.
  const gallop = {at:[0,3,6,8,11], gate:[1.8,1,1.4,1.8,2.5]};
  const notes = [66,68,69,71,73,74,76,78,80,81,83,85];
  const tune = [
    '........ ........ ........ ........ ........ ........ ........ ......#4',
    '4-447-89 9-7.4689 975-7-59 a-86.346 7--53-57 9-75.235 4--54-31 #---.4#8',
    '9-----87 6---42-- 3----346 7---.024 5--79--- 8-646--- 7-535-78 8---.4#8',
    '97527525 a8638636 b9749747 9-684-26 57975975 357a7531 4-#848#4 8---....',
    '........ ...24689 975-7-59 a-86.346 b--97-42 3-537-a9 975-7-54 #---.1#8'
  ].join(' ').split(' ');
  const strokes = ['X.xx..x.X.xx..x.', 'X.xxX.x.X.xxX.xx', 'X.xxX.xxX.xxX.xx'];
  const panic = ['Xx.Xx.X.Xx.Xx.X.', 'XxxX..XxXx.XxxX.', 'XxxXx.XxXxxX..Xx'];
  const response = ['.120..12', '2.10.21.', '.01.21.0', '2..1.020'];

  music.arrange('linus', ({b, dt, round, low}, step, t, synth) => {
    const {motif, note, noise, kick, snare, hat, tom} = synth;
    const bar = (step >> 4) % 40, p = step % 16, i = p >> 1;
    const section = bar >> 3, row = bar % 8, beat = p % 4;
    const chord = changes[bar], tones = triad[chord], root = tones[0];
    const ice = section === 2 && row < 4, solo = section === 3;
    const fork = round === 3, reply = round > 1;
    // Leave the lead clear when both feet and both hands play double time.
    const backing = reply ? .82 : low ? .89 : 1;
    const fill = (row === 7 || fork && row === 3) && p >= 10;
    const cut = bar === 31 && p >= 8; // a breath before the reprise

    // Two slowly diverging curtains of light above the ice. Drop the band
    // into half time on the relative-major bridge so the wind comes through.
    if (!p) {
      if (bar>=2) tones.forEach((n,j) => {
        const pitch = n + (n < 40 ? 36 : 24), side = j === 1 ? .84 : -.62;
        const fade = {a:dt*5, h:.53, s:.8, to:.17};
        note(b.room,'mist',t,pitch-.09,dt*20,ice ? .044 : .026,side,fade);
        note(b.room,'mist',t+.012,pitch+.08,dt*19,ice ? .038 : .018,-side,
          {a:dt*6,h:.56,to:-.14});
      });
      if (!(row%2)) noise(b.room,t,dt*33,ice ? .108 : .057,-.6,280,3800,2.4,dt*18,.16);
      if (bar && !row) noise(b.room,t,dt*14,.145,.45,11000,4600,.6,.005,.1);
      if (row===7) noise(b.dub,t,dt*16,.15,.56,390,9600,1.45,dt*14);
    }

    // A two-bar open-string figure answers the chugs. The second time
    // round, brighten it an octave. Bar seven folds the five notes into
    // the picking hand; answer with the opening figure, not another call.
    if ((bar>=2 && bar<6 || bar===7) && (p===1 || p===5 || p===7 || p===12 && bar!==7)) {
      const fret = p===1 ? 1 : p===7 ? 0 : 2;
      note(b.room,'wire',t,tones[fret]+(bar>=4 ? 24 : 12),dt*(p===12 ? 3.6 : 1.53),
        .095,-.27,{from:p===12 ? -2 : -.4,slide:.14,h:.49,lp:2600,end:650});
    }
    if (bar===6) {
      const riff = motif(p,54,gallop);
      if (riff) note(b.room,'wire',t,riff[0],dt*riff[1],.125,-.33,
        {a:.004,h:.55,lp:1450,end:420,q:1.08});
    }
    // Each long note scoops up from under the fret. The last round forks
    // the melody to the far side of the cabinet a diatonic third below.
    const call = section===4 && motif(row*16+p,78);
    const line = tune[bar], ch = line[i];
    if (!(p%2) && (call || (ch!=='.' && ch!=='-'))) {
      let count = 1;
      while (line[i+count]==='-') count++;
      const n = call ? call[0] : ch==='#' ? 77 : notes[parseInt(ch,16)];
      const len = call ? call[1] : count*2, held = len>=4;
      const bend = {from:held ? -2.2 : -.5,slide:.087,h:.76,s:.76,a:.009,
        tail:.81,to:held ? -1.07 : -.12,lp:ice ? 2850 : 5400,end:1800};
      note(b.dub,ice ? 'glass' : 'wire',t,n,dt*len,call || bar<9 ? .103 : .144,-.16,bend);
      note(b.room,'round',t+.008,n+.09,dt*len,call ? .036 : .066,.22,bend);
      if (fork && !call && bar>=8) {
        const degree = n===77 ? 6 : notes.indexOf(n);
        const third = degree<2 ? 62+2*degree : notes[degree-2];
        note(b.room,'reed',t+.006,third-.05,dt*len,.094,.47,bend);
      }
    }
    if (cut) {
      if (p===14 || p===15) tom(b,t,p===14 ? 50 : 43,p===14 ? -.65 : .65);
      return;
    }

    // A bright, clipped counterline snakes upward against the falling call.
    if (reply && bar>=4 && !(p%2)) {
      const part = response[row%4][i];
      if (part!=='.') note(b.dub,'reed',t,tones[part]+24,dt*2.45,.087,-.56,
        {a:.007,h:.58,from:1.2,slide:.09,lp:3800,end:1050,q:1.4});
    }
    // Tracker-style 0xy chord: give a single pulse voice the three notes
    // in succession inside one eighth, racing across the panorama.
    if (bar && (p===14 || bar>=2 && (p===6 || (solo || ice || fork) && p%4===2))) {
      const side = p<8 ? .69 : -.69;
      const order = (row+p/4) % 2 < 1 ? [0,1,2] : [2,1,0];
      order.forEach((idx,j) => note(b.room,ice ? 'glass' : 'square',t+dt*j*2/3,
        tones[idx]+36,dt*.73,ice ? .054 : .035,side*(1-.22*j),
        {a:.002,h:.5,lp:4500,end:1650,from:j ? 0 : 2}));
    }

    // Kernel panic: a 3+3+2 off-grid jab, semitone neighbour and a
    // splintered octave in the decider. The clock never changes speed.
    if (low) {
      const k = p%8;
      if (k===1 || k===4 || k===7) {
        const n = root+24+(k===1 ? 1 : 0);
        note(b.dry,'brass',t,n,dt*1.42,.117,.31,{from:4,slide:.08,h:.57,lp:3200,end:610,q:1.7});
        note(b.dub,'glass',t,n+12,dt*1.81,.059,-.47,{h:.26,to:-1,tail:.52});
      } else if ((reply && k===6) || (fork && p%2)) {
        note(b.room,'wire',t,root+(p%3 ? 19 : 24),dt,.092,k<4 ? .66 : -.66,
          {from:7,slide:.11,h:.31,lp:2700,end:400});
      }
    }

    // Palm-muted oscillator pairs: a fifth apart, split across the stage.
    // The downstroke rings, the upstroke snaps shut. Pick noise is separate
    // from the bass, which breaks free into octave leaps in rounds II/III.
    const stroke = low ? panic[round-1][p] : ice ? (!p ? 'X' : '.') : strokes[round-1][p];
    if (stroke!=='.' && !fill) {
      // In panic lock both hands to the 3+3+2. Shift the middle fifth
      // up one fret, then choke it hard before the resolution.
      const strong = stroke==='X', open = !low && !p && (ice || !(row%2));
      const fret = low && p%8>=3 && p%8<6 ? root+1 : root;
      const gate = ice ? 13 : open ? 2.3 : strong ? 1.72 : .99;
      const length = dt*(low ? (strong ? 1.05 : .66) : gate);
      const pick = {a:.003,h:open ? .76 : .52,s:.7,from:strong ? .65 : .18,slide:.06,
        lp:strong ? 4100 : 2700,end:open ? 1460 : 380,q:1.22};
      note(b.dry,'sawtooth',t,fret+11.95,length,backing*(strong ? .11 : .08),-.57,pick);
      note(b.room,'wire',t+.004,fret+19.05,length,backing*(strong ? .119 : .092),.57,pick);
      noise(b.dry,t,.033,.08,beat===3 ? .38 : -.34,6200,880);
      const next = triad[changes[(bar+1)%40]][0];
      const bass = low ? fret : reply && p===15 ? next-1 : reply && beat===3 ? root+12 :
        fork && p===6 ? root+7 : root;
      note(b.dry,'sub',t,bass,length*1.13,backing*(strong ? .215 : .161),0,
        {a:.002,h:.62,s:.72,lp:1150,end:270,q:1.1});
    }

    // Staggered feet, lighter second beater; fills peel away left to right.
    if (fill) {
      if (p!==11 || fork) tom(b,t,61-(p-10)*4,.29*(p-10)-.72,.19);
    } else {
      const down = !p || !ice && (p===8 || p===6 || p===14 || reply && beat===2);
      const up = !ice && beat===3 && (p===3 || p===11 || reply);
      const backbeat = ice ? p===8 : p===4 || p===12;
      if (low ? stroke==='X' : down) kick(b,t,backing*(low || !beat ? .94 : .68));
      if (low ? stroke==='x' : up) {
        note(b.dry,'sine',t,34,.147,.29*backing,0,{from:25,slide:.22,to:-4,a:.002,h:.34,s:.43});
        noise(b.dry,t,.032,.118,.05,6100,730);
      }
      if (low ? beat===2 : backbeat) {
        snare(b,t,low ? .78 : .96);
        noise(b.room,t+.006,.104,.138,-.26,6900,2600,.78,.003,.47);
      }
      if (!(p%2)) hat(b,t,p===6 || p===14,beat ? .096 : .059);
    }
  });
})();
