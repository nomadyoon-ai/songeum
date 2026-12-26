// 손금비록 화면 시안: 화면 넘기기와 주소 이름. 판독·계산·결제는 없다(값은 예시 한 벌).
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const ROUTES = ['cover', 'tale-1', 'tale-2', 'tale-3', 'tale-4', 'tale-5', 'tale-6', 'tale-7', 'story-3', 'story-5', 'shoot', 'reading', 'look', 'mind', 'birth', 'enter', 'result', 'paywall', 'open', 'share'];
  const frame = $('#frame'), veil = $('#veil'), toastEl = $('#toast');
  const res = $('.scr[data-scr="result"]'), opened = $('.scr[data-scr="open"]');
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const state = { cal: 'solar', leap: false, y: '1995', m: '3', d: '15', hour: '', sex: '' };
  let cur = null, timer = 0, toastTimer = 0, lastW = 0, navCount = 0, keepNext = false, bought = false;
  // ── 소리 자리. 말은 화면 글과 같은 때에 나오고, 화면은 말이 남았을 때만 기다린다(꺼졌으면 원래 시간 그대로)
  const BGM = name => /^(cover|shoot|(story|tale)-\d)$/.test(name) ? 'bgm-story' : 'bgm-result'; // 손 읽기부터 풀이 끝까지 한 곡이 끊기지 않고 이어진다
  const LOUD = .4, READING = .3, level = name => /^(result|paywall|open|share)$/.test(name) ? READING : LOUD; // 읽는 화면에서는 작게
  const READ = [[.35, 'v-read-lamp'], [3.15, 'v-read-hand', 2.95], [3.2, 'v-palm-wide', 3], [6.85, 'v-finger-even', 6.75], [8.75, 'v-read-lines', 10], [11.45, 'v-read-money', 11.8], [15.45, 'v-read-done', 14.5], [17.85, 'v-hint-droop', 17.35]]; // [때, 말, 소리가 켜졌을 때]
  // 소리가 켜진 손 읽기의 시간표: [꺼졌을 때의 초, 켜졌을 때의 초]. 글과 금은 모두 이 자를 따라 옮겨진다. 말을 바꾸면 READ와 여기만 고친다
  const READ_AT = [[0, 0], [.3, .3], [2.6, 2.85], [3.1, 2.9], [6.3, 6.65], [6.6, 6.7], [8.5, 9.9], [8.7, 9.95], [11.2, 11.7], [11.4, 11.75], [15, 14.4], [15.4, 14.45], [17.7, 17.25], [17.8, 17.3], [21, 21.9]];
  const readAt = s => { const k = Math.max(1, READ_AT.findIndex(p => p[0] >= s)), [a, b] = READ_AT[k - 1], [c, d] = READ_AT[k]; return b + (s - a) * (d - b) / (c - a); };
  function readTime(el, voiced) {
    $$('[data-a]', el).forEach(x => {
      const s = x.style, k = x.dataset; if (k.d === undefined) { k.d = parseFloat(s.getPropertyValue('--d')) || 0; k.len = parseFloat(s.getPropertyValue('--dur')) || ''; }
      if (!s.getPropertyValue('--d')) return;
      const d = +k.d, n = +k.len; s.setProperty('--d', (voiced ? readAt(d) : d).toFixed(2) + 's');
      if (k.a === 'hold' && n) s.setProperty('--dur', (voiced ? readAt(d + n) - readAt(d) : n).toFixed(2) + 's');
    });
  }
  const filmVoices = () => ['v-film-found', 'v-el-' + Note.cur.free.season + '-' + filmNow[0], 'v-film-sheep', 'v-year-' + filmNow[1], 's-seal', 's-page', 's-brush'];
  let filmNow = ['vine', 'earn'];
  function soundReady(name) { // 지금 화면과 다음 화면 것만
    const n = +(/^story-(\d)$/.exec(name) || [])[1];
    if (name === 'cover') Snd.ready(['bgm-story', 's-page']);
    else if (!Snd.isOn()) return;
    else if (/^tale-/.test(name)) Snd.ready(['bgm-story', 's-page', 'v-story-3']);
    else if (n) Snd.ready(['bgm-story', 's-page', 'v-story-' + n, n < 5 ? 'v-story-5' : 'v-shoot']);
    else if (name === 'shoot') Snd.ready(['v-shoot', 'bgm-result', 's-brush', ...READ.map(r => r[1])]);
    else if (name === 'reading') Snd.ready([...READ.map(r => r[1]), 'v-look-one', 'v-look-ask']);
    else if (name === 'look') Snd.ready(['bgm-result', 'v-look-one', 'v-look-ask', 'v-look-clear', 'v-look-faint', 'v-look-none', 'v-birth-ask']);
    else if (name === 'birth') Snd.ready(['bgm-result', 'v-birth-ask', 'v-birth-hojeok', ...filmVoices()]);
    else if (name === 'enter') Snd.ready(['bgm-result', ...filmVoices()]);
    else if (/^(result|paywall|open|share)$/.test(name)) Snd.ready(['bgm-result', 's-knot', ...(name === 'open' ? ['s-brush', 's-seal'] : [])]);
  }
  function line() { // 멈춰 있는 화면의 말: 화면을 열 때, 소리를 켰을 때, 끊겼다 돌아왔을 때
    const o = { late: 12 }; // 글이 그대로 떠 있으니 늦게 받아도 말한다
    if (/^story-\d$/.test(cur)) Snd.say('v-' + cur, o);
    else if (cur === 'shoot') Snd.say('v-shoot', o);
    else if (cur === 'look') { if (!opening) Snd.say(answered ? 'v-look-' + told : 'v-look-ask', o); }
    else if (cur === 'birth' && (hojeok || !empty)) Snd.say(hojeok ? 'v-birth-hojeok' : 'v-birth-ask', o);
  }
  // 정한 때가 되었어도 말이 남았으면 그 끝(+gap초)까지 기다렸다가 넘어간다
  function whenQuiet(fn, gap) { const s = Snd.left(gap); if (s > .01) timer = setTimeout(() => whenQuiet(fn, gap), s * 1000 + 5); else fn(); }
  const pos = new Map(); // 세로로 긴 화면을 떠날 때의 자리: 「← 이전」으로 돌아오면 그 자리에서 잇는다

  // ── 화면 크기: 폭에 맞춰 늘이고(430까지), 남는 높이를 기준 px로 넘긴다
  function fit(force) {
    const de = document.documentElement, iw = Math.min(innerWidth, de.clientWidth || innerWidth), ih = Math.min(innerHeight, de.clientHeight || innerHeight);
    const typing = document.activeElement && document.activeElement.tagName === 'INPUT';
    if (!force && typing && iw === lastW) return; // 자판이 올라와 높이만 줄었을 때는 그대로 둔다
    lastW = iw;
    let s = Math.min(iw, 430) / 390, H = ih / s;
    if (H < 620) { s = ih / 620; H = 620; }
    if (H > 940) H = 940;
    const row = H < 780 ? 45 : 53, sheet = 6 * row + (row === 53 ? 74 : 66);
    // 표지는 변환 없이 실제 px로 그린다. 변환을 걸면 글자가 넘긴 화면보다 가늘게 보인다
    const raw = frame.classList.contains('raw');
    frame.style.transform = raw ? 'none' : `scale(${s})`;
    frame.style.width = raw ? 390 * s + 'px' : '';
    frame.style.marginLeft = raw ? -195 * s + 'px' : '';
    frame.style.top = Math.max(0, (ih - H * s) / 2) + 'px';
    frame.style.height = (raw ? H * s : H) + 'px';
    frame.style.setProperty('--H', H + 'px');
    frame.style.setProperty('--s', s);
    frame.classList.toggle('low', H < 780); // 이야기: 족자를 낮추고 옛 기록이 그림을 덜 가리게
    frame.classList.toggle('short', ih <= 690); // 넘긴 표지의 낮은 화면 규칙(높이 690 이하)
    frame.style.setProperty('--row', row + 'px');
    frame.style.setProperty('--sheet', sheet + 'px');
    frame.style.setProperty('--g-read', Math.min(1.2, Math.max(.45, (H - sheet - 65) / 387)).toFixed(3));
    frame.style.setProperty('--g-shoot', Math.min(1.15, Math.max(.5, (H - 432) / 412)).toFixed(3));
  }

  // ── 주소 이름으로 화면 보이기
  const wallTop = () => $('#wall').offsetTop;
  // ── 결과 영상(11초). 시간은 영상이 아니라 시계로 잰다: 영상이 안 돌아도 글이 나오고 결과로 간다
  const film = $('#film'), fv = [1, 2, 3].map(n => $('#film-' + n));
  const FILM_MS = 11100, FILM_AT = [0, 3750, 5600], INK = 8.65, INK_LEN = 1.6; // 장면마다 시작하는 때, 글씨를 쓰기 시작하는 때와 쓰는 길이(초). 소리가 켜졌으면 노인의 말에 맞춘다
  let fts = [], filmFrom = 0, filmSeen = '';
  // 바꿔 끼우는 것: 타고난 기운 열 · 해의 갈래 넷. 보통 흐름은 예시 사람 것(덩굴, 버는 해)
  const EL = { tree: '큰 나무로군', vine: '덩굴이로군', sun: '해로군', lamp: '등불이로군', mount: '산이로군', soil: '밭흙이로군', iron: '무쇠로군', gold: '고운 쇠로군', water: '큰물이로군', dew: '이슬이로군' };
  const YR = { earn: '버는 해일세.', pick: '골라 버는 해일세.', keep: '지키는 해일세.', firm: '다지는 해일세.' };
  const READY = 'tree vine sun lamp mount soil iron gold water dew earn pick keep firm'.split(' '); // 아직 안 나온 영상은 고르지 못하게 한다
  const want = { el: 'vine', yr: 'earn' };
  const ROOT = { vine: [52, 61], lamp: [55, 54.5], soil: [53, 50], gold: [52, 54.5], dew: [53, 61], tree: [55.5, 61.5], sun: [55, 59.5], mount: [54.5, 57.5], iron: [55.5, 59.5], water: [52, 60] }; // 그림의 뿌리 자리(9:16 화면의 %): 손금에서 풀린 실이 여기로 모인다
  function threads(el) {
    const [X, Y] = ROOT[el] || ROOT.vine, x = Math.round(((X - 29) / 56 * 720 - 89) / .7326), y = Math.round(((Y - 16) / 42 * 960 - 249) / .7326);
    const g = $$('#film .go');
    g[0].setAttribute('d', `M84 553 C40 640 60 800 130 ${y - 175} S${x - 21} ${y - 65} ${x} ${y}`);
    g[1].setAttribute('d', `M178 658 C120 700 150 ${y - 215} ${x - 63} ${y - 145} S${x + 9} ${y - 55} ${x} ${y}`);
    g[2].setAttribute('d', `M500 912 C560 930 520 ${y - 65} ${x + 147} ${y - 55} S${x + 17} ${y - 45} ${x} ${y}`);
  }
  let filmPick = false;
  function filmSet(el, yr) { // 그 사람 것 두 편만 받는다
    [[fv[1], el], [fv[2], yr]].forEach(([v, k]) => {
      const end = 'img/film-' + k + '.jpg';
      if (v.dataset.end === end) return;
      v.preload = 'none'; v.removeAttribute('poster'); v.dataset.end = end; v.src = 'video/film-' + k + '.mp4';
    });
    filmNow = [el, yr]; threads(el); $('#film-sea').textContent = Note.cur.free.sea; $('#film-el').textContent = EL[el]; $('#film-yr').textContent = YR[yr];
  }
  const showPick = () => $$('.pick button').forEach(b => {
    const k = b.dataset.el || b.dataset.year;
    b.disabled = !READY.includes(k); b.setAttribute('aria-pressed', String(k === want.el || k === want.yr));
  });
  $$('.pick button').forEach(b => b.addEventListener('click', () => { if (b.dataset.el) want.el = b.dataset.el; else want.yr = b.dataset.year; showPick(); }));
  $('#pick-go').addEventListener('click', () => { filmPick = true; go('enter'); });
  showPick();
  function filmStop() { fts.forEach(clearTimeout); fts = []; film.className = 'film'; film.hidden = true; fv.forEach(v => { v.pause(); v.classList.remove('on'); }); res.classList.remove('locked', 'tl', 'play'); }
  function filmLoad() { fv.forEach(v => { if (v.preload !== 'auto') { v.preload = 'auto'; v.load(); } }); } // 생년월일 화면에서 미리 받는다
  function filmPlay() {
    film.hidden = false; filmFrom = Date.now(); res.classList.add('locked');
    if (document.hidden) return; // 가려진 채로는 시작하지 않는다. 돌아오면 아래 visibilitychange 가 시작한다
    if (reduce) film.classList.add('still');
    else {
      filmLoad(); void film.offsetWidth; film.classList.add('play');
      fv.forEach((v, i) => fts.push(setTimeout(() => {
        const run = fts; let done = false;
        const on = () => { if (run === fts && !done) { done = true; v.classList.add('on'); } };
        const still = () => { if (run === fts && !done) { on(); v.preload = 'none'; v.poster = v.dataset.end; v.load(); } }; // 못 돌거나 0.9초 안에 못 받으면 끝 그림을 대신 보인다
        try { v.currentTime = 0; } catch (e) {}
        v.play().then(on, still); fts.push(setTimeout(still, 900));
      }, FILM_AT[i])));
    }
    inkReady(); filmVoice();
    timer = setTimeout(() => whenQuiet(filmEnd, 1), reduce ? 2200 : FILM_MS); // 소리가 켜졌으면 마지막 말이 끝나고 1초 뒤(도장을 볼 틈)
  }
  function filmVoice() {
    const [found, el, sheep, year] = filmVoices(), s = (t, n, o) => Snd.cue(t, () => Snd.say(n, o));
    Snd.hush(); film.style.removeProperty('--seal');
    if (reduce) return s(.3, year);
    s(.15, found); s(3.4, el, { late: 1 }); s(5.5, sheep, { late: 1 });
    Snd.cue(8.02, () => Snd.fx('s-page', { gain: .26 })); // 족자가 펼쳐지는 소리: 파일에서 가장 큰 자리가 0.35초라 아래 축이 닿는 때와 맞는다
    // 글씨는 마지막 말의 첫소리에 첫 획, 말끝에 마지막 획. 도장은 그다음에 찍힌다. 말이 없으면 정한 때에
    let told = false; const wait = Snd.running() && Snd.has(year);
    const write = (from, len) => { told = true; film.style.setProperty('--seal', ((Date.now() - filmFrom) / 1000 + from + len + .06).toFixed(2) + 's'); inkGo(from, len); Snd.cue(from, () => Snd.fx('s-brush', { gain: .22, dur: len })); Snd.cue(from + len + .06, () => Snd.fx('s-seal')); };
    s(INK - .05, year, { late: 1.2, then: (end, from) => { if (!told) write(from, end - from); } });
    fts.push(setTimeout(() => { if (!told) write(0, INK_LEN); }, (INK + (wait ? .7 : 0)) * 1000));
  }
  // 족자의 글씨: 먹이 닿는 때를 미리 재 두고(가려진 동안 0.1초 안팎), 때가 되면 획을 따라 쓴다
  const inkBox = $('#film-ink'); let ink = null, inkKey = '', inkRaf = 0;
  function inkLines(a, b, fam) { // 내년은 / 버는 / 해일세. 가운데 해 이름이 가장 크고, 긴 이름은 종이 폭에 맞춰 줄인다
    const W = inkBox.clientWidth, H = inkBox.clientHeight, k = b.lastIndexOf(' '), mid = b.slice(0, k), g = document.createElement('canvas').getContext('2d');
    g.font = '700 100px ' + fam; const small = 52, big = Math.min(88, (W - 60) * 100 / (g.measureText(mid).width - 4 * (mid.length - 1)));
    const gap = H * .062, near = H * .07, seal = 64, y = (H - small * 1.8 - big * .9 - gap * 2 - near - seal) * .49, y2 = y + small * .9 + gap, y3 = y2 + big * .9 + gap, y4 = y3 + small * .9 + near;
    inkBox.parentNode.style.setProperty('--seal-y', y4.toFixed(1) + 'px');
    return { lines: [{ text: a, y: y + small * .83, size: small }, { text: mid, y: y2 + big * .83, size: big }, { text: b.slice(k + 1), y: y3 + small * .83, size: small }].map(l => ({ ...l, x: W / 2 })), from: [W / 2, 0], to: [W / 2, y4 + seal / 2] };
  }
  async function inkReady() {
    const a = $('.han [data-yr]').textContent, b = $('#film-yr').textContent, key = a + b, fam = getComputedStyle($('.film .w1')).fontFamily; cancelAnimationFrame(inkRaf);
    if (ink && inkKey === key) { reduce ? ink.full() : ink.clear(); return; }
    ink = null; inkKey = key;
    try { await Promise.race([document.fonts.load('700 52px ' + fam, a + b), new Promise(r => setTimeout(r, 2500))]); } catch (e) {}
    if (inkKey !== key || film.hidden || !inkBox.clientWidth) { if (inkKey === key) inkKey = ''; return; }
    ink = Ink.make(inkBox, { ...inkLines(a, b, fam), family: fam, spacing: -.04, ratio: Math.min(2.5, Math.max(2, (devicePixelRatio || 1) * 1.1)) });
    if (reduce) ink.full();
  }
  function inkGo(from, len) {
    cancelAnimationFrame(inkRaf); const t0 = performance.now() + from * 1000, run = fts;
    const step = () => { if (run !== fts) return; const s = (performance.now() - t0) / 1000; if (!ink) { inkRaf = requestAnimationFrame(step); return; } if (s > len + .9) { ink.full(); return; } ink.draw(s, len); inkRaf = requestAnimationFrame(step); };
    step();
  }
  function filmEnd() { // 다 봤거나 눌러서 건너뛰었을 때. 여기서 잠금이 풀린다
    clearTimeout(timer); fts.forEach(clearTimeout); fts = [];
    film.classList.toggle('early', !reduce && Date.now() - filmFrom < 9000); film.classList.remove('play', 'still'); film.classList.add('off'); if (ink) ink.full(); res.classList.remove('locked'); res.classList.add('tl'); void res.offsetWidth; res.classList.add('play');
    settle('result'); Snd.hush(); Note.enter(res); Snd.level(READING, 1.2);
    fts.push(setTimeout(() => { film.hidden = true; fv.forEach(v => v.pause()); }, 720), setTimeout(() => res.classList.remove('tl', 'play'), 2600));
  }
  // 보는 중에 화면이 가려지면(알림을 누르고 다녀오는 경우 등) 글은 멈추고 영상은 넘어가 어긋난다.
  // 그래서 가려지는 순간 모두 멈추고, 돌아오면 처음부터 다시 보인다. 마지막 큰 글씨까지 봤으면 결과로 보낸다
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) Snd.hide(); else Snd.back(line);
    if (film.hidden || film.classList.contains('off')) return;
    if (!document.hidden) { filmPlay(); return; }
    if (reduce || Date.now() - filmFrom > 10400) { filmEnd(); return; }
    clearTimeout(timer); filmStop(); film.hidden = false; res.classList.add('locked');
  });
  film.addEventListener('click', e => { e.stopPropagation(); if (Date.now() - filmFrom > 500 && !film.classList.contains('off')) filmEnd(); }); // 0.5초 안의 두 번 누름은 넘긴다

  function show(name) {
    if (!ROUTES.includes(name)) name = 'cover';
    clearTimeout(timer); filmStop(); payStop(); Snd.hush(); Snd.quietFx();
    if (/^(cover|shoot|enter)$/.test(name)) payFresh(); else if (bought && /^(result|paywall)$/.test(name)) { settle('open'); name = 'open'; keepNext = true; } // 이미 연 사람에게는 유료 벽을 다시 보이지 않는다
    if (name !== 'result' && name !== 'paywall') notice('');
    if (name === 'enter' && filmPick) filmSet(want.el, want.yr); else if (name === 'birth' || name === 'enter') filmSet(...Note.cur.free.film);
    filmPick = false; if (name === 'birth') filmLoad();
    if (name === 'cover' || name === 'shoot') filmSeen = '';
    closePanel();
    if (name === 'birth') resetAsk();
    if (name === 'reading') { tell(''); mindSet(''); }
    if (name === 'look') lookStart();
    if (name === 'mind') mindStart();
    prev = cur;
    if (name === 'shoot') markShoot(); else via = '';
    const scrName = name === 'enter' || name === 'paywall' ? 'result' : name;
    const el = $(`.scr[data-scr="${scrName}"]`);
    const was = $('.scr.scroller.on'); if (was && was !== el) pos.set(was, was.scrollTop);
    $$('.scr.on').forEach(x => x !== el && x.classList.remove('on'));
    el.classList.add('on');
    if (frame.classList.contains('raw') !== (scrName === 'cover')) { frame.classList.toggle('raw', scrName === 'cover'); fit(true); }
    cur = name;
    const keep = keepNext || prev === 'share' || (bought && name === 'open'); keepNext = false; // 카드를 보고 오거나 다시 들어온 사람은 읽던 자리로

    // 장면 영상: 보이는 화면의 것만 돌린다. data-on 이 붙은 것은 그 주소일 때만 처음부터.
    $$('video:not([data-hold])').forEach(v => {
      const on = v.closest('.scr') === el && (!v.dataset.on || v.dataset.on === name);
      if (on && !reduce) { if (v.dataset.on) v.currentTime = 0; v.play().catch(() => {}); } else v.pause();
    });

    soundReady(name); Snd.music(BGM(name)); Snd.level(level(name));
    if (/^(story|tale)-/.test(name) && /^(cover|story-|tale-)/.test(prev || '')) Snd.fx('s-page');
    if (/^(story-|shoot|birth)/.test(name)) Snd.cue(.45, line);

    if (name === 'birth') timer = setTimeout(() => whenQuiet(sayEmpty, .5), 3000);
    if (name === 'reading') {
      const voiced = Snd.running() && !reduce && READ.every(r => Snd.has(r[1])), at = s => voiced ? readAt(s) : s;
      el.classList.toggle('voiced', voiced); readTime(el, voiced);
      if (reduce) Snd.cue(.3, () => Snd.say('v-hint-droop'));
      else {
        READ.forEach(([t, n, v = t]) => Snd.cue(voiced ? v : t, () => Snd.say(n)));
        Snd.cue(at(5.3), () => Snd.fx('s-brush', { gain: .1, dur: .8 })); Snd.cue(at(12), () => Snd.fx('s-brush', { gain: .1, dur: .8 })); // 붓 소리는 첫 줄과 두뇌선 줄에만
      }
      el.classList.remove('play'); void el.offsetWidth; el.classList.add('play');
      timer = setTimeout(() => whenQuiet(() => replace('look'), .3), reduce ? 3500 : at(21) * 1000); // 마지막 한마디는 세 줄이라 3초쯤 머문다
    }
    if (scrName === 'result') {
      if (name === 'enter') { res.scrollTop = 0; filmPlay(); } else if (keep && pos.has(res)) res.scrollTop = pos.get(res);
      else res.scrollTop = name === 'paywall' ? wallTop() : 0;
      if (name !== 'enter') Note.enter(res);
    }
    if (name === 'open') {
      opened.scrollTop = keep && pos.has(opened) ? pos.get(opened) : 0; Note.enter(opened);
    }
    sideSnd();
    $$('.jump button').forEach(b => b.setAttribute('aria-current', String(b.dataset.go === cur)));
  }
  // 손 내밀기의 「← 이전」은 온 곳(표지 또는 이야기 몇째 장)으로 간다. 온 곳은 방문 기록에 같이 적어 둔다
  let from = 'cover', via = '', prev = '';
  const side = $('#snd-side');
  function sideSnd() { const s = [res, opened].find(x => x.classList.contains('on')); side.hidden = !s || s.scrollTop < 40 || (s === res && res.classList.contains('locked')); }
  [res, opened].forEach(s => s.addEventListener('scroll', sideSnd, { passive: true }));
  function markShoot() { if (!via) return; try { history.replaceState({ from, direct: via === from }, ''); } catch (e) {} via = ''; }
  function leaveShoot() { const st = history.state || { from }; if (st.direct && navCount > 0) back(st.from); else go(st.from || 'cover'); }
  function go(name) { if (name === 'shoot') { via = cur; if (/^(cover|(story|tale)-\d)$/.test(cur)) from = cur; } navCount++; if (location.hash.slice(1) === name) show(name); else location.hash = name; }
  function replace(name) { try { location.replace('#' + name); } catch (e) { location.hash = name; } }
  function settle(name) { cur = name; try { history.replaceState(null, '', '#' + name); } catch (e) {} }
  function back(fallback) { keepNext = true; if (navCount > 0) { navCount--; history.back(); } else go(fallback); }
  addEventListener('hashchange', () => show(location.hash.slice(1)));

  // 결과를 내려 유료 벽에 닿으면 주소 이름도 #paywall로 바뀐다
  res.addEventListener('scroll', () => {
    if (res.scrollTop > 600) knotLoad(); // 유료 벽에 가까워지면 매듭 그림을 미리 받는다
    if (cur !== 'result' && cur !== 'paywall') return;
    const want = res.scrollTop >= wallTop() - res.clientHeight * .5 ? 'paywall' : 'result';
    if (want !== cur) settle(want);
  }, { passive: true });

  // ── 결제 앞뒤. 시안이라 돈은 오가지 않고, 겪게 될 화면만 차례로 보인다
  // 결제창으로 감(go) → 결제창(win) → 확인(check) → 열림 · 취소 · 실패 · 확인이 늦음
  const payBox = $('#pay'), knot = $('#knot'), knotImg = new Image(), KW = 620, KH = 560, KCOL = 7, KN = 28; // 끈 그림 한 장: 가로 7칸, 모두 28칸
  const SAY = {
    go: ['결제창으로 갑니다.', '읽던 자리는 그대로 두겠습니다.', 1500], win: ['', '', 1500],
    check: ['결제를 확인하고 있습니다.', '화면을 닫지 말고 잠시만 기다려 주세요.', 1600],
  };
  const NOTE = { cancel: ['결제하지 않고 돌아왔습니다.', '', ''], fail: ['결제가 되지 않았습니다.', '돈은 빠져나가지 않았습니다.', '결제사가 알려 준 까닭이 들어갈 자리'] };
  let pts = [], knotRaf = 0, untying = false;
  const later = (ms, fn) => pts.push(setTimeout(fn, ms));
  function payStop() { if (untying === 'now') return; pts.forEach(clearTimeout); pts = []; cancelAnimationFrame(knotRaf); payBox.hidden = true; payBox.className = 'pay'; untying = false; $$('.was.hide', opened).forEach(e => { e.classList.remove('hide', 'first'); e.removeAttribute('style'); }); }
  function payFresh() { bought = false; notice(''); $('#late').hidden = true; $('#buy').hidden = false; }
  function notice(k) { const n = NOTE[k]; $('#notice').hidden = !n; if (n) { $('#notice-a').textContent = n[0]; $('#notice-b').textContent = n[1]; $('#notice-c').textContent = n[2]; } $('#pay-label').textContent = k === 'fail' ? '다시 결제하기' : '가린 곳 모두 열기'; }
  function near(el) { // 알릴 것이 화면 밖이면 보일 만큼만 옮긴다. 보이면 읽던 자리 그대로
    const s = +getComputedStyle(frame).getPropertyValue('--s') || 1, r = el.getBoundingClientRect(), v = res.getBoundingClientRect(), over = (r.bottom - v.bottom) / s + 20, up = (r.top - v.top) / s - 20;
    if (over > 0) res.scrollTop += Math.min(over, up); else if (up < 0) res.scrollTop += up;
  }
  function knotDraw(f) { // 끈은 화면 위아래 끝까지 이어진다: 그림의 맨 윗줄과 맨 아랫줄을 늘여 잇는다
    const w = payBox.clientWidth, h = payBox.clientHeight, q = Math.min(3, (devicePixelRatio || 1) * 1.1), c = knot.getContext('2d');
    if (knot.width !== Math.round(w * q)) { knot.width = Math.round(w * q); knot.height = Math.round(h * q); }
    c.setTransform(q, 0, 0, q, 0, 0); c.clearRect(0, 0, w, h); if (!knotImg.naturalWidth || f >= KN) return;
    const W = w * 1.22, H = W * KH / KW, x = (w - W) / 2, y = h * .37 - H * .4, X = f % KCOL * KW, Y = Math.floor(f / KCOL) * KH;
    if (y > 0) c.drawImage(knotImg, X, Y + 1, KW, 1, x, 0, W, y + 1);
    c.drawImage(knotImg, X, Y + 1, KW, KH - 2, x, y, W, H);
    if (y + H < h) c.drawImage(knotImg, X, Y + KH - 2, KW, 1, x, y + H - 1, W, h - y - H + 1);
  }
  const knotLoad = () => { if (!knotImg.src) { knotImg.src = 'img/knot.webp'; knotImg.decode && knotImg.decode().catch(() => {}); } };
  function pay(end, steps = ['go', 'win', 'check'], slow = 1) {
    if (!payBox.hidden) return;
    knotLoad(); notice(''); payStop(); payBox.hidden = false; side.hidden = true; const top = res.scrollTop; let t = 0;
    knotDraw(0); if (!knotImg.complete) knotImg.addEventListener('load', () => { if (!payBox.hidden && !untying) knotDraw(0); }, { once: true });
    steps.forEach(k => { later(t, () => { payBox.className = 'pay in ' + k; $('#pay-a').textContent = SAY[k][0]; $('#pay-b').textContent = SAY[k][1]; }); t += SAY[k][2] * slow; });
    later(t, () => {
      if (end === 'ok') return payOpen();
      payStop(); sideSnd(); res.scrollTop = top;
      if (end === 'late') { $('#buy').hidden = true; $('#late').hidden = false; near($('#late')); }
      else if (NOTE[end]) { notice(end); near($('#buy')); }
      else toast('시안: 확인하는 화면까지 보여 드렸습니다.');
    });
  }
  // 열리는 장면(3.7초): 매듭이 풀려 양옆으로 빠지고, 빛이 위에서 내려오며 흐린 자리가 차례로 걷힌다. 첫 답이 가장 천천히
  function payOpen() {
    const s = +getComputedStyle(frame).getPropertyValue('--s') || 1;
    untying = 'now'; settle('open'); payFresh(); bought = true; show('open'); side.hidden = true;
    const all = $$('.was', opened), H = opened.clientHeight, y = e => (e.getBoundingClientRect().top - opened.getBoundingClientRect().top) / s;
    opened.scrollTop = y(all[0]) + opened.scrollTop - H * .4; pos.set(opened, opened.scrollTop);
    if (reduce) { untying = false; payStop(); sideSnd(); return toast('결제됐습니다.'); }
    untying = true; pts.forEach(clearTimeout); pts = [];
    $('#pay-a').textContent = '결제됐습니다.'; $('#pay-b').textContent = ''; Snd.fx('s-knot');
    all.forEach((e, i) => { const at = y(e); if (at > H || at < -200) return; e.classList.add('hide'); e.classList.toggle('first', !i); e.style.setProperty('--w', (i ? 1.75 + .95 * at / H : 1.95).toFixed(2) + 's'); });
    payBox.className = 'pay in open'; const t0 = performance.now();
    const KEY = [[.15, 0], [.45, 3], [.8, 9], [1.95, 27.9]]; // [초, 칸]: 매듭이 조금 버티다 풀린다
    const step = () => { const u = (performance.now() - t0) / 1000; let f = 0; if (u >= 1.95) f = KN; else for (let i = 1; i < KEY.length; i++) if (u >= KEY[i - 1][0]) { const [a, m] = KEY[i - 1], [b, n] = KEY[i]; f = Math.floor(m + (n - m) * Math.min(1, (u - a) / (b - a))); } knotDraw(f); if (f < KN) knotRaf = requestAnimationFrame(step); };
    step(); later(3700, payEnd);
    payBox.dataset.at = Date.now();
  }
  function payEnd() { payStop(); sideSnd(); }
  payBox.addEventListener('click', e => { e.stopPropagation(); if (untying && Date.now() - payBox.dataset.at > 400) payEnd(); }); // 열리는 장면은 누르면 건너뛴다
  function payCase(k) {
    closePanel();
    if (k === 'again' || k === 'done') { // 이미 연 사람: 읽던 대목부터, 또는 마지막 봉 앞에서
      const s = +getComputedStyle(frame).getPropertyValue('--s') || 1; payFresh(); bought = true; go('open');
      return setTimeout(() => { const e = k === 'done' ? $('#bong') : $('.nt[data-k="돈"] .nt-q', opened); opened.scrollTop += (e.getBoundingClientRect().top - opened.getBoundingClientRect().top) / s - (k === 'done' ? 0 : 60); if (k === 'again') toast('읽던 곳부터 이어집니다.'); }, 60);
    }
    payFresh(); knotLoad(); go('paywall');
    setTimeout(() => { near($('#buy')); k === 'wait' ? pay('wait', undefined, 1.6) : pay(k, k === 'ok' || k === 'late' ? ['check'] : ['win'], k === 'late' ? 1.6 : 1); }, 500);
  }

  // ── 한 줄 알림, 올라오는 장
  function toast(text, ms = 2400) {
    toastEl.textContent = text; toastEl.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { toastEl.hidden = true; }, ms);
  }
  let opener = null;
  function openPanel(id, from) {
    opener = from || null;
    $$('.panel', veil).forEach(p => { p.hidden = p.dataset.panel !== id; });
    veil.hidden = false;
    const p = $(`.panel[data-panel="${id}"]`); p.scrollTop = 0;
    p.tabIndex = -1; p.focus({ preventScroll: true });
  }
  function closePanel() {
    if (veil.hidden) return;
    veil.hidden = true;
    if (opener && opener.isConnected) opener.focus({ preventScroll: true });
    opener = null;
  }

  // ── 생년월일
  const birth = { y: $('#birth-y'), m: $('#birth-m'), d: $('#birth-d') };
  const birthLabel = () => `${state.y}년 ${state.m}월 ${state.d}일생` + (state.cal === 'lunar' ? ' (음력)' : '');
  function applyState() {
    $$('[data-cal]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cal === state.cal)));
    $$('[data-sex]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.sex === state.sex)));
    const leap = $('#leap'); leap.hidden = state.cal !== 'lunar'; leap.setAttribute('aria-pressed', String(state.leap));
    for (const k in birth) birth[k].value = state[k];
    $('#hour-btn').textContent = state.hour || '모르겠습니다';
    $$('.hours li').forEach(li => li.classList.toggle('on', $('button', li).dataset.hour === state.hour));
    $$('.js-birth').forEach(e => { e.textContent = birthLabel(); });
  }
  for (const k in birth) birth[k].addEventListener('input', () => { birth[k].value = birth[k].value.replace(/\D/g, ''); });
  // 호적 줄(결정 25): 해를 다 적었을 때(네 자리가 찼을 때, 또는 네 자리인 채로 칸을 떠날 때) 노인의 말이 바뀐다
  const ask = $('#birth-ask'), ASK0 = ask.innerHTML, HOJEOK = '호적에 올린 날 말고<br>실제로 난 날을<br>일러주게.';
  // 묻는 말 뒤에 빈 장 이야기를 잇는다(결정 24). 결과 영상의 「찾았네. 여태 비어 있었군.」이 이 말을 받는다. 적는 동안 머물고, 호적 줄이 나오면 물러난다
  const EMPTY = '그날 이 책에도<br>빈 장이 하나 생겼거든.<br>그 장을 찾아야 하네.';
  let hojeok = false, empty = false;
  function sayEmpty() {
    if (hojeok || cur !== 'birth') return;
    empty = true; Snd.hush(); ask.classList.add('swap');
    setTimeout(() => { if (hojeok || !empty) return; ask.innerHTML = EMPTY; ask.classList.remove('swap'); }, reduce ? 0 : 280);
  }
  function resetAsk() { hojeok = empty = false; ask.classList.remove('swap'); ask.innerHTML = ASK0; }
  function sayHojeok() {
    if (hojeok || birth.y.value.length !== 4) return;
    hojeok = true; ask.classList.add('swap');
    setTimeout(() => { if (!hojeok) return; ask.innerHTML = HOJEOK; ask.classList.remove('swap'); if (cur === 'birth') { Snd.hush(); Snd.say('v-birth-hojeok'); } }, reduce ? 0 : 280);
  }
  birth.y.addEventListener('input', sayHojeok); birth.y.addEventListener('blur', sayHojeok);
  $('#birth-form').addEventListener('submit', e => {
    e.preventDefault();
    const y = +birth.y.value, m = +birth.m.value, d = +birth.d.value, note = $('#birth-note');
    if (!(y >= 1900 && y <= 2026 && m >= 1 && m <= 12 && d >= 1 && d <= 31)) {
      note.textContent = '태어난 해, 달, 날을 숫자로 적어 주세요.'; note.classList.add('err'); return;
    }
    if (!state.sex) { note.textContent = '여자인지 남자인지 골라 주세요.'; note.classList.add('err'); return; } // 큰 물길을 앞으로 셀지 뒤로 셀지 갈린다(결정 53)
    note.textContent = '생년월일은 저장하거나 공유하지 않아요.'; note.classList.remove('err');
    Object.assign(state, { y: String(y), m: String(m), d: String(d) });
    applyState(); document.activeElement.blur(); fit(true);
    const who = state.cal === 'solar' && Note.people.find(p => p.free.birth.y === y && p.free.birth.m === m && p.free.birth.d === d); if (who) { usePerson(who.free.id); showPeople(); } // 시안: 값을 내 둔 네 사람 것만 풀이가 바뀐다
    // 같은 날로 다시 펼치면 영상 없이 결과로. 날을 고쳤거나 처음부터 다시 했으면 영상을 보인다
    const key = [y, m, d, state.cal, state.leap].join('-'), seen = filmSeen === key; filmSeen = key; go(seen ? 'result' : 'enter');
  });

  // ── 재물선 묻기: 사진에서 읽은 것이 아니라 그 사람이 일러준 것. 풀이의 갈래는 바꾸지 않고 결과의 한 줄로만 적힌다
  const LINE = {
    clear: { say: '돈 돌아가는 눈치가<br>밝은 손이라 하지.', v: '또렷하다', o: '돈 돌아가는 눈치가 밝은 손이라 하지.' },
    faint: { say: '옅어도 섰으면<br>있는 걸로 치네.', v: '옅게 있다', o: '옅어도 섰으면 있는 걸로 치네.' },
    none: { say: '없어도 괜찮네.<br>빈부는 가운데 금에서<br>가른다 했네.', v: '보이지 않는다', o: '가운데 금으로 보네.' }
  };
  const look = $('#look-ask'), choices = $$('.choice[data-line]');
  let told = '', lookT = 0, answered = false, opening = false; // answered: 답을 눌러 다음 화면으로 넘어가는 중 · opening: 첫 말 뒤에 물음이 이어질 참
  function tell(k, redraw) {
    told = k; if (!redraw && Note.line(k)) drawResult(); choices.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.line === k)));
    $$('.eye .told').forEach(li => { li.hidden = !k; if (k) { const b = $('button', li); $('.v', b).textContent = LINE[k].v; b.dataset.o = LINE[k].o; } });
  }
  function lookSay(html, now) { look.classList.toggle('swap', !now); clearTimeout(lookT); const put = () => { look.innerHTML = '<span>' + html + '</span>'; look.classList.remove('swap'); }; if (now || reduce) put(); else lookT = setTimeout(put, 280); }
  function lookStart() {
    answered = false; opening = false;
    const q = '새끼손가락 밑에<br>위로 선 금이<br>있는가?';
    const ask = () => { opening = false; lookSay(q); Snd.cue(reduce ? 0 : .28, () => Snd.say('v-look-ask')); };
    if (told) { lookSay(q, true); return Snd.cue(.45, () => Snd.say('v-look-ask')); }
    opening = true; lookSay('하나는 자네가<br>봐 주게.', true); Snd.cue(.3, () => Snd.say('v-look-one')); timer = setTimeout(() => whenQuiet(ask, .1), 1900);
  }
  choices.forEach(b => b.addEventListener('click', () => { answered = true; opening = false; tell(b.dataset.line); lookSay(LINE[told].say); clearTimeout(timer);
    Snd.hush(); Snd.cue(reduce ? 0 : .28, () => Snd.say('v-look-' + told)); timer = setTimeout(() => whenQuiet(() => go('mind'), .4), 2700); }));

  // ── 요즘 돈에서 제일 마음 쓰이는 것(결정 50). 고른 답은 쪽지의 차례, 그 쪽지 첫머리의 답, 마지막 당부 한 줄만 바꾼다. 건너뛰어도 된다. 노인 목소리는 아직 없다
  const mindAsk = $('#mind-ask'), minds = $$('.mind'), MD = window.MIND; let minded = '';
  function mindSet(k) { minded = k; minds.forEach(b => b.setAttribute('aria-pressed', String(!!k && b.dataset.mind === k))); if (Note.mind(k === 'skip' ? '' : k)) drawResult(); }
  function mindStart() { mindAsk.innerHTML = MD.묻는말.join('<br>'); mindAsk.classList.remove('swap'); }
  minds.forEach(b => b.addEventListener('click', () => { mindSet(b.dataset.mind); clearTimeout(timer); mindAsk.classList.add('swap');
    setTimeout(() => { if (cur !== 'mind') return; mindAsk.innerHTML = (minded === 'skip' ? MD.건너뛰기 : MD.답[minded]).받는말.join('<br>'); mindAsk.classList.remove('swap'); }, reduce ? 0 : 280); timer = setTimeout(() => go('birth'), 2100); }));

  // ── 결과 맨 위: 큰 손과 큰 한마디(그릇). 아래 줄을 누르면 그 금이 표시되고 한마디가 그 줄의 행동으로 바뀐다. 손을 누르면 다음 줄, 다 돌면 처음 한마디로
  function eyeSet(eye, i) { // i가 -1이면 처음 한마디
    const bs = $$('.names button', eye), b = bs[i], mk = $$('.mk', eye), k = $('.tell .k', eye), v = $('.tell .v', eye), o = $('.old', eye);
    if (eye.first === undefined) eye.first = [v.innerHTML, o.textContent];
    bs.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    mk.forEach((g, n) => g.classList.toggle('on', n === (b ? i : mk.length - 1)));
    eye.classList.toggle('size', i === 6);
    k.hidden = !b; if (!b) { [v.innerHTML, o.textContent] = eye.first; return; }
    const say = $('.v', b).textContent;
    k.textContent = $('.k', b).textContent; o.textContent = b.dataset.o || $('.m', b).textContent;
    v.textContent = say; if (/ 사람$/.test(say)) v.innerHTML = say.replace(/ 사람$/, '<br>사람이군.');
  }
  const eyeAt = eye => $$('.names button', eye).findIndex(x => x.getAttribute('aria-pressed') === 'true');
  const eyeLen = eye => $$('.names li:not([hidden])', eye).length;
  function eyeShow(eye) { // 짚은 금이 화면 위로 넘어가 있으면 그 자리가 보일 만큼만 올린다
    const s = eye.closest('.scroller'), a = s.getBoundingClientRect(), z = a.width / s.offsetWidth || 1, top = ($('.mk.on', eye).getBoundingClientRect().top - a.top) / z - 64;
    if (top < 0) s.scrollTo({ top: Math.max(0, s.scrollTop + top), behavior: reduce ? 'auto' : 'smooth' });
  }
  const eyeBind = () => $$('.eye').forEach(eye => {
    const first = +(eye.dataset.start || -1); eyeSet(eye, first);
    const pick = i => { $('.old', eye).setAttribute('aria-live', 'polite'); eyeSet(eye, i); eyeShow(eye); };
    $$('.names button', eye).forEach((b, i) => b.addEventListener('click', () => pick(i)));
    $('.now', eye).addEventListener('click', () => { const n = eyeAt(eye) + 1; pick(n < eyeLen(eye) ? n : first); });
  });

  // ── 내년/올해: 한국 시각으로 2027년 1월 1일부터 「올해」로 바뀐다
  if (new Date(Date.now() + 9 * 36e5).getUTCFullYear() >= 2027) $$('[data-yr]').forEach(e => { e.textContent = e.dataset.yr; });

  // ── 당부 한 줄: 봉을 떼면 종이가 펴지고, 글이 한 줄씩 적히고, 도장이 찍힌다. 한 번 뗀 봉은 다시 붙지 않는다
  let bong, bongV; const PAPER = 5.0; // PAPER: 영상에서 빈 종이가 다 펴지는 때(초)
  let bongT = 0;
  function bongDone() {
    if (reduce) Snd.fx('s-seal'); else { const n = $$('#bong-text .t-line > span').length; Array.from({ length: n }, (_, i) => i * 1.45).forEach(t => Snd.cue(t, () => Snd.fx('s-brush', { dur: .9 }))); Snd.cue(n * 1.45 + .15, () => Snd.fx('s-seal')); } // 한 줄씩 적히는 때, 도장이 닿는 때
    bong.classList.add('written'); $('#bong-text').hidden = false; $('#bong-save').hidden = false; $('#bong-open').hidden = true;
  }
  function bongOpen() {
    if (bong.classList.contains('going')) return;
    bong.classList.add('going'); Snd.fx('s-knot');
    Snd.level(LOUD, 1.2); clearTimeout(bongT); bongT = setTimeout(() => Snd.level(level(cur), 2.5), reduce ? 4000 : 13000); // 여기서만 배경음이 살짝 커졌다가 돌아온다
    if (reduce) { bong.classList.add('still'); return bongDone(); }
    opened.scrollTo({ top: bong.offsetTop + bong.offsetParent.offsetTop, behavior: 'smooth' });
    let said = false; const write = () => { if (!said) { said = true; bongDone(); } };
    bongV.addEventListener('timeupdate', () => { if (bongV.currentTime >= PAPER) write(); });
    bongV.addEventListener('ended', write);
    bongV.play().catch(() => { bong.classList.add('still'); write(); });
    setTimeout(write, 12000); // 영상이 멈춰도 글은 나온다
  }
  function bongBind() {
    bong = $('#bong'); bongV = $('#bong-v'); $('#bong-hit').addEventListener('click', bongOpen); $('#bong-open').addEventListener('click', bongOpen);
    // 이 대목에 닿으면 등불이 켜지듯 장면이 밝아지고 노인이 말한다
    new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) x.target.classList.add('near'); }), { root: opened, threshold: .45 }).observe(bong);
  }
  // ── 결과 본문을 사람 한 벌로 다시 그린다(처음 한 번, 사람이 바뀔 때, 재물선 답이 바뀔 때)
  function drawResult() { Note.draw(); eyeBind(); bongBind(); if (told) tell(told, true); $$('.js-birth').forEach(e => { e.textContent = birthLabel(); }); pos.delete(res); pos.delete(opened); }
  function usePerson(id) { if (!Note.use(id)) return false; const b = Note.cur.free.birth; Object.assign(state, { cal: 'solar', leap: false, y: String(b.y), m: String(b.m), d: String(b.d) }); drawResult(); applyState(); filmSeen = ''; return true; }
  const peopleBox = $('#people'), showPeople = () => { peopleBox.innerHTML = Note.people.map(({ free: f }) => `<button type="button" data-person="${f.id}" aria-pressed="${f.id === Note.cur.free.id}">${f.birth.y}년 ${f.birth.m}월 ${f.birth.d}일, ${f.name}</button>`).join(''); };
  peopleBox.addEventListener('click', e => { const b = e.target.closest('[data-person]'); if (!b) return; usePerson(b.dataset.person); showPeople(); payFresh(); closePanel(); go('enter'); });
  drawResult(); showPeople();

  // ── 소리 켜고 끄기: 표지의 두 단추를 누를 때 켜진다. 한 번 끈 사람은 스스로 켤 때까지 꺼진 채로 둔다
  $$('.openings [data-go]').forEach(b => b.addEventListener('click', () => { if (!Snd.isOff()) Snd.start(); }));
  $$('.snd').forEach(b => b.addEventListener('click', e => {
    e.stopPropagation(); // 이야기 넘기기·영상 건너뛰기로 새지 않게
    if (Snd.isOn()) { film.style.removeProperty('--seal'); return Snd.stop(); }
    Snd.start(); soundReady(cur); line();
  }));
  Snd.onChange(on => $$('.snd').forEach(b => {
    b.classList.toggle('on', on); b.setAttribute('aria-label', on ? '소리 끄기' : '소리 켜기');
    const t = $('span', b); if (t) t.textContent = on ? '소리 켜짐' : '소리 꺼짐';
  }));

  // ── 누르기
  document.addEventListener('click', e => {
    const t = e.target;
    let b;
    if ((b = t.closest('[data-close]'))) return closePanel();
    if (t === veil) return closePanel();
    if ((b = t.closest('[data-hour]'))) { state.hour = b.dataset.hour; applyState(); if (Note.hour($$('.hours li').indexOf(b.parentNode) - 1)) drawResult(); return closePanel(); }
    if ((b = t.closest('[data-modal]'))) return openPanel(b.dataset.modal, b);
    if ((b = t.closest('[data-go]'))) { if (b.closest('.jump')) payFresh(); return go(b.dataset.go); }
    if ((b = t.closest('[data-back]'))) {
      const to = b.dataset.back;
      if (to === 'from') return leaveShoot();
      return (to === 'mind' || to === 'look' || to === 'shoot') && prev !== to ? go(to) : back(to); // 온 곳이 거기가 아니면 되돌아가지 않고 그 화면을 연다
    }
    if ((b = t.closest('[data-sex]'))) { // 생년월일 화면에서 고르거나, 건너온 사람은 결과 안에서 고른다. 결과 안에서 고르면 보던 자리를 지킨다
      const sec = b.closest('.nt'); state.sex = b.dataset.sex; if (Note.sex(state.sex)) { const sc = sec && sec.closest('.scroller'), top = sc && sc.scrollTop; if (sec) Note.redo(sec); else drawResult(); if (sc) sc.scrollTop = top; } applyState();
      const n = $('#birth-note'); if (n.classList.contains('err')) { n.textContent = '생년월일은 저장하거나 공유하지 않아요.'; n.classList.remove('err'); } return; }
    if ((b = t.closest('[data-cal]'))) { state.cal = b.dataset.cal; if (state.cal !== 'lunar') state.leap = false; return applyState(); }
    if (t.closest('#leap')) { state.leap = !state.leap; return applyState(); }
    if (t.closest('#pick-btn')) return $('#pick').click();
    if ((b = t.closest('[data-toast]'))) return toast(b.dataset.toast);
    if (t.closest('[data-pay]')) return pay('ok');
    if (t.closest('#pay-again')) return pay('ok', ['check']);
    if ((b = t.closest('[data-case]'))) return payCase(b.dataset.case);
    const cell = t.closest('.almanac li'); // 가린 달은 칸 어디를 눌러도 여는 곳으로
    if (t.closest('[data-wall]') || (cell && cell.querySelector('[data-wall]'))) return res.scrollTo({ top: wallTop(), behavior: reduce ? 'auto' : 'smooth' });
    if (t.closest('#copy-link')) {
      const done = () => toast('링크를 복사했습니다. 시안용 주소입니다.');
      const fail = () => toast('이 화면에서는 복사가 막혀 있습니다.');
      try { navigator.clipboard.writeText('https://songeumbirok.example/c/sample').then(done, fail); } catch (err) { fail(); }
      return;
    }
    // 이야기는 화면 어디를 눌러도 넘어간다
    if ((b = t.closest('.s-story, .s-tale')) && !t.closest('button')) return go(b.dataset.next);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closePanel();
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role=button]')) { e.preventDefault(); e.target.click(); }
  });
  // 사진을 골라도 읽는 손은 예시 손이다: 고른 파일은 읽지 않는다
  $('#pick').addEventListener('change', e => { if (e.target.files.length) { e.target.value = ''; go('reading'); } });

  addEventListener('resize', () => fit());
  addEventListener('orientationchange', () => fit(true));

  // ── 시작. 새 판이 올라와 화면이 다시 열려도 적어 둔 생년월일은 남긴다
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => state);
  function start(saved) {
    for (const k in state) if (saved && typeof saved[k] === typeof state[k]) state[k] = saved[k];
    if (state.sex && Note.sex(state.sex)) drawResult();
    applyState(); fit(true); show(location.hash.slice(1) || 'cover');
  }
  if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});
})();
