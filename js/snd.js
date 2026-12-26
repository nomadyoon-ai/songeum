// 소리 틀. 노인의 짧은 말(v-), 배경(bgm-), 효과음(s-)을 Web Audio 로 낸다. 아이폰은 <audio> 의 크기를 코드로 못 바꾼다.
// 소리는 덧붙는 것이다: 꺼졌거나, 못 받았거나, 재생이 막혀도 화면은 원래 시간대로 끝까지 간다.
const Snd = (() => {
  const TAIL = .7;                     // 말 파일 끝의 울림(초). 길이에서 이만큼 뺀 때를 「말이 끝난 때」로 본다
  const LOW = .25, IDLE = .4;          // 배경음 크기: 말이 나올 때 / 말이 없을 때
  const CUT = .2;                      // 화면을 넘기면 앞 말이 잦아드는 시간
  const FX = { 's-page': .45, 's-seal': .55, 's-knot': .4, 's-brush': .3 };
  let ctx = null, voiceBus, fxBus, bgmBus;
  let idle = IDLE, low = LOW;
  let on = false, off = false;         // off: 사람이 스스로 껐다. 다음 화면에서도 꺼진 채로 둔다
  let turn = 0;                        // 화면이 바뀌거나 말을 끊을 때마다 오른다. 늦게 받은 앞 화면의 말은 버린다
  let broken = false;                  // 화면이 가려져 끊긴 말이 있다
  let now = null, end = 0, cues = [], fxs = [], bgm = null, bgmWant = '';
  const raw = new Map(), buf = new Map(), subs = [];
  const log = (kind, name, at, dur) => { if (window.sndLog) window.sndLog.push({ kind, name, at: performance.now() + (at - (ctx ? ctx.currentTime : 0)) * 1000, dur }); };

  const running = () => on && ctx && ctx.state === 'running' && !document.hidden;
  const bytes = n => {
    if (!raw.has(n)) raw.set(n, fetch('audio/' + n + '.mp3', { priority: n[0] === 'v' ? 'high' : 'low' }).then(r => { if (!r.ok) throw new Error(n); return r.arrayBuffer(); }).catch(() => { raw.delete(n); return null; }));
    return raw.get(n);
  };
  async function load(n) {
    if (buf.has(n)) return buf.get(n);
    const b = await bytes(n); if (!b || !ctx) return null;
    if (buf.has(n)) return buf.get(n);
    try { const d = await new Promise((ok, no) => { const p = ctx.decodeAudioData(b.slice(0), ok, no); if (p && p.catch) p.catch(no); }); buf.set(n, d); raw.delete(n); return d; } catch (e) { return null; }
  }
  // 미리 받기: 지금 화면과 다음 화면 것만 넘겨준다. 말을 먼저, 배경음은 나중에. 껐으면 받지 않는다
  const ready = list => { if (off) return; [...list].sort((a, b) => (b[0] === 'v') - (a[0] === 'v')).forEach(n => ctx ? load(n) : bytes(n)); };
  const has = n => buf.has(n);

  function duck(v, s) { if (bgm) { const g = bgmBus.gain, t = ctx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(v, t, s); } }
  function relax() { setTimeout(() => { if (ctx && ctx.currentTime >= end) duck(idle, .5); }, Math.max(0, end - ctx.currentTime + .25) * 1000); }

  function hush() { // 지금 말을 0.2초에 잦아들게 하고, 기다리던 말도 버린다
    turn++; cues.forEach(clearTimeout); cues = [];
    if (now && ctx) { const t = ctx.currentTime, g = now.g.gain; if (now.stop > t) { g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + CUT); try { now.src.stop(t + CUT + .02); } catch (e) {} if (end > t) log('cut', now.name, t + CUT, 0); } end = Math.min(end, t + CUT); now = null; }
  }
  function quietFx() { if (!ctx) return; const t = ctx.currentTime; fxs.forEach(f => { f.g.gain.cancelScheduledValues(t); f.g.gain.setTargetAtTime(0, t, .06); try { f.src.stop(t + .4); } catch (e) {} }); fxs = []; }

  // 말 하나. 앞 말이 아직 나오면 그 끝을 기다렸다 나온다. late 초보다 늦어지면 이미 지난 말이니 내지 않는다
  async function say(name, { late = 2.5, then } = {}) {
    if (!on || !ctx) return false;
    if (document.hidden) { broken = true; return false; }
    const my = turn, asked = performance.now(), d = await load(name); await live();
    if (!d || my !== turn || !running()) return false;
    const t = Math.max(ctx.currentTime + .02, end + .04);
    if ((performance.now() - asked) / 1000 + (t - ctx.currentTime) > late) return false;
    const src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = d; src.connect(g).connect(voiceBus); src.start(t);
    end = t + Math.max(.3, d.duration - TAIL); now = { src, g, name, stop: t + d.duration };
    log('say', name, t, d.duration - TAIL); duck(low, .12); relax();
    if (then) then(end - ctx.currentTime, t - ctx.currentTime);
    return true;
  }
  const cue = (sec, fn) => { const id = setTimeout(() => { cues = cues.filter(x => x !== id); fn(); }, sec * 1000); cues.push(id); };
  // 말이 끝날 때까지 남은 시간(초). 소리가 꺼졌거나 멈췄으면 0이라 화면은 기다리지 않는다
  const left = (gap = 0) => running() && now && end + gap > ctx.currentTime ? end + gap - ctx.currentTime : 0;

  async function fx(name, { gain = FX[name], dur = 0 } = {}) {
    if (!on || !ctx || document.hidden) return;
    const my = turn, d = await load(name); await live(); if (!d || my !== turn || !running()) return;
    const src = ctx.createBufferSource(), g = ctx.createGain(), t = ctx.currentTime + .01;
    src.buffer = d; g.gain.value = gain; src.connect(g).connect(fxBus); src.start(t);
    if (dur) { g.gain.setValueAtTime(gain, t + dur); g.gain.linearRampToValueAtTime(0, t + dur + .3); src.stop(t + dur + .32); }
    const f = { src, g }; fxs.push(f); src.onended = () => { fxs = fxs.filter(x => x !== f); };
    log('fx', name, t, dur || d.duration);
  }

  // 배경음: 같은 곡이면 이어 두고, 바뀌면 서로 겹쳐 넘긴다. 빈 이름이면 서서히 사라진다
  // 한 바퀴의 끝과 다음 바퀴의 처음을 XF초 겹쳐 이어지는 자리를 감춘다. 바퀴마다 들어가는 자리를 바꿔 같은 차례가 거듭 들리지 않게 한다(26.5초 곡, 큰 가락은 10.2초와 21초)
  const XF = 2.5, INTO = [0, 7.7], RISE = new Float32Array(33).map((_, i) => Math.sin(i / 32 * Math.PI / 2)), FALL = RISE.slice().reverse();
  function pass(b) {
    const src = ctx.createBufferSource(), g = ctx.createGain(), off = b.d.duration > 20 ? INTO[b.n % INTO.length] : 0, t = Math.max(b.next, ctx.currentTime), stop = t + b.d.duration - off;
    src.buffer = b.d; src.connect(g).connect(b.g); if (b.n) g.gain.setValueCurveAtTime(RISE, t, XF); g.gain.setValueCurveAtTime(FALL, stop - XF, XF - .01);
    src.start(t, off); b.srcs.push(src); b.n++; b.next = stop - XF; log('bgm-pass', b.name, t, stop - t);
    src.onended = () => { b.srcs = b.srcs.filter(x => x !== src); if (bgm === b) pass(b); };
  }
  const cutBgm = (b, at) => b.srcs.forEach(x => { try { x.stop(at); } catch (e) {} });
  async function music(name, fade = .8) {
    bgmWant = name; if (!on || !ctx) return;
    if (bgm && bgm.name === name) return;
    const drop = () => { if (!bgm) return; const t = ctx.currentTime, b = bgm; bgm = null; b.g.gain.cancelScheduledValues(t); b.g.gain.setValueAtTime(b.g.gain.value, t); b.g.gain.linearRampToValueAtTime(0, t + fade); cutBgm(b, t + fade + .05); log('bgm-end', b.name, t + fade, 0); };
    if (!name) return drop();
    const d = await load(name); if (!d || !on || bgmWant !== name || (bgm && bgm.name === name)) return;
    drop();
    const g = ctx.createGain(), t = ctx.currentTime;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 1.6); g.connect(bgmBus);
    bgm = { name, d, g, srcs: [], n: 0, next: t };
    bgmBus.gain.cancelScheduledValues(t); bgmBus.gain.setValueAtTime(end > t ? low : idle, t); log('bgm', name, t, 0);
    pass(bgm); pass(bgm); // 하나는 지금, 하나는 이어질 것. 하나가 끝날 때마다 그다음 것을 잡아 둔다
  }
  // 화면마다의 배경음 크기: 읽는 화면은 작게. 곡은 끊지 않고 크기만 옮긴다
  function level(v, s = .8) { if (v === idle) return; idle = v; low = Math.min(LOW, v * .62); if (ctx) { duck(ctx.currentTime < end ? low : idle, s); log('level', String(v), ctx.currentTime, 0); } }

  function start() { // 반드시 누르는 순간에 부른다
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    if (!ctx) {
      try { ctx = new C(); } catch (e) { return; }
      const bus = v => { const g = ctx.createGain(); g.gain.value = v; g.connect(ctx.destination); return g; };
      voiceBus = bus(1); fxBus = bus(1); bgmBus = bus(IDLE);
      const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, 22050); s.connect(voiceBus); s.start(0); // 옛 아이폰은 누르는 순간 무엇이든 한 번 울려야 풀린다
    }
    on = true; off = false; wake(); music(bgmWant); tell();
  }
  function stop() { on = false; off = true; hush(); quietFx(); if (ctx) { if (bgm) { const b = bgm, t = ctx.currentTime; bgm = null; b.g.gain.cancelScheduledValues(t); b.g.gain.setTargetAtTime(0, t, .05); cutBgm(b, t + .3); log('bgm-end', b.name, t + .3, 0); } } tell(); }
  function wake() { if (ctx && ctx.state !== 'running') { const p = ctx.resume(); if (p && p.catch) p.catch(() => {}); return p || Promise.resolve(); } return Promise.resolve(); }
  const live = () => running() ? null : Promise.race([wake(), new Promise(r => setTimeout(r, 1000))]); // 막 켰거나 막 돌아와 아직 깨어나는 중이면 잠깐 기다린다
  const tell = () => subs.forEach(f => f(on));

  // 화면이 가려지면 그 자리에서 멈추고, 돌아오면 배경음은 잇고 끊긴 말은 화면이 다시 부른다
  function hide() { if (!on || !ctx) return; broken = broken || end > ctx.currentTime || cues.length > 0; if (now) { try { now.src.stop(); } catch (e) {} log('cut', now.name, ctx.currentTime, 0); now = null; } end = 0; hush(); quietFx(); const p = ctx.suspend(); if (p && p.catch) p.catch(() => {}); }
  async function back(again) { if (!on || !ctx) return; const b = broken; broken = false; await wake(); if (b && again) again(); }
  // 전화가 왔다 가는 등으로 소리가 저절로 멈췄으면 다음에 누를 때 되살린다
  addEventListener('pointerdown', () => { if (on) wake(); }, true);
  addEventListener('pagehide', hide);

  return { start, stop, say, cue, fx, music, level, hush, quietFx, ready, has, left, running, hide, back, isOn: () => on, isOff: () => off, onChange: f => { subs.push(f); f(on); } };
})();
