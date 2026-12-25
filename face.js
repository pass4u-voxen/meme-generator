// 얼굴 오려내기와 머리 그리기. 사진은 이 파일 안에서만 쓰이고 어디로도 보내지 않아요.
{
  const FW = 480, FH = 624; // 얼굴 조각 크기 (가로 1 : 세로 1.3)
  const INK = '#1c1630';

  // 턱이 살짝 좁은 달걀 모양. 가로 1, 세로 1.3, 가운데가 (0, 0)
  function egg(c, k = 1) {
    const w = 0.5 * k, h = 0.65 * k;
    c.moveTo(-w, -0.08);
    c.bezierCurveTo(-w, -h * 1.02, -w * 0.62, -h, 0, -h);
    c.bezierCurveTo(w * 0.62, -h, w, -h * 1.02, w, -0.08);
    c.bezierCurveTo(w, h * 0.52, w * 0.5, h, 0, h);
    c.bezierCurveTo(-w * 0.5, h, -w, h * 0.52, -w, -0.08);
    c.closePath();
  }

  // 사진을 만화 느낌으로: 밝기를 맞추고, 채도를 올리고, 명암 단계를 줄여요
  function toon(c, w, h) {
    const d = c.getImageData(0, 0, w, h), p = d.data, lum = i => 0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2];
    let sum = 0, n = 0;
    for (let y = h * 0.3 | 0; y < h * 0.8; y += 4) for (let x = w * 0.25 | 0; x < w * 0.75; x += 4) { sum += lum((y * w + x) * 4); n++; }
    const gamma = Math.max(0.55, Math.min(1.5, Math.log(0.66) / Math.log(Math.max(0.08, Math.min(0.95, sum / n / 255)))));
    const map = new Float32Array(256), steps = 6;
    for (let i = 0; i < 256; i++) {
      const v = Math.pow(i / 255, gamma), s = v * 0.6 + v * v * (3 - 2 * v) * 0.4, q = s * steps, f = q - Math.floor(q);
      const e = Math.max(0, Math.min(1, (f - 0.5) * 4 + 0.5)); // 단계 사이만 짧게 이어요
      map[i] = 255 * (0.3 * s + 0.7 * (Math.floor(q) + e) / steps);
    }
    // 잡음이 얼룩지지 않게 살짝 뭉갠 밝기로 단계를 정해요
    const mk = (W, H) => { const v = document.createElement('canvas'); v.width = W; v.height = H; const x = v.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; return x; };
    const a = mk(w >> 1, h >> 1), b = mk(w >> 2, h >> 2), big = mk(w, h);
    a.drawImage(c.canvas, 0, 0, w >> 1, h >> 1); b.drawImage(a.canvas, 0, 0, w >> 2, h >> 2); big.drawImage(b.canvas, 0, 0, w, h);
    const sm = big.getImageData(0, 0, w, h).data;
    for (let i = 0; i < p.length; i += 4) {
      const l = lum(i), m = 0.3 * sm[i] + 0.59 * sm[i + 1] + 0.11 * sm[i + 2], g = Math.min(2.6, map[m | 0] / Math.max(12, m));
      for (let k = 0; k < 3; k++) p[i + k] = Math.max(0, Math.min(255, (l + (p[i + k] - l) * 1.3) * g));
    }
    c.putImageData(d, 0, 0);
  }

  // src: 캔버스, f: {cx, cy, w, rot, mouth} (src 좌표)
  function cutFace(src, f, cartoon) {
    const cv = document.createElement('canvas'); cv.width = FW; cv.height = FH;
    const c = cv.getContext('2d', { willReadFrequently: true });
    c.fillStyle = '#d9a283'; c.fillRect(0, 0, FW, FH);
    c.save();
    c.translate(FW / 2, FH / 2); c.scale(FW / f.w, FW / f.w); c.rotate(-f.rot); c.translate(-f.cx, -f.cy);
    c.imageSmoothingQuality = 'high'; c.drawImage(src, 0, 0); c.restore();
    const raw = document.createElement('canvas'); raw.width = FW; raw.height = FH; raw.getContext('2d').drawImage(cv, 0, 0);
    if (cartoon) toon(c, FW, FH);
    return { img: cv, raw, mouth: Math.max(0.55, Math.min(0.9, f.mouth)) };
  }

  // 랜드마크 68점에서 위치 계산
  function fromLandmarks(p) {
    const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
    const avg = l => l.reduce((s, i) => ({ x: s.x + p[i].x / l.length, y: s.y + p[i].y / l.length }), { x: 0, y: 0 });
    const L = avg([36, 37, 38, 39, 40, 41]), R = avg([42, 43, 44, 45, 46, 47]);
    const rot = Math.atan2(R.y - L.y, R.x - L.x), eyes = mid(L, R), chin = p[8], lips = mid(p[62], p[66]);
    const ux = -Math.sin(rot), uy = Math.cos(rot); // 얼굴의 아래쪽 방향
    const along = q => (q.x - eyes.x) * ux + (q.y - eyes.y) * uy;
    const down = along(chin);
    const w = Math.max(Math.hypot(p[16].x - p[0].x, p[16].y - p[0].y), down * 1.2);
    const h = w * 1.3, c = down + w * 0.02 - h / 2;
    const side = ((p[0].x + p[16].x) / 2 - eyes.x) * Math.cos(rot) + ((p[0].y + p[16].y) / 2 - eyes.y) * Math.sin(rot);
    const s = side * 0.6;
    return { cx: eyes.x + ux * c + Math.cos(rot) * s, cy: eyes.y + uy * c + Math.sin(rot) * s, w, rot, mouth: Math.max(0.55, Math.min(0.9, (along(lips) - c) / h + 0.5)) };
  }

  // 머리 하나 그리기. s: 얼굴 가로 크기, open: 입 벌림 0~1
  // wear(c): 얼굴 둘레를 감싸는 탈이나 머리. back(c): 얼굴 뒤
  function head(c, face, o) {
    const s = o.s, open = Math.max(0, Math.min(1, o.open || 0));
    c.save(); c.translate(o.x, o.y); c.rotate(o.rot || 0); c.scale(s * (o.sx || 1), s * (o.sy || 1));
    c.lineJoin = c.lineCap = 'round';
    o.back?.(c);
    c.save(); c.beginPath(); egg(c, 1.02); c.clip(); c.drawImage(face.img, -0.52, -0.676, 1.04, 1.352); c.restore();
    o.wear?.(c);
    // 인형극처럼 턱만 뚝 떨어지는 입
    if (open > 0.03) {
      const my = (face.mouth - 0.5) * 1.3, jw = 0.25, gap = open * 0.2, bot = 0.665;
      c.lineWidth = 0.022; c.strokeStyle = INK;
      c.fillStyle = '#5a0f1f'; c.beginPath(); c.rect(-jw, my, jw * 2, gap + 0.06); c.fill();
      c.fillStyle = '#ff6f7d'; c.beginPath(); c.ellipse(0, my + gap + 0.03, jw * 0.66, Math.min(0.07, gap * 0.7), 0, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.rect(-jw * 0.8, my, jw * 1.6, Math.min(0.045, gap * 0.4)); c.fill();
      c.beginPath(); c.moveTo(-jw, my); c.lineTo(-jw, my + gap); c.moveTo(jw, my); c.lineTo(jw, my + gap); c.stroke();
      const jaw = () => { c.beginPath(); c.moveTo(-jw, my + gap); c.lineTo(jw, my + gap); c.lineTo(jw, bot - 0.12 + gap); c.quadraticCurveTo(jw * 0.7, bot + gap, 0, bot + gap); c.quadraticCurveTo(-jw * 0.7, bot + gap, -jw, bot - 0.12 + gap); c.closePath(); };
      c.save(); jaw(); c.clip(); c.drawImage(face.img, -0.52, -0.676 + gap, 1.04, 1.352); c.restore();
      jaw(); c.stroke();
    }
    o.over?.(c);
    c.restore();
  }

  // 얼굴 구멍이 뚫린 탈: outer가 그린 모양에서 달걀 모양을 빼요
  function hood(c, outer, fill, hole = 0.96) {
    c.beginPath(); outer(c); egg(c, hole); c.fillStyle = fill; c.fill('evenodd');
    c.strokeStyle = INK; c.lineWidth = 0.03;
    c.beginPath(); outer(c); c.stroke(); c.beginPath(); egg(c, hole); c.stroke();
  }

  // 얼굴 찾기: 필요할 때만 불러와요. 못 찾으면 null
  let net;
  function loadNet() {
    return net ||= (async () => {
      const add = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('load')); document.head.append(s); });
      await Promise.all([window.faceapi || add('https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.15/dist/face-api.js'), window.FACE_MODELS || add('models.js')]);
      const fa = window.faceapi;
      for (const b of ['webgl', 'cpu']) { try { if (await fa.tf.setBackend(b)) { await fa.tf.ready(); break; } } catch { /* 다음 방식 */ } }
      for (const m of window.FACE_MODELS) {
        const s = atob(m.data), u = new Uint8Array(s.length);
        for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
        fa.nets[m.net].loadFromWeightMap(fa.tf.io.decodeWeights(u.buffer, m.weights));
      }
      return fa;
    })().catch(e => { net = null; throw e; });
  }
  async function findFace(cv) {
    const fa = await loadNet();
    for (const inputSize of [320, 512, 224]) {
      const r = await fa.detectAllFaces(cv, new fa.TinyFaceDetectorOptions({ inputSize, scoreThreshold: 0.35 })).withFaceLandmarks(true);
      if (r.length) {
        r.sort((a, b) => b.detection.box.area - a.detection.box.area);
        return { count: r.length, face: fromLandmarks(r[0].landmarks.positions) };
      }
    }
    return null;
  }

  window.Face = { FW, FH, INK, egg, cutFace, head, hood, findFace };
}
