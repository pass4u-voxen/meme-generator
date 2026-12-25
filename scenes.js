// 언제 써도 되는 장면 6개와 그리기 도구. 요즘 밈 장면은 fresh.js에 있어요. 모두 새로 그린 그림이에요. 좌표는 720 x 1280, t는 초.
{
  const { egg, head, hood, INK } = window.Face;
  const W = 720, H = 1280, PI = Math.PI, TAU = PI * 2;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = k => { k = clamp(k); return k * k * (3 - 2 * k); };
  const back = k => { k = clamp(k) - 1; return 1 + 2.7 * k * k * k + 1.7 * k * k; }; // 튀어나오는 느낌
  const rnd = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

  const ink = (c, w = 9) => { c.strokeStyle = INK; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.stroke(); };
  const shape = (c, fill, f, w = 9) => { c.beginPath(); f(c); c.fillStyle = fill; c.fill(); if (w) ink(c, w); };
  const box = (c, fill, x, y, w, h, r = 18, lw = 9) => shape(c, fill, c => c.roundRect(x, y, w, h, r), lw);
  const oval = (c, fill, x, y, rx, ry, lw = 9, rot = 0) => shape(c, fill, c => c.ellipse(x, y, rx, ry, rot, 0, TAU), lw);
  const bg = (c, a, b) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(-200, -200, W + 400, H + 400); };
  // 고무줄 같은 팔다리
  function limb(c, x0, y0, x1, y1, bend, color, w = 44) {
    const mx = (x0 + x1) / 2 - (y1 - y0) * bend, my = (y0 + y1) / 2 + (x1 - x0) * bend;
    c.lineCap = 'round';
    for (const [col, lw] of [[INK, w + 16], [color, w]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(mx, my, x1, y1); c.stroke(); }
  }
  function rays(c, x, y, n, turn, color) {
    c.fillStyle = color; c.beginPath();
    for (let i = 0; i < n; i++) { const a = turn + i / n * TAU, d = PI / n / 1; c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 1600, y + Math.sin(a) * 1600); c.lineTo(x + Math.cos(a + d) * 1600, y + Math.sin(a + d) * 1600); }
    c.fill();
  }
  function star(c, x, y, r, rot, fill, lw = 6) {
    shape(c, fill, c => { for (let i = 0; i < 10; i++) { const a = rot + i * PI / 5 - PI / 2, q = i % 2 ? r * 0.45 : r; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); }, lw);
  }
  // 화면 전체 확대·흔들림
  const cam = (c, x, y, z, dx = 0, dy = 0, r = 0) => { c.translate(x + dx, y + dy); c.rotate(r); c.scale(z, z); c.translate(-x, -y); };
  const shake = (t, amt) => [Math.sin(t * 71) * amt, Math.cos(t * 83) * amt];

  const SCENES = [
    {
      id: 'monday', name: '월요일 9시 1분', dur: 7, split: 3.3, thumb: 1.2, bpm: 76, tune: 'sad',
      a: '월요일 오전 9시 1분', b: '퇴근까지 8시간 59분',
      draw(c, t, face, open) {
        const k = t - this.split, sink = ease((t - 0.4) / 2.6), boom = k > 0;
        const z = boom ? 1.55 + 0.05 * k : 1 + 0.04 * t, [sx, sy] = boom && k < 0.35 ? shake(t, 12 * (1 - k / 0.35)) : [0, 0];
        cam(c, 360, 720, z, sx, sy + (boom ? -40 : 0));
        bg(c, '#8fa9c4', '#c8d3dd');
        // 창문과 비
        box(c, '#5e7894', 60, 360, 220, 270, 10); c.save(); c.beginPath(); c.rect(66, 366, 208, 258); c.clip();
        c.strokeStyle = '#a9c3dc'; c.lineWidth = 5; c.beginPath(); for (let i = 0; i < 26; i++) { const x = 60 + rnd(i) * 240, y = 340 + (rnd(i + 50) * 320 + t * 420) % 320; c.moveTo(x, y); c.lineTo(x - 8, y + 30); } c.stroke(); c.restore();
        c.beginPath(); c.moveTo(170, 360); c.lineTo(170, 630); ink(c);
        // 시계
        oval(c, '#fff', 560, 460, 92, 92); c.beginPath(); c.moveTo(560, 460); c.lineTo(512, 460); ink(c, 13); c.beginPath(); c.moveTo(560, 460); c.lineTo(566, 392); ink(c, 8);
        c.beginPath(); const sa = Math.floor(t * 2) / 2 * 0.2 - 0.3; c.moveTo(560, 460); c.lineTo(560 + Math.cos(sa) * 72, 460 + Math.sin(sa) * 72); c.strokeStyle = '#ff3d68'; c.lineWidth = 5; c.stroke();
        // 의자, 몸
        box(c, '#39435e', 190, 640, 340, 420, 60);
        const hy = 700 + sink * 90 + Math.sin(t * 2.2) * 6, tilt = Math.sin(t * 1.1) * 0.05 + sink * 0.1;
        shape(c, '#7c86a3', c => { c.moveTo(170, 1120); c.quadraticCurveTo(170, 880 + sink * 40, 360, 860 + sink * 50); c.quadraticCurveTo(550, 880 + sink * 40, 550, 1120); });
        head(c, face, {
          x: 360, y: hy, s: 230, rot: tilt, open, sy: 1 - sink * 0.04,
          wear: c => {
            hood(c, c => { c.moveTo(-0.7, 0.35); c.bezierCurveTo(-0.95, -1.05, 0.95, -1.05, 0.7, 0.35); c.bezierCurveTo(0.62, 0.95, -0.62, 0.95, -0.7, 0.35); }, '#7c86a3');
            c.lineWidth = 0.035; c.strokeStyle = '#f3f0e6'; c.beginPath(); c.moveTo(-0.3, 0.62); c.lineTo(-0.34, 1.02 + Math.sin(t * 2) * 0.02); c.moveTo(0.3, 0.62); c.lineTo(0.34, 0.98); c.stroke();
          },
          over: c => { // 이마의 쪽지
            c.save(); c.translate(0.04, -0.5); c.rotate(-0.12 + Math.sin(t * 3) * 0.03); c.lineWidth = 0.02; c.strokeStyle = INK; c.fillStyle = '#ffe14d'; c.beginPath(); c.rect(-0.17, -0.13, 0.34, 0.28); c.fill(); c.stroke();
            c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.scale(0.01, 0.01); c.font = '15px "Black Han Sans", sans-serif'; c.fillText('월', 0, 1); c.restore();
          },
        });
        // 책상, 모니터, 커피
        box(c, '#c98b5e', -60, 1070, 840, 300, 10);
        limb(c, 200, 1040, 300, 1090, 0.2, '#7c86a3', 60); limb(c, 520, 1040, 430, 1090, -0.2, '#7c86a3', 60);
        box(c, '#e9ebf2', 250, 1080, 220, 46, 10);
        c.fillStyle = '#aab0c4'; for (let i = 0; i < 9; i++) c.fillRect(264 + i * 22, 1092, 14, 9);
        box(c, '#fff', 560, 990, 84, 104, 14); c.beginPath(); c.arc(650, 1040, 24, -PI / 2, PI / 2); ink(c, 11);
        c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 9; c.beginPath(); for (let i = 0; i < 2; i++) { const x = 585 + i * 32; c.moveTo(x, 970); c.bezierCurveTo(x - 20 * Math.sin(t * 2 + i), 940, x + 20 * Math.sin(t * 2 + i), 915, x, 885); } c.stroke();
        // 서류 더미가 계속 쌓여요
        const n = Math.min(12, 2 + Math.floor(t * 1.6)); for (let i = 0; i < n; i++) box(c, i % 2 ? '#fff' : '#f0ead8', 50 + rnd(i) * 16, 1066 - i * 21, 130, 20, 3, 5);
      },
    },
    {
      id: 'offwork', name: '퇴근 댄스', dur: 7, split: 2.8, thumb: 4.1, bpm: 126, tune: 'party',
      a: '퇴근 1분 전의 나', b: '퇴근 1초 후의 나',
      draw(c, t, face, open) {
        const k = t - this.split, on = k > 0, b = k * this.bpm / 60, beat = on ? Math.abs(Math.sin(b * PI)) : 0;
        if (!on) {
          cam(c, 360, 700, 1.06 + t * 0.05); bg(c, '#dfe3e8', '#b9c0ca');
          for (let i = 0; i < 4; i++) box(c, '#fbfdff', 50 + i * 165, 390, 125, 34, 8, 6);
        } else {
          cam(c, 360, 800, 1 + 0.05 * (1 - beat)); const pal = ['#ff3d68', '#6b3df5', '#0fa3ff', '#ff8a00'];
          bg(c, pal[Math.floor(b) % 4], pal[(Math.floor(b) + 1) % 4]); rays(c, 360, 760, 12, b * 0.18, 'rgba(255,255,255,.16)');
          // 미러볼
          c.beginPath(); c.moveTo(360, -20); c.lineTo(360, 350); ink(c, 7); oval(c, '#e8ecff', 360, 410, 66, 66);
          c.save(); c.beginPath(); c.arc(360, 410, 61, 0, TAU); c.clip(); for (let i = 0; i < 30; i++) { c.fillStyle = ['#ffe14d', '#fff', '#a9b6ff', '#ff9fc0'][(i + Math.floor(b * 2)) % 4]; c.fillRect(300 + (i % 6) * 21, 350 + Math.floor(i / 6) * 25, 18, 21); } c.restore();
          for (let i = 0; i < 34; i++) { c.save(); c.translate(rnd(i) * W, (rnd(i + 9) * 1300 + k * (190 + rnd(i + 3) * 190)) % 1300); c.rotate(k * 4 + i); c.fillStyle = ['#ffe14d', '#fff', '#7dffcf', '#ff9fc0'][i % 4]; c.fillRect(-11, -7, 22, 14); c.restore(); }
        }
        // 바닥
        shape(c, on ? '#2b1c57' : '#8f97a5', c => c.rect(-100, 1120, 920, 400));
        const sway = on ? Math.sin(b * PI) * 62 : Math.sin(t * 26) * 2, hop = beat * 46, x = 360 + sway, y = 760 - hop - (on ? 0 : 50);
        const hip = { x: 360 - sway * 0.35, y: y + 270 };
        // 다리
        for (const s of [-1, 1]) { const up = on && (Math.floor(b) % 2 ? 1 : -1) === s ? beat : 0, fx = 360 + s * (on ? 118 : 60), fy = 1150 - up * 110; limb(c, hip.x + s * 46, hip.y + 10, fx, fy, s * (on ? 0.35 : 0.02), '#2f3a66', 52); oval(c, '#fff', fx + s * 18, fy + 14, 48, 27); }
        // 몸통
        shape(c, '#fff', c => { c.moveTo(x - 100, y + 150); c.quadraticCurveTo(x, y + 105, x + 100, y + 150); c.lineTo(hip.x + 88, hip.y + 24); c.quadraticCurveTo(hip.x, hip.y + 52, hip.x - 88, hip.y + 24); c.closePath(); });
        // 팔
        for (const s of [-1, 1]) {
          const a = on ? Math.sin(b * PI + (s > 0 ? 0 : PI * 0.6)) : 0;
          const hx = on ? x + s * (205 + 26 * a) : x + s * 150, hyy = on ? y + 40 - 190 * a : y + 330;
          limb(c, x + s * 92, y + 168, hx, hyy, s * (on ? -0.32 * a : 0.35), '#fff', 44); oval(c, '#f3bf9c', hx, hyy, 32, 32);
        }
        head(c, face, {
          x, y: y - 10, s: 226, rot: on ? Math.sin(b * PI) * 0.2 : 0, open: on ? Math.max(open, beat * 0.8) : open, sx: 1 + (on ? (0.5 - beat) * 0.08 : 0), sy: 1 - (on ? (0.5 - beat) * 0.08 : 0),
          back: c => { c.fillStyle = '#2a201d'; c.strokeStyle = INK; c.lineWidth = 0.035; c.beginPath(); c.ellipse(0, -0.12, 0.64, 0.7, 0, 0, TAU); c.fill(); c.stroke(); },
          wear: c => { // 앞머리
            c.fillStyle = '#2a201d'; c.strokeStyle = INK; c.lineWidth = 0.03; c.beginPath(); c.moveTo(-0.6, -0.02); c.bezierCurveTo(-0.78, -0.95, 0.78, -0.95, 0.6, -0.02);
            c.bezierCurveTo(0.52, -0.2, 0.52, -0.34, 0.44, -0.42); c.quadraticCurveTo(0, -0.6, -0.44, -0.42); c.bezierCurveTo(-0.52, -0.34, -0.52, -0.2, -0.6, -0.02); c.fill(); c.stroke();
            if (on) { // 머리에 묶은 넥타이
              const f = Math.sin(b * PI * 2) * 0.12; c.fillStyle = '#ff3d68';
              c.beginPath(); c.moveTo(0.56, -0.44); c.quadraticCurveTo(0.86, -0.3 + f, 0.82, 0.1 + f); c.lineTo(1.0, 0.2 + f); c.lineTo(1.04, -0.02 + f); c.quadraticCurveTo(0.98, -0.5, 0.62, -0.56); c.fill(); c.stroke();
              c.beginPath(); c.moveTo(-0.62, -0.3); c.quadraticCurveTo(0, -0.62, 0.62, -0.38); c.lineTo(0.6, -0.56); c.quadraticCurveTo(0, -0.8, -0.6, -0.48); c.closePath(); c.fill(); c.stroke();
            }
          },
        });
        if (!on) { // 책상과 1분 남은 시계
          box(c, '#c98b5e', -60, 1060, 840, 400, 10); box(c, '#22263a', 245, 948, 230, 122, 16); c.fillStyle = '#ff5c5c'; c.font = '78px "Black Han Sans", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
          c.fillText('17', 303, 1012); c.fillText('59', 417, 1012); if (t % 1 < 0.6) c.fillText(':', 360, 1006);
        }
      },
    },
    {
      id: 'payday', name: '월급 로켓', dur: 7.5, split: 3.6, thumb: 1.9, bpm: 112, tune: 'rise',
      a: '월급 들어온 날', b: '카드값 나간 날',
      draw(c, t, face, open) {
        const k = t - this.split, fall = k > 0, v = fall ? -900 * Math.min(1.5, 0.4 + k) : 300 + t * 420;
        const [sx, sy] = shake(t, fall ? 5 : 3 + t); c.translate(sx, sy);
        fall ? bg(c, '#3c4a78', '#8e8fb5') : bg(c, '#2459e0', '#6cd0ff');
        const off = fall ? -k * 1000 : t * t * 260 + t * 200;
        for (let i = 0; i < 9; i++) { const y = ((rnd(i) * 1500 + off * (0.5 + rnd(i + 4) * 0.7)) % 1600 + 1600) % 1600 - 160, x = rnd(i + 20) * 760 - 20; for (const [a, b, rx, ry] of [[0, 0, 88, 34], [46, -22, 48, 36], [-40, -14, 42, 28]]) oval(c, fall ? '#c1c4da' : '#fff', x + a, y + b, rx, ry, 0); }
        for (let i = 0; i < 16; i++) { // 지폐 또는 영수증
          const y = ((rnd(i + 60) * 1500 + off * 0.8) % 1500 + 1500) % 1500 - 110, x = rnd(i + 80) * 720;
          c.save(); c.translate(x, y); c.rotate(Math.sin(t * 3 + i) * 0.7);
          if (fall) { box(c, '#fff', -26, -52, 52, 104, 2, 5); c.fillStyle = '#9aa0b8'; for (let j = 0; j < 5; j++) c.fillRect(-16, -38 + j * 16, 32 - (j % 2) * 10, 5); } else { box(c, '#7fd18a', -52, -25, 104, 50, 5, 5); oval(c, '#dff7df', 0, 0, 15, 15, 4); }
          c.restore();
        }
        const cx = 360 + Math.sin(t * (fall ? 6 : 2.4)) * (fall ? 34 : 18), cy = fall ? 760 + Math.sin(k * 5) * 26 : lerp(1010, 740, ease(t / 1.4)), rot = fall ? back(k / 0.6) * PI + Math.sin(k * 5) * 0.18 : Math.sin(t * 3) * 0.05;
        c.save(); c.translate(cx, cy); c.rotate(rot); if (fall) c.scale(0.94, 0.94);
        if (!fall || k < 0.25) { const f = 1 + Math.sin(t * 60) * 0.16; shape(c, '#ff7a1a', c => { c.moveTo(-80, 285); c.quadraticCurveTo(-70, 420 * f, 0, 500 * f); c.quadraticCurveTo(70, 420 * f, 80, 285); }); shape(c, '#ffe14d', c => { c.moveTo(-42, 285); c.quadraticCurveTo(-34, 350 * f, 0, 400 * f); c.quadraticCurveTo(34, 350 * f, 42, 285); }, 0); }
        else for (let i = 0; i < 5; i++) { const q = (k * 1.4 + i / 5) % 1; c.globalAlpha = 1 - q; c.fillStyle = '#4a4a5c'; c.beginPath(); c.arc(Math.sin(i * 9) * 40, 300 + q * 190, 26 + q * 44, 0, TAU); c.fill(); c.globalAlpha = 1; }
        for (const s of [-1, 1]) shape(c, '#ff3d68', c => { c.moveTo(s * 130, 90); c.quadraticCurveTo(s * 250, 180, s * 235, 320); c.lineTo(s * 105, 260); c.closePath(); });
        shape(c, '#f5f6ff', c => { c.moveTo(0, -390); c.bezierCurveTo(190, -250, 205, 60, 120, 290); c.lineTo(-120, 290); c.bezierCurveTo(-205, 60, -190, -250, 0, -390); });
        shape(c, '#ff3d68', c => { c.moveTo(0, -390); c.bezierCurveTo(82, -330, 124, -262, 145, -190); c.quadraticCurveTo(0, -240, -145, -190); c.bezierCurveTo(-124, -262, -82, -330, 0, -390); });
        c.fillStyle = INK; c.font = '64px "Black Han Sans", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(fall ? '통장' : '월급호', 0, 240);
        head(c, face, {
          x: 0, y: 6, s: 214, rot: fall ? Math.sin(t * 9) * 0.05 : 0, open: fall ? Math.max(open, 0.55 + 0.4 * Math.sin(t * 13)) : open,
          wear: c => hood(c, c => c.ellipse(0, 0, 0.67, 0.8, 0, 0, TAU), '#ffb400'),
        });
        c.restore();
        if (!fall) { c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 6; c.beginPath(); for (let i = 0; i < 14; i++) { const x = rnd(i + 200) * W, y = (rnd(i + 230) * 1400 + t * (900 + v)) % 1500 - 120; c.moveTo(x, y); c.lineTo(x, y + 90); } c.stroke(); }
      },
    },
    {
      id: 'diet', name: '다이어트 첫날', dur: 7, split: 3, thumb: 4.4, bpm: 92, tune: 'holy',
      a: '다이어트 첫날, 의지 충만', b: '치킨은 단백질이니까',
      draw(c, t, face, open) {
        const k = t - this.split, on = k > 0, b = t * this.bpm / 60;
        if (!on) { bg(c, '#ffb84d', '#ff8f5a'); c.fillStyle = '#ffd98f'; c.beginPath(); c.arc(560, 470, 90, 0, TAU); c.fill(); }
        else { cam(c, 360, 900, 1 + 0.1 * ease(k / 3.4)); bg(c, '#3a1c6e', '#a83f8c'); rays(c, 360, 510, 14, k * 0.22, 'rgba(255,225,120,.3)'); }
        // 달리는 배경
        const run = on ? 0 : 1, x0 = -(t * 330 % 300);
        if (run) { for (let i = 0; i < 5; i++) { const x = x0 + i * 300; box(c, ['#e86a7d', '#6a9fe8', '#f3e3c0'][(i + Math.floor(t * 1.1)) % 3], x, 700, 220, 440, 8); c.fillStyle = '#fff6d8'; for (let j = 0; j < 4; j++) c.fillRect(x + 34 + (j % 2) * 92, 750 + Math.floor(j / 2) * 120, 58, 66); } }
        shape(c, on ? '#5b2a6e' : '#6b6480', c => c.rect(-200, 1130, 1120, 500));
        if (run) { c.fillStyle = '#ffe14d'; for (let i = 0; i < 5; i++) c.fillRect(-(t * 620 % 260) + i * 260, 1210, 140, 16); }
        const hop = run ? Math.abs(Math.sin(b * TAU)) * 40 : 0, y = 720 - hop + (on ? 130 : 0), x = 360, ph = b * TAU;
        // 다리
        for (const s of [-1, 1]) {
          if (run) { const a = Math.sin(ph + (s > 0 ? 0 : PI)), fx = 360 + a * 120, fy = 1130 - Math.max(0, Math.cos(ph + (s > 0 ? 0 : PI))) * 90; limb(c, 360 + s * 26, y + 300, fx, fy, -0.28, '#2f5bff', 52); oval(c, '#fff', fx + 18, fy + 8, 50, 26); }
          else { limb(c, 360 + s * 40, y + 290, 360 + s * 95, 1190, s * 0.3, '#2f5bff', 52); oval(c, '#fff', 360 + s * 115, 1198, 50, 26); }
        }
        shape(c, '#2f5bff', c => { c.moveTo(x - 98, y + 150); c.quadraticCurveTo(x, y + 108, x + 98, y + 150); c.lineTo(x + 84, y + 312); c.quadraticCurveTo(x, y + 338, x - 84, y + 312); c.closePath(); });
        c.strokeStyle = '#fff'; c.lineWidth = 10; c.beginPath(); c.moveTo(x, y + 140); c.lineTo(x, y + 320); c.stroke();
        for (const s of [-1, 1]) {
          const a = Math.sin(ph + (s > 0 ? PI : 0)), hx = run ? x + s * 150 + a * 30 : x + s * lerp(150, 175, ease(k / 1.4)), hy = run ? y + 210 - a * 74 : lerp(y + 230, 575, ease(k / 1.4)) + Math.sin(k * 14 + s) * 5;
          limb(c, x + s * 90, y + 170, hx, hy, run ? s * 0.4 : s * 0.22, '#2f5bff', 46); oval(c, '#f3bf9c', hx, hy, 32, 32);
        }
        head(c, face, {
          x, y: y - 10, s: on ? 236 : 224, rot: run ? Math.sin(ph) * 0.06 : Math.sin(k * 2) * 0.05, open: on ? Math.max(open, 0.35 + 0.5 * ease(k)) : open,
          back: c => { c.fillStyle = '#6b3a22'; c.strokeStyle = INK; c.lineWidth = 0.035; c.beginPath(); c.ellipse(0, -0.14, 0.62, 0.68, 0, 0, TAU); c.fill(); c.stroke(); },
          wear: c => {
            c.strokeStyle = INK; c.lineWidth = 0.03; c.fillStyle = '#6b3a22'; c.beginPath(); c.moveTo(-0.58, -0.3); c.bezierCurveTo(-0.6, -1.02, 0.6, -1.02, 0.58, -0.3); c.quadraticCurveTo(0, -0.52, -0.58, -0.3); c.fill(); c.stroke();
            c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-0.6, -0.25); c.quadraticCurveTo(0, -0.5, 0.6, -0.25); c.lineTo(0.6, -0.43); c.quadraticCurveTo(0, -0.68, -0.6, -0.43); c.closePath(); c.fill(); c.stroke();
            c.strokeStyle = '#ff3d68'; c.lineWidth = 0.04; c.beginPath(); c.moveTo(-0.58, -0.34); c.quadraticCurveTo(0, -0.59, 0.58, -0.34); c.stroke();
          },
          over: on ? c => { // 침
            c.fillStyle = '#9fe3ff'; c.strokeStyle = INK; c.lineWidth = 0.02; const d = 0.1 + 0.26 * ease(k / 2.5); c.beginPath(); c.roundRect(0.16, (face.mouth - 0.5) * 1.3 + 0.12, 0.08, d, 0.04); c.fill(); c.stroke();
          } : null,
        });
        if (on) { // 하늘에서 내려온 치킨
          const cy = lerp(120, 515, back(k / 1.1)) + Math.sin(k * 2.4) * 10; c.save(); c.translate(360, cy); c.rotate(-0.5 + Math.sin(k * 1.7) * 0.07); c.scale(0.8, 0.8);
          box(c, '#fff3dc', -18, 40, 36, 116, 16); oval(c, '#fff3dc', -16, 158, 22, 20); oval(c, '#fff3dc', 16, 158, 22, 20);
          shape(c, '#c9671f', c => { c.moveTo(-26, 84); c.bezierCurveTo(-120, 20, -104, -120, 0, -122); c.bezierCurveTo(104, -120, 120, 20, 26, 84); c.closePath(); });
          c.fillStyle = '#ec9a3f'; for (const [a, d, r] of [[-40, -60, 17], [14, -84, 13], [38, -34, 15], [-12, -18, 12], [-52, -8, 10], [22, 22, 11]]) { c.beginPath(); c.arc(a, d, r, 0, TAU); c.fill(); }
          c.restore(); c.beginPath(); c.ellipse(330, cy - 122, 62, 16, 0, 0, TAU); c.strokeStyle = INK; c.lineWidth = 26; c.stroke(); c.strokeStyle = '#ffe14d'; c.lineWidth = 13; c.stroke();
          for (let i = 0; i < 7; i++) { const q = (k * 0.7 + i / 7) % 1; star(c, 360 + Math.cos(i * 2.4) * (120 + q * 210), cy + Math.sin(i * 2.4) * (90 + q * 160), 24 * Math.sin(q * PI) + 1, t * 2 + i, '#ffe14d', 5); }
        } else { c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 8; c.beginPath(); for (let i = 0; i < 6; i++) { const yy = 560 + i * 90, xx = 720 - (t * 900 + i * 260) % 1000; c.moveTo(xx, yy); c.lineTo(xx + 110, yy); } c.stroke(); }
      },
    },
    {
      id: 'potato', name: '주말의 감자', dur: 7, split: 3.2, thumb: 0.9, bpm: 84, tune: 'lazy',
      a: '이번 주말 계획', b: '감자로 살기',
      draw(c, t, face, open) {
        const k = t - this.split, on = k > 0;
        cam(c, 360, 800, on ? 1 + 0.12 * ease(k / 3) : 1.02);
        bg(c, '#ff9f8a', '#ffc9a0');
        // 벽 장식, 창, 달력
        box(c, '#fff', 70, 380, 170, 180, 12); box(c, '#ff3d68', 70, 380, 170, 48, 12); c.fillStyle = INK; c.font = '84px "Black Han Sans", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(on ? '일' : '토', 155, 500);
        box(c, on ? '#3b2d6b' : '#9fe0ff', 450, 370, 200, 220, 12); if (on) oval(c, '#ffe14d', 585, 440, 32, 32, 0); else oval(c, '#fff', 520, 480, 44, 20, 0); c.beginPath(); c.moveTo(550, 370); c.lineTo(550, 590); ink(c);
        // 소파
        box(c, '#2f8f83', 40, 690, 640, 340, 70); box(c, '#38a89a', 20, 850, 680, 230, 50); box(c, '#2f8f83', -20, 800, 130, 300, 56); box(c, '#2f8f83', 610, 800, 130, 300, 56);
        shape(c, '#e07a62', c => c.rect(-100, 1100, 920, 400));
        // 감자
        const roll = on ? Math.sin(k * 1.3) * 0.34 : Math.sin(t * 1.4) * 0.07, br = 1 + Math.sin(t * 2.6) * 0.02, x = 360 + (on ? Math.sin(k * 1.3) * 70 : 0), y = 850;
        c.save(); c.translate(x, y); c.rotate(roll); c.scale(1 / br, br);
        for (const s of [-1, 1]) { limb(c, s * 150, 170, s * 170, 236, 0, '#d9a45b', 34); const w = s > 0 ? Math.sin(t * 5) * 12 : 0; limb(c, s * 205, 20, s * (on ? 262 : 268), (on ? -60 : 70) + w, s * 0.3, '#d9a45b', 32); }
        shape(c, '#d9a45b', c => { c.moveTo(-226, 30); c.bezierCurveTo(-250, -200, -90, -262, 40, -246); c.bezierCurveTo(200, -230, 262, -60, 226, 80); c.bezierCurveTo(196, 226, 60, 236, -60, 222); c.bezierCurveTo(-170, 208, -222, 130, -226, 30); }, 11);
        c.fillStyle = '#b97f3a'; for (const [a, d, r] of [[-160, -90, 13], [168, -70, 15], [150, 130, 12], [-150, 110, 14], [-60, -205, 10], [110, -180, 11], [190, 30, 9]]) { c.beginPath(); c.ellipse(a, d, r, r * 0.6, 0.4, 0, TAU); c.fill(); }
        // 새싹
        const sp = back((t - 0.4) / 0.7); limb(c, 34, -244, 40, -244 - 66 * sp, 0.1, '#5fae4e', 10); if (sp > 0.05) { oval(c, '#7ed068', 40 - 34 * sp, -312 * sp - 5, 34 * sp, 17 * sp, 7, 0.5); oval(c, '#7ed068', 40 + 34 * sp, -318 * sp, 34 * sp, 17 * sp, 7, -0.5); }
        head(c, face, { x: 0, y: -10, s: 232, open, sy: 0.95, sx: 1.06, wear: c => { c.strokeStyle = INK; c.lineWidth = 0.045; c.beginPath(); egg(c, 1); c.stroke(); } });
        // 담요
        c.restore();
        shape(c, '#f5f0ff', c => { c.moveTo(90, 1120); c.bezierCurveTo(100, 1010, 220, 1030, 360, 1030 + Math.sin(t * 2.6) * 6); c.bezierCurveTo(500, 1030, 620, 1010, 630, 1120); c.quadraticCurveTo(360, 1160, 90, 1120); });
        c.fillStyle = '#ff9fc0'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(150 + i * 53, 1082 + (i % 2) * 24, 11, 0, TAU); c.fill(); }
        if (on) for (let i = 0; i < 3; i++) { const q = (k * 0.45 + i / 3) % 1; c.globalAlpha = Math.sin(q * PI); c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 10; c.lineJoin = 'round'; c.font = `${50 + q * 60}px "Black Han Sans", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; const zx = 560 + q * 70, zy = 720 - q * 190; c.strokeText('Z', zx, zy); c.fillText('Z', zx, zy); c.globalAlpha = 1; }
      },
    },
    {
      id: 'dev', name: '왜 되지?', dur: 7, split: 3.4, thumb: 4.2, bpm: 104, tune: 'mystery',
      a: '코드가 안 돌아간다\n왜지?', b: '코드가 돌아간다\n왜지?',
      draw(c, t, face, open) {
        const k = t - this.split, on = k > 0, step = on ? Math.min(3, Math.floor(k / 0.55)) : 0, z = on ? [1.2, 1.38, 1.56, 1.74][step] + 0.02 * k : 1 + 0.03 * t;
        const hit = on ? Math.max(0, 1 - (k - step * 0.55) / 0.2) : 0, [sx, sy] = shake(t, hit * 14);
        cam(c, 360, 690, z, sx, sy + (on ? 60 + step * 22 : 0));
        bg(c, on ? '#0c5c46' : '#7a1f3d', on ? '#0a2e3f' : '#2a1537');
        // 뒤에 흐르는 코드 줄
        for (let i = 0; i < 26; i++) { const y = ((i * 54 - t * 130) % 1404 + 1404) % 1404 - 60; c.fillStyle = on ? ['#3be08f', '#8affc5', '#1fa56a'][i % 3] : ['#ff5c80', '#ff9fb4', '#a83a5a'][i % 3]; c.globalAlpha = 0.5; let x = 30 + (i % 4) * 34; for (let j = 0; j < 4; j++) { const w = 40 + rnd(i * 7 + j) * 130; c.beginPath(); c.roundRect(x, y, w, 20, 10); c.fill(); x += w + 18; } c.globalAlpha = 1; }
        // 몸, 헤드폰 쓴 머리
        shape(c, '#ffb400', c => { c.moveTo(120, 1160); c.quadraticCurveTo(130, 880, 360, 860); c.quadraticCurveTo(590, 880, 600, 1160); });
        const bob = Math.sin(t * 3) * 6, tilt = on ? [-0.1, 0.12, -0.08, 0.03][step] : Math.sin(t * 2) * 0.05;
        head(c, face, {
          x: 360, y: 690 + bob, s: 240, rot: tilt, open,
          back: c => { c.fillStyle = '#3a2a4a'; c.strokeStyle = INK; c.lineWidth = 0.035; c.beginPath(); c.ellipse(0, -0.12, 0.63, 0.7, 0, 0, TAU); c.fill(); c.stroke(); },
          wear: c => {
            c.lineWidth = 0.03; c.strokeStyle = INK; c.fillStyle = '#ff3d68'; // 비니
            c.beginPath(); c.moveTo(-0.6, -0.32); c.bezierCurveTo(-0.62, -1.12, 0.62, -1.12, 0.6, -0.32); c.closePath(); c.fill(); c.stroke();
            c.fillStyle = '#ff7f9c'; c.beginPath(); c.roundRect(-0.65, -0.46, 1.3, 0.2, 0.08); c.fill(); c.stroke();
            c.lineWidth = 0.13; c.strokeStyle = INK; c.beginPath(); c.arc(0, -0.16, 0.7, PI * 1.02, PI * 1.98); c.stroke(); c.lineWidth = 0.07; c.strokeStyle = '#f5f6ff'; c.stroke();
            c.lineWidth = 0.03; c.strokeStyle = INK; c.fillStyle = '#f5f6ff'; for (const s of [-1, 1]) { c.beginPath(); c.roundRect(s * 0.68 - 0.12, -0.24, 0.24, 0.46, 0.11); c.fill(); c.stroke(); }
          },
        });
        // 손은 턱에, 노트북
        limb(c, 560, 1090, 455, 895 + bob, 0.35, '#ffb400', 50); oval(c, '#f3bf9c', 455, 885 + bob, 34, 30);
        box(c, '#cfd4e6', 150, 1010, 340, 210, 18); oval(c, on ? '#3be08f' : '#ff5c80', 320, 1115, 36, 36); c.beginPath(); if (on) { c.moveTo(304, 1116); c.lineTo(316, 1129); c.lineTo(338, 1101); } else { c.moveTo(307, 1102); c.lineTo(333, 1128); c.moveTo(333, 1102); c.lineTo(307, 1128); } c.strokeStyle = '#fff'; c.lineWidth = 9; c.stroke();
        box(c, '#4c3a63', -60, 1200, 840, 240, 8);
        const n = on ? step + 1 : Math.min(3, 1 + Math.floor(t)); for (let i = 0; i < n; i++) { const [x, y] = (on ? [[575, 620], [150, 640], [560, 800], [165, 810]] : [[596, 560], [120, 600], [590, 760], [130, 800]])[i], a = on ? back((k - i * 0.55) / 0.25) : back((t - i) / 0.4); c.save(); c.translate(x, y); c.scale(a, a); c.rotate([0.2, -0.2, 0.1, -0.1][i]); c.font = '118px "Black Han Sans", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 20; c.strokeStyle = INK; c.strokeText('?', 0, 0); c.fillStyle = '#ffe14d'; c.fillText('?', 0, 0); c.restore(); }
      },
    },
  ];

  // 자막 길이만큼 옹알이하는 박자. 입 모양과 소리가 같은 시간표를 써요
  function babble(sc, texts) {
    const out = [];
    [[texts.a, 0.25, sc.split - 0.15], [texts.b, sc.split + 0.2, sc.dur - 0.3]].forEach(([s, t0, end], part) => {
      const n = Math.min(16, [...(s || '').replace(/[^\p{L}\p{N}]/gu, '')].length);
      for (let i = 0; i < n; i++) { const at = t0 + i * 0.135; if (at + 0.11 < end) out.push({ at, dur: 0.11, part, i }); }
    });
    return out;
  }
  const mouthAt = (list, t) => { for (const b of list) if (t >= b.at && t < b.at + 0.135) return Math.sin((t - b.at) / 0.135 * PI) * (0.7 + 0.3 * rnd(b.i + b.part * 20)); return 0; };

  function wrap(c, s, max) {
    const lines = [];
    for (const para of s.split('\n')) {
      let cur = '';
      for (const w of para.split(' ')) {
        const next = cur ? cur + ' ' + w : w;
        if (c.measureText(next).width <= max) { cur = next; continue; }
        if (cur) lines.push(cur);
        cur = '';
        for (const ch of w) { if (c.measureText(cur + ch).width > max) { lines.push(cur); cur = ''; } cur += ch; }
      }
      lines.push(cur);
    }
    return lines.filter(Boolean);
  }
  function caption(c, s, age, color, y = 236) {
    s = (s || '').trim(); if (!s) return;
    let size = 92, lines; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    const fit = (z, max) => { c.font = `${z}px "Black Han Sans", "Apple SD Gothic Neo", sans-serif`; return wrap(c, s, max); };
    // 한 줄에 들어가면 한 줄로, 아니면 두 줄을 비슷한 길이로 나눠요
    while (size > 74 && fit(size, 620).length > 1) size -= 4;
    lines = fit(size, 620);
    if (lines.length > 1) {
      for (size = 88; size > 44 && fit(size, 600).length > 2; size -= 4);
      lines = fit(size, 600); const n = lines.length;
      for (let m = 560; m > 160; m -= 40) { const l = fit(size, m); if (l.length > n) break; lines = l; }
    }
    const lh = size * 1.14, k = age < 0 ? 1 : back(age / 0.28);
    c.save(); c.translate(W / 2, y); c.scale(k, k);
    lines.forEach((l, i) => { const y = (i - (lines.length - 1) / 2) * lh; c.lineWidth = size * 0.26; c.strokeStyle = INK; c.strokeText(l, 0, y + 5); c.strokeText(l, 0, y); c.fillStyle = color; c.fillText(l, 0, y); });
    c.restore();
  }

  // 한 장면을 원하는 크기로 그려요
  function render(c, w, sc, t, face, texts, list = babble(sc, texts)) {
    c.save(); c.setTransform(w / W, 0, 0, w / W, 0, 0); c.beginPath(); c.rect(0, 0, W, H); c.clip();
    c.save(); sc.draw(c, t, face, mouthAt(list, t)); c.restore();
    const f = t - sc.split; if (f >= 0 && f < 0.12) { c.fillStyle = `rgba(255,255,255,${0.85 * (1 - f / 0.12)})`; c.fillRect(0, 0, W, H); }
    f < 0 ? caption(c, texts.a, t - 0.1, '#fff', sc.capY) : caption(c, texts.b, f, '#ffe14d', sc.capY);
    c.restore();
  }

  window.Scenes = { list: SCENES, W, H, render, babble, rnd, kit: { W, H, PI, TAU, clamp, lerp, ease, back, rnd, ink, shape, box, oval, bg, limb, rays, star, cam, shake } };
}
