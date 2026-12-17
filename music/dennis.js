// Midnight at Bell Labs • E minor / Dorian, 124 BPM. A call across a wet city.
(() => {
  'use strict';
  // Bass and the four fingers of the electric piano. Keep two or three voices
  // still as the neon changes colour. The bridge climbs out through C and D.
  const changes = [
    [40,55,59,62,66], // Em9
    [33,55,59,61,66], // A13
    [38,54,57,61,64], // Dmaj9
    [35,57,60,63,67], // B7(b9,b13)
    [36,55,59,62,64], // Cmaj9
    [42,57,60,64,66], // F#m7b5
    [38,54,59,64,69], // D6/9
    [35,54,57,61,62]  // Bm9
  ];
  const form = [0,1,2,3,0,4,5,3, 0,1,2,3,0,4,5,3,
                4,6,0,7,4,1,5,3, 0,1,2,3,0,4,5,3];
  // Sixteenth, pitch, gate. Leave space at the beginning of each verse.
  const offHook = {at:[3,7,11,14,19], gate:[2.7,2,1.7,2.8,4]};
  const line = [
    [], [[7,73,2],[10,76,3],[14,73,1]],
    [[0,78,4],[6,76,1],[7,73,2],[10,69,4]],
    [[2,67,2],[5,69,2],[8,72,2],[10,71,3],[14,75,2]],
    [[0,76,4],[6,71,2],[9,74,2],[12,76,1],[14,79,2]],
    [[0,76,7],[9,74,1],[10,71,3],[14,67,1]],
    [[0,69,4],[6,72,2],[10,76,2],[13,72,2]],
    [[0,71,5],[7,69,2],[10,63,2]]
  ];
  const solo = [
    [], [[8,69,1],[9,71,1],[10,73,2],[13,76,2]],
    [[0,78,3],[4,81,2],[7,78,2],[10,76,2],[13,73,2]],
    [[0,72,3],[5,71,1],[7,69,2],[10,67,1],[11,66,1],[12,63,3]],
    [[0,64,6],[7,67,2],[10,69,1],[11,70,1],[12,71,3]],
    [[0,74,3],[4,71,2],[7,67,2],[10,64,5]],
    [[0,66,2],[3,69,2],[6,72,3],[10,76,2],[13,78,2]],
    [[0,79,4],[5,78,2],[8,75,5]]
  ];
  const bridge = [
    [[2,64,6],[11,67,2],[14,71,4]], [[8,69,2],[11,66,3]], [[0,64,9],[12,67,2],[14,69,1]],
    [[0,71,6],[9,73,2],[12,74,3]],
    [[0,76,8],[10,74,2],[12,71,2],[14,67,2]],
    [[0,71,5],[7,73,2],[10,76,5]], line[6], line[7]
  ];
  // Octave pop, fifth, ghost note and chromatic pickup relative to the bass.
  const grooves = [
    {0:0, 3:12, 6:0, 9:7, 11:12, 14:0},
    {0:0, 2:0, 3:12, 6:7, 7:10, 9:12, 11:0, 14:7, 15:-1},
    {0:0, 2:12, 3:10, 5:7, 6:0, 8:0, 9:12, 11:7, 13:12, 14:0, 15:-1}
  ];
  const bassDrum = [[0,6,9], [0,3,6,11,14], [0,3,6,8,11,14]];
  // Redial: cut the long slap into pairs. Leave a hole after the snare
  // for the busy signal, and bring the pickup a sixteenth before the bar.
  const redial = [
    {0:0, 1:12, 3:0, 6:0, 7:12, 9:7, 11:0, 14:12, 15:-1},
    {0:0, 1:12, 3:7, 5:10, 6:12, 7:0, 9:0, 10:12, 13:7, 15:-1},
    {0:0, 1:12, 3:0, 4:12, 6:7, 7:10, 9:0, 10:12, 11:7, 13:0, 14:12, 15:-1}
  ];
  const taps = [[0,3,6,7,11,14], [0,3,5,6,9,13,15], [0,1,3,6,9,10,13,15]];
  // Mostly parallel thirds. Open out the voicing over Em and the altered B.
  function harmony(n, chord) {
    const down = [3,4,3,4,4,4,4,3,4,3,3,4][n%12];
    if (n%12===4) return n-[5,3,3,4,4,4,5,4][chord];
    if (chord===3 && n%12===7) return n-4;
    if (chord===3 && n%12===6) return n-3;
    return n-down;
  }

  music.arrange('dennis', ({b,dt,round,low},step,t,{motif,note,noise,hz,kick,hat,snare,tom}) => {
    const bar = (step >> 4) % 32, row = bar % 8, p = step % 16;
    const part = bar >> 3, chord = form[bar], [root,...keys] = changes[chord];
    const into = changes[form[(bar+1)%32]][0];
    const answer = round>=2, final = round===3, half = bar>=16 && bar<20;
    const swing = t + (p%2 ? dt*.135 : 0);
    const jump = row===7 && p>=12 && !(part%2);
    const fill = row===7 && p>=10 && part%2;

    // A wet band of static passing through the stereo field, and slow, wide
    // strings behind the dry keys. The middle eight brings the strings forward.
    if (!p) {
      if (!(bar%2)) {
        noise(b.room,t,dt*35,.066,-.59,1300,6900,1.3,dt*9,.52);
        noise(b.room,t+dt*5,dt*29,.045,.63,8800,730,.8,dt*5,.52);
      }
      if (bar >= 3) keys.forEach((n,i) => {
        const side = i%2 ? .68 : -.68;
        note(b.room,'mist',t,n+side*.08,dt*19,half ? .043 : .026,side,
          {a:dt*3,h:.58,s:.83,lp:740,end:3100});
      });
    }
    if (jump) {
      // The band drops out as the exchange hunts for a free line.
      if (p===13 || p===15) note(b.dub,'glass',swing,75,dt,.084,p===13 ? -.7 : .7,{from:7});
      return;
    }

    // Side-stick and relay contacts. The two sine pitches suggest a keypress
    // but are chosen from each chord, so the exchange is part of the harmony.
    if ([2,7,10,15].includes(p)) {
      const side = p%2 ? -.52 : .55;
      noise(b.dry,swing,.046,.137,side,6600,950,2.2,.001);
      note(b.dry,'triangle',swing,84,.037,.068,side,{from:11,to:-10,a:.001});
    }
    if (bar && (p===3 || p===6 && !(row%2) || p===14 && row%2)) {
      const side = p===3 ? .62 : -.6;
      for (const n of [keys[0]+24,keys[p===6 ? 2 : 3]+24])
        note(b.dub,'sine',swing,n,dt*.88,.031,side,{h:.52,from:-.65,slide:.09});
    }
    if (fill) {
      if (p===10 || p===12 || p===15 || final)
        tom(b,swing,61-3*(p-10),.72-(p-10)*.29,.17);
    } else {
      const feet = low ? taps[round-1] : half ? [0,10] : bassDrum[round-1];
      if (feet.includes(p)) kick(b,swing,p%4 ? .73 : 1);
      if (half ? p===8 : (bar && p===4) || p===12) {
        snare(b,t+.008,.83);
        for (let i=0;i<3;i++) noise(b.room,t+.009+i*.013,.072,.11,i*.3-.3,1900,1200,1.8);
      }
      if (final && (p===7 || p===13)) snare(b,swing,.26);
    }
    if (bar && (!(p%2) || final || low && p%4===3))
      hat(b,swing,p===14 || p===6 && row%2,p%2 ? .042 : p%4 ? .124 : .068);

    // Thumbing a short, round fundamental under a resonant octave slap.
    let delta = (low ? redial : grooves)[round-1][p];
    if (delta!==undefined && (low || !half || [0,6,11,14,15].includes(p))) {
      if (delta===7 && chord===5) delta=6;
      if (delta===10 && [2,4].includes(chord)) delta=11;
      const n = p===15 ? into-1 : root+delta;
      const pop = delta===12, long = !p || !answer && p===6;
      const len = dt*(low ? (pop ? .72 : .99) : long ? 2.9 : pop ? .93 : 1.33);
      note(b.dry,'sub',swing,n,len,pop ? .129 : .196,0,
        {from:long ? -1.8 : .16,slide:.17,h:.53,s:.78,lp:540,end:hz(n)*2.1});
      note(b.dry,'wire',swing,n+12,len*.88,pop ? .087 : .102,.06,
        {from:pop ? 5 : -.4,slide:.09,h:.37,lp:(pop ? 3400 : 980)+round*310,end:hz(n)*2.8,q:2.05});
    }

    // One bar of bass and contacts alone. A two-note pickup rings out
    // above the slap, then the piano starts answering it in full chords.
    if (bar===1 && (p===7 || p===11)) {
      note(b.dub,'round',swing,p===7 ? 59 : 61,dt*3,.106,.2,{h:.52,from:-.42});
    }
    // Lazily spread electric piano; glass tine over soft body. A second,
    // clipped offbeat stab answers the first on alternate bars.
    if (bar>=2 && (p===1 || p===(row%2 ? 9 : 11) || final && p===6)) {
      const long = p===1;
      keys.forEach((n,i)=>{
        const at=swing+.006*i, side=.49-i*.27;
        note(b.room,'round',at,n,dt*(low ? 1.5 : long ? 7 : 2.3),long ? .061 : .047,side,{h:.39,s:.53});
        note(b.dub,'glass',at,n+12,dt*1.38,.023,side,{lp:3800,end:590});
      });
    }

    // Smuggle the call into the electric piano between the downbeats.
    // The wire doesn't sing the straight version until the last verse.
    if (part===1) {
      const key = motif(step%128,64,offHook);
      if (key) {
        const [n,gate] = key;
        note(b.room,'round',swing,n,dt*gate,.112,-.26,{h:.62,from:-.25});
        note(b.dub,'glass',swing+.007,n+12,dt*1.16,.038,.27,{lp:2300,end:500});
      }
    }
    const call = part===3 && motif(step%128,76);
    const tune = part===2 ? bridge : part===1 || part===3 && row>=4 ? solo : line;
    const event = tune[row].find(e=>e[0]===p);
    if (bar>=4 && (call || event)) {
      const [n,len] = call || event.slice(1);
      const held = len>=4, dur=dt*(len+.32);
      const opt = {a:.012,h:.71,s:.72,from:held ? -1.35 : -.28,slide:.09,
        tail:.74,to:held ? -1.55 : -.14,lp:held ? 3700 : 4600,end:held ? 1050 : 2100,q:.69};
      note(b.dub,'wire',swing,n,dur,call || bar<6 ? .09 : .125,-.1,opt);
      note(b.room,'round',swing+.011,n+.07,dur,call ? .037 : .059,.21,opt);
      if (final && !call) note(b.room,'reed',swing+.017,harmony(n,chord),dur,.076,.42,opt);
    }
    // Slippery reply under the long notes; a blues inflection in the third.
    if (answer && bar>=2 && [2,5,7].includes(p)) {
      const n = p===2 ? keys[0] : p===5 ? keys[1] : keys[3];
      note(b.dub,'reed',swing,n,dt*(p===7 ? 2.6 : 1.65),.076,-.45,
        {from:p===5 ? -1.3 : -.24,slide:.28,h:.53,lp:3900,end:920,q:1.35});
    }
    // Off-hook: the three-note gated chase interrupts the four-beat grid.
    // A return call starts failing in II; in III the contacts chatter shut.
    if (low) {
      const tick=p%3;
      if (tick!==1 || final) {
        const n = root+24+(tick===0 ? 0 : tick===2 ? -1 : 7);
        note(b.room,'reed',swing,n,dt*.97,tick===0 ? .112 : .073,tick===0 ? -.36 : .43,
          {h:.61,lp:tick===0 ? 3300 : 1800,end:620,q:1.4,from:tick===0 ? 2 : 0,slide:.17});
      }
      // A nervy two-pitch busy signal punctures the spaces between statements.
      if (p===2 || p===10 || final && p===6)
        for (const n of [keys[1],keys[2]])
          note(b.room,'glass',swing,n+12,dt*2.4,.092,p===10 ? -.52 : .52,{h:.68,to:-.45,tail:.35});
      if (answer && (p===1 || p===9 || final && p%4===2)) {
        note(b.dub,'sine',swing,keys[3]+12,dt*.85,.058,p<8 ? .54 : -.54,{h:.48,to:-3,tail:.44});
        if (final) noise(b.dry,swing+dt*.48,.048,.121,-.41,870,4650,1.8);
      }
    }
  });
})();
