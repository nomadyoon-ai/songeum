// 저절로 써지는 붓글씨. 글자는 화면 글꼴(부리체) 그대로 그리고, 아래에 적은 획 순서를 따라 먹이 획 가운데에서 바깥으로 스며 나온다.
// 획은 1000칸 모눈(기준선 850)에 적은 가운데 줄이라 조금 어긋나도 된다. 글자의 모든 점은 가장 가까운 획에 붙는다.
const Ink = (() => {
  const O = (x, y, rx, ry) => Array.from({ length: 25 }, (_, i) => { const a = -Math.PI / 2 - i / 24 * Math.PI * 2; return [x + rx * Math.cos(a), y + ry * Math.sin(a)]; }); // 이응: 위에서 왼쪽으로 돈다
  const L = s => s.split('/').map(q => q.trim().split(' ').map(p => p.split(',').map(Number)));
  const S = {
    내: L('90,215 190,235 190,560 240,620 540,570/500,80 595,130 595,890/600,430 760,428/700,15 805,60 805,955'),
    년: L('90,145 200,170 200,500 250,555 400,545 600,490/455,190 560,205 715,202/450,350 560,368 715,365/650,15 775,60 775,705/275,670 390,700 390,830 440,890 700,888 880,870'),
    은: [O(480, 235, 185, 142), ...L('35,510 140,550 500,532 930,505/180,670 295,700 295,830 350,890 600,888 790,870')],
    올: [O(480, 198, 180, 128), ...L('490,355 490,460/35,460 140,500 500,480 930,465/195,590 290,625 680,610 720,610 680,730/200,740 300,757 740,752/300,790 300,860 350,908 600,905 790,885')],
    해: [...L('160,135 230,180 390,170/45,285 130,315 515,292'), O(300, 535, 150, 130), ...L('510,80 615,130 615,890/620,455 750,455/700,15 805,60 805,955')],
    는: L('170,85 280,115 280,290 340,342 600,340 790,320/40,500 140,540 500,525 930,500/180,670 295,700 295,830 350,885 600,885 800,870'),
    버: L('70,200 170,230 180,690/385,145 490,180 490,640/230,375 430,372/220,615 550,612/550,385 620,400 715,393/645,15 770,60 770,955'),
    골: L('180,85 280,125 700,105 740,110 725,250 690,350/370,260 470,280 470,410/35,430 140,465 500,452 930,430/195,580 290,610 680,595 725,590 690,715/200,735 300,752 740,745/305,780 305,860 350,905 600,903 790,885'),
    라: L('70,165 150,200 440,185 470,190 440,380/60,395 170,412 510,405/170,440 170,610 220,665 400,650 650,605/580,15 708,60 708,955/770,445 950,430'),
    지: L('105,190 190,225 480,205 510,220 410,460 280,610 80,715/430,460 530,570 600,670/640,15 768,60 768,955'),
    키: L('135,185 215,220 500,200 540,210 450,430 300,620 110,750/80,395 170,435 410,400/640,15 768,60 768,955'),
    다: L('60,190 170,215 400,205 530,195/170,250 170,590 220,645 400,630 650,580/580,15 708,60 708,955/770,445 950,430'),
    일: [O(325, 280, 172, 150), ...L('645,15 768,60 768,505/270,570 360,605 750,590 790,590 760,715/265,730 370,745 815,740/375,790 375,860 430,905 700,903 880,885')],
    세: L('230,170 330,200 300,380 200,550 60,680/330,430 410,540 470,650/405,385 480,410 570,400/515,85 620,130 620,890/690,15 808,60 808,955'),
    '.': L('165,690 175,760')
  };
  const FREE = [[[60, 150], [900, 150]], [[60, 450], [900, 450]], [[60, 750], [900, 750]]]; // 획을 적어 두지 않은 글자는 가로로 세 번 지나간다
  const LIFT = 170, SPREAD = .0016; // 획에서 획으로 옮겨 가는 데 드는 길이, 획 가운데에서 1칸 멀어질 때 늦어지는 초
  const noise = (x, y) => { const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return s - Math.floor(s); };

  // 준비: 점마다 먹이 닿는 때를 미리 재 둔다. lines: [{text, x(가운데), y(기준선), size}] 단위는 화면 px
  function make(cv, { lines, family, weight = 700, spacing = 0, from, to, ratio = 2 }) {
    const W = cv.clientWidth, H = cv.clientHeight, k = ratio, w = cv.width = Math.round(W * k), h = cv.height = Math.round(H * k);
    const c = cv.getContext('2d', { willReadFrequently: true }), fontOf = z => `${weight} ${z * k}px ${family}`;
    const tmp = document.createElement('canvas'); tmp.width = w; tmp.height = h; const g = tmp.getContext('2d', { willReadFrequently: true });
    const cells = []; let len = 0; const path = []; // path: 붓끝이 지나는 길 [길이, x, y, 뗀 상태]
    lines.forEach(ln => {
      const font = fontOf(ln.size), u = ln.size * k / 1000, gap = spacing * ln.size * k; g.font = font;
      const cs = [...ln.text], ws = cs.map(q => g.measureText(q).width + gap), all = ws.reduce((a, b) => a + b, 0) - gap; let x = ln.x * k - all / 2;
      cs.forEach((q, i) => {
        if (q.trim()) {
          const pts = [], y0 = ln.y * k - 850 * u;
          (S[q] || FREE).forEach(st => {
            const p0 = [x + st[0][0] * u, y0 + st[0][1] * u]; if (path.length) len += LIFT; path.push([len, p0[0], p0[1], 1]); pts.push([p0[0], p0[1], len]);
            for (let j = 1; j < st.length; j++) {
              const [ax, ay] = st[j - 1], [bx, by] = st[j], d = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(d / 14));
              for (let m = 1; m <= n; m++) { len += d / n; const px = x + (ax + (bx - ax) * m / n) * u, py = y0 + (ay + (by - ay) * m / n) * u; pts.push([px, py, len]); path.push([len, px, py, 0]); }
            }
          });
          cells.push({ q, x, y: ln.y * k, pts, font, u, blur: ln.size * .12 * k, box: [Math.floor(x - 60 * u), Math.floor(y0 - 70 * u), Math.ceil(1080 * u), Math.ceil(1120 * u)] });
        }
        x += ws[i];
      });
    });
    const N = [], A = [], T = [], D = [];
    cells.forEach(e => {
      const { font, u } = e, [bx, by, bw, bh] = e.box; g.clearRect(0, 0, w, h); g.font = font; g.fillStyle = '#000'; g.shadowColor = 'transparent'; g.fillText(e.q, e.x, e.y); const ink = g.getImageData(bx, by, bw, bh).data;
      g.clearRect(0, 0, w, h); g.shadowColor = '#000'; g.shadowBlur = e.blur; g.shadowOffsetX = w * 2; g.fillText(e.q, e.x - w * 2, e.y); const halo = g.getImageData(bx, by, bw, bh).data; g.shadowOffsetX = 0;
      const bw2 = (bw >> 1) + 1, near = new Float32Array(bw2 * ((bh >> 1) + 1)).fill(-1), when = new Float32Array(near.length); // 가장 가까운 획은 두 칸씩 묶어 찾는다(큰 글자에서 네 배 빠르다)
      for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
        const i = (y * bw + x) * 4 + 3, a = ink[i], b = halo[i]; if (a < 3 && b < 40) continue;
        const X = bx + x, Y = by + y; if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
        const m = (y >> 1) * bw2 + (x >> 1); let best = near[m], at = when[m];
        if (best < 0) { best = 1e9; for (const p of e.pts) { const dx = p[0] - X, dy = p[1] - Y, d = dx * dx + dy * dy; if (d < best) { best = d; at = p[2]; } } near[m] = best; when[m] = at; }
        const far = Math.sqrt(best) / u, r = noise(X >> 1, Y >> 1);
        N.push(Y * w + X); T.push(at / len); D.push(far * SPREAD + r * .05);
        A.push(Math.max(a, (b - 40) * .17 * (.55 + r * .9))); // 테두리 밖으로 옅게 번진 먹
      }
    });
    const n = N.length, img = c.createImageData(w, h), px = img.data; for (const i of N) { px[i * 4] = 24; px[i * 4 + 1] = 20; px[i * 4 + 2] = 16; }
    const start = from && [from[0] * k, from[1] * k], end = to && [to[0] * k, to[1] * k];
    const tip = L0 => { // 붓끝 자리. 획과 획 사이는 살짝 떠서 건너간다
      if (L0 < 0 && start) { const f = Math.max(0, 1 + L0 / 900), p = path[0]; return [start[0] + (p[1] - start[0]) * f, start[1] + (p[2] - start[1]) * f * f]; }
      if (L0 > len && end) { const f = Math.min(1, (L0 - len) / 700), p = path[path.length - 1]; return [p[1] + (end[0] - p[1]) * f, p[2] + (end[1] - p[2]) * f - Math.sin(f * Math.PI) * 10 * k]; }
      let a = 0, b = path.length - 1; while (b - a > 1) { const m = a + b >> 1; if (path[m][0] <= L0) a = m; else b = m; }
      const p = path[a], q = path[b], f = q[0] > p[0] ? Math.min(1, Math.max(0, (L0 - p[0]) / (q[0] - p[0]))) : 1, up = q[3] ? Math.sin(f * Math.PI) * 9 * k : 0; return [p[1] + (q[1] - p[1]) * f, p[2] + (q[2] - p[2]) * f - up];
    };
    // 실은 붓끝을 그대로 따르면 각지므로, 지나간 자리를 고르게 눌러 부드러운 한 줄로 만든다
    const STEP = 40, soft = []; if (start) { const raw = []; for (let q = -900; q <= len + 700; q += STEP) raw.push(tip(q)); for (let i = 0; i < raw.length; i++) { let x = 0, y = 0, m = 0; for (let j = -7; j <= 7; j++) { const p = raw[Math.min(raw.length - 1, Math.max(0, i + j))], g2 = Math.exp(-j * j / 18); x += p[0] * g2; y += p[1] * g2; m += g2; } soft.push([x / m, y / m]); } }
    const thread = L0 => { const f = Math.min(soft.length - 1.001, Math.max(0, (L0 + 900) / STEP)), i = Math.floor(f), a = soft[i], b = soft[i + 1], d = f - i; return [a[0] + (b[0] - a[0]) * d, a[1] + (b[1] - a[1]) * d]; };
    // s: 쓰기 시작한 뒤의 초, dur: 다 쓰는 데 드는 초
    function draw(s, dur) {
      for (let i = 0; i < n; i++) { const a = (s - T[i] * dur - D[i]) / .11; px[N[i] * 4 + 3] = a <= 0 ? 0 : a >= 1 ? A[i] : A[i] * a; }
      c.putImageData(img, 0, 0);
      if (!start) return; // 붉은 실: 붓끝을 뒤따르는 한 가닥
      const v = len / dur, head = s * v, back = Math.min(v * .26, 2600); if (head - back > len + 700) return;
      c.lineCap = c.lineJoin = 'round'; let p = thread(head - back);
      for (let j = 1; j <= 60; j++) { const f = j / 60, q = thread(head - back * (1 - f)); c.strokeStyle = `rgba(184,37,26,${(f * .95).toFixed(2)})`; c.lineWidth = (0.5 + f * 1.5) * k; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); p = q; }
    }
    function full() { for (let i = 0; i < n; i++) px[N[i] * 4 + 3] = A[i]; c.putImageData(img, 0, 0); }
    return { draw, full, clear: () => c.clearRect(0, 0, w, h), count: n };
  }
  return { make, S };
})();
