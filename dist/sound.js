/* Street Coder • stereo score and arcade cabinet
 * Local announcer takes over a synthesised score and effects.
 */
(() => {
  'use strict';
  let ac, output, scoreOut, effectsOut, scoreSpace, duck, cabinet, wind, waves, track;
  let musicLevel = 1, effectsLevel = 1;
  let name = 'intro', index = 0, muted = false, paused = false;
  const speech = Object.create(null), takes = Object.create(null);
  // Decode independently of audio-device permission. A slow or missing take
  // must never stall the intro, delay a cue or play it after the fact.
  async function loadVoices(fighters, url) {
    const files = {start: 'street-coder', round: 'ready', go: 'fight', ko: 'ko'};
    fighters.forEach((id, i) => files['win' + i] = id + '-wins');
    let decoder;
    const loaded = await Promise.all(Object.entries(files).map(async ([key, file]) => {
      try {
        const res = await fetch(url(file), {priority: key === 'start' ? 'auto' : 'low'});
        if (!res.ok) return false;
        decoder ||= new OfflineAudioContext(1, 1, 32000);
        takes[key] = await decoder.decodeAudioData(await res.arrayBuffer());
        return true;
      } catch { return false; }
    }));
    return loaded.every(Boolean);
  }
  const script = globalThis.document?.currentScript?.src;
  if (script) loadVoices(ids, file => new URL('audio/' + file + '.wav', script));
  const PI = Math.PI, TAU = PI * 2;
  const hz = n => 440 * 2 ** ((n - 69) / 12);
  const clip = x => Math.min(1, Math.max(-1, x));
  let seed = 742951;
  const rand = () => ((seed = Math.imul(48271, seed) >>> 0) / 4294967296);
  const gain = (out, volume = 1) => {
    const node = ac.createGain();
    node.gain.value = volume;
    node.connect(out);
    return node;
  };
  function panTo(out, pan) {
    if (!pan || !ac.createStereoPanner) return out;
    const p = ac.createStereoPanner();
    p.pan.value = clip(pan);
    p.connect(out);
    return p;
  }
  function filter(type, f, q) {
    const ftr = ac.createBiquadFilter();
    ftr.type = type;
    ftr.frequency.value = f;
    ftr.Q.value = q;
    return ftr;
  }
  function waveform(amplitudes) {
    return ac.createPeriodicWave(new Float32Array(1 + amplitudes.length),
      new Float32Array([0, ...amplitudes]));
  }
  // Use the same impulse and delay settings on each channel, but keep their
  // returns separate so turning down a fader also silences its existing tails.
  function space(out, ir) {
    const chamber = ac.createConvolver();
    chamber.buffer = ir;
    chamber.connect(out);
    // Staggered stereo repeats; strip sub-bass and roll off highs on each pass.
    const echo = filter('highpass', 295, .5);
    const left = ac.createDelay(), right = ac.createDelay();
    left.delayTime.value = .312;
    right.delayTime.value = .217;
    echo.connect(left);
    left.connect(panTo(out, -.76));
    left.connect(gain(right, .66));
    right.connect(panTo(out, .76));
    const dark = filter('lowpass', 3000, .53);
    right.connect(dark);
    dark.connect(gain(echo, .52));
    return {chamber, echo};
  }
  function buses(out, {chamber, echo}) {
    const room = gain(out), dub = gain(room);
    const verbSend = gain(chamber, .23), echoSend = gain(echo, .31);
    room.connect(verbSend);
    dub.connect(echoSend);
    return {dry: out, room, dub, verbSend, echoSend};
  }
  function setup() {
    // Some devices disallow creating the context itself before the first gesture.
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)({latencyHint: 'interactive'});
    } catch { return; }
    output = gain(ac.destination, muted ? 0 : .8);
    const limit = ac.createDynamicsCompressor();
    limit.threshold.value = -11;
    limit.knee.value = 7;
    limit.ratio.value = 7;
    limit.attack.value = .003;
    limit.release.value = .14;
    limit.connect(output);
    scoreOut = gain(limit, musicLevel);
    effectsOut = gain(limit, effectsLevel);
    duck = gain(scoreOut);
    const rate = ac.sampleRate;
    wind = ac.createBuffer(1, 2 * rate, rate);
    const hiss = wind.getChannelData(0);
    for (let i = 0; i < hiss.length; i++) hiss[i] = 2 * rand() - 1;
    // A short stereo diffusion tail. Early reflections precede the diffuse field.
    const ir = ac.createBuffer(2, Math.ceil(rate * 1.55), rate);
    for (let channel = 0; channel < 2; channel++) {
      const data = ir.getChannelData(channel);
      let z = 0;
      for (let i = Math.floor(rate * .019); i < data.length; i++) {
        z = z * .7 + (rand() - .5) * .6;
        data[i] = z * Math.exp(-5.3 * i / data.length);
      }
      for (const d of [.024, .039, .064, .087]) data[Math.floor(rate * (d + rand() * .01))] = .6;
    }
    scoreSpace = space(scoreOut, ir);
    cabinet = buses(effectsOut, space(effectsOut, ir));
    waves = {
      round: waveform([1, .23, .05, .02]),
      sub: waveform([1, .51, .32, .22, .08, .03, 0, .04]),
      glass: waveform([1, .03, .18, 0, .06, .02, .17, .01, .02, 0, .025]),
      reed: waveform([1, .05, .43, .02, .18, .02, .1, 0, .08, 0, .06, 0, .045]),
      wire: waveform([1, .71, .17, .4, .2, .17, .13, .14, .13, .1, .083, .07, .046]),
      brass: waveform([1, .57, .43, .11, .05, .18, .15, .13, .06, .03, .04, .07]),
      mist: waveform([1, .45, .32, .12, .06, .025, .015])
    };
    startScene();
    window.setInterval(schedule, 32);
  }

  function envelope(out, t, d, v, pan, attack, hold, sustain) {
    const node = gain(panTo(out, pan), 0);
    const a = Math.min(attack, d * .93), g = node.gain;
    g.setValueAtTime(0, t);
    g.linearRampToValueAtTime(v, t + a);
    if (hold > 0) g.linearRampToValueAtTime(v * sustain, t + a + hold * (d - a));
    g.exponentialRampToValueAtTime(.00001, t + d);
    return node;
  }
  // 'from' and 'to' are semitone offsets. A held note glides only on release.
  function note(out, shape, t, n, d, v, pan = 0, opt = {}) {
    const o = ac.createOscillator();
    if (waves[shape]) o.setPeriodicWave(waves[shape]);
    else o.type = shape;
    const f = o.frequency;
    f.setValueAtTime(hz(n + (opt.from || 0)), t);
    if (opt.from) f.exponentialRampToValueAtTime(hz(n), t + d * (opt.slide || .22));
    if (opt.to) {
      if (opt.tail) f.setValueAtTime(hz(n), t + d * opt.tail);
      f.exponentialRampToValueAtTime(hz(n + opt.to), t + d);
    }
    const env = envelope(out, t, d, v, pan, opt.a || .004, opt.h || 0, opt.s || .68);
    if (opt.lp) {
      const lp = filter('lowpass', opt.lp, opt.q || .5);
      lp.frequency.setValueAtTime(opt.lp, t);
      lp.frequency.exponentialRampToValueAtTime(opt.end || opt.lp, t + d * .83);
      o.connect(lp);
      lp.connect(env);
    } else o.connect(env);
    o.start(t);
    o.stop(t + d + .005);
  }
  function noise(out, t, d, v, pan, start, end, q = .8, a = .003, h = 0, type = 'bandpass') {
    const source = ac.createBufferSource();
    source.buffer = wind;
    source.loop = true;
    const f = filter(type, start, q);
    f.frequency.setValueAtTime(start, t);
    f.frequency.exponentialRampToValueAtTime(end, t + d);
    source.connect(f);
    f.connect(envelope(out, t, d, v, pan, a, h, .77));
    source.start(t, rand() * 1.8);
    source.stop(t + d + .005);
  }
  function kick(b, t, power) {
    note(b.dry, 'sine', t, 32, .35, .48 * power, 0, {from: 24, slide: .14, to: -5, a: .002, h: .25, s: .34});
    note(b.dry, 'triangle', t, 57, .068, .18 * power, 0, {from: 21, to: -20, a: .001});
    noise(b.dry, t, .039, .11 * power, 0, 5100, 330);
  }
  function snare(b, t, power) {
    note(b.room, 'sine', t, 52, .175, .16 * power, .04, {from: 12, to: -6, h: .18});
    noise(b.dry, t, .127, .32 * power, -.09, 4000, 2500, .45);
    noise(b.room, t + .016, .228, .21 * power, .12, 5400, 1700, .61, .005, .23);
    noise(b.dry, t + .026, .085, .2 * power, .04, 1850, 1430, .8);
  }
  function tom(b, t, n, pan, v = .22) {
    note(b.room, 'round', t, n, .42, v, pan, {from: 11, slide: .077, to: -8, h: .18, s: .33});
    noise(b.room, t, .078, v * .34, pan, 4800, 1100);
  }
  function hat(b, t, open, v) {
    noise(open ? b.room : b.dry, t, open ? .36 : .081, v, open ? -.26 : .29, 7600, 9300, .64, .002, .06, 'highpass');
  }

  // Chromatic intervals for each key; negative degrees are below the tonic.
  const minor = [0, 2, 3, 5, 7, 8, 10], major = [0, 2, 4, 5, 7, 9, 11],
        dorian = [0, 2, 3, 5, 7, 9, 10], phrygian = [0, 1, 3, 5, 7, 8, 10];
  const pitch = (s, d) => s.key + Math.floor(d / 7) * 12 + s.mode[(d % 7 + 7) % 7];
  // Each tune: eight bars of harmony, a call & response in eighth notes
  // (a dash ties), two bass cells, a sequencer shape, and a drum signature.
  function score(bpm, key, mode, roots, lead, hook, bass, arp, beat) {
    return {bpm, key, mode, roots, lead, hook: hook.split(' '), bass, arp, beat};
  }
  const home = score(108, 38, dorian, [0, -2, 3, -1, 0, 5, 3, -1], 'mist',
    '7---.642 4-2--.04 6--7-42- 4---.... 7-9-86-- 7--4246- 4--.2-1- 0-------',
    ['0...7.0...4...7.', '0..0..7...4.7...'], [0, 4, 7, 9, 7, 4, 2, 4], [0, 6, 10]);
  const pick = score(122, 40, minor, [0, 0, -2, -1, 0, 2, -2, -1], 'reed',
    '4-7-8-7- ..4-2-1- 4--.674- 2---.01- 4-7-8-7- 9--87-4- .2467-4- 2--1----',
    ['0.7.0..40.7.0..7', '0..7..070..4..7.'], [0, 2, 4, 7, 9, 4, 7, 2], [0, 3, 6, 8, 10]);
  const bouts = [
    // Ada • interlocking escapements and a wide harpsichord figure.
    score(132, 45, minor, [0, -3, -1, -4, -2, -3, -1, -4], 'glass',
      '74247-98 74224-64 67424674 1---.421 74247-98 97467421 2-4-6421 0---1---',
      ['0.7.4.7.0.7.2.4.', '0.7.4..70.4.7.4.'], [7, 4, 2, 4, 0, 2, 4, 2], [0, 4, 8, 12, 14]),
    // Dennis • the bent second and stuttering downbeats.
    score(138, 40, phrygian, [0, 1, 0, -2, 0, 3, 1, 0], 'wire',
      '0--.7-6- 4-1--.1- 0.0-4-6- 2---.21- 0--.7-6- 4-7-.98- 7-4-321- 0-------',
      ['0.00..7.0..04.0.', '0.0.7..00..4..70'], [0, 7, 0, 2, 0, 4, 7, 4], [0, 3, 6, 8, 11, 14]),
    // Grace • sonar answer and brass in contrary motion.
    score(119, 38, dorian, [0, 3, -1, 0, 2, 3, -1, 0], 'brass',
      '0-4--.67 5-3---.5 6--4-1-- 2---.... 2-4--.67 9--8-7-5 6-4--2-1 0-----..',
      ['0...4.7..0.7..4.', '0..04..70...7.4.'], [0, 4, 2, 7, 4, 9, 7, 4], [0, 6, 8, 10, 15]),
    // Guido • bouncing 3+3+2 accents.
    score(128, 41, dorian, [0, -1, 0, 3, 2, 3, -2, -1], 'reed',
      '.2-4.74- 6-4.21-. .2-4.74- 5-3--.1- .2-4.74- 5-7-98-. 7-4.6-2- 1----...',
      ['0..7..4.0..7..4.', '0..4..7.0.4..27.'], [0, 2, 7, 4, 9, 7, 2, 4], [0, 3, 6, 8, 11]),
    // Linus • driving motor rhythm with a double-time reply.
    score(148, 42, minor, [0, 0, -2, -1, 0, -3, -2, -1], 'wire',
      '4-4-.674 7-7-9876 7-42.42- 1---.124 4-4-.674 7-7-9876 74642124 6-------',
      ['0.707.0.0.704.70', '0.7.0.4.7.0.0.44'], [0, 7, 4, 7, 2, 7, 4, 7], [0, 4, 8, 10, 12]),
    // Margaret • eight-bar orbital melody over a seven-step sequence.
    score(125, 39, minor, [0, -2, 2, -1, 3, -2, 0, -1], 'mist',
      '7---9-8- 7--4--.5 6--7-42- 4---1--- 5-7---8- 9-87--4- 2---1-2- 4-------',
      ['0...7.0..4..7.4.', '0..4..7.0...7.7.'], [0, 4, 9, 7, 2, 4, 7], [0, 5, 8, 12, 14])
  ];
  const bonus = score(146, 41, major, [0, 3, 0, -3, 0, 3, -2, -3], 'glass',
    '0.2.47-4 5-3-123. 0.2.47-4 6-4-1-4. 0.2.47-9 8-7-53-. 4-27-421 0---.421',
    ['0..407..0..407.4', '0..427..0.407.24'], [0, 4, 7, 9, 7, 4, 2, 7], [0, 3, 6, 8, 12]);
  const ending = score(102, 38, major, [0, -2, 3, -3, 0, -2, 3, 0], 'brass',
    '7---.642 4-2--.04 5--7-43- 4---.... 7-9-86-- 7--4245- 4--.3-1- 0-------',
    home.bass, home.arp, home.beat);

  function pad(b, s, d, t, len, v) {
    for (const [i, off] of [0, 4, 9, 13].entries()) {
      let n = pitch(s, d + off) + 12;
      while (n > 74) n -= 12;
      const p = (i % 2 === 0 ? -1 : 1) * (.38 + i * .15);
      note(b.room, 'mist', t, n - .055, len, v, p, {a: len * .25, h: .54, s: .75});
      note(b.room, 'mist', t, n + .055, len, v * .75, -p, {a: len * .29, h: .43, s: .9});
    }
  }
  function lead(b, s, t, n, len, v, tail) {
    const o = {a: .017, h: .71, s: .65, from: tail ? -2.2 : -.45, slide: .08,
      tail: .73, to: tail ? -1.8 : -.12};
    note(b.dub, s.lead, t, n, len, v, -.13, o);
    note(b.room, 'round', t + .009, n + .095, len, v * .49, .26, o);
  }
  // Pulse the filters in four 8-bar movements. Bars 16..19 are a breakdown.
  function pulse(song, step, t) {
    const {b, s, scene, dt, stage} = song;
    const bar = step >> 4, pos = step % 16, row = bar % 8;
    const loop = bar % 32, breakdown = loop >= 16 && loop < 20;
    const d = s.roots[row], q = 4 * dt, barTime = 4 * q;
    const fight = scene === 'fight' || scene === 'bonus';
    const final = scene === 'win' || scene === 'lose' || scene === 'ending';
    const calm = ['intro', 'showcase', 'menu'].includes(scene);
    const atmosphere = scene === 'intro' || scene === 'versus' || scene === 'lose';
    const fill = row === 7;
    const drive = .78 + .21 * Math.sin(step * TAU / 123 - 1.5);
    const bright = fight ? 1.1 : .85;

    if (!pos) {
      pad(b, s, d, t, barTime * 1.26, calm || final ? .037 : .027);
      if (!(bar % 2)) {
        // Wind through a moving bandpass. Bell-like telemetry in the distance.
        noise(b.room, t, barTime * 2.25, calm ? .068 : .039, -.42, 230, 2600, 1.7, q * 3.6, .26);
        noise(b.room, t + q * 1.5, barTime * 1.4, .041, .58, 2400, 240, 2.4, q * 2.2, .21);
        if (calm || breakdown || (fight && stage === 2)) {
          const bell = pitch(s, d + 4) + 36;
          note(b.dub, 'sine', t + q * .83, bell, 1.23, .044, .74);
          note(b.dub, 'sine', t + q * 1.04, bell + 12, .72, .021, -.73);
        }
      }
      if (fill) noise(b.room, t, barTime * 1.04, .175, -.32, 230, 11000, 1.1, barTime, .08);
      if (!row && !breakdown) noise(b.room, t, 1.86, .085, .3, 9000, 3500, .6, .025);
      if (atmosphere || breakdown || (calm && !bar)) {
        note(b.dry, 'sub', t, pitch(s, d), barTime * 1.3, .13, 0, {a: .12, h: .55});
      }
    }

    if (scene === 'versus') {
      if (!(pos % (pos < 8 ? 4 : pos < 12 ? 2 : 1))) tom(b, t, 39 + pos, pos / 12 - .7);
      if (!pos) noise(b.dub, t, barTime, .2, .2, 180, 5000, 1.8, barTime * .82);
      return;
    }
    if (scene === 'lose') {
      if (pos === 0 || pos === 6) lead(b, s, t, pitch(s, d + (pos ? 2 : 4)) + 12, 2.24 * q, .096, true);
      return;
    }
    if (final && !bar && pos % 4 === 0) {
      lead(b, s, t, pitch(s, [0, 2, 4, 7][pos / 4]) + 24, 1.4 * q, .145, false);
      tom(b, t, 45 + pos * .5, pos / 13 - .5);
    }

    const bass = s.bass[bar % 2][pos];
    const throb = !atmosphere && !breakdown && (!calm || bar > 0);
    if (throb && bass !== '.' && (!fill || pos < 12)) {
      let n = pitch(s, d + Number(bass));
      if (n < 30) n += 12;
      const strong = pos % 4 === 0;
      note(b.dry, stage === 1 || stage === 4 ? 'wire' : 'sub', t, n, dt * (strong ? 2.46 : 1.87),
        (strong ? .23 : .173) * bright, 0,
        {a: .003, h: .39, s: .62, lp: (500 + 1520 * drive) * bright, end: hz(n) * 1.9, q: 1.25});
    }
    const drums = throb && (!calm || bar >= 4);
    if (drums) {
      if (fill && pos >= 10) {
        if (pos !== 11) tom(b, t, 58 - (pos - 10) * 3, .75 - .29 * (pos - 10), .2);
      } else {
        if (s.beat.includes(pos)) kick(b, t, (pos % 4 ? .74 : 1) * bright);
        if (pos === 4 || pos === 12) snare(b, t, bright);
        if (row % 4 === 3 && pos === 15) snare(b, t, .36);
      }
      if (!(pos % 2)) hat(b, t, pos === 6 || pos === 14, (pos % 4 ? .115 : .066) * bright);
      else if ((row % 2 || loop > 24) && pos % 4 === 3) hat(b, t + dt * .09, false, .041);
    }
    const busy = (fight && !breakdown && bar % 8 >= 4) || loop >= 20;
    if (pos % 2 === 0 || busy) {
      const arp = s.arp[(busy ? step : step >> 1) % s.arp.length];
      const n = pitch(s, d + arp) + 24;
      const pan = .64 * Math.sin(step * .92);
      note(b.dub, s.lead === 'glass' ? 'reed' : 'glass', t, n, dt * (busy ? 2.1 : 3.6),
        (busy ? .043 : .061) * (.67 + drive * .36), pan, {h: .13, s: .52, lp: 1250 + drive * 3600, end: 860, q: 1.3});
    }
    if (pos % 2 || atmosphere || (calm && bar < 2) || (final && !bar)) return;
    const cell = pos / 2, phrase = s.hook[row], part = phrase[cell];
    if (part === '.' || part === '-') return;
    let length = 1;
    while (phrase[cell + length] === '-') length++;
    const n = pitch(s, Number(part)) + (breakdown ? 12 : 24);
    const duration = (2 * length + .41) * dt;
    lead(b, s, t, n, duration, breakdown ? .079 : .105, length > 2);
    if (loop >= 24 && length > 1) {
      note(b.dub, 'glass', t + dt, pitch(s, Number(part) - 2) + 24, duration, .044, .6, {h: .5});
    }
  }

  // Shared by the listening room and live fights. The first five attacks come from home:
  // 7---.642 4- in D Dorian. All six guests can voice the call in their key.
  const intervals = [0, -2, -5, -9, -5];
  // Keep the pitch contour, but let a stage write its own rhythm and gates.
  const signatureRhythm = {at: [0, 10, 12, 14, 16], gate: [8, 2, 2, 2, 6]};
  function motif(offset, tonic, rhythm = signatureRhythm) {
    const i = rhythm.at.indexOf(offset);
    return i < 0 ? null : [tonic + intervals[i], rhythm.gate[i]];
  }
  function signature({b, dt}, step, t) {
    const call = motif(step % 32, 74);
    if (call) note(b.room, 'glass', t, call[0], call[1] * dt, .23, 0,
      {a: .011, h: .53, s: .56, lp: 4400, end: 1400});
  }
  const synth = Object.freeze({note, noise, kick, snare, tom, hat, pad, lead,
    pitch, hz, minor, dorian, major, phrygian, motif});
  const album = [
    {title: 'Motif', bpm: home.bpm, play: signature},
    {title: 'Menu', bpm: home.bpm, original: 'menu'},
    {title: 'Bonus Rounds', bpm: bonus.bpm, original: 'bonus'},
    {title: 'The Difference Engine', bpm: 132, id: 'ada'},
    {title: 'Midnight at Bell Labs', bpm: 124, id: 'dennis'},
    {title: 'Full Steam Ahead', bpm: 120, id: 'grace'},
    {title: 'Canal Exceptions', bpm: 138, id: 'guido'},
    {title: 'Helsinki Hardcore', bpm: 152, id: 'linus'},
    {title: 'Sea of Tranquility', bpm: 126, id: 'margaret'}
  ];
  // The six opponent cuts are in roster order, independent of the tour order.
  const opponents = album.filter(cut => cut.id);
  function arrange(id, play) {
    const cut = opponents.find(cut => cut.id === id);
    if (!cut || cut.play || typeof play !== 'function') throw Error('Invalid arrangement: ' + id);
    cut.play = play;
  }
  // The sleeve and the sequencer use the same running order.
  const mixes = [1, 2, 3].flatMap(round => [{round, low: false}, {round, low: true}]);
  let choice = 0, variation = 0, liveMix = null;
  function mix(song) {
    Object.assign(song, liveMix || mixes[variation]);
  }
  function audition(row, version = 0) {
    if (name !== 'soundtrack' || !album[row] || !mixes[version]) return;
    // Only a health toggle shares the playhead. A new round or replay starts at zero.
    const keepBeat = row === choice && version !== variation && track?.round === mixes[version].round;
    choice = row;
    variation = version;
    if (keepBeat) mix(track);
    else startScene();
  }
  function meter(data) {
    if (track?.analyser && !muted && musicLevel && ac.state === 'running')
      track.analyser.getByteFrequencyData(data);
    else data.fill(0);
  }
  function startScene() {
    if (!ac) return;
    const t = ac.currentTime;
    if (track) {
      fade(0, t, .041);
    }
    const cut = name === 'soundtrack' ? album[choice] :
      liveMix && opponents[index].play ? opponents[index] : null;
    const scene = cut?.original || name;
    const s = scene === 'fight' || scene === 'versus' ? bouts[index] : scene === 'bonus' ? bonus :
      scene === 'select' ? pick : scene === 'ending' || scene === 'win' ? ending : home;
    const main = gain(duck, 0);
    track = {main, b: buses(main, scoreSpace), s, scene, stage: index, dt: 15 / (cut || s).bpm,
      next: t + .026, step: 0, play: cut && !cut.original ? cut.play : pulse};
    if (cut) mix(track);
    if (name === 'soundtrack') {
      track.analyser = ac.createAnalyser();
      track.analyser.fftSize = 1024;
      track.analyser.maxDecibels = -18;
      track.analyser.minDecibels = -83;
      track.analyser.smoothingTimeConstant = .74;
      main.connect(track.analyser);
    }
    fade(paused ? .23 : 1, t, .036);
    schedule();
  }
  function fade(level, t, length) {
    const volume = level * (['intro', 'menu', 'showcase', 'ending'].includes(track.scene) ? .9 : .73);
    for (const [node, factor] of [[track.main, 1], [track.b.verbSend, .23], [track.b.echoSend, .31]]) {
      node.gain.cancelScheduledValues(t);
      node.gain.setTargetAtTime(volume * factor, t, length);
    }
  }
  function schedule() {
    if (!ac || !track?.play || muted || ac.state === 'closed') return;
    const t = ac.currentTime;
    if (track.next < t - .045) track.next = t + .008;
    while (track.next < t + .148) {
      track.play(track, track.step++, track.next, synth);
      track.next += track.dt;
    }
  }

  // Tiny formant machine for the cabinet calls. A pulse train, aspiration
  // and four damped resonators follow each phoneme's vowel/pitch trajectory.
  // Format: formants in Hz, voicing, hiss volume and hiss centre frequency.
  const phonemes = {
    _: [400, 1600, 2600, 3500, 0, 0, 800],
    r: [408, 1270, 1625, 3200, .81, .035, 2000],
    e: [590, 1940, 2780, 3540, 1, .02, 2400],
    i: [292, 2620, 3370, 3900, .93, .035, 3100],
    y: [404, 2060, 2810, 3650, .91, .04, 3300],
    a: [833, 1270, 2610, 3340, 1, .045, 1700],
    o: [568, 1080, 2570, 3250, .98, .028, 1420],
    u: [368, 818, 2370, 3130, .87, .025, 2400],
    x: [475, 1270, 1630, 3480, .83, .024, 1620],
    d: [260, 1660, 2310, 3500, .11, .395, 3670],
    t: [400, 1800, 2600, 3350, 0, .78, 4300],
    s: [400, 1800, 2880, 3600, 0, .65, 6200],
    K: [303, 2130, 2210, 3300, 0, 1.58, 1740],
    k: [458, 1475, 2130, 3150, 0, .73, 1550],
    f: [500, 1500, 2540, 3200, 0, .44, 2250]
  };
  const calls = {
    start: 's125/169 _31/145 t34/158 r69/178 i167/161 _58/147 t34/147 _70/174 k58/191 o168/168 u64/153 _51/145 d31/140 x172/108',
    round: 'r87/172 e145/197 _28/208 d39/220 i214/285',
    go: 'f137/197 a148/181 e44/158 y77/144 _68/127 t46/123',
    ko: 'K48/222 e104/201 y31/192 i126/170 _149/231 o218/161 u178/112'
  };
  function synthCall(key) {
    if (!calls[key]) return;
    if (!speech[key]) {
      const line = calls[key].split(' ').map(token => {
        const [dur, pitch] = token.slice(1).split('/').map(Number);
        return [phonemes[token[0]], Math.round(24 * dur), pitch];
      });
      const sr = 24000, length = line.reduce((n, row) => n + row[1], 0);
      const buf = ac.createBuffer(1, length, sr), data = buf.getChannelData(0);
      const state = Array.from({length: 5}, () => ({a: 0, b: 0, z1: 0, z2: 0}));
      const levels = [.37, .29, .14, .087, .13];
      let f0 = line[0][2], phase = 0, last = 0, offset = 0, peak = 0;
      for (let j = 0; j < line.length; j++) {
        const [ph, len, dest] = line[j];
        const prev = j ? line[j - 1][0] : phonemes._;
        const next = j + 1 < line.length ? line[j + 1][0] : phonemes._;
        const plosive = [phonemes.K, phonemes.t, phonemes.d, phonemes.k].includes(ph);
        for (let i = 0; i < len; i++) {
          const blend = prev === phonemes._ ? 1 : Math.min(1, i / 683);
          if (i % 24 === 0) {
            for (let k = 0; k < 5; k++) {
              const tail = Math.max(0, i / len * .57 - .42);
              const center = k === 4 ? ph[6] : (prev[k] * (1 - blend) + ph[k] * blend) * (1 - tail) + tail * next[k];
              const r = Math.exp(-PI * [99, 127, 163, 219, 1932][k] / sr);
              state[k].a = 2 * r * Math.cos(TAU * center / sr);
              state[k].b = -r * r;
            }
          }
          phase += (f0 + (dest - f0) * i / len) / sr;
          let pulse = 0;
          if (phase >= 1) { phase -= 1; pulse = 1; }
          const hiss = rand() * 2 - 1;
          const voicing = Math.min(1, i / 105 + (prev[4] ? 1 : 0), (len - i) / 182 + (next[4] ? 1 : 0));
          const noiseEnv = Math.min(1, i / 44, (len - i) / 192) * (plosive ? 1.53 * Math.exp(-3 * i / len) : 1);
          const glottal = (pulse + hiss * .006) * ph[4] * voicing;
          let y = 0;
          for (let k = 0; k < 5; k++) {
            const z = state[k];
            const s = k === 4 ? hiss * ph[5] * noiseEnv * 1.66 : glottal;
            const v = s + z.a * z.z1 + z.b * z.z2;
            y += (v - z.z2) * levels[k];
            z.z2 = z.z1;
            z.z1 = v;
          }
          last += (y - last) * .75;
          data[offset++] = Math.tanh(last * .66) * Math.min(1, (length - offset) / 590);
          peak = Math.max(peak, Math.abs(data[offset - 1]));
        }
        f0 = dest;
      }
      for (let i = 0; i < length; i++) data[i] /= peak;
      speech[key] = buf;
    }
    return speech[key];
  }
  // One announcer mic. Fade out an interrupted cue on a countdown skip
  // instead of letting it play over the next word.
  let mic;
  function hush() {
    if (mic && mic.end > ac.currentTime) {
      ramp(mic.fader, 0);
      mic.src.stop(ac.currentTime + .016);
      ramp(duck, 1);
    }
    mic = null;
  }
  function speak(key, t) {
    const recording = takes[key], buffer = recording || synthCall(key);
    if (!buffer) return; // No synthesised names: omit just this winner call.
    hush();
    const src = ac.createBufferSource(), fader = ac.createGain();
    src.buffer = buffer;
    src.connect(fader);
    if (recording) {
      const echo = key === 'start' ? .56 : .29;
      fader.connect(gain(cabinet.room, 1.12 - echo));
      fader.connect(gain(cabinet.dub, echo));
    } else fader.connect(gain(cabinet.room, .377));
    // Let the two notes of the round bell lead “Ready?” so the previous
    // winner has room to finish, without delaying the start of play.
    const lead = key === 'round' ? .15 : key === 'ko' ? .085 : .026;
    const at = t + lead;
    dip(t, lead + buffer.duration - (key === 'start' ? .146 : .05), recording ? .33 : .41);
    mic = {src, fader, end: at + buffer.duration};
    src.start(at);
  }
  function dip(t, d, to = .55) {
    const level = duck.gain;
    level.cancelScheduledValues(t);
    level.setTargetAtTime(1 - (1 - to) * effectsLevel, t, .014);
    level.setTargetAtTime(1, t + d, .121);
  }
  // Cast timbres: paper clicks, saw pointer, naval sonar, bending reed,
  // branching pulses and a slow-orbit chime. The super plays the full motif.
  function cast(t, p, id, level) {
    const b = cabinet, s = bouts[id];
    const seq = [[0, 4, 7, 9, 11], [7, 6, 0, -3, -7], [0, 7, 4, 7, 11],
      [0, 1, 4, 3, 7], [-7, 0, 4, 2, 7], [0, 4, 6, 9, 11]][id];
    const size = [2, 3, 5][level];
    for (let i = 0; i < size; i++) {
      const time = t + i * (.036 + level * .012);
      const n = pitch(s, seq[i]) + (id === 1 ? 12 : 24);
      const pan = p * (1 - i * .36);
      note(i === size - 1 ? b.dub : b.room, s.lead, time, n, .19 + level * .095,
        .135 + level * .017, pan, {from: [0, 13, -1, -8, 7, -12][id], to: [-1, -15, -.04, 7, -7, 5][id], h: .18});
      if (id === 0) noise(b.dry, time, .064, .18, pan, 4900, 3200);
      if (id === 2 || id === 5) note(b.dub, 'sine', time, n + 12, .42, .05, -pan);
    }
    noise(b.room, t, .24 + .16 * level, .165, p, 325, 5300, 1.6, .056, .24);
    if (level) {
      note(b.dry, 'sub', t, 37, .41, .26, p * .4, {from: 25, to: -8});
      if (level === 2) {
        dip(t, .45);
        noise(b.dub, t + .055, .72, .24, -p, 5800, 160, .68, .09, .21);
        note(b.room, 'wire', t, 65, .64, .13, -p, {from: -24, slide: .46, to: 12, h: .54, lp: 370, end: 3200});
      }
    }
  }
  // Travel has its own gate on the dry FX bus. Cutting to a fight can silence
  // even the scheduled chimes, without muting the announcer or the score.
  let flight;
  function stopFlight() {
    if (flight) ramp(flight, 0);
    flight = null;
  }
  function travel(t, p, id, arriving) {
    stopFlight();
    flight = gain(cabinet.dry, 0);
    flight.gain.setValueAtTime(1, t);
    // The backing chord can change mid-flight. Tune the landing to the
    // current bar, but let the destination fighter supply the timbre.
    const step = track.step + (t - track.next) / track.dt;
    const n = pitch(track.s, track.s.roots[Math.max(0, step >> 4) % 8]) + 24;
    if (arriving) {
      note(flight, 'round', t, n - 12, .22, .16, p * .4, {from: 8, slide: .11, h: .2});
      note(flight, bouts[id].lead, t, n + 7, .19, .127, p * .64, {h: .27, lp: 4200, end: 1200});
      note(flight, 'glass', t + .066, n + 12, .39, .157, p * .62, {h: .28});
      note(flight, 'sine', t + .13, n + 24, .35, .036, -p * .28, {h: .24});
      return;
    }
    // A launch pulse, then rising air and a Doppler bend toward mid-screen.
    const glide = panTo(flight, p * .78);
    if (glide !== flight) {
      glide.pan.setValueAtTime(p * .78, t);
      glide.pan.linearRampToValueAtTime(0, t + .4);
    }
    note(glide, 'sub', t, n - 24, .28, .19, 0, {from: 15, slide: .12, h: .24});
    note(glide, 'mist', t, n + 7, .59, .118, 0, {from: -19, slide: .32, a: .08, h: .49, tail: .42, to: -12});
    noise(glide, t, .55, .205, 0, 380, 5400, 1.35, .125, .44);
    note(glide, 'glass', t + .135, n + 19, .33, .059, 0, {from: -12, slide: .18, h: .29, tail: .43, to: -7});
  }
  function fx(type, pan = 0, ix = 0) {
    if (!ac || muted || !effectsLevel) return;
    const t = ac.currentTime + .006, b = cabinet, p = clip(Number(pan) || 0), id = Math.abs(ix | 0) % 6;
    const blip = (n, delay = 0, d = .13, v = .134, tone = 'glass') =>
      note(b.room, tone, t + delay, n, d, v, p, {h: .19});
    switch (type) {
      case 'depart':
      case 'arrive':
        travel(t, p, id, type === 'arrive');
        break;
      case 'cursor':
        blip(77 + id, 0, .077, .159, 'reed');
        blip(89 + id, .031, .087, .127);
        break;
      case 'select':
        [62, 69, 74, 81].forEach((n, i) => blip(n, i * .043, .19, .14));
        break;
      case 'back':
        blip(69, 0, .117, .082, 'wire'); blip(62, .056);
        break;
      case 'win':
        speak('win' + id, t);
        break;
      case 'start':
      case 'round':
      case 'go':
      case 'timeout':
      case 'ko': {
        const knockout = type === 'ko' || type === 'timeout', go = type === 'go';
        if (type === 'timeout') dip(t, .45);
        else speak(type, t);
        if (type === 'round') {
          blip(69, 0, .82, .078);
          blip(76, .091, .97, .063);
        } else {
          kick(b, t, 1.1);
          noise(b.room, t, .63, .15, -.13, 5500, 385);
          note(b.dub, 'brass', t, knockout ? 55 : 50, .69, .167, .05,
            {from: go ? -11 : 7, to: knockout ? -32 : 12, h: .22, lp: 1340, end: 288});
          if (knockout) {
            tom(b, t + .115, 42, -.3);
            tom(b, t + .211, 36, .3);
          }
        }
        break;
      }
      case 'cast': cast(t, p, id, 0); break;
      case 'special': cast(t, p, id, 1); break;
      case 'super': cast(t, p, id, 2); break;
      case 'hit':
      case 'heavy': {
        const heavy = type === 'heavy', v = heavy ? 1 : .71;
        const pitch = 43 + rand() * 3;
        note(b.dry, 'sub', t, pitch, .285, .42 * v, p * .4, {from: 22, to: -22, slide: .129, h: .23});
        noise(b.room, t, .253, .55 * v, p, 3960, 349, .44, .002, .14);
        note(b.room, 'wire', t, pitch + 32, .17, .11 * v, p, {from: 10, to: -32});
        if (heavy) {
          dip(t, .158, .67);
          noise(b.room, t + .049, .43, .22, -p, 2890, 150);
          note(b.dry, 'sine', t + .023, 33, .47, .38, p * .37, {from: 14, to: -9});
        }
        break;
      }
      case 'block':
        noise(b.dry, t, .191, .248, p, 700, 3100, 1.53, .003, .21);
        note(b.room, 'reed', t, 46, .24, .24, p, {from: 12, to: -2, h: .22});
        blip(82, .018, .171, .071);
        break;
      case 'parry':
        noise(b.dry, t, .22, .204, p, 5500, 3950);
        [71, 83, 90].forEach((n, i) => note(b.dub, 'glass', t + .017 * i, n, .55, .128, p, {from: -7}));
        break;
      case 'landed':
        note(b.dry, 'sub', t, 40, .23, .32, p * .5, {from: 12, to: -18, slide: .1, h: .21});
        noise(b.room, t, .13, .3, p, 2000, 220, .4, .002, .09);
        break;
      case 'dash':
        noise(b.room, t, .269, .317, p, 334, 4400, .97, .041, .19);
        note(b.room, 'round', t, 53, .174, .18, p, {from: 15, to: -13});
        break;
      case 'jump':
        note(b.room, 'round', t, 62, .246, .142, p, {from: -17, slide: .61, to: 6, h: .32});
        noise(b.dry, t, .204, .132, p, 313, 2790);
        break;
      case 'combo':
        [0, 4, 7].forEach((n, i) => blip(n + 74 + id, .04 * i, .17, .107));
        break;
      case 'tick':
        blip(81, 0, .083, .142, 'round');
        noise(b.dry, t, .048, .123, p, 6400, 2280);
        break;
      case 'bug':
        [85, 67, 73, 52].forEach((n, i) => blip(n + id, i * .026, .065, .119, 'reed'));
        noise(b.dry, t + .075, .13, .16, p, 4100, 737);
        break;
      case 'repair':
        [57, 64, 76].forEach((n, i) => blip(n + id, i * .061, .24, .107));
        break;
      case 'secret':
      case 'clear':
        (type === 'secret' ? [76, 73, 69, 76, 81, 88] : [62, 66, 69, 74, 78, 81]).forEach((n, i) =>
          note(b.dub, 'glass', t + i * .075, n, .38 + .033 * i, .157, i % 2 ? .34 : -.34, {h: .27}));
        break;
    }
  }
  function scene(next, ix = 0, round = 0, low = false) {
    if (next === 'soundtrack') choice = variation = 0;
    if (next === 'settings') next = 'menu';
    if (next === 'initials') next = 'ending';
    if (next === 'menu' || next === 'pause') hush();
    if (next !== name || ix !== index) stopFlight();
    const isPause = next === 'pause';
    if (paused !== isPause && track) {
      fade(isPause ? .23 : 1, ac.currentTime, .07);
    }
    paused = isPause;
    if (paused) return;
    const n = Math.abs(ix | 0) % 6;
    // Only numbered fights use the album. Move Lab has no opponent round.
    // Retain the mix even before audio unlocks; pause leaves it untouched.
    const nextMix = next === 'fight' && round ? mixes.find(m => m.round === round && m.low === low) : null;
    const keepBeat = name === next && index === n && liveMix?.round === nextMix?.round;
    liveMix = nextMix;
    if (keepBeat) {
      if (liveMix && track) mix(track);
      return;
    }
    name = next;
    index = n;
    // The intro and menu are two arrangements of the home theme. Keep the
    // beat, scheduled notes and echo tails; only change future pulses.
    if (next === 'menu' && track?.scene === 'intro') {
      track.scene = next;
      track.stage = n;
      return;
    }
    startScene();
  }
  function unlock() {
    if (!window.AudioContext && !window.webkitAudioContext) return;
    if (!ac) setup();
    if (ac && (ac.state === 'suspended' || ac.state === 'interrupted')) ac.resume().catch(() => {});
  }
  // A short finite ramp avoids clicks while dragging and reaches exact zero.
  function ramp(node, to) {
    const t = ac.currentTime, g = node.gain, from = g.value;
    g.cancelScheduledValues(t);
    g.setValueAtTime(from, t);
    g.linearRampToValueAtTime(to, t + .015);
  }
  function setLevels(music, effects) {
    music = Number.isFinite(music) ? Math.max(0, clip(music)) : musicLevel;
    effects = Number.isFinite(effects) ? Math.max(0, clip(effects)) : effectsLevel;
    if (ac && music !== musicLevel) ramp(scoreOut, music);
    if (ac && effects !== effectsLevel) {
      ramp(effectsOut, effects);
      if (!effects) ramp(duck, 1); // Don't leave music ducked for an inaudible call.
    }
    musicLevel = music;
    effectsLevel = effects;
  }
  function mute(on) {
    muted = !!on;
    if (ac) ramp(output, muted ? 0 : .8);
  }
  window.music = Object.freeze({
    unlock, scene, fx, mute, setLevels, loadVoices, album, mixes, arrange, audition, meter,
    get running() { return ac?.state === 'running'; }
  });
})();
