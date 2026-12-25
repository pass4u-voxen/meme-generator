// 실제 영상 밈: 고른 영상 위에 오려 낸 얼굴을 스티커처럼 붙여요. 영상은 이 기기 밖으로 나가지 않아요.
{
  const $ = id => document.getElementById(id);
  const { W, H, clamp, ease, back, shake } = window.Scenes.kit, { egg, INK } = window.Face;
  const MAX = 7, MIN = 2, SMALL = 480, SHORT = 1080, G = 22; // 초, 초, 미리 보기 긴 변, 저장용 짧은 변, 비교 격자

  // 이름이 맞으면 어울리는 자막을 먼저 채워 줘요
  const KNOWN = [
    [/101072/i, { name: '국자 마이크 열창', a: '월요일 아침\n출근 준비 중', b: '알고 보니 쉬는 날', tune: 'party', bpm: 120 }],
    [/101308/i, { name: '칫솔 마이크 댄스', a: '퇴근 10분 전\n화장실에서 나', b: '오늘은 칼퇴다', tune: 'party', bpm: 126 }],
    [/mime.*4783/i, { name: '깜짝 놀란 마임', a: '통장 잔액\n확인한 순간', b: '못 본 걸로 할게요', tune: 'sad', bpm: 90 }],
    [/101298/i, { name: '대걸레 콘서트', a: '친구 온다니까\n갑자기 대청소', b: '여기가 내 무대다', tune: 'party', bpm: 128 }],
    [/uluwatu.monkey.3/i, { name: '간식 먹는 원숭이', a: '다이어트 1일차\n밤 11시', b: '이건 0칼로리니까', tune: 'lazy', bpm: 84 }],
    [/cat.jumpscare/i, { name: '달려드는 고양이', a: '주말 약속\n없다고 했더니', b: '그럼 나랑 놀아!', tune: 'party', bpm: 128 }],
    [/cochon.danseur/i, { name: '춤추는 돼지', a: '연차 결재\n올려 두고', b: '승인됐습니다', tune: 'party', bpm: 124 }],
    [/ubud.monkeys.2/i, { name: '옥수수 원숭이', a: '회의 시간에\n몰래 간식 먹기', b: '눈 마주쳤다', tune: 'lazy', bpm: 88 }],
    [/skt.bears/i, { name: '조르는 곰', a: '월급날까지\n일주일 남음', b: '한 입만 주세요', tune: 'sad', bpm: 80 }],
    [/cow.in.cantabria/i, { name: '드러누운 젖소', a: '주말 계획이\n뭐냐고요?', b: '이게 다예요', tune: 'lazy', bpm: 76 }],
    [/miniature.piglet/i, { name: '코앞의 아기 돼지', a: '치킨 시켰다는\n소리를 들은 나', b: '몇 분 남았어?', tune: 'party', bpm: 126 }],
    [/berlin.zoologisk.*mov11/i, { name: '대나무 먹는 판다', a: '할 일이\n산더미인데', b: '일단 먹고 생각하자', tune: 'lazy', bpm: 82 }],
  ];
  const PLAIN = { name: '내 영상', a: '평화로운\n어느 날', b: '주인공 등장', tune: 'party', bpm: 120 };

  // ── 움직임 따라가기. 처음 고른 자리의 무늬를 다음 장면에서 찾아요 (정규화 상관)
  function gray(cv) {
    const { width: w, height: h } = cv, p = cv.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data, g = new Uint8Array(w * h);
    for (let i = 0, j = 0; j < g.length; i += 4, j++) g[j] = (p[i] * 77 + p[i + 1] * 150 + p[i + 2] * 29) >> 8;
    return { g, w, h };
  }
  function patch(f, x, y, s, out = new Float32Array(G * G)) {
    let sum = 0, n = 0;
    for (let r = 0; r < G; r++) {
      const v = clamp(Math.round(y + ((r + 0.5) / G - 0.5) * s * 1.45), 0, f.h - 1) * f.w;
      for (let q = 0; q < G; q++) sum += out[n++] = f.g[v + clamp(Math.round(x + ((q + 0.5) / G - 0.5) * s * 1.15), 0, f.w - 1)];
    }
    const m = sum / n; let e = 0; for (let i = 0; i < n; i++) { out[i] -= m; e += out[i] * out[i]; }
    e = 1 / Math.sqrt(e + n * 4); for (let i = 0; i < n; i++) out[i] *= e; // 무늬가 거의 없으면 점수도 낮아져요
    return out;
  }
  const dot = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };

  const LOST = 0.42;
  // key 자리에서 시작해 end까지(end가 앞이면 거꾸로). path[i] = {x, y, s, q: 닮은 정도}
  function follow(frames, path, key, end) {
    const first = patch(frames[key.i], key.x, key.y, key.s), now = first.slice(), buf = new Float32Array(G * G);
    let p = { x: key.x, y: key.y, s: key.s }, vx = 0, vy = 0;
    const way = end < key.i ? -1 : 1;
    for (let i = key.i + way; (end - i) * way >= 0; i += way) {
      const f = frames[i], px = p.x + vx * 0.7, py = p.y + vy * 0.7, R = clamp(p.s * 0.6, 9, 46);
      const score = (x, y, s) => { patch(f, x, y, s, buf); return 0.45 * dot(buf, first) + 0.55 * dot(buf, now) - 0.05 * Math.hypot(x - px, y - py) / R - Math.abs(Math.log(s / p.s)) * 0.12; };
      let best = { x: px, y: py, s: p.s, q: score(px, py, p.s) }, step = R / 8;
      const look = (x, y, s) => { const q = score(x, y, s); if (q > best.q) best = { x, y, s, q }; };
      for (let a = -8; a <= 8; a++) for (let b = -8; b <= 8; b++) look(px + a * step, py + b * step, p.s);
      for (let k = 0; k < 3; k++) {
        step /= 2; const o = best;
        for (const m of [0.955, 1, 1.047]) { const s = clamp(o.s * m, key.s * 0.4, key.s * 3); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) look(o.x + a * step, o.y + b * step, s); }
      }
      if (best.q > LOST) {
        vx = best.x - p.x; vy = best.y - p.y; p = { x: clamp(best.x, 0, f.w), y: clamp(best.y, 0, f.h), s: best.s };
        if (best.q > 0.6) { patch(f, p.x, p.y, p.s, buf); for (let j = 0; j < now.length; j++) now[j] = now[j] * 0.8 + buf[j] * 0.2; const e = 1 / Math.sqrt(dot(now, now) || 1); for (let j = 0; j < now.length; j++) now[j] *= e; }
      } else { vx = vy = 0; } // 놓치면 그 자리에 멈춰 있어요
      path[i] = { ...p, q: best.q };
    }
  }
  // 고정점 사이를 채워요. 다음 고정점과 어긋난 만큼은 사이에 나눠 넣어요
  function between(frames, path, a, b) {
    path[a.i] = { x: a.x, y: a.y, s: a.s, q: 1 }; const end = b ? b.i : frames.length - 1;
    follow(frames, path, a, end); if (!b) return;
    const e = path[end], dx = b.x - e.x, dy = b.y - e.y, ds = Math.log(b.s / e.s);
    let cut = a.i + 1; while (cut <= end && path[cut].q >= LOST) cut++;
    if (cut <= end && Math.hypot(dx, dy) > b.s * 0.4) { // 장면이 바뀌어 놓친 경우: 놓치기 전은 그대로 두고, 고친 자리에서 거꾸로 따라가요
      const rest = []; follow(frames, rest, b, cut); let good = end; while (good > cut && rest[good - 1].q >= LOST) good--;
      for (let i = cut; i < good; i++) path[i] = { ...(i - cut < good - i ? path[cut - 1] : rest[good] || b), q: 0 };
      for (let i = good; i < end; i++) path[i] = rest[i];
      path[end] = { x: b.x, y: b.y, s: b.s, q: 1 }; return;
    }
    for (let i = a.i + 1; i <= end; i++) { const k = ease((i - a.i) / (end - a.i)), p = path[i]; path[i] = { x: p.x + dx * k, y: p.y + dy * k, s: p.s * Math.exp(ds * k), q: p.q }; }
    path[end].q = 1;
  }
  const blur = (list, r, cut = []) => list.map((_, i) => { let s = 0, n = 0; for (let k = -r; k <= r; k++) { const v = list[i + k]; if (v === undefined || cut[i + k] !== cut[i]) continue; const w = Math.exp(-2 * (k / (r || 1)) ** 2); s += v * w; n += w; } return s / n; });

  // ── 스티커
  function sticker(c, face, x, y, s, rot, open) {
    window.Face.head(c, face, { x, y, s, rot, open, back: c => {
      const drop = open > 0.03 ? open * 0.2 : 0, edge = k => { c.beginPath(); egg(c, k); if (drop) { c.translate(0, drop); egg(c, k); c.translate(0, -drop); } };
      c.save(); c.translate(0.03, 0.05); edge(1.2); c.fillStyle = 'rgba(10,6,30,.35)'; c.fill(); c.restore();
      edge(1.2); c.lineWidth = 0.05; c.strokeStyle = INK; c.stroke(); c.fillStyle = '#fff'; c.fill();
    } });
  }

  // ── 영상 읽기
  const once = (v, ok, ms = 8000) => new Promise((yes, no) => {
    const end = f => () => { clearTimeout(t); v.removeEventListener(ok, a); v.removeEventListener('error', b); f(); }, a = end(yes), b = end(() => no(new Error('video'))), t = setTimeout(end(() => no(new Error('slow'))), ms);
    v.addEventListener(ok, a); v.addEventListener('error', b);
  });
  async function openVideo(file) {
    const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto';
    const url = URL.createObjectURL(file); let p = once(v, 'loadeddata', 20000); v.src = url;
    try {
      await p; if (!v.videoWidth) throw new Error('video');
      if (!isFinite(v.duration)) { p = once(v, 'seeked'); v.currentTime = 1e6; await p; if (!isFinite(v.duration)) throw new Error('video'); } // 길이가 안 적힌 WebM
      return { v, url };
    } catch (e) { URL.revokeObjectURL(url); throw e; }
  }
  const small = v => { const k = SMALL / Math.max(v.videoWidth, v.videoHeight); return { w: Math.max(2, Math.round(v.videoWidth * k)), h: Math.max(2, Math.round(v.videoHeight * k)) }; };
  async function seek(v, t) { const p = once(v, 'seeked'); v.currentTime = Math.min(t, Math.max(0, v.duration - 0.01)); await p; }
  const canvas = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; };

  function setup({ getFace, use, quiet, resume, fail }) {
    let d = null, turn = 0, last = null; // d: 지금 만지는 영상
    const view = $('clipView'), dlg = $('clip');
    const shut = x => { if (!x?.v) return; x.v.removeAttribute('src'); x.v.load(); URL.revokeObjectURL(x.url); x.v = null; }, free = x => { if (x) { turn++; shut(x); } };
    const say = m => { $('clipNote').textContent = m; };
    const sizeOf = z => 0.05 * 24 ** z, zOf = s => Math.log(s / 0.05) / Math.log(24); // 짧은 변의 5%~120%

    $('addClip').onclick = () => $('clipFile').click();
    $('clipFile').onchange = async e => {
      const f = e.target.files[0]; e.target.value = ''; if (!f) return; turn++; fail(''); quiet(); $('addClip').disabled = true; $('clipState').textContent = '영상을 여는 중이에요.';
      try {
        const { v, url } = await openVideo(f), { w, h } = small(v);
        if (v.duration < MIN) { URL.revokeObjectURL(url); throw new Error('short'); }
        free(d !== last && d); d = { v, url, w, h, now: canvas(w, h), start: 0, face: { x: w / 2, y: h * 0.42, s: Math.min(w, h) * 0.3, rot: 0 }, frames: null, keys: [], info: { ...(KNOWN.find(([r]) => r.test(f.name || ''))?.[1] || PLAIN) } };
        $('clipMine').checked = false; stage('place'); if (!dlg.open) dlg.showModal(); await show(0);
      } catch (e) { fail(e.message === 'short' ? '2초보다 긴 영상으로 골라 주세요.' : '이 영상은 열 수 없어요. MP4나 WebM 영상으로 다시 골라 주세요.'); }
      finally { $('addClip').disabled = false; $('clipState').textContent = last ? '다른 영상으로 바꿀 수 있어요.' : ''; }
    };

    // 단계: place(자리 잡기) → work(따라가는 중) → check(확인)
    function stage(s) {
      d.stage = s; for (const el of dlg.querySelectorAll('[data-in]')) el.hidden = !el.dataset.in.split(' ').includes(s) || (el.id === 'clipBack' && !!d.preset);
      if (s === 'place') { $('clipStart').max = Math.max(0, d.v.duration - MIN); $('clipStart').value = d.start; say('시작할 장면을 고르고, 얼굴을 끌어 머리 위에 올려 주세요.'); }
      knobs(); ready();
    }
    const ready = () => { $('clipGo').disabled = !$('clipMine').checked; };
    $('clipMine').onchange = ready;
    window.Clip._test.now = () => cur();
    const cur = () => d.stage === 'check' ? { ...d.path[d.i], rot: d.rots[d.i] } : d.face;
    function knobs() { const f = cur(); $('clipSize').value = zOf(f.s / Math.min(d.w, d.h)); $('clipRot').value = f.rot * 180 / Math.PI; }
    function draw() {
      const cv = d.stage === 'check' ? d.small[d.i] : d.now, f = cur(), k = view.width / d.w, c = view.getContext('2d');
      c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingQuality = 'high'; c.drawImage(cv, 0, 0, view.width, view.height);
      if (d.info.blend) window.Blend.blend(c, getFace(), cv, { ...f, w: d.w, h: d.h }, { x: f.x * k, y: f.y * k, s: f.s * k }, 0, d.info.blend); else sticker(c, getFace(), f.x * k, f.y * k, f.s * k, f.rot, 0);
    }
    // 막대를 빨리 움직여도 마지막 장면만 보여 줘요
    let want = null, busy = false;
    async function show(t) {
      want = t; if (busy) return; busy = true; const x = d;
      if (view.width !== 640 || view.height !== Math.round(640 * x.h / x.w)) { view.width = 640; view.height = Math.round(640 * x.h / x.w); }
      try { while (want !== null && d === x) { const go = want; want = null; await seek(x.v, go); if (d === x && x.stage === 'place') { x.now.getContext('2d', { willReadFrequently: true }).drawImage(x.v, 0, 0, x.w, x.h); draw(); } } }
      catch { say('이 장면을 못 읽었어요. 시작 위치를 조금 옮겨 보세요.'); } finally { busy = false; }
    }
    $('clipStart').oninput = e => { d.start = +e.target.value; show(d.start); };

    // 손으로 옮기면 그 순간이 고정점이 돼요
    function nudge(ch) {
      const f = { ...cur(), ...ch }; f.x = clamp(f.x, 0, d.w); f.y = clamp(f.y, 0, d.h); f.s = clamp(f.s, 0.05 * Math.min(d.w, d.h), 1.2 * Math.min(d.w, d.h)); f.rot = clamp(f.rot, -0.785, 0.785);
      if (d.stage === 'check') { if (!d.dirty) d.was = { ...d.path[d.i], rot: d.rots[d.i] }; d.path[d.i] = { x: f.x, y: f.y, s: f.s, q: 1 }; d.rots[d.i] = f.rot; d.dirty = true; } else d.face = { x: f.x, y: f.y, s: f.s, rot: f.rot };
      draw();
    }
    function settle() {
      if (d?.stage !== 'check' || !d.dirty) return; d.dirty = false;
      const i = d.i, p = d.path[i], key = { i, x: p.x, y: p.y, s: p.s, rot: d.rots[i] }; d.keys = d.keys.filter(k => k.i !== i).concat(key).sort((a, b) => a.i - b.i);
      const at = d.keys.indexOf(key); if (d.preset) { bend(at, d.was); tell('고쳤어요. '); return draw(); }
      if (at > 0) between(d.gray, d.path, d.keys[at - 1], key); between(d.gray, d.path, key, d.keys[at + 1]); turnAll(); tell('고쳤어요. '); draw();
    }
    // 목록의 영상은 길이 미리 정해져 있어서, 고친 만큼만 옆 고정점까지 서서히 옮겨요. 고정점이 하나면 전체가 함께 움직여요
    function bend(at, was) {
      const k = d.keys[at], a = d.keys[at - 1], b = d.keys[at + 1], dx = k.x - was.x, dy = k.y - was.y, ds = Math.log(k.s / was.s), dr = k.rot - was.rot;
      d.path.forEach((p, j) => {
        if (j === k.i) return; const e = j < k.i ? a : b, m = e ? ease((j - e.i) / (k.i - e.i)) : 1; if (!m) return;
        d.path[j] = { ...p, x: clamp(p.x + dx * m, 0, d.w), y: clamp(p.y + dy * m, 0, d.h), s: p.s * Math.exp(ds * m) }; d.rots[j] += dr * m;
      });
    }
    function turnAll() { d.rots = d.path.map((_, i) => { const n = d.keys.findIndex(k => k.i > i), b = d.keys[n < 0 ? d.keys.length - 1 : n], a = d.keys[n < 0 ? d.keys.length - 1 : Math.max(0, n - 1)]; return b === a ? a.rot : a.rot + (b.rot - a.rot) * clamp((i - a.i) / (b.i - a.i)); }); }
    const pts = new Map(), mid = l => [l.reduce((s, p) => s + p[0], 0) / l.length, l.reduce((s, p) => s + p[1], 0) / l.length];
    view.onpointerdown = e => { if (d.stage === 'work') return; view.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); };
    view.onpointermove = e => {
      if (!pts.has(e.pointerId) || d.stage === 'work') return; const r = view.getBoundingClientRect(), k = d.w / view.width * Math.max(view.width / r.width, view.height / r.height), old = [...pts.values()];
      pts.set(e.pointerId, [e.clientX, e.clientY]); const now = [...pts.values()], a = mid(old), b = mid(now), f = cur(), ch = { x: f.x + (b[0] - a[0]) * k, y: f.y + (b[1] - a[1]) * k };
      if (old.length === 2) { const v = l => [l[1][0] - l[0][0], l[1][1] - l[0][1]], p = v(old), q = v(now), lp = Math.hypot(...p), lq = Math.hypot(...q); if (lp > 8 && lq > 8) { ch.s = f.s * lq / lp; const t = Math.atan2(q[1], q[0]) - Math.atan2(p[1], p[0]); ch.rot = f.rot + Math.atan2(Math.sin(t), Math.cos(t)); } }
      nudge(ch); knobs();
    };
    view.onpointerup = view.onpointercancel = e => { if (pts.delete(e.pointerId) && !pts.size) settle(); };
    $('clipSize').oninput = e => nudge({ s: sizeOf(+e.target.value) * Math.min(d.w, d.h) });
    $('clipRot').oninput = e => nudge({ rot: e.target.value * Math.PI / 180 });
    $('clipSize').onchange = $('clipRot').onchange = settle;

    // ── 장면 뽑기. 저장용은 JPEG로 접어 두고, 미리 보기용만 펼쳐 둬요 (휴대폰 메모리 때문)
    async function pull(x, live, bar) {
      const v = x.v, k = Math.min(1, SHORT / Math.min(v.videoWidth, v.videoHeight), 1920 / Math.max(v.videoWidth, v.videoHeight)), big = canvas(Math.round(v.videoWidth * k), Math.round(v.videoHeight * k)), bc = big.getContext('2d', { alpha: false });
      const dur = Math.floor(Math.min(MAX, v.duration - x.start) * 10 + 0.01) / 10;
      // 이 휴대폰이 장면을 넘기는 속도에 맞춰 초당 장면 수를 정해요
      const t0 = performance.now(); for (let i = 1; i <= 4; i++) await seek(v, x.start + i * 0.07); const ms = (performance.now() - t0) / 4;
      const fps = ms < 50 ? 30 : ms < 170 ? 15 : 10, n = Math.round(dur * fps), jpg = [], small = [], gr = [];
      for (let i = 0; i < n; i++) {
        if (!live()) return null; await seek(v, x.start + (i + 0.5) / fps); if (!live()) return null;
        bc.drawImage(v, 0, 0, big.width, big.height); const s = canvas(x.w, x.h), sc = s.getContext('2d', { willReadFrequently: !x.preset }); sc.imageSmoothingQuality = 'high'; sc.drawImage(big, 0, 0, x.w, x.h); small.push(s); if (!x.preset) gr.push(gray(s));
        const b = await new Promise(r => big.toBlob(r, 'image/jpeg', 0.9)); if (!b) throw new Error('memory'); jpg.push(b); bar((i + 1) / n);
      }
      return live() ? { fps, dur, n, jpg, small, gray: gr } : null;
    }

    // ── 목록에서 고르기. 얼굴이 따라갈 길이 이미 들어 있어서 누르면 바로 장면이 돼요. 다른 걸 누르면 null
    const packs = new Map();
    function pack(id) {
      if (!packs.has(id)) packs.set(id, new Promise((ok, no) => {
        const s = document.createElement('script'), got = () => {
          const p = window.CLIP_PACKS?.[id]; if (!p) return no(new Error('load')); delete window.CLIP_PACKS[id];
          const b = atob(p.video), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); ok({ blob: new Blob([u], { type: 'video/mp4' }), path: p.path, fps: p.fps });
        };
        if (window.CLIP_PACKS?.[id]) return got(); // 한 파일로 묶은 판에는 이미 들어 있어요
        s.src = `clips/${id}.js`; s.onerror = () => no(new Error('load')); s.onload = got; document.head.append(s);
      }).catch(e => { packs.delete(id); throw e; }));
      return packs.get(id);
    }
    async function pick(g, bar) {
      const me = ++turn, live = () => me === turn; let x;
      try {
        const p = await pack(g.id); if (!live()) return null; bar(0.05);
        const { v, url } = await openVideo(p.blob), { w, h } = small(v), m = Math.min(w, h); x = { v, url, w, h, start: 0, preset: true, info: { ...g, key: 'clip:' + g.id } };
        const got = live() && await pull(x, live, q => bar(0.05 + q * 0.95)); if (!got) return null;
        const N = p.path.length / 4, at = i => Math.min(N - 1, Math.floor((i + 0.5) / got.fps * p.fps)) * 4; // 길은 만분율로 적혀 있어요: x, y, 크기(짧은 변 기준), 기울기
        Object.assign(x, got, { keys: [], i: 0, stage: 'check', split: g.split, path: got.small.map((_, i) => ({ x: p.path[at(i)] / 1e4 * w, y: p.path[at(i) + 1] / 1e4 * h, s: p.path[at(i) + 2] / 1e4 * m, q: 1 })), rots: got.small.map((_, i) => p.path[at(i) + 3] / 1e4) });
        const old = last; last = d = x; if (old) shut(old); put(x); return x;
      } catch (e) { if (live()) throw e; return null; } finally { shut(x); }
    }

    $('clipGo').onclick = async () => {
      if (!$('clipMine').checked) return; const x = d, me = ++turn, bar = $('clipDone'), live = () => me === turn && d === x;
      stage('work'); say('영상을 읽으면서 얼굴이 따라갈 길을 찾고 있어요.'); bar.style.width = '0';
      try {
        while (busy) await new Promise(r => setTimeout(r, 20));
        const got = await pull(x, live, p => { bar.style.width = p * 100 + '%'; }); if (!got) return; const { fps, dur, n, gray: gr } = got;
        const f = x.face, key = { i: 0, x: f.x, y: f.y, s: f.s, rot: f.rot }; Object.assign(x, got, { path: new Array(n), keys: [key], i: 0, split: Math.round(dur * 0.55 * 10) / 10 });
        between(gr, x.path, key); turnAll(); $('clipTime').max = n - 1; $('clipTime').value = 0; stage('check'); tell(''); draw(); splitLabel();
      } catch (e) { if (!live()) return; console.warn(e); stage('place'); say('영상을 읽다가 멈췄어요. 다른 앱을 닫고 다시 눌러 주세요.'); show(x.start); }
    };
    const sec = s => (Math.round(s * 10) / 10).toFixed(1) + '초';
    function tell(head) { const at = d.path.findIndex(p => p.q < LOST); say(head + (at < 0 ? '아래 막대로 끝까지 넘겨 보고, 벗어난 순간이 있으면 얼굴을 끌어 옮겨 주세요.' : `${sec(at / d.fps)}쯤에서 놓쳤어요. 그 순간으로 넘겨 얼굴을 끌어 옮겨 주세요.`)); }
    const splitLabel = () => { $('clipTurnNote').textContent = `지금은 ${sec(d.split)}에 자막이 바뀌어요.`; };
    $('clipTime').oninput = e => { settle(); d.i = +e.target.value; knobs(); draw(); };
    $('clipTurn').onclick = () => { d.split = clamp(Math.round(d.i / d.fps * 10) / 10, 0.8, d.dur - 0.8); splitLabel(); };
    $('clipBack').onclick = () => { stage('place'); show(d.start); };
    $('clipClose').onclick = () => dlg.close();
    dlg.addEventListener('close', () => { turn++; pts.clear(); if (d && d !== last) { free(d); d = last; if (d) d.stage = 'check'; } resume(); });
    $('fixClip').onclick = () => { if (!last) return; turn++; d = last; stage('check'); view.width = 640; view.height = Math.round(640 * d.h / d.w); $('clipTime').max = d.small.length - 1; $('clipTime').value = d.i; tell(''); splitLabel(); quiet(); dlg.showModal(); draw(); };

    $('clipUse').onclick = () => { settle(); if (last && last !== d) free(last); last = d; dlg.close(); put(d); };
    function put(x) { $('addClip').textContent = window.GALLERY?.length ? '다른 내 영상 넣기' : '다른 영상 넣기'; $('fixClip').hidden = false; $('clipState').textContent = '영상이 들어갔어요. 미리 보기는 조금 흐리고, 만든 영상은 더 또렷해요.'; use(scene(x)); }
    return { pick, stop() { turn++; } };
  }

  // ── 고른 영상을 다른 장면과 똑같이 쓸 수 있는 장면으로 만들어요
  function scene(d) {
    const { small, jpg, fps, dur, split, w, h, info } = d, n = small.length, cover = Math.max(W / w, H / h) * 1.03;
    let part = 0; const cut = d.path.map((p, i) => i && Math.hypot(p.x - d.path[i - 1].x, p.y - d.path[i - 1].y) > p.s * 0.7 ? ++part : part); // 장면이 확 바뀐 곳은 섞지 않아요
    const col = (k, r) => blur(d.path.map(p => p[k]), r, cut), X = col('x', 1), Y = col('y', 1), S = col('s', 2), slow = Math.round(fps * 0.6), CX = blur(X, slow, cut), CY = blur(Y, slow, cut), rots = d.rots.slice();
    const at = t => clamp(Math.floor(t * fps + 1e-6), 0, n - 1); let hi = null;
    const place = (t, i) => { // 화면은 얼굴을 천천히 따라가고, 반전에서 얼굴 쪽으로 다가가요
      const k = t - split, z = cover * (k > 0 ? 1 + (info.zoom ?? 0.2) * back(k / 0.3) + 0.012 * k : 1), [sx, sy] = k > 0 && k < 0.35 ? shake(t, 12 * (1 - k / 0.35)) : [0, 0];
      return { z, x: clamp(W / 2 - CX[i] * z + sx, W - w * z, 0), y: clamp(H * 0.56 - CY[i] * z + sy, H - h * z, 0) };
    };
    let top = 0; for (let i = 0; i < n; i++) { const p = place(i / fps, i); if (p.y + (Y[i] - S[i] * 0.8) * p.z < 330) top++; }
    return {
      id: 'clip', key: info.key, name: info.name, dur, split, thumb: Math.min(dur - 0.1, split + 0.6), bpm: info.bpm, tune: info.tune, a: info.a, b: info.b, capY: info.capY ?? (top > n * 0.3 ? 1130 : 236), // 얼굴이 위쪽이면 자막은 아래로
      draw(c, t, face, open) {
        const i = at(t), p = place(t, i); c.imageSmoothingQuality = 'high'; c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.drawImage(hi?.i === i ? hi.bmp : small[i], p.x, p.y, w * p.z, h * p.z);
        if (info.blend) window.Blend.blend(c, face, small[i], { x: X[i], y: Y[i], s: S[i], rot: rots[i], w, h }, { x: p.x + X[i] * p.z, y: p.y + Y[i] * p.z, s: S[i] * p.z }, open, info.blend);
        else sticker(c, face, p.x + X[i] * p.z, p.y + Y[i] * p.z, S[i] * p.z, rots[i] + Math.sin(t * 5) * 0.03, open);
      },
      // 저장할 때만 또렷한 장면을 하나씩 펼쳐요
      async ready(t) { const i = at(t); if (hi?.i === i) return; const bmp = await createImageBitmap(jpg[i]); hi?.bmp.close(); hi = { i, bmp }; },
      done() { hi?.bmp.close(); hi = null; },
    };
  }

  // 목록 카드: 영상의 한 장면 위에 지금 얼굴을 붙여 보여 줘요
  function poster(cv, img, g, face) { const c = cv.getContext('2d'), [x, y, s, rot] = g.at; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(img, 0, 0, cv.width, cv.height); const W = cv.width, H = cv.height, p = { x: x * W, y: y * H, s: s * W, rot, w: W, h: H }; if (g.blend) window.Blend.blend(c, face, img, p, p, 0, g.blend); else sticker(c, face, p.x, p.y, p.s, rot, 0); }

  window.Clip = { setup, poster, _test: { gray, between, before: (frames, path, key) => follow(frames, path, key, 0) } };
}
