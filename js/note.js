// 결과 두 화면(무료·열린 풀이)을 사람 한 벌(people.js)만 읽어 그린다. 그림·움직임·묻는 말은 여기 고정이고, 사람마다 바뀌는 글과 값은 한 글자도 여기 없다.
const Note = (() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const now27 = new Date(Date.now() + 9 * 36e5).getUTCFullYear() >= 2027; // 한국 시각 2027년 1월 1일부터 「올해」
  const PEOPLE = window.PEOPLE || []; const MIND = window.MIND || { 답: {} }; let cur = PEOPLE[0], line = '', mind = '', hour = -1, sex = ''; const HOUR = window.HOUR, FLOW = window.FLOW;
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
    share: ['김만덕은 제 돈으로 쌀을 사서 굶주린 이들을 살렸습니다.', '『정조실록』 1796년 11월 25일'], leak: ['천금짜리 옥잔도 밑이 새면 물을 담지 못합니다.', '『한비자』 외저설우상'],
    cal: ['돈황의 옛 종이 앞면에는 손금 보는 법이, 뒷면에는 달력이 적혀 있습니다.', '돈황 문서 P.2797, 프랑스국립도서관 소장'], field: ['기름진 땅도 갈지 않으면 거두지 못한다고 했습니다.', '『잠부론』 상렬'] };
  const rec = k => `<p class="rec blk">${REC[k][0]}<small>${REC[k][1]}</small></p>`;
  // ── 손에서 본 것: 손 사진 위 표시(예시 손의 금). 실제로는 판독이 준 좌표가 들어갈 자리
  const HEART = 'M84 553 C160 544 250 520 330 485 S470 430 528 415', HEAD = 'M488 462 C440 490 380 540 300 585 S215 640 178 658', LIFE = 'M470 468 C420 520 385 600 365 700 S350 830 400 868 S470 905 500 912', IN = ' transform="translate(112 250)"';
  const ln = d => `<path class="ln" pathLength="1" d="${d}"/>`, dots = (...ps) => ps.map(([x, y]) => `<circle class="pt" cx="${x}" cy="${y}" r="15"/>`).join('');
  const MARK = [`<path class="fl" d="${LIFE} C560 860 625 770 660 680 C640 610 560 560 500 500 Z"/>` + ln(LIFE), '<path class="gd" d="M488 462 H150"/>' + ln(HEAD), ln(HEAD) + dots([488, 462], [178, 658]), ln(HEART) + dots([84, 553], [528, 415]),
    `<path class="fl" d="${HEART} L488 462 C440 490 380 540 300 585 S215 640 178 658 Z"/>` + ln('M236 526 L262 604'), '<circle class="ln" pathLength="1" cx="479" cy="465" r="42"/>'].map(x => `<g${IN}>${x}</g>`).concat(ln('M472 44 L470 566') + ln('M470 596 C466 800 458 1000 452 1186') + dots([472, 44], [470, 581], [452, 1186]));
  const eye = f => `<div class="eye" data-start="0"><div class="hero dark-sheet"><button type="button" class="now" aria-label="다음 자리 보기">
      <span class="plate"><img src="img/hand-all.webp" alt=""><svg viewBox="22 0 980 1307" aria-hidden="true"><g class="base"${IN}><path d="${HEART}"/><path d="${HEAD}"/><path d="${LIFE}"/></g>${MARK.map(m => `<g class="mk">${m}</g>`).join('')}<g class="mk"><ellipse class="rg" cx="232" cy="730" rx="58" ry="72"/></g><g class="mk top"><g${IN}>${ln(LIFE) + ln(HEAD)}</g></g></svg></span>
      <span class="tell"><span class="k" hidden></span><b class="v">${f.top.join('<br>')}</b><span class="old">${f.root}</span></span></button></div>
    <div class="page paper-sheet seen"><h3 class="nt-q">자네 손에서 본 것</h3>
      <ul class="rows names">${f.seen.map(x => `<li><button type="button" aria-pressed="false"><span class="k">${x[0]}</span><b class="v">${x[1]}</b><small class="m">${x[2]}</small></button></li>`).join('')}<li class="told" hidden><button type="button" aria-pressed="false"><span class="k">재물선</span><b class="v"></b><small class="m">자네가 일러준 것</small></button></li></ul>
      <p class="used">늘 쓰는 오른손으로 보았네.</p>
      <p class="scene blk">${T(f.scene)}</p>${P(f.ease)}${f.giving ? rec('share') : ''}</div></div>`;
  // ── 그림: 다섯 기운(먹 방울), 문, 해를 잇는 실, 열두 달
  const EL = ['나무', '불', '흙', '쇠', '물'];
  const five = n => `<svg class="nt-five fx blk" viewBox="0 0 342 112" role="img" aria-label="${EL.map((e, i) => e + ' ' + (n[i] || '없음')).join(', ')}">` + n.map((c, i) => { const x = 34 + i * 68.5, r = [17, 17, 23, 29, 34, 36, 36][c];
    return `<g class="b" style="--i:${i}">${c ? `<circle cx="${x}" cy="42" r="${r}" fill="#1b1814" filter="url(#blot)"/>` : `<circle cx="${x}" cy="42" r="${r}" fill="none" stroke="#a82a18" stroke-width="2" stroke-dasharray="4 5"/>`}</g><text x="${x}" y="104" class="${c ? '' : 'no'}">${EL[i]}</text>`; }).join('') + '</svg>';
  const doors = (f, p) => `<ul class="nt-doors fx blk n${f.doors}">` + Array.from({ length: f.doors }, (_, i) => `<li class="${!i || p ? 'open' : ''}" style="--i:${i}"><span class="fr" aria-hidden="true"><i class="l"></i><i class="r"></i></span><b>${!i ? f.door1 : V(p, q => q.doors[i], 9)}</b></li>`).join('') + '</ul>';
  const years = ys => '<ol class="nt-yrs">' + ys.map(([y, t, k], i) => `<li class="fx ${k || ''}"><svg viewBox="0 0 40 64" preserveAspectRatio="none" aria-hidden="true"><path d="M20 0C${i % 2 ? '10 20 10 44' : '30 20 30 44'} 20 64"/></svg><i class="tie" aria-hidden="true"></i><b>${y}</b><span>${t}</span></li>`).join('') + '</ol>';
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
  const two = (a, b) => `<div class="nt-two fx blk"><ul class="dk"><li class="h">막힐 때</li>${a.map((x, i) => `<li><small>${WHERE[i]}</small>${T(x)}</li>`).join('')}</ul><ul class="lt"><li class="h">풀릴 때</li>${WHERE.map((w, i) => `<li><small>${w}</small>${b ? `<span class="was">${T(b[i])}</span>` : veil(10)}</li>`).join('')}</ul></div>`, WHERE = ['돈 앞에서', '사람 앞에서', '일 앞에서'];
  // 마음 쓰인다 한 일에 노인이 답하는 자리. 그 대목이 든 쪽지의 맨 앞에 놓이고, 달과 해는 결제한 뒤에만 나온다
  const MINDV = { 모임: q => q.leakMonth + '월, ' + q.leak, 나감: q => q.care.map(MON).join(', '), 묶임: q => q.docMonth + '월', 새일: q => q.good.map(MON).join(', '), 노후: q => q.years.slice(1).filter(y => y[1]).slice(0, 3).map(y => y[0] + '년').join(', ') };
  const heard = (f, p, k) => { const a = MIND.답[mind]; if (!a || a.쪽지 !== k) return ''; return `<div class="nt-heard page paper-sheet"><p class="t-note">자네가 마음 쓰인다 한 것</p><h3>${a.고른말}</h3>${P(a.답[f.bowl])}${rows([[a.칸.replace(' 좋은', '<br>좋은'), V(p, MINDV[mind], 14)]])}<button type="button" class="link" data-note-q="${a.대목}">「${a.대목}」부터 보기</button></div>`; };
  // ── 후기 두 번째 견주기 뒤 더한 것(결정 52)
  const heart = f => `<div class="nt-heart dark-sheet fx"><p class="t-note">남들이 보는 자네</p><p class="out">${T(f.text.나.속겉)}</p><p class="t-note">남들은 모르는 자네</p><p class="in">${T(f.text.나.속)}</p><i class="stamp seal" aria-hidden="true">老人</i></div>`;
  const stars = (f, p) => f.star.map((s, i) => `<div class="nt-why blk"><b>${s}</b><p class="t-body">${T(f.text.나.타고난[i])}</p>${rows([['돈으로<br>쓰는 법', V(p, q => q.text.나.타고난쓸[i].쓸, 22)], ['조심할 것', V(p, q => q.text.나.타고난쓸[i].조심, 20)]])}</div>`).join('');
  const ledger = (f, p) => `<ol class="nt-led blk">${['첫째', '둘째', '셋째'].map((n, i) => { const x = p && p.text.돈.새는자리[i]; return `<li><span class="n">${n}</span><b>${i === 2 ? f.hole3 : V(p, q => q.holes[i], 9)}</b><p>${i === 2 ? T(f.text.돈.새는셋) : V(p, () => x.글, 26)}</p><p class="cut"><span>선</span>${V(p, q => i === 2 ? q.text.돈.새는셋선 : x.선, 18)}</p></li>`; }).join('')}</ol>`;
  const tilt = (f, p) => { const N = ['드는 돈', '손에서 나는 일', '맡는 짐', '나눠 갖자는 손', '종이와 배움', '사람 덕'], a = p ? p.tilt : f.tilt, W = v => Math.max(3, v / 5.3 * 100), y = now27 ? ['지난해', '올해'] : ['올해', '내년'];
    return `<div class="nt-tilt fx blk"><p class="t-note"><span class="o"><i></i>${y[0]}</span><span><i></i>${y[1]}</span></p>` + N.map((n, i) => { const r = a[i]; return `<div class="r"><span class="k">${n}</span>${r ? `<span class="w ${r[2] > r[1] ? 'up' : ''}">${r[2] > r[1] ? '는다' : r[2] < r[1] ? '준다' : '그대로'}</span><span class="b" style="--a:${W(r[1])}%;--b:${W(r[2])}%;--i:${i}"><i></i><i></i></span>` : `<span class="w">${veil(2)}</span><span class="b no" aria-hidden="true"></span>`}</div>`; }).join('') + '</div>'; };
  const MARKS = ['<svg class="mk0" viewBox="0 0 40 40" aria-hidden="true"><path d="M23 5C9 3 3 14 6 24s18 14 26 4S33 6 18 6"/></svg>', '<svg class="mk0 x" viewBox="0 0 40 40" aria-hidden="true"><path d="M7 8C16 16 25 25 34 33M33 7C25 15 15 26 8 34"/></svg>'];
  const dos = (f, p) => [['되는', '해도 되는 것'], ['안되는', '미루는 게 나은 것']].map(([k, h], z) => `<h4 class="nt-s">${h}</h4><ul class="nt-dos blk">` + [0, 1, 2].map(i => { const x = i ? p && p.text.때[k + '더'][i - 1] : f.text.때[k]; return `<li>${MARKS[z]}<b>${x ? (i ? `<span class="was">${T(x.일)}</span>` : T(x.일)) : veil(7)}</b><p>${x ? (i ? `<span class="was">${T(x.까닭)}</span>` : T(x.까닭)) : veil(20)}</p></li>`; }).join('') + '</ul>').join('');
  const leaf = d => { const [m, n, w] = d ? d.split(' ') : ['8월', '88일', '일']; return `<li class="${d ? '' : 'no'}"${d ? '' : ' role="button" tabindex="0" data-wall aria-label="가려진 날. 누르면 여는 곳으로 갑니다"'}><span ${d ? '' : 'aria-hidden="true"'}><small>${m}</small><b>${n.replace('일', '')}</b><small>${w}요일</small></span></li>`; };
  const days = (f, p) => ['돈 얘기 꺼낼 날', '종이에 적을 날', '지갑 닫을 날'].map((h, i) => `<h4 class="nt-s">${h}</h4><ul class="nt-days blk ${i === 2 ? 'shut' : ''}">${(p ? p.days[i] : Array(f.dayN[i]).fill(0)).map(leaf).join('')}</ul>`).join('');
  const born = (f, p) => { const k = hour < 0 ? '' : f.hours[hour], a = HOUR.답[k]; return Q('난 때는 무엇을 말하나', a ? a.칸 : '') + (a ? P(a.글) + rows([['!할 일', V(p, q => q.hourDo[k], 20)]]) : P(HOUR.없음)); };
  // ── 열 해마다 바뀌는 물길(성별을 알아야 센다): 먹물 줄기의 굵기가 그 열 해에 드는 돈의 기운이다
  const river = (f, p) => { const F = f.flow[sex], G = p && p.flow[sex], all = F.past.concat(G ? G.next : []), wd = i => all[i] ? 5 + all[i][3] * 11 : 11;
    return '<ol class="nt-river blk">' + Array.from({ length: F.n }, (_, i) => { const x = all[i], a = (wd(Math.max(0, i - 1)) + wd(i)) / 2, m = wd(i), b = (wd(i) + wd(Math.min(F.n - 1, i + 1))) / 2, c = 22, e = c + (i % 2 ? 5 : -5), W = [a, m, b].map(v => v / 2);
      return `<li class="${i === F.now ? 'here' : ''}${x ? '' : ' no'}"><span class="a">${x ? `${x[0]}~${x[0] + 9}세<small>${x[1]}~${x[1] + 9}년</small>` : veil(4)}</span><svg viewBox="0 0 44 70" preserveAspectRatio="none" aria-hidden="true"><path d="M${c - W[0]} 0C${c - W[0]} 14 ${e - W[1]} 20 ${e - W[1]} 35S${c - W[2]} 56 ${c - W[2]} 70H${c + W[2]}C${c + W[2]} 56 ${e + W[1]} 50 ${e + W[1]} 35S${c + W[0]} 14 ${c + W[0]} 0Z"/></svg><b>${x ? (i > F.now ? `<span class="was">${x[2]}</span>` : x[2]) : veil(8)}${i === F.now ? '<small>지금</small>' : ''}</b></li>`; }).join('') + '</ol>'; };
  const flow = (f, p) => { const q = '지금은 어느 물길에 있나'; if (!sex) return Q(q) + P(FLOW.묻기) + '<div class="seg blk nt-sex" role="group" aria-label="성별"><button type="button" data-sex="여" aria-pressed="false">여자</button><button type="button" data-sex="남" aria-pressed="false">남자</button></div>';
    const F = f.flow[sex], G = p && p.flow[sex], a = F.past[F.now], b = G && G.next[0], best = G && F.past.concat(G.next)[G.best];
    return Q(q, a ? a[2] : '') + P(FLOW.머리) + river(f, p) + '<p class="t-note">나이는 만으로 적었네. 줄기가 굵을수록 돈의 기운이 많이 드는 열 해일세.</p>' + (F.ago ? P(F.ago) : '') + (F.text.length ? '<h4 class="nt-s">그리고 지금</h4>' : '') + F.text.map(P).join('') +
      (p ? (b ? `<h4 class="nt-s">다음 물길, ${b[0]}세부터</h4>` + G.text.map(x => LN(p, () => x)).join('') : '') : '') + rows([['줄기가<br>굵은 때', V(p, () => G.best === F.now ? '지금 이 물길' : `${best[0]}~${best[0] + 9}세, ${best[1]}년부터`, 14)], ['!할 일', V(p, () => G.todo, 24)]]); };
  // ── 마지막 한 장: 달·날·요일·색·물건을 짧게만. 무료는 색 하나만 열린다
  const sum = (f, p) => { const big = v => `<b class="g">${v}</b>`, D = i => p ? p.days[i].map(d => { const [m, n, w] = d.split(' '); return `<span class="d">${m} ${n} <small>(${w})</small></span>`; }).join('') : Array.from({ length: f.dayN[i] }, () => veil(5)).join(' ');
    const c = (k, v, cls = '') => `<li class="${cls}"><span class="k">${k}</span>${v}</li>`;
    return `<ul class="nt-sum blk">` + c('가장 큰 달', big(p ? `<span class="was">${p.big}<small>월</small></span>` : veil(2))) + c('좋은 요일', big(p ? `<span class="was">${p.near.요일}<small>요일</small></span>` : veil(2))) +
      c('가까이 둘 색', `<i class="sw" style="background:${f.near.칠}" aria-hidden="true"></i><b>${f.near.색}</b>`) + c('가까이할 수', big(p ? `<span class="was">${p.near.수.replace(', ', '<small>,</small> ')}</span>` : veil(2))) +
      c('몸에 지니거나 곁에 둘 것', `<b>${V(p, q => q.near.물건.join(', '), 12)}</b>`, 'w') + c('통장과 지갑을 둘 자리', `<b>${V(p, q => q.near.자리, 6)}</b>`, 'w') +
      c('돈 얘기 꺼낼 날', `<b class="ds">${D(0)}</b>`, 'w') + c('종이에 적을 날', `<b class="ds">${D(1)}</b>`, 'w') + c('지갑 닫을 날', `<b class="ds">${D(2)}</b>`, 'w shut') +
      c('돈을 가져다주는 띠', `<b>${V(p, q => q.help.map(h => h[0]).join(', '), 6)}</b>`) + c('돈을 섞지 말 띠', `<b>${V(p, q => q.careTti.join(', '), 6)}</b>`, 'shut') + '</ul>' +
      P(f.near.뜻) + P(`달과 날은 자네가 난 날과 맞춰 본 것이고, 요일과 색과 물건은 자네에게 ${f.five.includes(0) ? '없는' : '필요한'} ${f.need}의 기운을 곁에 두는 것이네. 지닌다고 돈이 생기는 건 아니야. 자네가 잊지 않게 하려는 것이지.`); };
  // ── 쪽지 넷의 속. 묻는 말은 모두에게 같고 답만 다르다
  const MON = i => i + '월';
  const BODY = {
    나: (f, p) => { const t = f.text.나; return page(
      Q('무엇을 타고났나', f.name), `<ul class="pillars blk">${f.pillars.map(([k, g, m], i) => `<li><span class="k">${k}</span><span class="g">${i === 2 ? `<b>${g}</b>` : g}</span><span class="m">${m}</span></li>`).join('')}</ul>`,
      five(f.five), rows([['넘치는 것', T(t.넘침칸)], ['없는 것', T(t.없음칸)]], 'long'), P(t.넘침없음), Q('모자란 것은 어떻게 채우나'), steps([0, 1].map(i => V(p, q => q.text.나.채우는법[i], 24))),
      `<h4 class="nt-s">옛 책이 ${f.need}의 자리로 치는 곳</h4>`, rows(['방향', '철', '하루 중', '머물 곳'].map((k, i) => [k, V(p, q => q.seat[i], [4, 4, 6, 10][i])]))) + eye(f) + heart(f) + page(
      Q('또 무엇을 타고났나'), stars(f, p),
      Q('나는 왜 늘 그랬나', '그럴 만한 까닭이 있었네'), t.왜.map(w => why(T(w.일), T(w.까닭))).join('') + (p ? p.text.나.왜더.map(w => why(`<span class="was">${T(w.일)}</span>`, `<span class="was">${T(w.까닭)}</span>`)).join('') : [13, 11].map(n => why(veil(n), veil(24))).join('')),
      Q('어떤 재주가 돈이 되나', T(t.재주칸)), P(t.재주), rows([['값을<br>받을 때', V(p, q => q.text.나.재주때, 22)], ['!할 일', V(p, q => q.text.나.재주할일, 26)]]),
      Q('내 돈은 언제 도나', T(t.자리칸)), P(t.자리), rows([['!할 일', V(p, q => q.text.나.자리할일, 26)]]),
      Q('막힐 때와 풀릴 때'), two(t.막힐때, p && p.text.나.풀릴때), p ? LN(p, q => q.text.나.넘는법) : rows([['!넘는 법', veil(24)]])); },
    돈: (f, p) => { const t = f.text.돈, more = p ? p.text.돈.다른문 : Array(Math.max(1, f.doors - 1)).fill(0), N = ['첫째', '둘째', '셋째']; return page(
      Q('돈은 나에게 무엇이었나', T(t.무엇칸)), P(t.무엇),
      Q('돈은 어느 문으로 드나', T(f.door1)), doors(f, p), P(t.첫문), P(t.첫문그러니),
      ...(p ? more.map((_, i) => `<h4 class="nt-s">${f.doors > 1 ? N[i + 1] + ' 문, ' + V(p, q => q.doors[i + 1], 8) : '이 문이 넓어지고 좁아지는 때'}</h4>` + LN(p, q => q.text.돈.다른문[i].글) + LN(p, q => q.text.돈.다른문[i].그러니)) :
        [rows(f.doors > 1 ? more.map((_, i) => [N[i + 1] + ' 문', veil(9), veil(22)]) : [['넓어지는 때', veil(12)], ['좁아지는 때', veil(12)]], f.doors > 1 ? '' : 'long')]),
      Q('돈은 어디로 새나', V(p, q => q.leak, 9)), P(t.새는까닭), rec('leak'), p ? '<h4 class="nt-s">언제 새는가</h4>' + LN(p, q => q.text.돈.새는때) + '<h4 class="nt-s">무엇으로 새는가</h4>' + LN(p, q => q.text.돈.새는것) + `<h4 class="nt-s">막는 법</h4>` + steps([0, 1, 2].map(i => V(p, q => q.text.돈.막는법[i]))) :
        rows([['언제', veil(12)], ['무엇으로', veil(22)], ['!막는 법', [14, 12, 13].map(n => veil(n)).join('<br>')]]),
      Q('어디서 많이 나가나'), ledger(f, p),
      Q('문서와 도장은 나와 맞나', T(t.문서칸)), P(t.문서), rows([['찍을 달', V(p, q => q.text.돈.문서찍을, 22)], ['미룰 달', V(p, q => q.text.돈.문서미룰, 22)]])); },
    곁: (f, p) => { const t = f.text.곁; return page(
      Q('나는 누구에게 기대나', T(t.마음칸)), P(t.마음),
      Q('누가 돈을 가져다주나', V(p, q => q.help.map(h => h[0]).join(', '), f.helps * 4)), P(t.버릇),
      rows(Array.from({ length: f.helps }, (_, i) => [p ? `<span class="was">${p.help[i][0]}</span>` : veil(3), ...(p && i && p.help[i][1] === p.help[i - 1][1] ? [V(p, q => q.text.곁.띠할일[i], 18)] /* 앞 띠와 구실이 같으면 되풀이하지 않고 할 일만 */ : [V(p, q => q.help[i][1], 14), V(p, q => q.text.곁.띠할일[i], 18)])]), 'who'), rows([['귀인이<br>드는 달', V(p, q => q.guest.map(MON).join(', '), 5)]]),
      p ? '<h4 class="nt-s">사람을 거르는 법</h4>' + LN(p, q => q.text.곁.거르는법) + LN(p, q => q.text.곁.판이커짐) : '',
      Q('누구와는 돈을 섞지 말아야 하나', V(p, q => q.careTti.join(', '), f.careTti * 4)), p ? LN(p, q => q.text.곁.조심글) : rows([['까닭', veil(24)]]),
      Q('돈을 섞으면 어떻게 되나', T(t.섞는칸)), P(t.섞는돈), rows([['섞어도<br>되는 때', V(p, q => q.text.곁.섞을때, 24)], ['!그을 선', V(p, q => q.text.곁.그을선, 26)]])); },
    때: (f, p) => { const t = f.text.때, L = f.late[line] || t, LP = p && (p.late[line] || p.text.때); return page(
      Q(now27 ? '지난 한 해는 어땠나' : '올 한 해는 어땠나'), P(t.올한해),
      Q('지나온 세 해는 어땠나'), years([2024, 2025, 2026].map((y, i) => [y, T(t.지나온[i])]).concat([[2027, T(t.내년칸), 'now']])), P(t.지나온말),
      Q((now27 ? '올해' : '내년') + ' 정미년은 어떤 해인가', T(f.year)), P(t.내년), P(t.내년그러니), p ? LN(p, q => q.text.때.앞뒤) : rows([['센 때', veil(10)]]),
      Q(now27 ? '지난해보다 무엇이 늘고 주나' : '올해보다 무엇이 늘고 주나'), P('는다고 다 좋고 준다고 다 나쁜 게 아닐세. 느는 것은 챙기고, 주는 것은 이제 내려놓아도 된다는 말이네.'), tilt(f, p), p ? LN(p, q => q.text.때.기울말) : '',
      Q('무엇은 되고 무엇은 미루나'), dos(f, p),
      Q('가장 큰 돈은 언제 움직이나', p ? `<span class="was nt-big">${p.big}<small>월</small></span>` : veil(3, 'mk nt-big')), rows([['언제', V(p, q => q.bigWhen, 15)], ['까닭', V(p, q => q.text.때.큰달까닭, 20)], ['!할 일', V(p, q => q.text.때.큰달할일, 26)]]),
      Q('열두 달은 어떻게 흐르나'), months(f, p), rec('cal'),
      `<div class="carebox dark-sheet blk"><h3>${f.soft ? '살필 달' : '조심할 달'}</h3>` + Array.from({ length: f.cares }, (_, i) => rows([['언제', V(p, q => MON(q.care[i]), 3)], ['까닭', V(p, q => q.text.때.조심달[i].까닭, 18)], ['!미룰 일', V(p, q => q.text.때.조심달[i].미룰, 14)]], 'long').replace(' blk', '')).join('') + '</div>',
      Q('어느 날에 움직이나'), P('달 안에서도 자네 난 날과 맞는 날이 따로 있네. 하루하루 짚어 골라 두었네.'), days(f, p), p ? LN(p, q => q.text.때.날말) : '', P(FLOW.첫마디앞), rows([['!첫마디', V(p, q => '「' + q.open1 + '」', 24)]]),
      Q('돈이 드는 해가 또 오나'), P(t.열해말), years(p ? p.years.slice(1).map(([y, money], i) => [y, `<span class="was">${T(p.text.때.열해[i])}</span>`, money ? 'money' : '']) : Array.from({ length: 9 }, (_, i) => [2028 + i, veil([8, 9, 7, 9, 8, 7, 9, 8, 8][i])])), p ? LN(p, q => q.text.때.열해할일) : rows([['!할 일', veil(24)]]),
      `<div class="nt-flow">${flow(f, p)}</div>`,
      Q('말년에는 어떤가', T(L.늦복칸)), P(L.늦복), p ? LN(p, () => LP.늦복길) + LN(p, () => LP.늦복지킴) : rows([['드는 길', veil(22)], ['!지키는 법', veil(24)]]),
      born(f, p)); }
  };
  const NOTES = [['나', '타고난 나', ['무엇을 타고났나', '남들은 모르는 자네', '나는 왜 늘 그랬나'], [16, -2.4]], ['돈', '들고 나는 돈', ['돈은 나에게 무엇이었나', '돈은 어디로 새나', '어디서 많이 나가나'], [28, 1.8]],
    ['곁', '곁의 사람', ['나는 누구에게 기대나', '누가 돈을 가져다주나', '누구와는 섞지 말아야 하나'], [12, -1.4]], ['때', '돈이 드는 때', ['가장 큰 돈은 언제 움직이나', '지금은 어느 물길에 있나', '말년에는 어떤가'], [26, 1.6]]];
  const order = () => { const a = MIND.답[mind]; return a ? [...NOTES].sort((x, y) => (y[0] === a.쪽지) - (x[0] === a.쪽지)) : NOTES; }; // 마음 쓰인다 한 일이 든 쪽지가 맨 위로 온다
  const first = f => `<section class="nt-first dark-sheet"><img class="sheet" src="img/bong-open.jpg" alt=""><img class="print" src="img/hand-ink.webp" alt=""><h2>${f.top.map((x, i) => `<span style="--i:${i}">${T(x)}</span>`).join('')}</h2><p class="who"><span class="js-birth"></span></p>
    <nav class="pile" aria-label="쪽지 넷">${order().map(([k, n], i) => `<button type="button" data-note-go="${k}" style="--x:${NOTES[i][3][0]}px;--r:${NOTES[i][3][1]}deg;--i:${i}"><img src="img/env.webp" alt=""><b>${n}</b>${!i && MIND.답[mind] ? '<small>자네가 고른 것</small>' : ''}</button>`).join('')}</nav></section>`;
  const note = (f, p, [k, n, qs]) => { const t = f.text[k]; return `<section class="nt ${p ? 'opened still' : ''}" data-k="${k}">
    <div class="nt-env dark-sheet"><div class="cam">${p ? '' : '<video src="video/bong.mp4" poster="img/bong-shut.jpg" muted playsinline preload="none" data-hold aria-hidden="true"></video>'}</div><i class="lamp" aria-hidden="true"></i>
      <b class="name">${n}</b>
      <div class="nt-say"><p class="nm">${n}</p><h2>${t.한마디.map((x, i) => `<span style="--i:${i}">${T(x)}</span>`).join('')}</h2><p class="t-body">${T(t.말)}</p><i class="stamp seal" aria-hidden="true">老人</i></div>
      ${p ? '' : `<div class="nt-ask"><ul>${qs.map(q => `<li>${q}</li>`).join('')}</ul><button type="button" class="btn-line" data-note-open>쪽지 펴기</button></div><button type="button" class="nt-hit" tabindex="-1" aria-hidden="true" data-note-open></button>`}</div>
    <div class="nt-body"${p ? '' : ' hidden'}>${heard(f, p, k)}${BODY[k](f, p)}</div></section>`; };
  const last = (f, p) => `<section class="nt-last"><div class="nt-heart nt-tie dark-sheet fx"><p class="t-note">흩어 놓은 말을 하나로 꿰면</p><p class="in">${T(f.text.끝.맺음)}</p><p class="in more">${V(p, q => q.text.끝.맺음더, 60)}</p><i class="stamp seal" aria-hidden="true">老人</i></div>${page(Q('그래서 무엇을 챙기면 되나'), sum(f, p), `<button type="button" class="btn-line nt-keep" ${p ? 'data-toast="시안에서는 저장하지 않습니다."' : 'data-wall'}>${p ? '이 한 장 저장하기' : '한 장 모두 열기'}</button>`, P('여기까지가 자네 손과 난 날이 일러 준 것이네. 이 한 장은 곁에 두고, 마지막 한 줄은 따로 봉해 두었으니 떼어 보게.'), rec('field'))}` + (p ?
    `<div class="bong dark-sheet" id="bong"><video class="scene" id="bong-v" src="video/bong.mp4" poster="img/bong-shut.jpg" muted playsinline preload="auto" data-hold aria-hidden="true"></video><button type="button" class="bong-hit" id="bong-hit" aria-label="봉 떼기"></button><div class="bong-ask voice"><span class="seal">老人</span><p class="t-line">봉을 떼게.</p></div>
      <div class="bong-text" id="bong-text" aria-live="polite" hidden><p class="t-line">${p.text.당부.concat(MIND.답[mind] ? MIND.답[mind].당부 : []).map(x => `<span>${T(x)}</span>`).join('')}</p><i class="stamp seal" aria-hidden="true">老人</i></div><div class="bong-foot"><button type="button" class="btn" id="bong-open">봉 떼기</button><button type="button" class="btn-line" id="bong-save" data-toast="시안에서는 저장하지 않습니다." hidden>이 한 줄 저장하기</button></div></div>` :
    `<div class="bong shut dark-sheet" role="button" tabindex="0" data-wall aria-label="봉해 둔 당부 한 줄. 누르면 여는 곳으로 갑니다"><img class="scene" src="img/bong-shut.jpg" alt=""><p class="bong-text t-line" aria-hidden="true">가나 다라마.<br>바사아 자차 카타파 하가나,<br>다라마바사 아자차 카타.</p><p class="bong-foot cap">결제하면 열리고, 저장할 수 있어요</p></div>`) + '</section>';

  // ── 쪽지 풀기: 매듭이 풀려 빠지고, 덮개가 젖혀지고, 종이가 펴진 뒤 글이 한 줄씩 적히고 도장이 찍힌다
  const PAPER = 4.7; let seen = 0, busy = null, dwell = 0, jump = 0;
  const zoom = s => s.getBoundingClientRect().width / s.offsetWidth || 1;
  function toTop(sec, sc = sec.closest('.scroller'), off = 0) { jump = Date.now(); sc.scrollTo({ top: sc.scrollTop + (sec.getBoundingClientRect().top - sc.getBoundingClientRect().top) / zoom(sc) - off, behavior: reduce ? 'auto' : 'smooth' }); }
  function done(sec) { // 영상이 끝났거나, 눌러서 건너뛰었거나, 못 돌 때. 끝 그림으로 갈아 끼우고 영상은 내려놓는다
    if (sec.classList.contains('still')) return; sec.classList.add('still'); write(sec); if (busy === sec) busy = null;
    const v = $('video', sec); if (v) setTimeout(() => { v.pause(); v.removeAttribute('src'); v.load(); v.remove(); }, 500);
  }
  function write(sec) { if (sec.classList.contains('written')) return; sec.classList.add('written'); if (!reduce) { Snd.fx('s-brush', { dur: 1 }); setTimeout(() => sec.isConnected && Snd.fx('s-seal', { gain: .3 }), 1900); } }
  function open(sec, scroll = true) {
    if (sec.classList.contains('opened')) { if (busy === sec && Date.now() - sec.t0 > 400) done(sec); return; }
    if (busy) done(busy);
    sec.classList.add('opened'); sec.t0 = Date.now(); $('.nt-body', sec).hidden = false; $$('[data-note-open]:not(.nt-hit)', sec).forEach(b => { b.tabIndex = -1; b.blur(); }); watch(sec);
    if (scroll) toTop(sec);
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
    $('#nt-free').innerHTML = first(f) + order().map(n => note(f, null, n)).join('') + last(f, null); // 무료 화면에는 결제 뒤 글을 넘기지 않는다
    $('#nt-paid').innerHTML = first(f) + order().map(n => note(f, p, n)).join('') + last(f, p);
    $$('#nt-paid .nt').forEach(s => s.classList.add('written'));
    const a = $('#nt-free').closest('.scroller'), b = $('#nt-paid').closest('.scroller'); watch(b.querySelector('#nt-paid')); dwellOn(a);
    $('#cal').addEventListener('click', e => { const x = e.target.closest('button'); if (x) showMonth(+x.dataset.m); }); showMonth(f.open);
  }
  document.addEventListener('click', e => {
    const g = e.target.closest('[data-note-go]'), o = e.target.closest('[data-note-open]');
    if (o) return open(o.closest('.nt'));
    const j = e.target.closest('[data-note-q]'); if (j) { const q = $$('.nt-q', j.closest('.nt')).find(x => x.textContent.startsWith(j.dataset.noteQ)); return q && toTop(q, undefined, 64); }
    if (g) { const sc = g.closest('.scroller'), s = $(`.nt[data-k="${g.dataset.noteGo}"]`, sc); g.classList.add('up'); setTimeout(() => g.classList.remove('up'), 700); setTimeout(() => s.classList.contains('opened') ? toTop(s) : (toTop(s), setTimeout(() => open(s, false), reduce ? 0 : 620)), reduce ? 0 : 240); }
  });
  return { draw, enter, open, get cur() { return cur; }, people: PEOPLE,
    use(id) { const n = PEOPLE.find(x => x.free.id === id); if (!n || n === cur) return false; cur = n; line = ''; return true; },
    hour(i) { if (i === hour) return false; hour = i; return true; },
    sex(k) { if (k === sex) return false; sex = k; return true; },
    redo() { $$('.nt-flow').forEach(x => { x.innerHTML = flow(cur.free, x.closest('#nt-paid') ? cur.paid : null); }); },
    mind(k) { if (k === mind) return false; mind = k; return true; },
    line(k) { const n = { clear: '또렷', faint: '희미', none: '안 보임' }[k] || ''; if (n === line) return false; line = n; return true; } };
})();
