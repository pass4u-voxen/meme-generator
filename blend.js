// 목록 영상용 합성: 얼굴을 동물 머리에 녹여 넣어요. 큰 명암과 색은 동물 쪽에서, 눈코입의 결은 사진에서 가져와 가장자리로 갈수록 동물에 가까워져요.
// 동물 영상에만 써요. 사람 영상(직접 넣은 영상)은 알아볼 수 있게 스티커로 붙여요.
{
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, step = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
  const mk = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d', { willReadFrequently: true }); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; return c; };
  const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const noise = v => { const i = Math.floor(v), f = v - i, k = f * f * (3 - 2 * f); return rnd(i) * (1 - k) + rnd(i + 1) * k; };
  const pads = new Map(), masks = new Map(), faces = new WeakMap();
  const pad = (w, h) => { const k = w + 'x' + h; if (!pads.has(k)) pads.set(k, { a: mk(48, 62), b: mk(12, 16), d: mk(6, 8), low: mk(w, h), out: mk(w, h) }); return pads.get(k); };

  function mask(w, h, o) {
    const key = [w, o.fur, o.tone, o.rx, o.ry].join(); if (masks.has(key)) return masks.get(key);
    const a = new Float32Array(w * h), k = new Float32Array(w * h), rx = o.rx || 0.43, ry = o.ry || 0.54, fur = o.fur || 0;
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
      const u = ((x + 0.5) / w - 0.5) / rx, v = ((y + 0.5) / h - 0.5) * 1.3 / ry - 0.02, t = Math.atan2(v, u) + Math.PI;
      let r = Math.hypot(u, v); const base = r;
      r += fur * ((noise(t * 34 + r * 3) - 0.5) * 0.7 + (noise(t * 11 + 50) - 0.5) * 0.5 + (noise(t * 80 + 90) - 0.5) * 0.4); // 털끝처럼 들쭉날쭉하게
      a[i] = 1 - step(0.66, 1, r); k[i] = o.tone + (1 - o.tone) * step(0.35, 0.95, base);
    }
    const m = { a, k }; masks.set(key, m); return m;
  }
  function parts(face, w, h) {
    let e = faces.get(face.raw); if (!e) faces.set(face.raw, e = {}); if (e[w]) return e[w];
    const c = mk(w, h), a = mk(48, 62), b = mk(12, 16), d = mk(6, 8), l = mk(w, h);
    c.drawImage(face.raw, 0, 0, w, h); a.drawImage(face.raw, 0, 0, 48, 62); b.drawImage(a.canvas, 0, 0, 12, 16); d.drawImage(b.canvas, 0, 0, 6, 8); l.drawImage(d.canvas, 0, 0, w, h);
    const hi = c.getImageData(0, 0, w, h).data, low = l.getImageData(0, 0, w, h).data; let s = 0, n = 0;
    for (let y = h * 0.3 | 0; y < h * 0.7; y += 3) for (let x = w * 0.3 | 0; x < w * 0.7; x += 3) { const i = (y * w + x) * 4; s += low[i] * 0.3 + low[i + 1] * 0.59 + low[i + 2] * 0.11; n++; }
    return e[w] = { hi, low, mean: s / n };
  }

  // c: 그릴 곳(원점이 얼굴 가운데가 아니어도 돼요). img: 원래 장면, p: 장면 안의 얼굴 자리, to: 화면의 얼굴 자리
  function blend(c, face, img, p, to, open, o) {
    const w = o.res || 240, h = Math.round(w * 1.3), P = pad(w, h), M = mask(w, h, o), F = parts(face, w, h);
    const { a, b, d, low, out } = P, q = 48 / p.s;
    a.setTransform(1, 0, 0, 1, 0, 0); a.clearRect(0, 0, 48, 62); a.translate(24, 31); a.scale(q, q); a.rotate(-p.rot); a.translate(-p.x, -p.y); a.drawImage(img, 0, 0, p.w, p.h);
    b.drawImage(a.canvas, 0, 0, 12, 16); d.drawImage(b.canvas, 0, 0, 6, 8); low.drawImage(d.canvas, 0, 0, w, h);
    const L = low.getImageData(0, 0, w, h).data, im = out.createImageData(w, h), D = im.data, { hi, low: fl, mean } = F;
    let s = 0, n = 0; for (let i = 0; i < L.length; i += 332) { s += L[i] * 0.3 + L[i + 1] * 0.59 + L[i + 2] * 0.11; n++; }
    const light = clamp(Math.sqrt(Math.max(18, s / n) / mean), o.dark || 0.6, 1.15) * (o.light || 1), my = face.mouth * h, cx = w / 2, end = h * 0.97, grain = o.grain || 0, tint = o.tint ?? 0.45;
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
      const al = M.a[i]; if (al <= 0) continue; const j = i * 4;
      let sy = y, hole = 0; if (open > 0.03 && y > my) { // 아래턱만 부드럽게 내려요
        const f = 1 - ((x - cx) / (w * 0.135)) ** 2, wide = 1 - Math.min(1, Math.abs(x - cx) / (w * 0.42)) ** 2, g = open * h * 0.045;
        const lip = f > 0 ? g * Math.sqrt(f) : 0, drop = y - my; hole = lip > 0.5 ? Math.min(1, lip / (h * 0.025)) * (1 - step(lip - h * 0.012, lip + h * 0.006, drop)) : 0;
        sy = y - Math.max(lip, g * wide * step(0, h * 0.06, drop)) * (1 - clamp((y - my) / (end - my)) ** 2); if (sy < my) sy = my;
      }
      const y0 = Math.min(h - 2, sy | 0), fy = Math.min(1, sy - y0), j0 = (y0 * w + x) * 4, j1 = j0 + w * 4, k = M.k[i], gr = grain ? (Math.random() - 0.5) * grain : 0;
      const at = (A, m) => A[j0 + m] * (1 - fy) + A[j1 + m] * fy;
      let r = at(hi, 0), g = at(hi, 1), bl = at(hi, 2), lr = at(fl, 0), lg = at(fl, 1), lb = at(fl, 2);
      if (hole) { const q = hole * step(0, h * 0.012, y - my); r *= 1 - 0.62 * q; g *= 1 - 0.76 * q; bl *= 1 - 0.74 * q; }
      if (o.bw) { r = g = bl = r * 0.35 + g * 0.5 + bl * 0.15; lr = lg = lb = lr * 0.35 + lg * 0.5 + lb * 0.15; }
      // 밝기는 k만큼, 색은 kc만큼 동물 쪽으로 옮겨요
      const my0 = (lr * 0.3 + lg * 0.59 + lb * 0.11) * light, ay = L[j] * 0.3 + L[j + 1] * 0.59 + L[j + 2] * 0.11, yy = my0 + (ay - my0) * k, kc = k > tint ? k : tint;
      const b0 = yy + (lr * light - my0) * (1 - kc) + (L[j] - ay) * kc, b1 = yy + (lg * light - my0) * (1 - kc) + (L[j + 1] - ay) * kc, b2 = yy + (lb * light - my0) * (1 - kc) + (L[j + 2] - ay) * kc;
      const gain = clamp((b0 + b1 + b2) / (lr + lg + lb + 1), 0.45, 1.25) * (o.gain || 1.05);
      D[j] = b0 + (r - lr) * gain + gr; D[j + 1] = b1 + (g - lg) * gain + gr; D[j + 2] = b2 + (bl - lb) * gain + gr; D[j + 3] = al * 255;
    }
    out.putImageData(im, 0, 0);
    c.save(); c.translate(to.x, to.y); c.rotate(p.rot); c.imageSmoothingQuality = 'high'; c.drawImage(out.canvas, -to.s / 2, -to.s * 0.65, to.s, to.s * 1.3); c.restore();
  }
  window.Blend = { blend };
}
