// 요즘 뜨는 밈. 형식만 가져오고 그림과 소리는 새로 만들었어요. 남의 영상, 캐릭터, 음원, 실제 인물은 넣지 않아요.
// 새 밈은 맨 위에 넣어요. seen: 어디에 언제 소개됐는지, found: 우리가 확인한 날
{
  const { head, hood, INK } = window.Face;
  const { W, PI, TAU, clamp, lerp, ease, back, rnd, ink, shape, box, oval, bg, limb, rays, star, cam, shake } = window.Scenes.kit;
  const F = '"Black Han Sans", "Apple SD Gothic Neo", sans-serif', SKIN = '#f3bf9c';
  const word = (c, s, x, y, size, fill = INK, line = 0) => { c.font = `${size}px ${F}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if (line) { c.strokeStyle = INK; c.lineWidth = line; c.strokeText(s, x, y); } c.fillStyle = fill; c.fillText(s, x, y); };
  // 머리카락
  const hairBack = (col, r = 0.64) => c => { c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 0.035; c.beginPath(); c.ellipse(0, -0.12, r, 0.7, 0, 0, TAU); c.fill(); c.stroke(); };
  const bangs = (c, col) => { c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 0.03; c.beginPath(); c.moveTo(-0.6, -0.02); c.bezierCurveTo(-0.78, -0.95, 0.78, -0.95, 0.6, -0.02); c.bezierCurveTo(0.52, -0.2, 0.52, -0.34, 0.44, -0.42); c.quadraticCurveTo(0, -0.6, -0.44, -0.42); c.bezierCurveTo(-0.52, -0.34, -0.52, -0.2, -0.6, -0.02); c.fill(); c.stroke(); };
  const torso = (c, x, y, col, w = 98, h = 170) => shape(c, col, c => { c.moveTo(x - w, y); c.quadraticCurveTo(x, y - 44, x + w, y); c.lineTo(x + w * 0.88, y + h); c.quadraticCurveTo(x, y + h + 26, x - w * 0.88, y + h); c.closePath(); });
  function banana(c, x, y, r, s = 1) {
    c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s);
    shape(c, '#ffd93b', c => { c.moveTo(-60, -26); c.quadraticCurveTo(0, 44, 66, -30); c.quadraticCurveTo(70, -20, 64, -8); c.quadraticCurveTo(8, 78, -66, -6); c.closePath(); }, 7);
    shape(c, '#7a4b1e', c => c.roundRect(58, -44, 15, 22, 4), 5); c.restore();
  }

  const FRESH = [
    {
      id: 'wish', name: '2027년 소원', dur: 7, split: 3, thumb: 4.6, bpm: 120, tune: 'party', seen: '틱톡 유행 모음 버를로, 12월 21일 처음 포착', found: '2026-12-25',
      a: '2027년 소원은?', b: '통장에 0 하나만 더',
      draw(c, t, face, open) {
        const k = t - this.split, on = k > 0, b = k * this.bpm / 60, beat = on ? Math.abs(Math.sin(b * PI)) : 0;
        if (!on) {
          cam(c, 360, 760, 1 + t * 0.03); bg(c, '#141342', '#5b3a8c');
          for (let i = 0; i < 40; i++) { c.fillStyle = '#fff'; c.globalAlpha = 0.35 + 0.5 * Math.abs(Math.sin(t * 2 + i)); c.beginPath(); c.arc(rnd(i) * W, rnd(i + 40) * 760, 2 + rnd(i + 9) * 3, 0, TAU); c.fill(); } c.globalAlpha = 1;
          for (let f = 0; f < 4; f++) { const q = (t * 0.7 + f * 0.27) % 1, cyc = Math.floor(t * 0.7 + f * 0.27), x = 90 + rnd(f + cyc * 5) * 540, y = 380 + rnd(f + 30 + cyc * 3) * 180; c.globalAlpha = 1 - q; c.strokeStyle = ['#ffe14d', '#ff7f9c', '#7dffcf', '#9fd4ff'][f]; c.lineWidth = 7; c.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r = 130 * ease(q); c.moveTo(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.stroke(); } c.globalAlpha = 1;
          shape(c, '#2a1c57', c => { c.moveTo(-60, 1080); c.quadraticCurveTo(200, 960, 380, 1060); c.quadraticCurveTo(560, 960, 800, 1070); c.lineTo(800, 1400); c.lineTo(-60, 1400); });
          torso(c, 360, 960, '#ff7f9c', 118, 330); limb(c, 280, 990, 330, 1080, 0.3, '#ff7f9c', 46); limb(c, 440, 990, 390, 1080, -0.3, '#ff7f9c', 46); oval(c, SKIN, 345, 1080, 28, 36); oval(c, SKIN, 376, 1080, 28, 36);
          head(c, face, { x: 360, y: 790 + Math.sin(t * 2) * 5, s: 240, rot: -0.06, open, back: hairBack('#2a201d'), wear: c => { bangs(c, '#2a201d'); c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 0.03; c.beginPath(); c.roundRect(-0.52, 0.62, 1.04, 0.2, 0.1); c.fill(); c.stroke(); } });
        } else {
          const [sx, sy] = shake(t, 9 * Math.max(0, 1 - k / 0.3)); cam(c, 360, 800, 1 + 0.05 * (1 - beat), sx, sy); bg(c, '#ffb400', '#ff6b3d'); rays(c, 360, 760, 14, b * 0.12, 'rgba(255,255,255,.28)');
          for (let i = 0; i < 18; i++) { c.save(); c.translate(rnd(i + 5) * W, (rnd(i + 70) * 1400 + k * (300 + rnd(i) * 240)) % 1450 - 90); c.rotate(Math.sin(t * 4 + i) * 0.8); box(c, '#7fd18a', -48, -24, 96, 48, 5, 5); oval(c, '#dff7df', 0, 0, 14, 14, 4); c.restore(); }
          const n = Math.min(9, 2 + Math.floor(k * 2.6)); box(c, '#fff', 90, 372, 540, 118, 26); word(c, '1' + '0'.repeat(n).replace(/(?=(0{3})+$)/g, ',') + '원', 360, 434, n > 7 ? 60 : 72, '#0f8a5f');
          const y = 790 - beat * 40; for (const s of [-1, 1]) { limb(c, 360 + s * 90, y + 190, 360 + s * 215, y - 30 - 60 * beat, s * -0.3, '#6b3df5', 48); oval(c, SKIN, 360 + s * 215, y - 34 - 60 * beat, 34, 34); }
          torso(c, 360, y + 170, '#6b3df5', 108, 220);
          head(c, face, { x: 360, y, s: 244, rot: Math.sin(b * PI) * 0.14, open: Math.max(open, beat * 0.7), back: hairBack('#2a201d'), wear: c => {
            bangs(c, '#2a201d'); c.strokeStyle = INK; c.lineWidth = 0.035; c.fillStyle = '#ffe14d'; c.beginPath(); c.moveTo(-0.42, -0.56); c.lineTo(-0.5, -1.02); c.lineTo(-0.22, -0.8); c.lineTo(0, -1.12); c.lineTo(0.22, -0.8); c.lineTo(0.5, -1.02); c.lineTo(0.42, -0.56); c.quadraticCurveTo(0, -0.68, -0.42, -0.56); c.fill(); c.stroke();
            c.strokeStyle = INK; c.lineWidth = 0.1; c.beginPath(); c.arc(0, 0.42, 0.42, 0.5, PI - 0.5); c.stroke(); c.strokeStyle = '#ffd93b'; c.lineWidth = 0.055; c.stroke();
          } });
          for (let i = 0; i < 34; i++) { const x = -20 + (i % 12) * 68 + Math.floor(i / 12) * 26, yy = 1240 - Math.floor(i / 12) * 48 - 60 * Math.exp(-(((x - 360) / 230) ** 2)); oval(c, i % 3 ? '#ffd93b' : '#ffe98a', x, yy, 44, 26, 7); }
        }
      },
    },
    {
      id: 'choice', name: '이런 선택', dur: 7, split: 3.2, thumb: 4.7, bpm: 88, tune: 'mystery', seen: '캐릿 12월 9일 소개', found: '2026-12-25',
      a: '퇴근길, 두 갈래 길', b: '난 여기서\n이런 선택을 해버려',
      draw(c, t, face, open) {
        const k = t - this.split, on = k > 0, step = on ? Math.min(2, Math.floor(k / 0.6)) : 0, hit = on ? Math.max(0, 1 - (k - step * 0.6) / 0.22) : 0, [sx, sy] = shake(t, hit * 13);
        cam(c, 360, 760, on ? [1.12, 1.3, 1.5][step] + k * 0.015 : 1 + t * 0.02, sx, sy + (on ? step * 34 : 0));
        if (!on) { bg(c, '#ff9d6b', '#ffd9a0'); oval(c, '#fff1c2', 360, 640, 170, 170, 0); }
        else { bg(c, '#17132b', '#40356e'); rays(c, 360, 740, 26, Math.floor(t * 12) * 0.09, 'rgba(255,255,255,.13)'); }
        if (!on) {
          shape(c, '#6b8f5a', c => c.rect(-100, 860, 920, 600));
          for (const s of [-1, 1]) shape(c, '#d8cfc0', c => { c.moveTo(360 - 80, 1300); c.quadraticCurveTo(360 + s * 40, 1040, 360 + s * 330, 868); c.lineTo(360 + s * 400, 900); c.quadraticCurveTo(360 + s * 150, 1090, 360 + 90, 1300); }, 0);
          for (const [x, s, col] of [[150, '집', '#9fd4ff'], [570, '치킨', '#ffe14d']]) { box(c, '#8a5a34', x - 12, 560, 24, 330, 6); c.save(); c.translate(x, 580); c.rotate(x < 360 ? -0.06 : 0.06); box(c, col, -110, -62, 220, 124, 18); word(c, s, 0, 4, 80); c.restore(); }
        }
        const look = on ? 0.1 : Math.sin(t * 2.6) * 0.16;
        if (on) limb(c, 460, 1030, 545, 915, -0.2, '#2f5bff', 54);
        torso(c, 360, 980, '#2f5bff', 132, 420); if (!on) for (const s of [-1, 1]) limb(c, 360 + s * 118, 1010, 360 + s * 150, 1220, s * 0.12, '#2f5bff', 54);
        c.strokeStyle = '#fff'; c.lineWidth = 12; c.beginPath(); c.moveTo(300, 975); c.lineTo(360, 1050); c.lineTo(420, 975); c.stroke();
        head(c, face, { x: 360 + look * 40, y: 770, s: 256, rot: look, open, back: hairBack('#4a2a1c'), wear: c => bangs(c, '#4a2a1c'), over: on ? c => { // 비장한 그늘과 땀
          c.save(); c.beginPath(); c.rect(-0.5, -0.66, 1, 0.42); c.clip(); c.globalAlpha = 0.3; c.fillStyle = '#17132b'; c.beginPath(); c.ellipse(0, -0.2, 0.5, 0.46, 0, 0, TAU); c.fill(); c.restore();
          c.fillStyle = '#9fe3ff'; c.strokeStyle = INK; c.lineWidth = 0.022; const d = (k * 0.35) % 0.5; c.beginPath(); c.moveTo(0.4, -0.3 + d); c.quadraticCurveTo(0.48, -0.16 + d, 0.4, -0.12 + d); c.quadraticCurveTo(0.32, -0.16 + d, 0.4, -0.3 + d); c.fill(); c.stroke(); } : null });
        if (on) { // 결국 든 닭다리
          const u = back(k / 0.5); c.save(); c.translate(548, lerp(1200, 838, u)); c.rotate(0.3 + Math.sin(k * 3) * 0.06); c.scale(1.05, 1.05); box(c, '#fff3dc', -17, 40, 34, 110, 15); shape(c, '#c9671f', c => { c.moveTo(-26, 78); c.bezierCurveTo(-112, 18, -96, -112, 0, -114); c.bezierCurveTo(96, -112, 112, 18, 26, 78); c.closePath(); });
          c.fillStyle = '#ec9a3f'; for (const [a, d, r] of [[-40, -56, 16], [14, -78, 12], [36, -32, 14], [-12, -14, 11]]) { c.beginPath(); c.arc(a, d, r, 0, TAU); c.fill(); } c.restore(); oval(c, SKIN, 540, 912, 38, 34);
        }
      },
    },
    {
      id: 'moving', name: '진짜 감동', dur: 7, split: 3, thumb: 4.8, bpm: 72, tune: 'sad', seen: '고구마팜 11월 24일 소개', found: '2026-12-25',
      a: '배달 1시간 걸린대서 울던 날', b: '이 부분 진짜 감동',
      draw(c, t, face, open) {
        const k = t - this.split, on = k > 0, z = on ? 1.16 + 0.1 * ease(k / 3.5) : 1 + 0.03 * t; cam(c, 360, 800, z, 0, on ? 60 : 0);
        on ? bg(c, '#ff9fc0', '#ffe0a8') : bg(c, '#30406e', '#6d7fae');
        if (on) { rays(c, 360, 800, 16, k * 0.1, 'rgba(255,255,255,.3)'); for (let i = 0; i < 16; i++) { const y = (rnd(i) * 1300 - k * 90 + 2600) % 1300; c.globalAlpha = 0.5; c.fillStyle = '#fff'; c.beginPath(); c.arc(rnd(i + 12) * W, y, 10 + rnd(i + 4) * 26, 0, TAU); c.fill(); } c.globalAlpha = 1; }
        else { box(c, '#1b2547', 60, 400, 240, 240, 12); c.strokeStyle = '#8fb0e8'; c.lineWidth = 5; c.beginPath(); for (let i = 0; i < 22; i++) { const x = 74 + rnd(i) * 208, y = 412 + (rnd(i + 50) * 200 + t * 380) % 196; c.moveTo(x, y); c.lineTo(x - 5, y + 22); } c.stroke(); }
        // 이불 두른 몸
        shape(c, on ? '#fff' : '#a9b6d8', c => { c.moveTo(60, 1400); c.quadraticCurveTo(70, 940, 360, 920); c.quadraticCurveTo(650, 940, 660, 1400); });
        if (!on) { c.fillStyle = '#c7d1ea'; for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(150 + (i % 4) * 140, 1090 + Math.floor(i / 4) * 90, 16, 0, TAU); c.fill(); } }
        const sob = on ? Math.sin(k * 3) * 4 : Math.sin(t * 16) * 5;
        head(c, face, { x: 360, y: 790 + sob, s: 262, rot: on ? 0.05 : -0.08, open: on ? open * 0.5 : Math.max(open, 0.25), back: hairBack('#2a201d'), wear: c => bangs(c, '#2a201d'), over: c => {
          c.fillStyle = '#8fd8ff'; c.strokeStyle = INK; c.lineWidth = 0.022;
          if (!on) for (const s of [-1, 1]) { const w = 0.055 + 0.012 * Math.sin(t * 18 + s); c.beginPath(); c.moveTo(s * 0.23 - w, -0.02); c.lineTo(s * 0.23 + w, -0.02); c.quadraticCurveTo(s * 0.36 + w, 0.3, s * 0.34 + w, 0.7); c.lineTo(s * 0.34 - w, 0.7); c.quadraticCurveTo(s * 0.3 - w, 0.3, s * 0.23 - w, -0.02); c.fill(); c.stroke(); }
          else { const d = ease((k - 0.3) / 2.4) * 0.42; c.beginPath(); c.moveTo(0.25, -0.02 + d); c.quadraticCurveTo(0.36, 0.14 + d, 0.25, 0.18 + d); c.quadraticCurveTo(0.14, 0.14 + d, 0.25, -0.02 + d); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(0.225, 0.1 + d, 0.022, 0, TAU); c.fill(); } } });
        if (on) { // 배달 봉투와 화살표
          const u = back((k - 0.15) / 0.4); c.save(); c.translate(205, lerp(1500, 1030, u)); c.rotate(-0.08); shape(c, '#e8b06a', c => { c.moveTo(-92, -80); c.lineTo(92, -80); c.lineTo(80, 110); c.lineTo(-80, 110); c.closePath(); }); word(c, '도착', 0, 20, 66); c.restore(); oval(c, SKIN, 284, lerp(1500, 1010, u), 34, 30);
          const p = Math.sin(k * 7) * 12, v = back((k - 0.35) / 0.35); if (v > 0.02) { c.save(); c.translate(545 + p, 580 - p); c.rotate(2.42); c.scale(v, v); shape(c, '#ff3d68', c => { c.moveTo(-120, -26); c.lineTo(10, -26); c.lineTo(10, -66); c.lineTo(104, 0); c.lineTo(10, 66); c.lineTo(10, 26); c.lineTo(-120, 26); c.closePath(); }, 10); c.restore(); }
          for (let i = 0; i < 5; i++) star(c, 120 + i * 122, 620 + Math.sin(i * 2) * 60, 20 * Math.abs(Math.sin(k * 3 + i)) + 3, k + i, '#fff', 4);
        }
      },
    },
    {
      id: 'merge', name: '합치면 뭐게?', dur: 7.5, split: 4.5, thumb: 5.6, bpm: 116, tune: 'rise', seen: '고구마팜 12월 1일 소개', found: '2026-12-25',
      a: '이거 다 합치면 뭐게?', b: '월요일의 나',
      draw(c, t, face, open) {
        const k = t - this.split, on = k > 0; bg(c, on ? '#ffe14d' : '#e9e4ff', on ? '#ff9f43' : '#c9d8ff');
        const icon = [ // 0,0 가운데, 크기 약 ±60
          c => { box(c, '#fff', -40, -34, 72, 76, 12, 7); c.beginPath(); c.arc(38, 2, 18, -PI / 2, PI / 2); ink(c, 8); c.fillStyle = '#6b3a22'; c.fillRect(-31, -25, 54, 16); },
          c => { oval(c, '#ff5c5c', 0, 6, 46, 46, 7); oval(c, '#fff', 0, 6, 32, 32, 5); c.beginPath(); c.moveTo(0, -12); c.lineTo(0, 6); c.lineTo(14, 12); ink(c, 6); oval(c, '#ff5c5c', -32, -42, 15, 11, 6, -0.6); oval(c, '#ff5c5c', 32, -42, 15, 11, 6, 0.6); },
          c => { box(c, '#cfd4e6', -44, -40, 88, 62, 8, 7); box(c, '#5b6cff', -33, -30, 66, 42, 3, 0); box(c, '#aab0c4', -58, 22, 116, 18, 8, 7); },
          c => { box(c, '#38a89a', -58, -4, 116, 40, 12, 7); box(c, '#fff', -48, -24, 44, 26, 10, 6); c.beginPath(); c.moveTo(-50, 38); c.lineTo(-50, 52); c.moveTo(50, 38); c.lineTo(50, 52); ink(c, 9); },
          c => { box(c, '#ff9f43', -30, -56, 60, 112, 14, 7); box(c, '#fff', -21, -42, 42, 76, 4, 0); c.fillStyle = '#ff3d68'; c.beginPath(); c.arc(16, -40, 13, 0, TAU); c.fill(); },
          c => { shape(c, '#6d7fae', c => { c.moveTo(-52, 0); c.quadraticCurveTo(-46, -54, 0, -54); c.quadraticCurveTo(46, -54, 52, 0); c.closePath(); }, 7); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 38); c.quadraticCurveTo(-2, 52, -18, 48); ink(c, 7); },
          c => { box(c, '#2f8f83', -52, -36, 104, 78, 14, 7); c.fillStyle = '#c9f3ec'; c.fillRect(-40, -24, 34, 26); c.fillRect(6, -24, 34, 26); oval(c, '#fff', -28, 46, 13, 13, 6); oval(c, '#fff', 28, 46, 13, 13, 6); },
          c => { for (let i = 0; i < 4; i++) box(c, i % 2 ? '#fff' : '#f0ead8', -46 + i * 3, 26 - i * 22, 88, 20, 3, 6); },
          c => { oval(c, '#ffe9a8', 0, 0, 46, 46, 7); word(c, 'Zzz', 0, 3, 42); },
        ];
        // 네 번에 나눠 합쳐져요: 9 → 5 → 3 → 1
        const group = [[0, 1, 2, 3, 4, 5, 6, 7, 8], [0, 0, 2, 3, 4, 2, 3, 7, 4], [0, 0, 4, 3, 4, 4, 3, 3, 4], [4, 4, 4, 4, 4, 4, 4, 4, 4]], T = [1.1, 2.2, 3.3], AT = [null, { 0: [150, 540], 2: [570, 540], 4: [360, 740], 3: [150, 940], 7: [570, 940] }, { 0: [165, 560], 4: [520, 600], 3: [300, 880] }, { 4: [360, 740] }], pos = (i, g) => AT[g]?.[i] || [160 + (i % 3) * 200, 540 + Math.floor(i / 3) * 200];
        if (!on) {
          let g = 0; for (let i = 0; i < 3; i++) if (t >= T[i]) g = i + 1; const u = g ? back((t - T[g - 1]) / 0.32) : 1, now = group[g], old = group[Math.max(0, g - 1)];
          const shown = new Map(); for (let i = 0; i < 9; i++) { const id = now[i]; if (!shown.has(id)) shown.set(id, []); shown.get(id).push(i); }
          for (const [id, m] of shown) { const [ex, ey] = pos(id, g), [hx, hy] = g ? pos(id, g - 1) : [ex, ey], q = clamp(u), tx = lerp(hx, ex, q), ty = lerp(hy, ey, q), grew = m.length, s = [1, 1, 1.23, 1.48, 1.58][Math.min(4, grew)];
            if (u < 1) for (const o of new Set(m.map(i => old[i]))) if (o !== id) { const [ox, oy] = pos(o, g - 1); c.save(); c.translate(lerp(ox, tx, clamp(u)), lerp(oy, ty, clamp(u))); box(c, '#fff', -84, -84, 168, 168, 30); icon[o](c); c.restore(); }
            const wob = grew > 1 ? Math.sin(t * 20) * 0.03 * (g === 3 ? 2 : 1) : 0, r = 84 * (u < 1 ? lerp(1, s, clamp(u)) : s), pop = u > 0.7 || !g; c.save(); c.translate(tx, ty); c.rotate(wob); box(c, grew > 1 ? ['#fff', '#fff3b0', '#ffc2d4', '#cbb8ff'][g] : '#fff', -r, -r, r * 2, r * 2, 30);
            if (grew === 1) icon[id](c); else if (g < 3) { const n = Math.min(4, m.length), z = n > 2 ? 0.62 : 0.72; m.slice(0, 4).forEach((i, j) => { c.save(); c.translate((j % 2 - 0.5) * r * 0.9, n > 2 ? (Math.floor(j / 2) - 0.5) * r * 0.9 : 0); c.scale(z, z); icon[i](c); c.restore(); }); } else if (pop) word(c, '?', 0, 8, 190, '#ff3d68', 22); c.restore(); }
        } else {
          rays(c, 360, 760, 14, k * 0.3, 'rgba(255,255,255,.4)'); const u = back(k / 0.45), s = 250 * u, y = 740 + Math.sin(k * 3) * 10;
          // 아이콘들이 몸에 붙은 나
          c.save(); c.globalAlpha = clamp(u); torso(c, 360, y + 180, '#7c86a3', 118, 260); c.globalAlpha = 1; c.restore();
          head(c, face, { x: 360, y, s, rot: Math.sin(k * 2) * 0.06, open, back: hairBack('#2a201d'), wear: c => { bangs(c, '#2a201d'); c.strokeStyle = INK; c.lineWidth = 0.05; c.beginPath(); for (const [a, d] of [[-0.2, -0.76], [0.02, -0.82], [0.22, -0.75]]) { c.moveTo(a, d + 0.1); c.quadraticCurveTo(a - 0.08, d - 0.08, a + 0.1, d - 0.16); } c.stroke(); } });
          icon.forEach((f, i) => { const a = i / 9 * TAU + k * 0.5, R = 60 + 235 * u, x = 360 + Math.cos(a) * R, yy = 800 + Math.sin(a) * R * 1.18; c.save(); c.translate(x, yy); c.rotate(Math.sin(k * 4 + i) * 0.15); c.scale(0.86, 0.86); f(c); c.restore(); });
        }
      },
    },
    {
      id: 'except', name: '나만 빼고 파티', dur: 7, split: 3, thumb: 4.5, bpm: 128, tune: 'lazy', seen: '틱톡 일일 순위 바이럴리믹스 12월 24일 3위', found: '2026-12-25',
      a: '이 동네 사람들\n다 놀러 나갔는데', b: '나만 헉헉헉',
      draw(c, t, face, open) {
        const k = t - this.split, on = k > 0, b = t * 128 / 60, beat = Math.abs(Math.sin(b * PI));
        if (!on) {
          cam(c, 360, 800, 1 + 0.03 * (1 - beat)); bg(c, ['#ff3d8a', '#6b3df5', '#0fa3ff'][Math.floor(b / 2) % 3], '#2a1c57'); rays(c, 360, 380, 10, t * 0.5, 'rgba(255,255,255,.16)');
          for (let i = 0; i < 26; i++) { c.save(); c.translate(rnd(i) * W, (rnd(i + 9) * 1300 + t * (200 + rnd(i + 3) * 180)) % 1300); c.rotate(t * 4 + i); c.fillStyle = ['#ffe14d', '#fff', '#7dffcf', '#ff9fc0'][i % 4]; c.fillRect(-11, -7, 22, 14); c.restore(); }
          // 얼굴 없는 말랑이 친구들
          for (const [x, y, s, col, i] of [[130, 860, 0.8, '#7dffcf', 0], [350, 830, 0.85, '#ffe14d', 1], [590, 860, 0.8, '#ff9fc0', 2], [230, 1060, 1.1, '#9fd4ff', 3], [500, 1070, 1.1, '#ffb86b', 4]]) {
            const h = Math.abs(Math.sin(b * PI + i)) * 46, r = Math.sin(b * PI + i) * 0.16; c.save(); c.translate(x, y - h); c.rotate(r); c.scale(s, s);
            for (const q of [-1, 1]) limb(c, q * 80, -20, q * 128, -120 + Math.sin(b * PI * 2 + i + q) * 30, q * -0.3, col, 30);
            shape(c, col, c => { c.moveTo(-96, 130); c.bezierCurveTo(-118, -150, 118, -150, 96, 130); c.closePath(); }); oval(c, INK, -30, -20, 9, 13, 0); oval(c, INK, 30, -20, 9, 13, 0); c.beginPath(); c.arc(0, 8, 24, 0.1, PI - 0.1); ink(c, 7);
            shape(c, ['#ff3d68', '#6b3df5', '#fff', '#ffe14d', '#0fa3ff'][i], c => { c.moveTo(-38, -74); c.lineTo(0, -160); c.lineTo(38, -74); c.closePath(); }); c.restore();
          }
        } else {
          const [sx, sy] = shake(t, 3); cam(c, 360, 800, 1.05 + 0.1 * ease(k / 3.5), sx, sy); bg(c, '#8fa9b8', '#c9d6d2');
          box(c, '#26345c', 420, 400, 230, 220, 12); for (let i = 0; i < 6; i++) { c.fillStyle = ['#ffe14d', '#ff7f9c', '#7dffcf'][(i + Math.floor(t * 6)) % 3]; c.beginPath(); c.arc(455 + (i % 3) * 78, 460 + Math.floor(i / 3) * 90, 16, 0, TAU); c.fill(); }
          // 러닝머신
          const step = t * 13, bob = Math.abs(Math.sin(step)) * 20; shape(c, '#3a3f55', c => c.roundRect(70, 1180, 580, 70, 26)); c.strokeStyle = '#8f97b5'; c.lineWidth = 8; c.beginPath(); for (let i = 0; i < 6; i++) { const x = 100 + ((i * 100 - t * 520) % 540 + 540) % 540; c.moveTo(x, 1194); c.lineTo(x - 14, 1236); } c.stroke();
          limb(c, 600, 1190, 632, 900, 0, '#5b6280', 22); box(c, '#22263a', 556, 850, 130, 84, 14); word(c, '5초', 620, 894, 44, '#7dffcf');
          for (const s of [-1, 1]) { const a = Math.sin(step + (s > 0 ? 0 : PI)), fx = 350 + a * 96, fy = 1172 - Math.max(0, Math.cos(step + (s > 0 ? 0 : PI))) * 70; limb(c, 350 + s * 24, 1040 - bob, fx, fy, -0.25, '#ff3d68', 48); oval(c, '#fff', fx + 16, fy + 4, 44, 22); }
          torso(c, 350, 930 - bob, '#fff', 92, 130); for (const s of [-1, 1]) { const a = Math.sin(step + (s > 0 ? PI : 0)); limb(c, 350 + s * 84, 950 - bob, 350 + s * 120 + a * 40, 1030 - bob - a * 60, s * 0.5, '#fff', 40); oval(c, SKIN, 350 + s * 120 + a * 40, 1030 - bob - a * 60, 28, 28); }
          const pant = Math.abs(Math.sin(k * 6.2));
          head(c, face, { x: 350, y: 760 - bob, s: 250, rot: 0.08 + Math.sin(step) * 0.03, open: Math.max(open, 0.25 + pant * 0.6), sx: 1 + pant * 0.04, back: hairBack('#2a201d'), wear: c => { bangs(c, '#2a201d'); c.fillStyle = '#ff3d68'; c.strokeStyle = INK; c.lineWidth = 0.03; c.beginPath(); c.moveTo(-0.6, -0.25); c.quadraticCurveTo(0, -0.5, 0.6, -0.25); c.lineTo(0.6, -0.42); c.quadraticCurveTo(0, -0.67, -0.6, -0.42); c.closePath(); c.fill(); c.stroke(); } });
          for (let i = 0; i < 8; i++) { const q = (k * 1.6 + i / 8) % 1, s = i % 2 ? 1 : -1; c.globalAlpha = 1 - q; oval(c, '#9fe3ff', 350 + s * (150 + q * 130), 700 - Math.sin(q * PI) * 110 + q * 90 + i * 8, 11, 16, 5, s * 0.5); } c.globalAlpha = 1;
          for (let i = 0; i < 3; i++) { const q = (k * 1.97 + i / 3) % 1; c.save(); c.globalAlpha = Math.sin(q * PI); c.translate(520 + q * 90, 840 - i * 26 - q * 130); c.rotate(0.15); word(c, '헉', 0, 0, 58 + q * 34, '#fff', 16); c.restore(); }
        }
      },
    },
    {
      id: 'banana', name: '바나나 54000개', dur: 7, split: 3.2, thumb: 4.9, bpm: 108, tune: 'rise', seen: '고구마팜 11월 24일, 캐릿 12월 9일 소개', found: '2026-12-25',
      a: '오늘 밤 바나나\n54000개를 먹을 거야', b: '제발 멈추세요',
      draw(c, t, face, open) {
        const k = t - this.split, on = k > 0, [sx, sy] = shake(t, on ? 5 : 0); cam(c, 360, 800, on ? 1.02 : 1 + 0.03 * t, sx, sy); on ? bg(c, '#ff5c5c', '#7a1f3d') : bg(c, '#31407c', '#8b7fd0');
        if (on) rays(c, 360, 460, 10, k * 1.6, 'rgba(255,225,77,.2)'); else { oval(c, '#fff1c2', 570, 440, 62, 62, 0); for (let i = 0; i < 14; i++) { c.fillStyle = '#fff'; c.globalAlpha = 0.7; c.beginPath(); c.arc(rnd(i) * W, 350 + rnd(i + 30) * 380, 3, 0, TAU); c.fill(); } c.globalAlpha = 1; }
        const top = on ? 640 : 1010 - 190 * ease(t / 3); // 바나나 산 꼭대기
        for (let i = 0; i < 11; i++) { const y = (rnd(i + 5) * 1000 + t * (on ? 900 : 420)) % 1100 + 260; if (y < top + 160) banana(c, 40 + rnd(i) * 640, y, t * 3 + i, 0.72); }
        // 산 뒤쪽
        const heap = (n, dy, s) => { for (let i = 0; i < n; i++) { const u = rnd(i * 3 + dy), v = Math.sqrt(rnd(i * 5 + dy)), y = lerp(top + dy, 1290, v), half = 60 + (y - top) * 0.72; banana(c, 360 + (u * 2 - 1) * half, y, rnd(i + dy) * TAU, s); } };
        shape(c, '#f0b92a', c => { c.moveTo(360, top + 20); c.quadraticCurveTo(420, top + 40, 860, 1400); c.lineTo(-140, 1400); c.quadraticCurveTo(300, top + 40, 360, top + 20); }, 0); heap(46, 60, 0.95);
        const y = top + 20 + Math.sin(t * 6) * 6; const chew = Math.abs(Math.sin(t * (on ? 17 : 8)));
        for (const s of [-1, 1]) { const u = 0.5 + 0.5 * Math.sin(t * (on ? 15 : 6) + (s > 0 ? PI : 0)), hx = 360 + s * lerp(230, 92, u), hy = y + lerp(190, 96, u); limb(c, 360 + s * 120, y + 190, hx, hy, s * 0.4, '#38a89a', 46); banana(c, hx, hy - 26, s * 0.7, 0.86); oval(c, SKIN, hx, hy, 30, 28); }
        torso(c, 360, y + 176, '#38a89a', 118, 150);
        head(c, face, { x: 360, y, s: 250, rot: Math.sin(t * 3) * 0.06, open: Math.max(open, on ? chew * 0.8 : chew * 0.35), sx: on ? 1.08 : 1, back: hairBack('#2a201d'), wear: c => bangs(c, '#2a201d') });
        heap(18, 330, 1.05);
        const n = Math.floor(on ? lerp(21000, 54000, ease(k / 3.2)) : lerp(1, 21000, (t / 3.2) ** 2)); box(c, '#fff', 200, 372, 320, 92, 24); word(c, n.toLocaleString('en-US') + '개', 360, 421, 58, '#c9671f');
        if (on) { // 말리는 로봇 (새로 그린 캐릭터)
          const u = back(k / 0.45), x = lerp(900, 586, u), ry = 1010; c.save(); c.translate(x, ry + Math.sin(k * 16) * 8); c.scale(0.92, 0.92); for (const s of [-1, 1]) limb(c, s * 84, 60, s * 122, -84 + Math.sin(k * 20 + s) * 34, s * -0.3, '#cfd4e6', 28);
          box(c, '#e9ecf7', -92, -40, 184, 190, 40); box(c, '#22263a', -68, -16, 136, 92, 24); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 40, 14); c.lineTo(s * 18, 26); c.lineTo(s * 40, 38); c.strokeStyle = '#7dffcf'; c.lineWidth = 9; c.stroke(); } oval(c, '#7dffcf', 0, 56, 15, 10 + 6 * Math.abs(Math.sin(k * 14)), 0);
          c.beginPath(); c.moveTo(0, -40); c.lineTo(0, -78); ink(c, 9); oval(c, Math.floor(k * 8) % 2 ? '#ff3d68' : '#ffe14d', 0, -92, 20, 20, 8); c.restore();
        }
      },
    },
  ];
  window.Scenes.list.unshift(...FRESH); window.Scenes.freshCount = FRESH.length;
}
