/* Street Coder — field service. All gameplay uses the same logical coordinates
 * as the fight canvas. The timer waits for the first swat or first rotation.
 */
(() => {
  'use strict';
  const mint = '#60ffbe', lavender = '#ae9bff', deep = '#130c34', orange = '#ff8029';
  const lanes = [326, 640, 954], pitch = 146;
  let server, hero, remaining, duration, elapsed, points, count, goal, running, over;
  const maxHP = 5, cleanPrize = 1000, goldAt = .7, goldPrize = 100;
  let effects, streak, bugs, spawnIn, spawns, cursor, locks, misses, hp, fault, flash, tally;
  const linkWindow = 6;
  let circuit, lit, solving, serial, linkUntil;
  function init(type, heroIndex) {
    server = !!type;
    hero = heroIndex;
    duration = remaining = server ? 24 : 22;
    goal = server ? 2 : 18;
    over = running = false;
    count = points = elapsed = streak = solving = tally = flash = 0;
    effects = [];
    if (server) {
      serial = 0;
      makeCircuit();
    } else {
      hp = maxHP;
      fault = '';
      cursor = 1;
      locks = [0, 0, 0];
      misses = [];
      bugs = [insect(false, .19), insect(false, .55), insect(true, .38)];
      spawnIn = 1.07;
      spawns = 1;
    }
  }
  const cleared = () => count >= goal && (server || hp > 0);
  function settle() {
    over = true;
    if (server) {
      finishBonus(points, cleared());
      return;
    }
    // Hold the report long enough to read, even if the last hit was a crash.
    if (!hp) points = 0;
    else if (cleared() && hp === maxHP) points += cleanPrize;
    tally = 2;
    sfx(cleared() ? hp === maxHP ? 'secret' : 'select' : 'heavy');
  }
  function key(k) {
    if (over) return;
    if (server) {
      if (solving) return;
      if (['up','down','left','right'].includes(k)) {
        const dir = k === 'right' || k === 'down' ? 1 : -1;
        const vertical = k === 'up' || k === 'down';
        const x = cursor % 3, y = Math.floor(cursor / 3);
        for (let i = 1; i <= 2; i++) {
          const next = vertical ? ((y + dir * i + 3) % 3) * 3 + x : y * 3 + (x + dir * i + 3) % 3;
          if (circuit[next]) { cursor = next; sfx('cursor', 0, cursor); break; }
        }
      }
      if (k === 'j' || k === 'k' || k === 'go') rotate(cursor, k === 'k' ? -1 : 1);
    } else {
      if (k === 'left' || k === 'right') {
        cursor = (cursor + (k === 'right' ? 1 : 2)) % 3;
        sfx('cursor', cursor - 1, cursor);
      }
      const lane = ['j','k','l'].indexOf(k);
      if (lane >= 0 || k === 'go') swat(lane < 0 ? cursor : lane);
    }
  }
  function tick(dt) {
    if (over) {
      if (tally > 0 && (tally -= dt) <= 0) finishBonus(points, cleared());
      return;
    }
    for (const e of effects) e.age += dt;
    effects = effects.filter(e => e.age < e.life);
    if (!running) return;
    const before = Math.ceil(remaining);
    elapsed += dt;
    remaining = Math.max(0, duration - elapsed);
    if (!remaining) {
      settle();
      return;
    }
    if (remaining <= 5 && Math.ceil(remaining) !== before) sfx('tick');
    if (server) {
      for (const tile of circuit) if (tile) tile.spin *= Math.exp(-dt * 26);
      if (solving && (solving -= dt) <= 0) makeCircuit();
    } else {
      flash = Math.max(0, flash - dt);
      for (let i = 0; i < 3; i++) {
        locks[i] = Math.max(0, locks[i] - dt);
        const b = bugs[i];
        if (!b) continue;
        b.z += dt / b.life;
        if (b.z >= 1) {
          bugs[i] = null;
          if (!b.duck) damage(i, 511, 'ESCAPED', 1);
          else burst(lanes[i], 514, 'SAFE', gold, false);
          if (over) return;
        }
      }
      spawnIn -= dt;
      // Aim for 21 bugs in all. Leave the last one a full trip to the exit.
      if (spawnIn <= 0 && remaining > 1.55) {
        const free = [0, 1, 2].filter(i => !bugs[i] && !locks[i]);
        if (free.length) {
          const i = free[Math.floor(Math.random() * free.length)];
          bugs[i] = insect(spawns++ % 4 === 0, 0);
          spawnIn += .97 - .36 * elapsed / duration;
        }
      }
    }
  }
  function award(n) {
    count++;
    points += n;
    if (count === goal) sfx(server ? 'clear' : 'combo');
  }
  function burst(x, y, text, col, particles = true) {
    const flecks = [];
    if (particles) for (let i = 0; i < 23; i++) {
      const a = Math.random() * TAU, speed = 65 + Math.random() * 260;
      flecks.push([cos(a) * speed, sin(a) * speed - 96, i % 3 === 0 ? snow : col, i % 2]);
    }
    effects.push({x, y, text, col, flecks, age: 0, life: .69});
  }
  function pops() {
    for (const {x,y,text,col,flecks,age,life} of effects) {
      const p = age / life;
      c.save(); c.translate(x,y);
      c.globalAlpha = 1 - clamp((p - .51) * 2.04);
      if (flecks.length && p < .46) {
        const r = 48 + p * 150;
        c.beginPath(); c.arc(0,0,r,0,TAU);
        c.lineWidth = 1 + (1 - p / .46) * 8;
        c.strokeStyle = col; c.stroke();
      }
      for (const [dx,dy,tone,i] of flecks) {
        const xp = dx * age, yp = dy * age + 314 * age * age;
        if (i) rect(xp, yp, 6, 6, tone);
        else txt(dx > 0 ? '1' : '0', xp, yp, 17, tone, 'center', 18, 1, 'mono');
      }
      txt(text, 0, -66 * p, 35 + 11 * sin(PI * Math.min(p * 3, 1)), col, 'center', 239, 8);
      c.restore();
    }
  }

  // The rubber duck is the debugger. A stray swat costs two hit points.
  function insect(duck, z) {
    return {duck, z, life: 2.34 - .95 * elapsed / duration, phase: Math.random() * TAU,
      palette: Math.floor(Math.random() * 3)};
  }
  const bugY = b => 204 + b.z * 302;
  function damage(i, y, why, loss) {
    hp = Math.max(0, hp - loss);
    streak = 0;
    flash = .85;
    fault = why + '  −' + loss + ' HP';
    sfx('back', (i - 1) * .65);
    burst(lanes[i], Math.max(234, y), loss > 1 ? 'QUACK! −2 HP' : fault, hot, loss > 1);
    if (!hp) settle();
  }
  function swat(i) {
    if (over || locks[i] > 0) return;
    running = true;
    cursor = i;
    const b = bugs[i], x = lanes[i], pan = (i - 1) * .65;
    bugs[i] = null;
    misses[i] = !b || b.duck;
    if (misses[i]) {
      locks[i] = .3;
      if (b) damage(i, bugY(b), 'DUCK', 2);
      else damage(i, 488, 'MISS', 1);
    } else {
      const late = b.z >= goldAt;
      const add = 100 + 20 * Math.min(streak++, 5) + (late ? goldPrize : 0);
      award(add);
      locks[i] = .105;
      sfx('bug', pan, streak);
      burst(x, Math.max(234, bugY(b)), (late ? 'GOLD +' : '+') + add, late ? gold : mint);
      if (streak % 5 === 0) sfx('combo', pan, streak);
      else if (late) sfx('cursor', pan, streak);
    }
  }
  function beetle(b, a) {
    const [bright, shade, gleam] = [
      ['#fc2c76', '#8a0742', '#ff917d'], ['#a5ef42', '#277343', '#eaff74'],
      ['#c96dff', '#6925ae', '#ff9dd5']
    ][b.palette];
    const flap = Math.abs(sin(a * 2.2)) * 17;
    for (const side of [-1, 1]) {
      c.save(); c.scale(side, 1);
      for (let j = 0; j < 3; j++) {
        const y = j * 23 - 24, h = sin(a + j * PI) * 7;
        const leg = [28, y, 47 + h, y + j * 9 - 12, 59, y + j * 15 - 21 + h];
        line(leg, ink, 13); line(leg, bright, 6);
      }
      const feeler = [11,-26,21,-47,33,-53 + sin(a) * 5];
      line(feeler, ink, 9); line(feeler, gleam, 4);
      circle(33, feeler[5], 7, ink); circle(33, feeler[5], 4, bright);
      poly([24,-18,69,-33-flap,76,-12-flap,56,0,29,8], '#bcfaffb8');
      line([24,-18,69,-33-flap,76,-12-flap], snow, 2);
      c.restore();
    }
    shape([-38,-22,-23,-38,23,-38,38,-22,42,17,26,41,0,51,-26,41,-42,17], shade, ink, 6);
    shape([-36,-23,-23,-37,22,-37,39,-20,30,17,5,34,-22,27,-34,13], bright, ink, 2);
    poly([-31,-24,-20,-34,14,-34,1,-28,-21,-28,-32,-15], gleam);
    line([-27,14,-18,25,-3,31,17,24,28,14],ink,5);
    for (const side of [-1,1]) {
      c.save(); c.scale(side, 1);
      shape([2,-5,32,-17,28,4,16,10,4,6],snow,ink,5);
      rect(9,-3,8,11,ink);
      line([12,18,20,15],shade,5);
      c.restore();
    }
    shape([-15,31,-5,34,-8,44],snow,ink,2);
    shape([15,31,5,34,8,44],snow,ink,2);
  }
  function rubberDuck(a) {
    c.save(); c.rotate(.086 * sin(a));
    shape([-30,-9,-39,-18,-42,-32,-36,-49,-19,-59,2,-58,17,-48,23,-30,
      20,-13,35,-9,53,-20,54,2,46,21,30,37,-18,39,-41,29,-50,12,-47,1], '#e48118', ink, 6);
    poly([-29,-9,-37,-18,-39,-34,-33,-47,-20,-55,-3,-55,13,-47,19,-31,
      16,-13,34,-5,49,-12,44,8,31,23,-17,26,-39,20,-45,9,-44,2],gold);
    shape([-20,4,16,-1,36,8,21,20,-6,18,-18,11], '#ffb316', '#da7016', 3);
    poly([-29,-44,-19,-51,-7,-51,-23,-43],snow);
    shape([-29,-24,-45,-21,-55,-27,-53,-16,-40,-8,-24,-10,-17,-16],orange,ink,3);
    shape([-43,-37,-31,-37,-30,-34,-26,-34,-25,-37,19,-37,16,-31,2,-31,
      -2,-20,-20,-20,-26,-27,-32,-28,-34,-24,-40,-24],ink,ink,2);
    line([-16,-33,-22,-27],snow,3); line([-8,-33,-17,-24],cyan,3);
    c.restore();
  }
  function drawLanes() {
    const base = 537;
    poly([125,base,1155,base,1190,623,90,623], ink);
    poly([125,base+4,1155,base+4,1185,616,95,616], '#36225e');
    for (let i = 0; i < 3; i++) {
      const x = lanes[i], b = bugs[i], selected = cursor === i;
      const col = selected ? gold : lavender;
      const depressed = locks[i] > 0;
      const y = depressed ? 585 : 574;
      c.save(); c.translate(x,0);
      poly([-135,165,135,165,151,539,-151,539], '#060624cd');
      for (let j = 0; j < 9; j++) {
        const z = ((j / 9 + time * .29) % 1);
        const v = 165 + z * 373;
        line([-134-z*16,v,134+z*16,v], '#6138ae4f', 2);
      }
      for (const k of [-1,1]) {
        line([k*134,165,k*150,539],selected?'#ffd84668':'#9867f994',5);
        for (let a = 0; a < 3; a++) {
          const h = 203 + ((time * 117 + 100 * a) % 300);
          line([k*105,h-5,k*112,h+2,k*119,h-5], '#9282f85f', 4);
        }
      }
      rect(-138,159,276,9,'#5f439d'); rect(-125,160,250,3,selected ? gold : cyan);
      // Waiting for the bug's centre to cross this line is worth a little risk.
      const zone = bugY({z: goldAt}), ready = b && !b.duck && b.z >= goldAt;
      poly([-144,zone,144,zone,149,536,-149,536],ready?'#ffb62578':'#ffb62526');
      line([-145,zone,145,zone],ready?snow:gold,ready?6:3);
      for (const k of [-1,1]) {
        poly([k*145,zone-12,k*120,zone,k*145,zone+12],gold);
        if (ready) line([k*111,zone+19,k*99,zone+49,k*111,zone+79],snow,6);
      }
      if (depressed) {
        poly([-135,165,135,165,151,539,-151,539], misses[i]?'#ff325b47':'#33fdec34');
        line([-103,505,0,554,103,505],snow,6);
      }
      if (b) {
        c.save();
        const a = time * 12 + b.phase;
        c.translate(sin(a * .33)*14, bugY(b)+sin(a*.73)*4);
        const scale = .88 + .18*b.z;
        c.scale(scale,scale);
        if (b.duck) {
          rubberDuck(a);
          txt('SKIP', 0, b.z > .88 ? -69 : 52, 24, gold, 'center', 98, 6);
        } else beetle(b,a);
        c.restore();
      }
      // Broad, illuminated cabinet switches. A lane is one continuous hit target.
      poly([-112,550,112,550,122,612,-122,612], ink);
      rect(-110,554,220,52,selected ? orange : '#8255c8');
      poly([-102,y-24,102,y-24,111,y+22,-111,y+22],selected ? gold : '#cfc9ff');
      line([-101,y-22,101,y-22],snow,4);
      txt('JKL'[i], 0, y+1, 46, ink);
      for (const sign of [-1,1]) line([sign*72,y-8,sign*63,y,sign*72,y+8], '#473565', 4);
      c.restore();
      target(x-155,154,310,473,() => swat(i));
    }
    if (streak > 1) {
      txt(streak + '×', 74, 348, 55, gold, 'center', 117, 9);
      txt('CHAIN', 74, 388, 23, snow, 'center', 112, 6);
    }
  }
  // A rotatable switch is a pair of ports (N,E,S,W). Tracing from IN through
  // the live ports decides success, not comparison to a prescribed solution.
  const puzzles = [
    [[3,4,5],           [0,1,0]],
    [[3,0,1,4,5],       [0,3,1,0,1]],
    [[3,6,7,8,5],       [3,1,0,3,2]],
    [[3,0,1,4,7,8,5],   [2,0,1,0,1,3,0]],
    [[3,6,7,4,1,2,5],   [3,1,0,1,0,2,3]],
    [[3,4,7,8,5],       [0,2,1,3,1]],
    [[3,0,1,2,5],       [1,0,3,2,1]],
    [[3,6,7,4,5],       [2,3,0,1,1]],
    [[3,4,1,2,5],       [1,3,1,0,2]]
  ];
  const dirs = [[0,-1],[1,0],[0,1],[-1,0]];
  const hub = i => [640 + (i % 3 - 1) * pitch, 389 + (Math.floor(i / 3) - 1) * pitch];
  function makeCircuit() {
    // All nine paths once, then reshuffle joints on the non-straight paths.
    const repeat = serial >= puzzles.length;
    const index = repeat ? 1 + (serial - 1) % (puzzles.length - 1) : serial;
    const [route, offsets] = puzzles[index];
    circuit = Array(9).fill(null);
    const port = n => [-3,1,3,-1].indexOf(n);
    const turns = repeat ? route.map((_,k) => k === 0 ? 1 : Math.floor(Math.random() * 4)) : offsets;
    route.forEach((i,j) => {
      const a = j ? port(route[j - 1] - i) : 3;
      const b = j + 1 < route.length ? port(route[j + 1] - i) : 1;
      circuit[i] = {a,b,rot:turns[j],spin:0};
    });
    solving = 0;
    // Start the speed window only once the next rack accepts input. Taking
    // longer resets the chain but never invalidates a repair or its base score.
    linkUntil = serial ? Math.min(duration, elapsed + linkWindow) : 0;
    cursor = route[turns.findIndex(r => r !== 0)];
    trace();
  }
  function trace() {
    lit = new Set();
    let i = 3, incoming = 3;
    while (circuit[i] && !lit.has(i)) {
      const tile = circuit[i], a = (tile.a + tile.rot) % 4, b = (tile.b + tile.rot) % 4;
      if (a !== incoming && b !== incoming) return false;
      lit.add(i);
      const out = incoming === a ? b : a;
      if (i === 5 && out === 1) return true;
      const [dx,dy] = dirs[out];
      if ((i % 3 + dx) < 0 || (i % 3 + dx) > 2) return false;
      i += dx + dy * 3;
      incoming = (out + 2) % 4;
    }
    return false;
  }
  const linkPrize = chain => chain > 1 ? 100 * Math.min(chain, 5) : 0;
  function rotate(i, d) {
    if (over || solving || !circuit[i]) return;
    running = true;
    cursor = i;
    const tile = circuit[i], old = lit.size;
    tile.rot = (tile.rot + d + 4) % 4;
    tile.spin -= d;
    const linked = trace();
    if (linked) {
      streak = linkUntil > elapsed ? streak + 1 : 1;
      const base = 750 + Math.min(serial,3) * 150;
      award(base + linkPrize(streak));
      solving = .94;
      serial++;
      burst(1058, 302, '+' + base, mint);
      sfx('repair', .45, count);
      if (streak > 1 && count !== goal) sfx('combo', -.35, streak);
    } else {
      sfx(lit.size > old ? 'repair' : 'cursor', (i % 3 - 1)*.38, lit.size);
    }
  }
  function bevel(x,y,w,h,k,tone,outline=ink,size=3) {
    shape([x+k,y,x+w-k,y,x+w,y+k,x+w,y+h-k,x+w-k,y+h,x+k,y+h,x,y+h-k,x,y+k],
      tone,outline,size);
  }
  function socket(x,y,r,col) {
    circle(x,y,r+4,ink); circle(x,y,r,col); circle(x,y,r*.64,deep);
    circle(x,y,r*.34,col);
  }
  function cable(points, live) {
    line(points, ink, 28);
    line(points, live ? '#138299' : '#665997', 19);
    line(points, live ? cyan : '#aaa1ce', 9);
    if (live) {
      c.setLineDash([18,52]);
      c.lineDashOffset = -time * 225;
      line(points, snow, 6);
      c.setLineDash([]);
    }
  }
  function computer(incoming) {
    const x = incoming ? 222 : 1058;
    const litUp = incoming || solving;
    const tone = incoming ? cyan : litUp ? mint : hot;
    c.save(); c.translate(x,389);
    // Heavy equipment casing, air vents, service lights, and a punchy CRT.
    bevel(-113,-135,226,270,23,'#332459',ink,8);
    bevel(-108,-131,216,244,18,'#655990',ink,5);
    bevel(-100,-121,201,228,13,'#1b1542');
    bevel(-86,-104,172,73,9,'#0b0821','#4c4176');
    for (let j=0;j<9;j++) rect(-78,-98+j*8,157,4,tone+'16');
    txt(incoming ? 'IN' : 'OUT',0,-66,50,tone,'center',147,6);
    for (let j=0;j<3;j++) {
      const y=-19 + j*37;
      rect(-86,y,172,32,ink); rect(-83,y+3,166,24,'#493581');
      for (let v=0;v<10;v++) rect(-74+9*v,y+7,6,15,ink);
      for (let v=0;v<4;v++) {
        const on = sin(3*j + time*(incoming?13:7) + v) > -.22;
        rect(29 + v*13,y+9,8,11,on ? tone : deep);
      }
    }
    for (let j=0;j<4;j++) circle(j%2?91:-91, j<2?-113:97,4,lavender);
    c.restore();
    const label = incoming ? 'POWER' : litUp ? '200  OK' : '503  OFFLINE';
    txt(label,x,555,26,tone,'center',231,7,'mono');
  }
  function drawCircuit() {
    c.save(); c.lineCap='round'; c.lineJoin='round';
    txt('RACK  ' + String(serial + (solving ? 0 : 1)).padStart(2,'0'),222,204,33,lavender,'center',225,7,'mono');
    if (serial && !solving) {
      const left = clamp(linkUntil - elapsed, 0, linkWindow);
      const tone = left > 1.5 ? gold : hot;
      if (left) {
        txt((Math.ceil(left*10)/10).toFixed(1) + 's  FOR +' + linkPrize(streak+1),
          1058,189,34,tone,'center',329,7,'mono');
        rect(906,213,304,14,ink);
        rect(909,216,298*left/linkWindow,8,tone);
      } else txt('STREAK RESET',1058,204,31,lavender,'center',304,7);
    } else if (solving && streak > 1) {
      txt(streak + '× STREAK  +' + linkPrize(streak),1058,190,35,gold,'center',339,8);
    }
    cable([326,389,421,389], true);
    cable([859,389,954,389], !!solving);
    computer(true); computer(false);
    bevel(409,158,462,462,26,'#43396c',ink,8);
    bevel(418,167,444,444,18,'#0a1227','#7d6dbe',4);
    for (let i=0;i<9;i++) {
      const tile = circuit[i], [x,y] = hub(i);
      c.save(); c.translate(x,y);
      if (!tile) {
        for (let sign of [-1,1]) for (let j=0;j<6;j++) {
          const a = -30+j*12;
          line([a,29*sign,a,42*sign,a+9,51*sign,a+9,63*sign], '#244064', 2);
          line([29*sign,a,49*sign,a,57*sign,a-8], '#244064', 2);
          rect(a-3,sign*32-5,6,10,'#456386'); rect(sign*32-5,a-3,10,6,'#456386');
        }
        bevel(-29,-29,58,58,4,'#182a43','#0b0717');
        txt('0x'+i,0,2,17,'#6686b0','center',51,0,'mono');
      } else {
        const live = lit.has(i), active = !solving && i === cursor;
        const tone = live ? cyan : '#cfbcff';
        bevel(-65,-65,130,130,22,active?'#57401f':live?'#16495a':'#2d2259',active?gold:'#4c4181',active?5:2);
        if (active) {
          for (const dx of [-1,1]) for (const dy of [-1,1]) {
            line([dx*63,dy*44,dx*44,dy*63],snow,3);
          }
        }
        c.save(); c.rotate((tile.rot+tile.spin)*PI/2);
        const [ax,ay] = dirs[tile.a], [bx,by] = dirs[tile.b];
        cable([ax*73,ay*73,0,0,bx*73,by*73],live);
        for (const [dx,dy] of [[ax,ay],[bx,by]]) {
          c.save(); c.translate(dx*55,dy*55);
          if (dx) c.rotate(PI/2);
          rect(-16,-7,32,14,ink); rect(-13,-5,26,10,tone);
          rect(-13,-2,26,5,live?'#218fb1':'#65529d');
          c.restore();
        }
        c.restore();
        socket(0,0,24,active?gold:tone);
        if (active) {
          c.rotate(time * 1.32);
          c.beginPath(); c.arc(0,0,37,-PI*.24, PI*1.23);
          c.strokeStyle=gold; c.lineWidth=5; c.stroke();
          poly([-19,-12,-17,-34,-38,-30],gold);
        }
        target(x-pitch/2,y-pitch/2,pitch,pitch,()=>rotate(i,1));
      }
      c.restore();
    }
    c.restore();
  }
  function bugStatus() {
    rect(0,99,W,57,'#0d082bd9');
    const tint = flash > .41 || hp <= 1 ? hot : hp <= 3 ? gold : mint;
    txt(hp + ' HP',19,129,37,tint,'left',99,5);
    for (let j=0;j<maxHP;j++) {
      const x = 137 + 34*j;
      poly([x,113,x+28,113,x+21,143,x-7,143], j<hp ? tint : '#513760');
      if (j<hp) line([x+3,116,x+23,116],snow,3);
    }
    const alert = !hp ? '0 HP = CRASH!' : over ? cleared() ? 'QUOTA MET!' : 'QUOTA MISSED' :
      flash ? fault : hp === 1 ? 'LAST HP!' :
      count < goal ? 'SQUASH ' + goal + '   /   0 HP = FAIL' : 'SURVIVE TO 00!';
    txt(alert,537,129,32,flash || hp <= 1 ? hot : count >= goal ? mint : snow,'center',429,5);
    txt('DUCK −2    MISS OR ESCAPE −1',1018,129,30,gold,'center',486,5);
    txt('J   K   L    OR TAP A LANE',229,680,30,snow,'center',424,3);
    txt('GOLD ZONE  +' + goldPrize,650,680,30,gold,'center',340,3);
    txt(hp === maxHP ? 'FULL HP  +' + cleanPrize : 'FULL HP BONUS LOST',
      1056,680,30,hp === maxHP ? mint : hot,'center',401,3);
  }
  function report() {
    const ok = cleared(), clean = ok && hp === maxHP;
    const tone = clean ? gold : ok ? mint : hot;
    const title = clean ? 'CLEAN BUILD!' : ok ? 'BUILD PASSED' : !hp ? 'CRASH!' : 'TIME UP!';
    const reason = !hp ? fault + '   /   BONUS LOST' : !ok ? count + ' OF ' + goal + ' BUGS' :
      clean ? 'FULL HP BONUS   +' + cleanPrize : count + ' BUGS   /   ' + hp + ' HP LEFT';
    rect(0,158,W,482,'#09072389');
    c.save(); c.translate(640,364); c.rotate(-.045);
    const reveal = clamp((2 - tally) * 6);
    c.scale(1 + (1 - reveal) * .24, .72 + reveal * .28);
    poly([-675,-105,675,-105,675,105,-675,105],ink);
    line([-680,-105,680,-105],tone,7); line([-680,105,680,105],tone,7);
    txt(title,0,-24,88,tone,'center',920,8);
    txt(reason,0,58,38,snow,'center',925,4,'mono');
    c.restore();
  }
  function hud() {
    poly([0,0,1161,0,1117,88,0,88], '#090724ee');
    line([0,89,1117,89,1160,3], '#725ac1',4);
    poly([0,0,110,0,92,85,0,85],color[hero]);
    c.save(); path([6,1,104,1,84,83,6,83]); c.clip(); faceAt(hero,1,0,103,88,true,.81); c.restore();
    txt('SCORE',125,22,19,lavender,'left',170,0,'mono');
    txt(String(points).padStart(6,'0'),118,55,39,snow,'left',183,4);
    const ok = cleared();
    txt(server ? 'SERVERS ONLINE' : 'BUGS SQUASHED',362,38,38,ok?mint:gold,'left',360,5);
    txt(count+' / '+goal,827,37,41,ok?mint:snow,'center',151,5);
    for (let j=0;j<goal;j++) {
      const width = 533/goal, x = 358+j*width;
      poly([x,68,x+width-5,68,x+width-10,79,x-5,79],j<count ? ok?mint:cyan : '#453768');
    }
    const urgent = remaining <= 5;
    const t = String(Math.ceil(remaining)).padStart(2,'0');
    txt(t,1030,43,urgent ? 68+4*sin(time*19):65,urgent ? hot : snow,'center',110,5);
    rect(0,92,1280,6,ink); rect(0,92,1280*remaining/duration,6,urgent?hot:cyan);
    rect(0,640,W,80,'#0b0823e8'); line([0,640,W,640],'#7054a3',4);
    if (server) {
      const instruction = solving ? 'LINK RESTORED!' :
        linkUntil > elapsed ? streak > 1 ? 'KEEP THE ' + streak + '× STREAK GOING!' : 'LINK FAST FOR A STREAK!' :
        ok ? 'KEEP LINKING FOR EXTRA POINTS!' : 'CONNECT  IN  TO  OUT';
      txt(instruction,640,129,32,ok||solving?mint:snow,'center',1010,8);
      txt('ARROWS  MOVE     J  ROTATE     K  REVERSE     OR TAP A JOINT',640,680,29,gold,'center',1154,3);
    } else bugStatus();
    if (!running) {
      const msg = server ? 'TURN A JOINT TO START' : 'SQUASH TO START';
      const x = server ? 1058 : 640;
      const y = server ? 201 : 472;
      c.save(); c.translate(x,y + 3*sin(time*6)); c.rotate(-.044);
      const w = server ? 158 : 179;
      poly([-w,-23,w+14,-23,w,23,-w-14,23], hot);
      txt(msg,0,2,26,snow,'center',w*2-12,4);
      c.restore();
    }
  }
  function draw() {
    c.save();
    stage(c,6,time,0);
    if (server) drawCircuit(); else drawLanes();
    hud();
    if (!server && over) report();
    else {
      region(0,158,W,482);
      pops();
    }
    c.restore();
  }
  window.bonus = Object.freeze({init,key,tick,draw,rubberDuck});
})();
