// 결과 두 화면(무료·열린 풀이)을 사람 한 벌(people.js)만 읽어 그린다. 그림·움직임·묻는 말은 여기 고정이고, 사람마다 바뀌는 글과 값은 한 글자도 여기 없다.
const Note = (() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const now27 = new Date(Date.now() + 9 * 36e5).getUTCFullYear() >= 2027; // 한국 시각 2027년 1월 1일부터 「올해」
  const PEOPLE = window.PEOPLE || []; const JOB = window.JOB; let cur = PEOPLE[0], line = '', job = '', hour = -1, sex = ''; const HOUR = window.HOUR, FLOW = window.FLOW;
  // ── 글 다루기
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const T = s => esc(s).replace(/\{([^|}]*)\|([^}]*)\}/g, now27 ? '$2' : '$1').replace(/\*\*(.+?)\*\*/g, '<b class="hl">$1</b>');
  const FILL = '가나다라마바사아자차카타파하';
  const filler = n => { let o = '', k = 0; for (let i = 0; i < n; i++) o += i % 5 === 4 ? ' ' : FILL[k++ % 14]; return o.trim(); }; // 가린 자리: 실제 글이 아니라 늘 같은 길이의 자리 채움
  const veil = (n, cls = 'mk', label = '가려진 낱말') => `<span class="${cls}" role="button" tabindex="0" data-wall aria-label="${label}. 누르면 여는 곳으로 갑니다"><i aria-hidden="true">${filler(n)}</i></span>`;
  // p: 결제 뒤 글이 있으면 그 글, 없으면 가림. n은 가릴 때의 글자 수(사람마다 같다)
  const V = (p, f, n) => p ? `<span class="was">${T(f(p))}</span>` : veil(n);
  const LN = (p, f, n) => p ? `<p class="t-body was">${T(f(p))}</p>` : veil(n, 'mk line', '가려진 문장');
  const P = s => `<p class="t-body">${T(s)}</p>`;
  const Q = (q, a = '') => `<h3 class="nt-q">${q}${a ? `<b>${a}</b>` : ''}</h3>`;
  const rows = (rs, cls = '') => `<ul class="rows blk ${cls}">` + rs.map(([k, v, m]) => `<li${k[0] === '!' ? ' class="do"' : ''}><span class="k">${k.replace('!', '')}</span><span class="v">${v}</span>${m ? `<span class="m">${m}</span>` : ''}</li>`).join('') + '</ul>';
  const steps = xs => '<ol class="steps blk">' + xs.map((x, i) => `<li><i>${'하나 둘 셋'.split(' ')[i]}</i><span>${x}</span></li>`).join('') + '</ol>';
  const page = (...xs) => `<div class="page paper-sheet">${xs.join('')}</div>`;
  const REC = { // 옛 기록(결정 45): 원문은 조사/옛기록_자료.md
    share: ['김만덕은 제 재산을 내어 굶주린 이들을 살렸습니다.', '『정조실록』 1796년 11월 25일'], leak: ['천금짜리 옥잔도 밑이 새면 물을 담지 못합니다.', '『한비자』 외저설우상'],
    cal: ['돈황의 옛 종이 앞면에는 손금 보는 법이, 뒷면에는 달력이 적혀 있습니다.', '돈황 문서 P.2797, 프랑스국립도서관 소장'], field: ['기름진 땅도 갈지 않으면 거두지 못한다고 했습니다.', '『잠부론』 상렬'] };
  const rec = k => `<p class="rec blk">${REC[k][0]}<small>${REC[k][1]}</small></p>`;
  // ── 손에서 본 것: 손 사진 위 표시(예시 손의 금). 실제로는 판독이 준 좌표가 들어갈 자리
  // 붓으로 그은 듯 살짝 떨리는 금. 흰 금과 붉은 금이 같은 길을 써야 누를 때 어긋나지 않는다(예전에는 흰 금에만 떨림 필터가 걸려 두 줄로 보였다)
  const shaky = (pts, s) => { const o = []; let L = 0, px = pts[0][0], py = pts[0][1]; for (let i = 0; i + 3 < pts.length; i += 3) for (let k = i ? 1 : 0; k <= 26; k++) { const t = k / 26, u = 1 - t, f = j => u * u * u * pts[i][j] + 3 * u * u * t * pts[i + 1][j] + 3 * u * t * t * pts[i + 2][j] + t * t * t * pts[i + 3][j], x = f(0), y = f(1); L += Math.hypot(x - px, y - py); px = x; py = y; o.push((x + Math.sin(L * .11 + s) * 1.5 + Math.sin(L * .29 + s * 2) * .9).toFixed(1) + ' ' + (y + Math.cos(L * .09 + s) * 1.9 + Math.sin(L * .33 + s) * 1).toFixed(1)); } return 'M' + o.join(' L'); };
  // 예시 손의 금도 그 사람 값대로 그린다: 「곧게 건넌다」인데 비스듬히 그려져 있으면 믿음이 깨진다. 실제로는 판독이 준 좌표가 들어간다
  const IN = ' transform="translate(112 250)"', ln = d => `<path class="ln" pathLength="1" d="${d}"/>`, dots = (...ps) => ps.map(([x, y]) => `<circle class="pt" cx="${Math.round(x)}" cy="${Math.round(y)}" r="15"/>`).join('');
  const lines = f => {
    const has = w => f.seen.some(x => x[2].includes(w)), apart = has('떨어져'), up = has('사이가 넓다') ? 26 : 0;
    const heart = (has('감정선이 길게') ? [[84, 553], [160, 544], [250, 520], [330, 485], [410, 450], [470, 430], [528, 415]] : [[84, 553], [160, 544], [250, 520], [330, 485], [350, 476], [372, 468], [392, 462]]).map(([x, y]) => [x, y - up]);
    let head = has('곧게') ? [[488, 462], [430, 480], [365, 512], [300, 540], [250, 561], [210, 578], [170, 592]] : [[488, 462], [440, 480], [370, 520], [310, 575], [260, 622], [225, 665], [205, 715]];
    if (has('두뇌선이 짧다')) head = head.slice(0, 4); if (apart) head = head.map(([x, y], i) => i ? [x, y] : [x + 12, y - 22]);
    const life = (has('엄지에 붙어') ? [[470, 468], [438, 520], [424, 600], [414, 690], [404, 780], [414, 836], [448, 870], [474, 896], [490, 904], [512, 910]] : [[470, 468], [420, 520], [385, 600], [365, 700], [345, 800], [350, 830], [400, 868], [450, 906], [470, 905], [500, 912]]).map(([x, y], i) => apart && i < 2 ? [x + 8 - i * 4, y + 24 - i * 14] : [x, y]);
    const at = (p, x) => { for (let k = 0; k + 3 < p.length; k += 3) for (let t = 0; t <= 1; t += .02) { const u = 1 - t, f = j => u * u * u * p[k][j] + 3 * u * u * t * p[k + 1][j] + 3 * u * t * t * p[k + 2][j] + t * t * t * p[k + 3][j]; if (Math.abs(f(0) - x) < 5) return f(1); } return p[p.length - 1][1]; };
    const E = shaky(heart, 1), D = shaky(head, 2), F = shaky(life, 3), hx = head[head.length - 1], tx = heart[heart.length - 1], mid = [(head[0][0] + life[0][0]) / 2, (head[0][1] + life[0][1]) / 2];
    return { base: [E, D, F], top: ln(F) + ln(D), marks: [`<path class="fl" d="${F} C560 860 625 770 660 680 C640 610 560 560 500 500 Z"/>` + ln(F), (has('곧게') ? '' : `<path class="gd" d="M${head[0][0]} ${head[0][1]} H150"/>`) + ln(D), ln(D) + dots(head[0], hx), ln(E) + dots(heart[0], tx),
      `<path class="fl" d="${E} L${shaky(head, 2).slice(1)} Z"/>` + ln(`M330 ${at(heart, 330) + 8} L330 ${at(head, 330) - 8}`), `<circle class="ln" pathLength="1" cx="${mid[0]}" cy="${mid[1]}" r="${apart ? 54 : 42}"/>`].map(x => `<g${IN}>${x}</g>`).concat(ln('M472 44 L470 566') + ln('M470 596 C466 800 458 1000 452 1186') + dots([472, 44], [470, 581], [452, 1186])) }; };
  const eye = f => { const G = lines(f); return `<div class="eye" data-start="0"><div class="hero dark-sheet"><button type="button" class="now" aria-label="다음 자리 보기">
      <span class="plate"><img src="img/hand-all.webp" alt=""><svg viewBox="22 0 980 1307" aria-hidden="true"><g class="base"${IN}>${G.base.map(d => `<path d="${d}"/>`).join('')}</g>${G.marks.map(m => `<g class="mk">${m}</g>`).join('')}<g class="mk"><ellipse class="rg" cx="232" cy="730" rx="58" ry="72"/></g><g class="mk top"><g${IN}>${G.top}</g></g></svg></span>
      <span class="tell"><span class="k" hidden></span><b class="v">${f.top.join('<br>')}</b><span class="old">${f.root}</span></span></button></div>
    <div class="page paper-sheet seen"><h3 class="nt-q">자네 손에서 본 것</h3>
      <ul class="rows names">${f.seen.map(x => `<li><button type="button" aria-pressed="false" data-by="${x[4]},"><span class="k">${x[0]}</span><b class="v">${x[1]}</b><span class="w">${x[3]}</span></button></li>`).join('')}<li class="told" hidden><button type="button" aria-pressed="false"><span class="k">재물선</span><b class="v"></b><span class="w"></span></button></li></ul>
      <p class="used">늘 쓰는 오른손으로 보았네.</p>
      <p class="scene blk">${T(f.scene)}</p>${P(f.ease)}${f.giving ? rec('share') : ''}</div></div>`; };
  // ── 그림: 다섯 기운(먹 방울), 문, 해를 잇는 실, 열두 달
  const EL = ['나무', '불', '흙', '쇠', '물'];
  const five = n => `<svg class="nt-five fx blk" viewBox="0 0 342 112" role="img" aria-label="${EL.map((e, i) => e + ' ' + (n[i] || '없음')).join(', ')}">` + n.map((c, i) => { const x = 34 + i * 68.5, r = [17, 17, 23, 29, 34, 36, 36][c];
    return `<g class="b" style="--i:${i}">${c ? `<circle cx="${x}" cy="42" r="${r}" fill="#1b1814" filter="url(#blot)"/>` : `<circle cx="${x}" cy="42" r="${r}" fill="none" stroke="#a82a18" stroke-width="2" stroke-dasharray="4 5"/>`}</g><text x="${x}" y="104" class="${c ? '' : 'no'}">${EL[i]}</text>`; }).join('') + '</svg>';
  const doors = (f, p) => `<ul class="nt-doors fx blk n${f.doors}">` + Array.from({ length: f.doors }, (_, i) => `<li class="${!i || p ? 'open' : ''}" style="--i:${i}"><span class="fr" aria-hidden="true"><i class="l"></i><i class="r"></i></span><b>${!i ? f.door1 : V(p, q => q.doors[i], 9)}</b></li>`).join('') + '</ul>';
  const years = ys => '<ol class="nt-yrs">' + ys.map(([y, t, k, s], i) => `<li class="fx ${k || ''}"><svg viewBox="0 0 40 64" preserveAspectRatio="none" aria-hidden="true"><path d="M20 0C${i % 2 ? '10 20 10 44' : '30 20 30 44'} 20 64"/></svg><i class="tie" aria-hidden="true"></i><b>${y}</b><span>${t}</span>${s ? `<p>${s}</p>` : ''}</li>`).join('') + '</ol>';
  const monthRows = m => rows([['어떤 달', T(m.어떤)], ['까닭', T(m.까닭)], ['!그러니', T(m.그러니)], ['미룰 일', T(m.미룰)]], 'long').replace(' blk', '');
  const months = (f, p) => {
    const bad = f.soft ? '살필 달' : '조심할 달';
    if (!p) return `<ul class="almanac blk" aria-label="열두 달 가운데 ${f.open}월만 열려 있습니다">` + Array.from({ length: 12 }, (_, i) => i + 1 === f.open ? `<li class="open">${i + 1}<small>월</small><em>${f.openKind}</em></li>` : `<li>${i + 1}<small>월</small>${veil(3)}</li>`).join('') + `</ul>
      <div class="month blk"><div class="month-hero"><div class="big">${f.open}<small>월</small></div><p class="t-line">${f.openKind}<span class="when">${f.openWhen}</span></p></div>${monthRows(f.text.때.여는달)}</div>`;
    const K = m => p.good.includes(m) ? ['good', '좋은 달'] : p.care.includes(m) ? ['care', bad] : ['', ''];
    return `<div class="calendar blk" role="group" aria-label="2027년 월별 풀이" id="cal">` + Array.from({ length: 12 }, (_, i) => `<button type="button" class="${K(i + 1)[0]}" aria-pressed="false" data-m="${i + 1}"><span class="d">${i + 1}<small>월</small></span>${K(i + 1)[1] ? `<span class="w">${K(i + 1)[1]}</span>` : ''}</button>`).join('') + `</div>
      <p class="legend t-note"><span><i></i>좋은 달</span><span><i class="care"></i>${bad}</span><span>달을 누르면 아래 글이 바뀝니다</span></p>
      <div class="month blk" aria-live="polite"><div class="month-hero"><div class="big" id="cal-n"></div><p class="t-line"><span id="cal-t"></span><span class="when" id="cal-w"></span></p></div><div id="cal-b"></div></div>`;
  };
  const showMonth = m => { const p = cur.paid; $$('#cal button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.m === m))); $('#cal-n').innerHTML = m + '<small>월</small>'; $('#cal-t').textContent = p.good.includes(m) ? '좋은 달' : p.care.includes(m) ? (cur.free.soft ? '살필 달' : '조심할 달') : '고른 달'; $('#cal-w').textContent = p.when[m - 1]; $('#cal-b').innerHTML = monthRows(p.text.때.열두달[m - 1]); };
  const why = (a, b) => `<div class="nt-why blk"><b>${a}</b><p class="t-body">${b}</p></div>`;
  // 접힌 쪽지 한 장: 왼쪽은 그늘(막힐 때), 오른쪽은 등불이 든 자리(풀릴 때). 보이면 오른쪽이 펴진다
  const two = (a, b) => `<div class="nt-two fx blk"><ul class="dk"><li class="h">막힐 때</li>${a.map((x, i) => `<li><small>${WHERE[i]}</small>${T(x)}</li>`).join('')}</ul><ul class="lt"><li class="h">풀릴 때</li>${WHERE.map((w, i) => `<li><small>${w}</small>${b ? `<span class="was">${T(b[i])}</span>` : veil(10)}</li>`).join('')}</ul></div>`, WHERE = ['혼자 있을 때', '사람 앞에서', '일 앞에서'];
  // ── 후기 두 번째 견주기 뒤 더한 것(결정 52)
  const heart = f => `<div class="nt-heart dark-sheet fx"><p class="t-note">남들이 보는 자네</p><p class="out">${T(f.text.나.속겉)}</p><p class="t-note">남들은 모르는 자네</p><p class="in">${T(f.text.나.속)}</p><i class="stamp seal" aria-hidden="true">老人</i></div>`;
  const stars = (f, p) => f.star.map((s, i) => `<div class="nt-why blk"><b>${s}</b><p class="t-body">${T(f.text.나.타고난[i])}</p>${rows([['잘 쓰는 법', V(p, q => q.text.나.타고난쓸[i].쓸, 22)], ['조심할 것', V(p, q => q.text.나.타고난쓸[i].조심, 20)]])}</div>`).join('');
  const ledger = (f, p) => `<ol class="nt-led blk">${['첫째', '둘째', '셋째'].map((n, i) => { const x = p && p.text.돈.새는자리[i]; return `<li><span class="n">${n}</span><b>${i === 2 ? f.hole3 : V(p, q => q.holes[i], 9)}</b><p>${i === 2 ? T(f.text.돈.새는셋) : V(p, () => x.글, 26)}</p><p class="cut"><span>선</span>${V(p, q => i === 2 ? q.text.돈.새는셋선 : x.선, 18)}</p></li>`; }).join('')}</ol>`;
  const tilt = (f, p) => { const N = ['드는 돈', '손에서 나는 일', '맡는 짐', '남과 견줄 일', '배우고 쉬는 일', '사람 덕'], a = p ? p.tilt : f.tilt, W = v => Math.max(3, v / 5.3 * 100), y = now27 ? ['지난해', '올해'] : ['올해', '내년'];
    return `<div class="nt-tilt fx blk"><p class="t-note"><span class="o"><i></i>${y[0]}</span><span><i></i>${y[1]}</span></p>` + N.map((n, i) => { const r = a[i]; return `<div class="r"><span class="k">${n}</span>${r ? `<span class="w ${r[2] > r[1] ? 'up' : ''}">${r[2] > r[1] ? '는다' : r[2] < r[1] ? '준다' : '그대로'}</span><span class="b" style="--a:${W(r[1])}%;--b:${W(r[2])}%;--i:${i}"><i></i><i></i></span>` : `<span class="w">${veil(2)}</span><span class="b no" aria-hidden="true"></span>`}</div>`; }).join('') + '</div>'; };
  const MARKS = ['<svg class="mk0" viewBox="0 0 40 40" aria-hidden="true"><path d="M23 5C9 3 3 14 6 24s18 14 26 4S33 6 18 6"/></svg>', '<svg class="mk0 x" viewBox="0 0 40 40" aria-hidden="true"><path d="M7 8C16 16 25 25 34 33M33 7C25 15 15 26 8 34"/></svg>'];
  const dos = (f, p) => [['되는', '해도 되는 것'], ['안되는', '미루는 게 나은 것']].map(([k, h], z) => `<h4 class="nt-s">${h}</h4><ul class="nt-dos blk">` + [0, 1, 2].map(i => { const x = i ? p && p.text.때[k + '더'][i - 1] : f.text.때[k]; return `<li>${MARKS[z]}<b>${x ? (i ? `<span class="was">${T(x.일)}</span>` : T(x.일)) : veil(7)}</b><p>${x ? (i ? `<span class="was">${T(x.까닭)}</span>` : T(x.까닭)) : veil(20)}</p></li>`; }).join('') + '</ul>').join('');
  const leaf = d => { const [m, n, w] = d ? d.split(' ') : ['8월', '88일', '일']; return `<li class="${d ? '' : 'no'}"${d ? '' : ' role="button" tabindex="0" data-wall aria-label="가려진 날. 누르면 여는 곳으로 갑니다"'}><span ${d ? '' : 'aria-hidden="true"'}><small>${m}</small><b>${n.replace('일', '')}</b><small>${w}요일</small></span></li>`; };
  const days = (f, p) => ['움직이기 좋은 날', '마음 정하기 좋은 날', '쉬어 갈 날'].map((h, i) => `<h4 class="nt-s">${h}</h4><ul class="nt-days blk ${i === 2 ? 'shut' : ''}">${(p ? p.days[i] : Array(f.dayN[i]).fill(0)).map(leaf).join('')}</ul>`).join('');
  // ── 하는 일(결정 56): 고른 사람에게만. 재주의 결로 「나와 맞나」를, 해의 갈래로 「그해 이 일은」을 고른다
  const work = (f, p) => { const q = '내 일은 나와 맞나', a = JOB.답[job]; if (!a) return Q(q) + P(JOB.묻기) + `<ul class="nt-jobs blk">${Object.entries(JOB.답).map(([k, x]) => `<li><button type="button" data-job="${k}">${x.고른말}</button></li>`).join('')}</ul>`;
    const m = a.맞나[f.knack]; return Q(q, m.칸) + `<p class="t-note">${a.고른말} <button type="button" class="link" data-modal="jobs">바꾸기</button></p>` + P(m.글) + rows([[(now27 ? '올해' : '내년') + '<br>이 일은', V(p, q => q.job[job].해, 26)], ['!할 일', V(p, q => q.job[job].할일, 20)]]); };
  // ── 말년: 손(늦복) → 난 때 → 나이 들어 드는 물길 → 하던 일. 네 군데서 본 것을 한자리에 모은다
  const old = (f, p) => { const L = f.late[line] || f.text.때, LP = p && (p.late[line] || p.text.때), k = hour < 0 ? '' : f.hours[hour], h = HOUR.답[k], G = p && sex && p.flow[sex], w = G && f.flow[sex].past.concat(G.next)[G.old.i], H = (t, b = '') => `<h4 class="nt-s">${t}${b ? `<b>${b}</b>` : ''}</h4>`, two = '<p class="t-body">' + veil(30, 'mk line', '가려진 문장') + '</p>';
    return Q('나이 들어서 나는 괜찮을까', T(L.늦복칸)) + P(L.늦복) + (p ? LN(p, () => LP.늦복길) + LN(p, () => LP.늦복지킴) : rows([['복이<br>드는 길', veil(22)], ['!지키는 법', veil(24)]])) +
      H('난 때가 말하는 노년', h ? h.칸 : '') + (h ? P(h.글) + rows([['!할 일', V(p, q => q.hourDo[k], 20)]]) : P(HOUR.없음)) +
      (sex ? H('나이 들어 드는 물길', w ? `<span class="was">${G.old.i === f.flow[sex].now ? '지금' : w[0] + '세부터'}, ${w[2]}</span>` : '') + (p ? LN(p, () => G.old.text) : two) : '') +
      (job ? H('하던 일은 이어지나') + (p ? LN(p, q => q.job[job].노년) : two) : ''); };
  // ── 열 해마다 바뀌는 물길(성별을 알아야 센다): 먹물 줄기의 굵기가 그 열 해에 드는 돈의 기운이다
  const river = (f, p) => { const F = f.flow[sex], G = p && p.flow[sex], all = F.past.concat(G ? G.next : []), wd = i => all[i] ? 5 + all[i][3] * 11 : 11;
    return '<ol class="nt-river blk">' + Array.from({ length: F.n }, (_, i) => { const x = all[i], a = (wd(Math.max(0, i - 1)) + wd(i)) / 2, m = wd(i), b = (wd(i) + wd(Math.min(F.n - 1, i + 1))) / 2, c = 22, e = c + (i % 2 ? 5 : -5), W = [a, m, b].map(v => v / 2);
      return `<li class="${i === F.now ? 'here' : ''}${x ? '' : ' no'}"><span class="a">${x ? `${x[0]}~${x[0] + 9}세<small>${x[1]}~${x[1] + 9}년</small>` : veil(4)}</span><svg viewBox="0 0 44 70" preserveAspectRatio="none" aria-hidden="true"><path d="M${c - W[0]} 0C${c - W[0]} 14 ${e - W[1]} 20 ${e - W[1]} 35S${c - W[2]} 56 ${c - W[2]} 70H${c + W[2]}C${c + W[2]} 56 ${e + W[1]} 50 ${e + W[1]} 35S${c + W[0]} 14 ${c + W[0]} 0Z"/></svg><div><b>${x ? (i > F.now ? `<span class="was">${x[2]}</span>` : x[2]) : veil(8)}${i === F.now ? '<small>지금</small>' : ''}</b>${x && i < F.now ? `<p>${x[4]}</p>` : ''}</div></li>`; }).join('') + '</ol>'; };
  const flow = (f, p) => { const q = '지금은 어느 물길에 있나'; if (!sex) return Q(q) + P(FLOW.묻기) + '<div class="seg blk nt-sex" role="group" aria-label="성별"><button type="button" data-sex="여" aria-pressed="false">여자</button><button type="button" data-sex="남" aria-pressed="false">남자</button></div>';
    const F = f.flow[sex], G = p && p.flow[sex], a = F.past[F.now], b = G && G.next[0], best = G && F.past.concat(G.next)[G.best];
    return Q(q, a ? a[2] : '') + P(FLOW.머리) + river(f, p) + '<p class="t-note">나이는 만으로 적었네. 줄기가 굵을수록 돈의 기운이 많이 드는 열 해일세.</p>' + (F.ago ? P(F.ago) : '') + (F.gift ? `<h4 class="nt-s gift">그 세월이 자네에게 남긴 것<b>${F.gift.칸}</b></h4>` + P(F.gift.글) : '') + (F.text.length ? '<h4 class="nt-s">그리고 지금</h4>' : '') + F.text.map(P).join('') +
      (p ? (b ? `<h4 class="nt-s">다음 물길, ${b[0]}세부터</h4>` + G.text.map(x => LN(p, () => x)).join('') : '') : '') + rows([['앞으로<br>굵은 때', V(p, () => G.best === F.now ? '지금 이 물길' : `${best[0]}~${best[0] + 9}세, ${best[1]}년부터`, 14)], ['!할 일', V(p, () => G.todo, 24)]]); };
  // ── 마지막 한 장: 달·날·요일·색·물건을 짧게만. 무료는 색 하나만 열린다
  const sum = (f, p) => { const big = v => `<b class="g">${v}</b>`, D = i => p ? p.days[i].map(d => { const [m, n, w] = d.split(' '); return `<span class="d">${m} ${n} <small>(${w})</small></span>`; }).join('') : Array.from({ length: f.dayN[i] }, () => veil(5)).join(' ');
    const c = (k, v, cls = '') => `<li class="${cls}"><span class="k">${k}</span>${v}</li>`;
    return `<ul class="nt-sum blk">` + c('내 돈길이 막힌 데', `<b>${T(f.text.돈.막힌칸)}</b>`, 'w') + c('여는 법', `<b class="ds one">${[0, 1, 2].map(i => p ? `<span class="d">${T(p.text.돈.여는법[i].이름)}</span>` : veil(10)).join(' ')}</b>`, 'w') + c('가장 큰 달', big(p ? `<span class="was">${p.big}<small>월</small></span>` : veil(2))) + c('좋은 요일', big(p ? `<span class="was">${p.near.요일}<small>요일</small></span>` : veil(2))) +
      c('가까이 둘 색', `<i class="sw" style="background:${f.near.칠}" aria-hidden="true"></i><b>${f.near.색}</b>`) + c('가까이할 수', big(p ? `<span class="was">${p.near.수.replace(', ', '<small>,</small> ')}</span>` : veil(2))) +
      c('몸에 지니거나 곁에 둘 것', `<b>${V(p, q => q.near.물건.join(', '), 12)}</b>`, 'w') + c('지갑을 둘 자리', `<b>${V(p, q => q.near.자리, 6)}</b>`, 'w') +
      c('움직이기 좋은 날', `<b class="ds">${D(0)}</b>`, 'w') + c('마음 정하기 좋은 날', `<b class="ds">${D(1)}</b>`, 'w') + c('쉬어 갈 날', `<b class="ds">${D(2)}</b>`, 'w shut') +
      c('나를 일으켜 주는 띠', `<b>${V(p, q => q.help.map(h => h[0]).join(', '), 6)}</b>`) + c('거리를 둘 띠', `<b>${V(p, q => q.careTti.join(', '), 6)}</b>`, 'shut') + '</ul>' +
      P(f.near.뜻) + P(`달과 날은 자네가 난 날과 맞춰 본 것이고, 요일과 색과 물건은 자네에게 ${f.five.includes(0) ? '없는' : '필요한'} ${f.need}의 기운을 곁에 두는 것이네. 지닌다고 돈이 생기는 건 아니야. 자네가 잊지 않게 하려는 것이지.`); };
  // ── 쪽지 넷의 속. 묻는 말은 모두에게 같고 답만 다르다
  const MON = i => i + '월';
  const ROAD = { 또렷: '자네 손에 돈길은 또렷이 나 있네. 길이 없는 게 아니라 길목이 막힌 게야.', 희미: '자네 돈길은 가다가 흐려지지. 끊긴 게 아니라 길목이 막힌 게야.', '안 보임': '자네 돈길은 눈에 안 띄지. 없는 게 아니라 길목이 막혀 묻힌 게야.' };
  const keys = p => `<ol class="nt-led nt-keys blk">${['첫째', '둘째', '셋째'].map((n, i) => `<li><span class="n">${n}</span><b>${V(p, q => q.text.돈.여는법[i].이름, 11)}</b><p>${V(p, q => q.text.돈.여는법[i].글, 26)}</p></li>`).join('')}</ol>`;
  const BODY = {
    나: (f, p) => { const t = f.text.나; return page(
      Q('무엇을 타고났나', f.name), `<ul class="pillars blk">${f.pillars.map(([k, g, m], i) => `<li><span class="k">${k}</span><span class="g">${i === 2 ? `<b>${g}</b>` : g}</span><span class="m">${m}</span></li>`).join('')}</ul>`,
      five(f.five), rows([['넘치는 것', T(t.넘침칸)], ['없는 것', T(t.없음칸)]], 'long'), P(t.넘침없음), Q(f.five.includes(0) ? '모자란 것은 어떻게 채우나' : '고루 갖춘 것을 어떻게 쓰나'), steps([0, 1].map(i => V(p, q => q.text.나.채우는법[i], 24))),
      `<h4 class="nt-s">옛 책이 ${f.need}의 자리로 치는 곳</h4>`, rows(['방향', '철', '하루 중', '머물 곳'].map((k, i) => [k, V(p, q => q.seat[i], [4, 4, 6, 10][i])]))) + eye(f) + heart(f) + page(
      Q('또 무엇을 타고났나'), stars(f, p),
      Q('나는 왜 늘 그랬나', '그럴 만한 까닭이 있었네'), t.왜.map(w => why(T(w.일), T(w.까닭))).join('') + (p ? p.text.나.왜더.map(w => why(`<span class="was">${T(w.일)}</span>`, `<span class="was">${T(w.까닭)}</span>`)).join('') : [13, 11].map(n => why(veil(n), veil(24))).join('')),
      Q('막힐 때와 풀릴 때'), two(t.막힐때, p && p.text.나.풀릴때), p ? LN(p, q => q.text.나.넘는법) : rows([['!넘는 법', veil(24)]]),
      Q('듣기 싫어도 해 두는 말', T(t.쓴칸)), P(t.쓴말), p ? '<h4 class="nt-s">그걸 넘어서려면</h4>' + LN(p, q => q.text.나.쓴약) : rows([['!넘어서는<br>법', veil(26)]])); },
    돈: (f, p) => { const t = f.text.돈, more = p ? p.text.돈.다른문 : Array(Math.max(1, f.doors - 1)).fill(0), N = ['첫째', '둘째', '셋째']; return page(
      Q('나는 잘 벌며 살 사람인가', T(t.벌이칸)), P(t.벌이),
      `<div class="nt-job">${work(f, p)}</div>`,
      Q('어떤 재주로 먹고사나', T(t.재주칸)), P(t.재주), rows([['빛나는 때', V(p, q => q.text.돈.재주때, 22)], ['!할 일', V(p, q => q.text.돈.재주할일, 26)]]),
      Q('나는 어디 있을 때 잘되나', T(t.자리칸)), P(t.자리), rows([['!할 일', V(p, q => q.text.돈.자리할일, 26)]]),
      Q((now27 ? '올해' : '내년') + ' 돈은 어느 문으로 드나', T(f.door1)), doors(f, p), P(t.첫문), P(t.첫문그러니),
      ...(p ? more.map((_, i) => `<h4 class="nt-s">${f.doors > 1 ? N[i + 1] + ' 문, ' + V(p, q => q.doors[i + 1], 8) : '이 문이 넓어지고 좁아지는 때'}</h4>` + LN(p, q => q.text.돈.다른문[i].글) + LN(p, q => q.text.돈.다른문[i].그러니)) :
        [rows(f.doors > 1 ? more.map((_, i) => [N[i + 1] + ' 문', veil(9), veil(22)]) : [['넓어지는 때', veil(12)], ['좁아지는 때', veil(12)]], f.doors > 1 ? '' : 'long')]),
      // 막힌 돈길(결정 51): 어디가 막혔나 → 모르고 지내면 무엇이 더 막나 → 어떻게 여나. 첫 줄은 재물선을 묻는 화면에서 고른 답을 받는다
      Q('내 돈길은 어디서 막혔나', T(t.막힌칸)), P(ROAD[line || f.line]), P(t.새는까닭), '<h4 class="nt-s">모르고 지내면 더 막는 것</h4>', P(t.더막는),
      p ? '<h4 class="nt-s">언제 더 막히나</h4>' + LN(p, q => q.text.돈.새는때) + '<h4 class="nt-s">무엇을 하다 막혔나</h4>' + LN(p, q => q.text.돈.새는것) : rows([['언제 더<br>막히나', veil(12)], ['무엇을<br>하다', veil(22)]]),
      Q('막힌 돈길은 어떻게 여나'), keys(p),
      Q('무엇을 하느라 못 남겼나'), rec('leak'), ledger(f, p)); },
    곁: (f, p) => { const t = f.text.곁; return page(
      Q('나는 누구에게 기대나', T(t.마음칸)), P(t.마음),
      Q('누가 나를 일으켜 주나', V(p, q => q.help.map(h => h[0]).join(', '), f.helps * 4)), P(t.버릇),
      rows(Array.from({ length: f.helps }, (_, i) => [p ? `<span class="was">${p.help[i][0]}</span>` : veil(3), ...(p && i && p.help[i][1] === p.help[i - 1][1] ? [V(p, q => q.text.곁.띠할일[i], 18)] /* 앞 띠와 구실이 같으면 되풀이하지 않고 할 일만 */ : [V(p, q => q.help[i][1], 14), V(p, q => q.text.곁.띠할일[i], 18)])]), 'who'), rows([['귀인이<br>드는 달', V(p, q => q.guest.map(MON).join(', '), 5)]]),
      p ? '<h4 class="nt-s">귀인을 알아보는 법</h4>' + LN(p, q => q.text.곁.거르는법) + LN(p, q => q.text.곁.판이커짐) : '',
      Q('누구와 있으면 지치나', V(p, q => q.careTti.join(', '), f.careTti * 4)), p ? LN(p, q => q.text.곁.조심글) : rows([['까닭', veil(24)]]), rows([['!거리<br>두는 법', V(p, q => q.text.곁.그을선, 24)]]),
      Q('나이 들어 누가 곁에 남나', T(t.남는칸)), P(t.남는), p ? LN(p, q => q.text.곁.남는길) : rows([['!남게<br>하는 법', veil(24)]])) + word('nt-give dark-sheet', T(f.text.끝.건넬이), f.text.끝.건넬말, '이 말 보내기', 'give'); },
    때: (f, p) => { const t = f.text.때; return page( // 먼 것에서 가까운 것으로: 열 해 물길 → 말년 → 앞으로 열 해 → 지난 해들 → 정미년 → 달 → 날
      `<div class="nt-flow">${flow(f, p)}</div>`, `<div class="nt-old">${old(f, p)}</div>`) +
      `<div class="nt-heart nt-tie dark-sheet fx"><p class="t-note">열 해 뒤의 자네가 지금 자네에게</p><p class="in">${p ? `<span class="was">${T(p.text.때.뒷날)}</span>` : veil(60, 'mk line', '가려진 말')}</p></div>` + page(
      Q('돈이 드는 해가 또 오나'), P(t.열해말), years(p ? p.years.slice(1).map(([y, money], i) => [y, `<span class="was">${T(p.text.때.열해[i])}</span>`, money ? 'money' : '', `<span class="was">${T(p.text.때.열해글[i])}</span>`]) : Array.from({ length: 9 }, (_, i) => [2028 + i, veil([8, 9, 7, 9, 8, 7, 9, 8, 8][i])])), p ? LN(p, q => q.text.때.열해할일) : rows([['!할 일', veil(24)]]),
      Q(now27 ? '지난 한 해는 어땠나' : '올 한 해는 어땠나'), P(t.올한해),
      Q('지나온 세 해는 어땠나'), years([2024, 2025, 2026].map((y, i) => [y, T(t.지나온[i]), '', T(t.지나온글[i])]).concat([[2027, T(t.내년칸), 'now']])), P(t.지나온말),
      Q((now27 ? '올해' : '내년') + ' 정미년은 어떤 해인가', T(f.year)), P(t.내년), P(t.내년그러니), p ? LN(p, q => q.text.때.앞뒤) : rows([['센 때', veil(10)]]),
      Q(now27 ? '지난해보다 무엇이 늘고 주나' : '올해보다 무엇이 늘고 주나'), P('는다고 다 좋고 준다고 다 나쁜 게 아닐세. 느는 것은 챙기고, 주는 것은 이제 내려놓아도 된다는 말이네.'), tilt(f, p), p ? LN(p, q => q.text.때.기울말) : '',
      Q('무엇은 되고 무엇은 미루나'), dos(f, p),
      Q('가장 큰 돈은 언제 움직이나', p ? `<span class="was nt-big">${p.big}<small>월</small></span>` : veil(3, 'mk nt-big')), rows([['언제', V(p, q => q.bigWhen, 15)], ['까닭', V(p, q => q.text.때.큰달까닭, 20)], ['!할 일', V(p, q => q.text.때.큰달할일, 26)]]),
      Q('열두 달은 어떻게 흐르나'), months(f, p), rec('cal'),
      `<div class="carebox dark-sheet blk"><h3>${f.soft ? '살필 달' : '조심할 달'}</h3>` + Array.from({ length: f.cares }, (_, i) => rows([['언제', V(p, q => MON(q.care[i]), 3)], ['까닭', V(p, q => q.text.때.조심달[i].까닭, 18)], ['!미룰 일', V(p, q => q.text.때.조심달[i].미룰, 14)]], 'long').replace(' blk', '')).join('') + '</div>',
      Q('어느 날에 움직이나'), P('달 안에서도 자네 난 날과 맞는 날이 따로 있네. 하루하루 짚어 골라 두었네.'), days(f, p), p ? LN(p, q => q.text.때.날말) : ''); }
  };
  const NOTES = [['나', '타고난 나', ['무엇을 타고났나', '남들은 모르는 자네', '나는 왜 늘 그랬나'], [16, -2.4]], ['돈', '돈 버는 길', ['나는 잘 벌며 살 사람인가', '내 일은 나와 맞나', '내 돈길은 어디서 막혔나'], [28, 1.8]],
    ['곁', '곁의 사람', ['나는 누구에게 기대나', '누가 나를 일으켜 주나', '나이 들어 누가 곁에 남나'], [12, -1.4]], ['때', '앞으로의 길', ['나이 들어서 나는 괜찮을까', '지금은 어느 물길에 있나', '정미년은 어떤 해인가'], [26, 1.6]]];
  const first = f => `<section class="nt-first dark-sheet"><img class="sheet" src="img/bong-open.jpg" alt=""><img class="print" src="img/hand-ink.webp" alt=""><h2>${f.top.map((x, i) => `<span style="--i:${i}">${T(x)}</span>`).join('')}</h2><p class="who"><span class="js-birth"></span></p>
    <nav class="pile" aria-label="쪽지 넷">${NOTES.map(([k, n], i) => `<button type="button" data-note-go="${k}" style="--x:${NOTES[i][3][0]}px;--r:${NOTES[i][3][1]}deg;--i:${i}"><img src="img/env.webp" alt=""><b>${n}</b></button>`).join('')}</nav></section>`;
  const note = (f, p, [k, n, qs]) => { const t = f.text[k]; return `<section class="nt ${p ? 'opened still' : ''}" data-k="${k}">
    <div class="nt-env dark-sheet"><div class="cam">${p ? '' : '<video src="video/bong.mp4" poster="img/bong-shut.jpg" muted playsinline preload="none" data-hold aria-hidden="true"></video>'}</div><i class="lamp" aria-hidden="true"></i>
      <b class="name">${n}</b>
      <div class="nt-say"><p class="nm">${n}</p><h2>${t.한마디.map((x, i) => `<span style="--i:${i}">${T(x)}</span>`).join('')}</h2><p class="t-body">${T(t.말)}</p><i class="stamp seal" aria-hidden="true">老人</i></div>
      ${p ? '' : `<div class="nt-ask"><ul>${qs.map(q => `<li>${q}</li>`).join('')}</ul><button type="button" class="btn-line" data-note-open>쪽지 펴기</button></div><button type="button" class="nt-hit" tabindex="-1" aria-hidden="true" data-note-open></button>`}</div>
    <div class="nt-body"${p ? '' : ' hidden'}>${BODY[k](f, p)}</div></section>`; };
  // ── 간직하고, 건네고 싶은 세 줄(결정 57). 둘 다 누구에게나 열어 둔다
  const word = (cls, head, xs, btn, say) => `<div class="nt-word ${cls} fx"><p class="t-note">${head}</p><p class="big">${xs.map(x => `<span>${T(x)}</span>`).join('')}</p><p class="by"><i class="stamp seal" aria-hidden="true">老人</i><span>손금비록</span></p><button type="button" class="btn-line" data-card="${say}">${btn}</button></div>`;
  // ── 앞으로 무엇이 나아지나: 지금 모습 → 그때 모습 → 오늘 할 일
  const turn = (f, p) => ['석 달 뒤', '한 해 뒤', '세 해 뒤'].map((w, i) => { const x = i ? p && p.text.끝.나아질[i - 1] : f.text.끝.나아질첫, v = (k, n) => x ? (i ? `<span class="was">${T(x[k])}</span>` : T(x[k])) : veil(n); return `<div class="nt-turn blk"><h4>${w}</h4><p class="a"><i>지금</i>${v('지금', 13)}</p><p class="z"><i>그때</i>${v('그때', 14)}</p><p class="how"><i>이렇게</i><span>${v('이렇게', 34)}</span></p></div>`; }).join('');
  const last = (f, p) => `<section class="nt-last"><div class="nt-heart nt-tie dark-sheet fx"><p class="t-note">흩어 놓은 말을 하나로 꿰면</p><p class="in">${T(f.text.끝.맺음)}</p><p class="in more">${V(p, q => q.text.끝.맺음더, 60)}</p><i class="stamp seal" aria-hidden="true">老人</i></div>${word('nt-mine', f.name + '에게 남기는 말', f.text.끝.간직할말, '이 말 간직하기', 'mine')}${page(Q('앞으로 무엇이 나아지나'), P('사람은 한꺼번에 안 바뀌네. 하나만 바꿔도 그다음이 따라오지. 자네가 갈 길을 미리 보여 주겠네.'), turn(f, p), Q('그래서 무엇을 챙기면 되나'), sum(f, p), `<button type="button" class="btn-line nt-keep" ${p ? 'data-card="sum"' : 'data-wall'}>${p ? '이 한 장 저장하기' : '한 장 모두 열기'}</button>`, P(p ? '막힌 데도, 여는 법도 다 적었네. 이 한 장은 곁에 두고, 마지막 한 줄은 따로 봉해 두었으니 떼어 보게.' : '막힌 데는 적어 두었네. 여는 법은 아직 매듭 안에 있고, 마지막 한 줄도 따로 봉해 두었네.'), rec('field'))}` + (p ?
    `<div class="bong dark-sheet" id="bong"><video class="scene" id="bong-v" src="video/bong.mp4" poster="img/bong-shut.jpg" muted playsinline preload="auto" data-hold aria-hidden="true"></video><button type="button" class="bong-hit" id="bong-hit" aria-label="봉 떼기"></button><div class="bong-ask voice"><span class="seal">老人</span><p class="t-line">봉을 떼게.</p></div>
      <div class="bong-text" id="bong-text" aria-live="polite" hidden><p class="t-line">${p.text.당부.map(x => `<span>${T(x)}</span>`).join('')}</p><i class="stamp seal" aria-hidden="true">老人</i></div><div class="bong-foot"><button type="button" class="btn" id="bong-open">봉 떼기</button><button type="button" class="btn-line" id="bong-save" data-card="last" hidden>이 한 줄 저장하기</button></div></div>` :
    `<div class="bong shut dark-sheet" role="button" tabindex="0" data-wall aria-label="봉해 둔 당부 한 줄. 누르면 여는 곳으로 갑니다"><img class="scene" src="img/bong-shut.jpg" alt=""><p class="bong-text t-line" aria-hidden="true">가나 다라마.<br>바사아 자차 카타파 하가나,<br>다라마바사 아자차 카타.</p><p class="bong-foot cap">결제하면 열리고, 저장할 수 있어요</p></div>`) + '</section>';

  // ── 쪽지 풀기: 매듭이 풀려 빠지고, 덮개가 젖혀지고, 종이가 펴진 뒤 글이 한 줄씩 적히고 도장이 찍힌다
  const PAPER = 4.7; let seen = 0, busy = null, dwell = 0, jump = 0;
  const zoom = s => s.getBoundingClientRect().width / s.offsetWidth || 1;
  function toTop(sec, sc = sec.closest('.scroller'), off = 0) { jump = Date.now(); sc.scrollTo({ top: sc.scrollTop + (sec.getBoundingClientRect().top - sc.getBoundingClientRect().top) / zoom(sc) - off, behavior: reduce ? 'auto' : 'smooth' }); }
  function done(sec) { // 영상이 끝났거나, 눌러서 건너뛰었거나, 못 돌 때. 끝 그림으로 갈아 끼우고 영상은 내려놓는다
    if (sec.classList.contains('still')) return; sec.classList.add('still'); write(sec); if (busy === sec) busy = null;
    const v = $('video', sec); if (v) setTimeout(() => { v.pause(); v.removeAttribute('src'); v.load(); v.remove(); }, 500);
  }
  function write(sec) { if (sec.classList.contains('written')) return; sec.classList.add('written'); watch(sec); /* 본문은 종이가 다 펴지고 글이 적힌 뒤에 떠오른다 */ if (!reduce) { Snd.fx('s-brush', { dur: 1 }); setTimeout(() => sec.isConnected && Snd.fx('s-seal', { gain: .3 }), 1900); } }
  function open(sec, scroll = true) {
    if (sec.classList.contains('opened')) { if (busy === sec && Date.now() - sec.t0 > 400) done(sec); return; }
    if (busy) done(busy);
    sec.classList.add('opened'); sec.t0 = Date.now(); $('.nt-body', sec).hidden = false; $$('[data-note-open]:not(.nt-hit)', sec).forEach(b => { b.tabIndex = -1; b.blur(); });
    $('.nt-env', sec).scrollTop = 0; if (scroll) toTop(sec);
    if (reduce) return done(sec);
    busy = sec; Snd.fx('s-knot'); setTimeout(() => busy === sec && Snd.fx('s-page', { gain: .3 }), 1700 / (seen ? 1.25 : 1));
    const v = $('video', sec); v.preload = 'auto'; v.playbackRate = seen ? 2 : 1.6; seen++; // 첫 쪽지는 천천히, 다음부터는 조금 빠르게
    v.addEventListener('timeupdate', () => { if (v.currentTime >= PAPER) write(sec); }); v.addEventListener('ended', () => done(sec));
    const p = v.play(); if (p) p.catch(() => done(sec)); setTimeout(() => done(sec), 7000);
  }
  // 보이는 자리에서 한 번만 움직이는 그림 · 쪽지 앞에 머물면 저절로 풀린다
  let io = [];
  function watch(root) { const sc = root.closest('.scroller'), o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); o.unobserve(e.target); } }), { root: sc, rootMargin: '0px 0px -18% 0px', threshold: .3 }); $$('.fx', root).forEach(x => o.observe(x)); io.push(o); }
  function dwellOn(sc) {
    const o = new IntersectionObserver(es => es.forEach(e => { const s = e.target.parentNode, v = $('video', s); if (e.intersectionRatio > .02 && v && v.preload === 'none') { v.preload = 'auto'; v.load(); }
      clearTimeout(s.w); if (e.intersectionRatio > .72 && !s.classList.contains('opened')) s.w = setTimeout(() => { if (!busy && sc.classList.contains('on') && !sc.classList.contains('locked')) open(s); }, 2800); }), { root: sc, threshold: [.03, .73] });
    $$('.nt:not(.opened) .nt-env', sc).forEach(x => o.observe(x)); io.push(o);
  }
  function enter(sc) { const f = $('.nt-first', sc); if (!f || f.classList.contains('in')) return; void f.offsetWidth; f.classList.add('in'); if (!reduce) Snd.fx('s-page', { gain: .3 }); }
  function draw() {
    io.forEach(o => o.disconnect()); io = []; busy = null; seen = 0; const { free: f, paid: p } = cur;
    $('#nt-free').innerHTML = first(f) + NOTES.map(n => note(f, null, n)).join('') + last(f, null); // 무료 화면에는 결제 뒤 글을 넘기지 않는다
    $('#nt-paid').innerHTML = first(f) + NOTES.map(n => note(f, p, n)).join('') + last(f, p);
    $$('#nt-paid .nt').forEach(s => s.classList.add('written'));
    const a = $('#nt-free').closest('.scroller'), b = $('#nt-paid').closest('.scroller'); watch(b.querySelector('#nt-paid')); dwellOn(a);
    $('#cal').addEventListener('click', e => { const x = e.target.closest('button'); if (x) showMonth(+x.dataset.m); }); showMonth(f.open);
  }
  // ── 간직하고 보내는 그림(결정 58): 화면의 글을 그대로 그림 한 장으로 그린다. 생년월일은 넣지 않는다
  const SERIF = '"Noto Serif KR","Apple SD Gothic Neo",serif', img = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
  const pen = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.textBaseline = 'alphabetic'; return [c, g]; };
  const put = (g, s, x, y, font, color, sp = -.045, align = 'left') => { g.font = font + ' ' + SERIF; g.fillStyle = color; g.textAlign = align; if ('letterSpacing' in g) g.letterSpacing = (parseFloat(font.match(/(\d+)px/)[1]) * sp).toFixed(1) + 'px'; g.fillText(s, x, y); };
  const seal = (g, x, y, k = 1) => { g.save(); g.translate(x, y); g.rotate(.02); g.fillStyle = '#b5301d'; g.fillRect(-32 * k, -48 * k, 64 * k, 96 * k); put(g, '老', 0, -6 * k, `700 ${36 * k}px`, '#f3e9d6', 0, 'center'); put(g, '人', 0, 34 * k, `700 ${36 * k}px`, '#f3e9d6', 0, 'center'); g.restore(); };
  async function drawWord(head, xs, dark) {
    const [c, g] = pen(1080, 1350), ink = dark ? '#ece4d1' : '#1b1510', sub = dark ? 'rgba(236,228,209,.78)' : '#332a20';
    if (dark) { g.fillStyle = '#0a0806'; g.fillRect(0, 0, 1080, 1350); const r = g.createRadialGradient(540, 0, 0, 540, 0, 950); r.addColorStop(0, 'rgba(196,116,44,.34)'); r.addColorStop(1, 'rgba(196,116,44,0)'); g.fillStyle = r; g.fillRect(0, 0, 1080, 1350); }
    else { const i = await img('img/bong-open.jpg'); g.drawImage(i, 205, 264, 296, 370, 0, 0, 1080, 1350); }
    put(g, head, 540, 330, '500 46px', sub, -.03, 'center'); let k = 96; g.font = `900 ${k}px ${SERIF}`; while (Math.max(...xs.map(x => g.measureText(x).width)) > 900) g.font = `900 ${--k}px ${SERIF}`;
    xs.forEach((x, i) => put(g, x, 540, 560 + i * k * 1.56, `900 ${k}px`, ink, -.05, 'center'));
    seal(g, 540, 1040); put(g, '손금비록', 540, 1160, '500 38px', sub, -.02, 'center'); return c;
  }
  const wrap = (g, s, w) => { const o = []; let l = ''; for (const x of s.split(' ')) { const t = l ? l + ' ' + x : x; if (l && g.measureText(t).width > w) { o.push(l); l = x; } else l = t; } o.push(l); return o; };
  async function drawSum(ul, name) { // 마지막 한 장: 화면의 칸을 읽어 같은 차례로
    const [m, mg] = pen(10, 10), rowsAll = []; let half = null;
    for (const li of $$('li', ul)) { const w = li.classList.contains('w'), b = $('b', li), sw = $('.sw', li), ds = b.classList.contains('ds'), it = { k: $('.k', li).textContent, shut: li.classList.contains('shut'), big: b.classList.contains('g'), sw: sw && sw.style.backgroundColor, w };
      mg.font = `700 46px ${SERIF}`; it.t = ds ? $$('.d', b).map(x => x.textContent) : wrap(mg, b.textContent, w ? 900 : 420); it.h = it.big ? 210 : it.sw ? 210 : 96 + (ds ? Math.ceil(it.t.length / (it.col = b.classList.contains('one') ? 1 : 3)) : it.t.length) * 66; it.ds = ds;
      if (w) rowsAll.push([it]); else if (half) { rowsAll.push([half, it]); half = null; } else half = it; }
    const H = rowsAll.reduce((n, r) => n + Math.max(...r.map(x => x.h)), 0), [c, g] = pen(1080, 330 + H + 190), ink = '#1b1510', red = '#a82a18';
    g.fillStyle = '#e9dfc9'; g.fillRect(0, 0, c.width, c.height); put(g, '2027년에 챙길 것', 60, 150, '900 72px', ink, -.05); put(g, name, 60, 222, '500 40px', '#4a4034', -.03);
    let y = 280; g.fillStyle = '#fffaf0'; g.fillRect(60, y, 960, H);
    for (const r of rowsAll) { const h = Math.max(...r.map(x => x.h)); r.forEach((it, i) => { const x = 90 + i * 480, co = it.shut ? red : ink; put(g, it.k, x, y + 54, '500 34px', it.shut ? red : '#4a4034', -.03);
        if (it.big) put(g, it.t.join(' '), x, y + 160, '900 96px', ink, -.03); else if (it.sw) { g.fillStyle = it.sw; g.fillRect(x, y + 76, 420, 50); g.strokeStyle = ink; g.lineWidth = 3; g.strokeRect(x, y + 76, 420, 50); put(g, it.t[0], x, y + 184, '700 46px', ink); }
        else it.t.forEach((s, j) => it.ds ? put(g, s, x + (j % it.col) * 306, y + 118 + Math.floor(j / it.col) * 66, '700 42px', co, -.05) : put(g, s, x, y + 118 + j * 66, '700 46px', co)); if (i) { g.fillStyle = 'rgba(27,21,16,.28)'; g.fillRect(540, y, 3, h); } });
      y += h; g.fillStyle = 'rgba(27,21,16,.28)'; g.fillRect(60, y - 2, 960, 3); }
    g.strokeStyle = ink; g.lineWidth = 5; g.strokeRect(60, 280, 960, H); seal(g, 100, y + 96, .8); put(g, '손금비록', 146, y + 110, '500 38px', '#4a4034', -.02); return c;
  }
  // 손에서 본 것을 누르면: 화면을 손 사진까지 되돌리지 않고, 누른 줄 바로 아래에 그 금만 펴 보인다
  function peek(eye, i) {
    const li = $$('.names li', eye)[i], old = $('.peek', li); if (old) { const on = old.classList.toggle('on'); $('button', li).setAttribute('aria-expanded', String(on)); return; }
    const d = document.createElement('div'), pl = $('.plate', eye).cloneNode(true); d.className = 'peek' + (i === 6 ? ' all' : ''); $$('.mk', pl).forEach((g, n) => { g.setAttribute('class', n === i ? 'mq' : 'mq off'); }); /* 위 손 사진의 표시(.mk)와 이름을 달리해야 다른 줄을 눌러도 꺼지지 않는다 */
    d.innerHTML = '<div><div class="pic dark-sheet"></div></div>'; $('.pic', d).append(pl); li.append(d); $('button', li).setAttribute('aria-expanded', 'true'); void d.offsetWidth; d.classList.add('on');
  }
  let sheet = null, back = null;
  const shut = () => { if (!sheet) return; URL.revokeObjectURL(sheet.url); sheet.remove(); sheet = null; if (back && back.isConnected) back.focus({ preventScroll: true }); };
  async function card(btn) {
    const kind = btn.dataset.card, w = btn.closest('.nt-word'), t = cur.free.text.끝, plain = x => { const d = document.createElement('i'); d.innerHTML = T(x); return d.textContent; }, send = kind === 'give';
    const xs = kind === 'sum' ? [] : (kind === 'last' ? cur.paid.text.당부 : send ? t.건넬말 : t.간직할말).map(plain), head = kind === 'last' ? '노인이 남긴 당부' : w ? $('.t-note', w).textContent : '';
    if (btn.disabled) return; const was = btn.textContent; btn.disabled = true; btn.textContent = '그리고 있습니다'; const late = ms => new Promise(r => setTimeout(r, ms));
    try {
      await Promise.race([late(5000), Promise.all(['500 40px', '700 40px', '900 90px'].map(f => document.fonts.load(f + ' ' + SERIF, (xs.join('') || $('.nt-sum', btn.parentNode).textContent + '2027년에 챙길 것' + cur.free.name) + head + '손금비록老人')))]).catch(() => {});
      const c = kind === 'sum' ? await drawSum($('.nt-sum', btn.parentNode), cur.free.name + '의 한 장') : await drawWord(head, xs, kind !== 'mine'), blob = await new Promise(r => c.toBlob(r, 'image/png')), file = new File([blob], `손금비록_${{ mine: '간직할말', give: '건네는말', sum: '한장', last: '당부' }[kind]}.png`, { type: 'image/png' });
      shut(); back = btn; sheet = document.createElement('div'); sheet.className = 'nt-card dark-sheet'; sheet.url = URL.createObjectURL(blob); sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-label', send ? '보낼 그림' : '간직할 그림'); sheet.tabIndex = -1;
      const can = () => !!(navigator.canShare && navigator.canShare({ files: [file] })), touch = matchMedia('(pointer:coarse)').matches;
      sheet.innerHTML = `<div class="pic"><img src="${sheet.url}" alt="${esc(xs.length ? head + '. ' + xs.join(' ') : '2027년에 챙길 것을 적은 한 장')}"></div><p class="t-note" role="status">${send ? '받는 사람은 이 그림만 봅니다. 내 풀이는 보이지 않습니다.' : '그림을 길게 눌러도 저장됩니다.'}</p><button type="button" class="btn" data-do="${send ? 'send' : 'save'}">${send ? '보내기' : '그림 저장하기'}</button><div class="row">${send ? '<button type="button" class="link" data-do="copy">글만 복사하기</button><button type="button" class="link" data-do="save">그림 저장하기</button>' : ''}<button type="button" class="link" data-do="shut">닫기</button></div>`;
      const say = s => { $('.t-note', sheet).textContent = s; }, down = () => { const a = document.createElement('a'); a.href = sheet.url; a.download = file.name; document.body.append(a); a.click(); a.remove(); say('저장이 안 되면 그림을 길게 눌러 주세요.'); };
      const copy = () => (navigator.clipboard ? navigator.clipboard.writeText(xs.join('\n')) : Promise.reject()).then(() => say('글을 복사했습니다. 대화창에 붙여 넣으세요.'), () => say('여기서는 복사가 막혀 있습니다. 그림을 길게 눌러 주세요.'));
      const pass = other => navigator.share({ files: [file] }).catch(e => { if (e.name !== 'AbortError' && sheet) other(); });
      sheet.addEventListener('click', e => { const d = e.target.closest('[data-do]'), k = d ? d.dataset.do : e.target === sheet ? 'shut' : ''; if (k === 'shut') shut(); else if (k === 'copy') copy(); else if (k === 'save') can() && touch ? pass(down) : down(); else if (k === 'send') can() ? pass(copy) : copy(); });
      sheet.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); shut(); } else if (e.key === 'Tab') { const b = $$('button', sheet), i = b.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === b.length - 1) { e.preventDefault(); b[e.shiftKey ? b.length - 1 : 0].focus(); } } });
      $('#veil').parentNode.append(sheet); sheet.focus({ preventScroll: true });
    } finally { btn.disabled = false; btn.textContent = was; }
  }
  document.addEventListener('click', e => {
    const k = e.target.closest('[data-card]'); if (k) return void card(k);
    const g = e.target.closest('[data-note-go]'), o = e.target.closest('[data-note-open]');
    if (o) return open(o.closest('.nt'));
    if (g) { const sc = g.closest('.scroller'), s = $(`.nt[data-k="${g.dataset.noteGo}"]`, sc); g.classList.add('up'); setTimeout(() => g.classList.remove('up'), 700); setTimeout(() => s.classList.contains('opened') ? toTop(s) : (toTop(s), setTimeout(() => open(s, false), reduce ? 0 : 620)), reduce ? 0 : 240); }
  });
  return { draw, enter, open, peek, get cur() { return cur; }, people: PEOPLE,
    use(id) { const n = PEOPLE.find(x => x.free.id === id); if (!n || n === cur) return false; cur = n; line = ''; return true; },
    hour(i) { if (i === hour) return false; hour = i; return true; },
    sex(k) { if (k === sex) return false; sex = k; return true; },
    job(k) { if (k === job) return false; job = k; return true; },
    redo() { for (const [c, fn] of [['.nt-flow', flow], ['.nt-old', old], ['.nt-job', work]]) $$(c).forEach(x => { x.innerHTML = fn(cur.free, x.closest('#nt-paid') ? cur.paid : null); x.classList.toggle('fresh', false); void x.offsetWidth; x.classList.add('fresh'); }); }, // 결과 안에서 성별이나 하는 일을 고르면 그 대목만 다시 그린다
    line(k) { const n = { clear: '또렷', faint: '희미', none: '안 보임' }[k] || ''; if (n === line) return false; line = n; return true; } };
})();
