{
  const $ = id => document.getElementById(id);
  const { list: SCENES, render, babble, freshCount: FRESH } = window.Scenes;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const st = { scene: 0, texts: {}, t: SCENES[0].thumb, playing: !calm, sound: false, busy: false };
  let src, params, face, blobUrl, made, downloads, ctl;
  const scene = () => SCENES[st.scene];
  const key = () => scene().key || scene().id, texts = () => ({ a: st.texts[key()]?.a ?? scene().a, b: st.texts[key()]?.b ?? scene().b });

  // ── 얼굴
  const sampleCv = document.createElement('canvas'); sampleCv.width = 600; sampleCv.height = 800;
  drawSampleFace(sampleCv.getContext('2d'));
  src = sampleCv; params = { ...SAMPLE_FACE };
  function recut() { face = Face.cutFace(src, params, $('toon').checked); thumbs(); paint(); stale(); }

  // ── 장면 고르기
  const card = (s, i) => `<button type="button" data-i="${i}" aria-pressed="false"><canvas width="236" height="420" aria-hidden="true"></canvas>${s.name}</button>`, all = SCENES.map(card);
  $('fresh').innerHTML = all.slice(0, FRESH).join(''); $('scenes').innerHTML = all.slice(FRESH).join('');
  let cards = [...$('fresh').children, ...$('scenes').children], day = d => `${+d.slice(5, 7)}월 ${+d.slice(8)}일`;
  $('hotNote').textContent = `${day(SCENES.slice(0, FRESH).map(s => s.found).sort().pop())}까지 찾은 밈이에요. 형식만 가져와 새로 그렸어요.`;
  function thumbs() { cards.forEach((b, i) => { const s = SCENES[i]; render(b.firstChild.getContext('2d'), 236, s, s.thumb, face, { a: '', b: '' }); }); posters(); }
  function choose(i) {
    st.scene = i; st.t = st.playing ? 0 : SCENES[i].thumb; cards.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    $('seen').textContent = scene().seen ? `${scene().name}: ${scene().seen}` : ''; $('seen').hidden = !scene().seen;
    const x = texts(); $('capA').value = x.a; $('capB').value = x.b; cue(); restartSound(); paint(); stale();
  }
  $('fresh').onclick = $('scenes').onclick = $('clips').onclick = e => { const b = e.target.closest('button'); if (b) { calloff(); choose(+b.dataset.i); } };

  // ── 자막
  let typing;
  for (const [id, k] of [['capA', 'a'], ['capB', 'b']]) $(id).oninput = e => {
    (st.texts[key()] ||= { ...texts() })[k] = e.target.value; cue(); stale(); fonts();
    if (!st.playing) { st.t = k === 'a' ? scene().split * 0.6 : scene().split + 1; paint(); }
    clearTimeout(typing); typing = setTimeout(restartSound, 500);
  };
  $('reset').onclick = () => { delete st.texts[key()]; choose(st.scene); };

  // ── 미리 보기
  const view = $('view').getContext('2d', { alpha: false });
  let cues, last = 0;
  function cue() { cues = babble(scene(), texts()); }
  function paint() { if (!face) return; render(view, 540, scene(), st.t, face, texts(), cues); $('pos').style.width = st.t / scene().dur * 100 + '%'; }
  function loop(now) {
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (st.playing && !st.busy && !document.hidden && !$('adjust').open && !$('clip').open) {
      st.t = audio.ctx && audio.node ? (audio.ctx.currentTime - audio.t0) % scene().dur : (st.t + dt) % scene().dur;
      if (st.t < 0) st.t = 0; paint();
    }
    requestAnimationFrame(loop);
  }
  $('play').onclick = () => { st.playing = !st.playing; playLabel(); st.playing ? restartSound() : quiet(); };
  const playLabel = () => { $('play').textContent = st.playing ? '멈추기' : '재생'; };

  // ── 소리
  const audio = { ctx: null, node: null, t0: 0 };
  function quiet() { try { audio.node?.stop(); } catch { /* 이미 멈춤 */ } audio.node = null; }
  function restartSound() {
    quiet(); if (!st.sound || !st.playing || st.busy) return;
    const pcm = Sound.synth(scene(), texts(), Exporter.SR), b = audio.ctx.createBuffer(1, pcm.length, Exporter.SR); b.copyToChannel(pcm, 0);
    const n = audio.ctx.createBufferSource(); n.buffer = b; n.loop = true; n.loopEnd = scene().dur; n.connect(audio.ctx.destination);
    audio.t0 = audio.ctx.currentTime + 0.05; n.start(audio.t0); audio.node = n;
  }
  $('sound').onclick = async () => {
    try { audio.ctx ||= new (window.AudioContext || window.webkitAudioContext)(); await audio.ctx.resume(); st.sound = !st.sound; } catch { st.sound = false; }
    $('sound').textContent = st.sound ? '소리 끄기' : '소리 켜기'; $('sound').setAttribute('aria-pressed', st.sound);
    if (st.sound && !st.playing) { st.playing = true; playLabel(); } restartSound();
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden) quiet(); else restartSound(); });

  // ── 사진 고르고 맞추기
  const ph = $('photo'), pc = ph.getContext('2d'), PW = 640, PH = 760, FACE_W = 360; // 달걀 틀의 가로 크기
  let hasPhoto = false, photo, adj, found = null, base = 1, turn = 0;
  $('pick').onclick = $('pick2').onclick = () => $('file').click();
  $('file').onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return; fail('');
    const url = URL.createObjectURL(f);
    try {
      const img = new Image(); await new Promise((ok, no) => { img.onload = ok; img.onerror = no; img.src = url; });
      const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight)), cv = document.createElement('canvas');
      cv.width = Math.max(1, Math.round(img.naturalWidth * k)); cv.height = Math.max(1, Math.round(img.naturalHeight * k));
      const c = cv.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(img, 0, 0, cv.width, cv.height);
      photo = cv; found = null; $('mine').checked = false; $('use').disabled = true;
      adj = guess(cv); open(); auto();
    } catch { fail('이 사진은 열 수 없어요. JPG나 PNG 사진으로 다시 골라 주세요.'); }
    finally { URL.revokeObjectURL(url); }
  };
  const guess = cv => ({ cx: cv.width / 2, cy: cv.height * 0.45, w: Math.min(cv.width, cv.height) * 0.45, rot: 0, mouth: 0.8 });
  function open() { base = Math.min(photo.width, photo.height); quiet(); if (!$('adjust').open) $('adjust').showModal(); sync(); }
  // 크기 막대: 얼굴 가로가 사진의 4%~130%
  const zoomOf = w => Math.log(1.3 * base / w) / Math.log(1.3 / 0.04), wOf = z => 1.3 * base / Math.pow(1.3 / 0.04, z);
  function sync() { $('zoom').value = zoomOf(adj.w); $('rot').value = adj.rot * 180 / Math.PI; $('mouth').value = adj.mouth; drawPhoto(); }
  function drawPhoto() {
    const k = FACE_W / adj.w; pc.setTransform(1, 0, 0, 1, 0, 0); pc.fillStyle = '#1c1630'; pc.fillRect(0, 0, PW, PH);
    pc.save(); pc.translate(PW / 2, PH / 2); pc.scale(k, k); pc.rotate(-adj.rot); pc.translate(-adj.cx, -adj.cy); pc.drawImage(photo, 0, 0); pc.restore();
    pc.save(); pc.beginPath(); pc.rect(0, 0, PW, PH); pc.translate(PW / 2, PH / 2); pc.scale(FACE_W, FACE_W); Face.egg(pc); pc.restore(); pc.fillStyle = 'rgba(28,22,48,.62)'; pc.fill('evenodd');
    pc.save(); pc.translate(PW / 2, PH / 2); pc.scale(FACE_W, FACE_W); pc.beginPath(); Face.egg(pc); pc.restore(); pc.lineWidth = 6; pc.strokeStyle = '#ffe14d'; pc.stroke();
    const my = PH / 2 + (adj.mouth - 0.5) * 1.3 * FACE_W; pc.beginPath(); pc.moveTo(PW / 2 - 92, my); pc.lineTo(PW / 2 + 92, my); pc.setLineDash([14, 10]); pc.lineWidth = 5; pc.strokeStyle = '#ff3d68'; pc.stroke(); pc.setLineDash([]);
    pc.font = '700 24px "Gothic A1", sans-serif'; pc.textAlign = 'left'; pc.textBaseline = 'middle'; pc.fillStyle = '#fff'; pc.fillText('입', PW / 2 + 104, my);
  }
  async function auto() {
    const mineTurn = ++turn, p = photo; $('auto').disabled = true; $('adjNote').textContent = '얼굴을 찾는 중이에요. 처음에는 조금 걸려요.';
    let msg;
    try {
      found = found || await Face.findFace(p); if (mineTurn !== turn) return;
      if (found) { adj = { ...found.face }; sync(); msg = found.count > 1 ? '얼굴이 여러 개라 가장 큰 얼굴에 맞췄어요. 내 얼굴이 아니면 끌어서 옮겨 주세요.' : '자동으로 맞췄어요. 어긋나면 끌거나 두 손가락으로 고쳐 주세요.'; }
      else msg = '얼굴을 못 찾았어요. 노란 틀에 얼굴이 꽉 차게 끌어서 맞춰 주세요.';
    } catch (e) { console.warn(e); msg = '자동 맞춤을 쓸 수 없어요. 노란 틀에 얼굴이 꽉 차게 끌어서 맞춰 주세요.'; }
    if (mineTurn === turn) { $('adjNote').textContent = msg; $('auto').disabled = false; }
  }
  $('auto').onclick = auto;
  const handled = () => { if ($('auto').disabled) { turn++; $('auto').disabled = false; $('adjNote').textContent = '노란 틀에 얼굴이 꽉 차게 맞춰 주세요.'; } };
  $('zoom').oninput = e => { handled(); adj.w = wOf(+e.target.value); drawPhoto(); };
  $('rot').oninput = e => { handled(); adj.rot = e.target.value * Math.PI / 180; drawPhoto(); };
  $('mouth').oninput = e => { handled(); adj.mouth = +e.target.value; drawPhoto(); };
  // 한 손가락으로 끌기, 두 손가락으로 크기와 기울기
  const pts = new Map();
  ph.onpointerdown = e => { ph.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); };
  ph.onpointermove = e => {
    const old = pts.get(e.pointerId); if (!old) return; handled();
    const r = ph.getBoundingClientRect(), css = Math.max(PW / r.width, PH / r.height), before = [...pts.values()];
    pts.set(e.pointerId, [e.clientX, e.clientY]); const after = [...pts.values()], mid = l => [l.reduce((s, p) => s + p[0], 0) / l.length, l.reduce((s, p) => s + p[1], 0) / l.length];
    const a = mid(before), b = mid(after), k = adj.w / FACE_W * css, dx = (b[0] - a[0]) * k, dy = (b[1] - a[1]) * k, C = Math.cos(adj.rot), S = Math.sin(adj.rot);
    adj.cx -= dx * C - dy * S; adj.cy -= dx * S + dy * C;
    if (before.length === 2) {
      const v = l => [l[1][0] - l[0][0], l[1][1] - l[0][1]], p = v(before), q = v(after), lp = Math.hypot(...p), lq = Math.hypot(...q);
      if (lp > 8 && lq > 8) { adj.w = Math.max(wOf(1), Math.min(wOf(0), adj.w * lp / lq)); let d = Math.atan2(q[1], q[0]) - Math.atan2(p[1], p[0]); d = Math.atan2(Math.sin(d), Math.cos(d)); adj.rot = Math.max(-0.785, Math.min(0.785, adj.rot - d)); }
    }
    adj.cx = Math.max(0, Math.min(photo.width, adj.cx)); adj.cy = Math.max(0, Math.min(photo.height, adj.cy)); sync();
  };
  ph.onpointerup = ph.onpointercancel = e => pts.delete(e.pointerId);
  $('mine').onchange = e => { $('use').disabled = !e.target.checked; };
  $('use').onclick = () => {
    if (!$('mine').checked) return;
    hasPhoto = true; src = photo; params = { ...adj }; $('faceNote').textContent = '내 얼굴이 들어갔어요. 다른 영상을 누르면 그 영상으로 바로 만들어요.';
    $('pick').textContent = '다른 사진 넣기'; $('again').hidden = false; $('adjust').close(); recut(); guide(); autoMake();
  };
  $('again').onclick = () => { photo = src; adj = { ...params }; found = null; $('mine').checked = true; $('use').disabled = false; $('adjNote').textContent = '끌거나 두 손가락으로 고쳐 주세요.'; open(); };
  $('close').onclick = () => $('adjust').close();
  $('adjust').addEventListener('close', () => { turn++; $('auto').disabled = false; pts.clear(); restartSound(); });
  $('toon').onchange = recut;

  // ── 영상 만들기
  function fail(m) { $('error').textContent = m; $('error').hidden = !m; }
  function stale() { if (!made) return; made = null; $('result').hidden = true; $('video').removeAttribute('src'); $('video').load(); URL.revokeObjectURL(blobUrl); }
  $('withSound').onchange = stale;
  // 자막 글꼴이 다 내려온 뒤에 그려야 영상 글씨가 바뀌지 않아요
  const fonts = () => document.fonts?.load(`60px "Black Han Sans"`, texts().a + texts().b + SCENES.map(s => s.a + s.b + s.name).join('') + '월토일통장월급호집치킨도착헉초개원,0123456789:Zz?').then(() => { if (!st.playing) paint(); }).catch(() => {});
  function lock(on) { st.busy = on; $('make').hidden = on; $('work').hidden = !on; for (const e of document.querySelectorAll('#gallery button,#pick2,#fixClip,.side button,.side textarea,.side input,.bar button')) if (e.id !== 'cancel') e.disabled = on; }
  $('make').onclick = async () => {
    if (st.busy) return;
    fail(''); stale(); quiet(); lock(true); ctl = new AbortController(); $('done').style.width = '0'; $('workNote').textContent = '준비하는 중'; $('work').scrollIntoView?.({ behavior: calm ? 'auto' : 'smooth', block: 'center' });
    let wake; try { wake = await navigator.wakeLock?.request('screen'); } catch { /* 없어도 괜찮아요 */ }
    try {
      await Promise.race([fonts(), new Promise(r => setTimeout(r, 6000))]);
      const s = scene(), x = texts(), pcm = $('withSound').checked ? Sound.synth(s, x, Exporter.SR) : null;
      const out = await Exporter.makeVideo({ scene: s, texts: x, face, pcm, signal: ctl.signal, onProgress: p => { $('done').style.width = p * 100 + '%'; $('workNote').textContent = `만드는 중 ${Math.round(p * 100)}%`; } });
      made = { ...out, name: `밈쇼츠-${s.name.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '')}.${out.ext}` };
      blobUrl = URL.createObjectURL(out.blob); $('video').src = blobUrl; $('result').hidden = false; $('saveNote').textContent = '';
      $('info').textContent = `${s.dur}초, ${out.width}×${out.height}, ${(out.blob.size / 1048576).toFixed(1)}MB${out.sound ? '' : ', 소리 없음'}` + (out.ext === 'webm' ? '. 이 브라우저는 MP4를 못 만들어서 WebM으로 만들었어요. 쇼츠에 올리려면 Chrome에서 만들어 주세요.' : '');
      $('result').scrollIntoView?.({ behavior: calm ? 'auto' : 'smooth', block: 'nearest' });
    } catch (e) {
      if (e.name !== 'AbortError') { console.warn(e); fail(e.message === 'unsupported' ? '이 브라우저에서는 영상을 만들 수 없어요. 최신 Chrome에서 열어 주세요.' : '영상을 만들다가 멈췄어요. 다른 앱을 닫고 다시 눌러 주세요.'); }
    } finally { wake?.release?.().catch(() => {}); lock(false); restartSound(); }
  };
  $('video').onerror = () => { if (made) $('saveNote').textContent = '여기서는 영상이 재생되지 않아요. 저장한 뒤 갤러리에서 확인해 주세요.'; };
  $('video').onplay = () => { if (st.sound) $('sound').click(); };
  $('cancel').onclick = () => ctl?.abort();
  $('save').onclick = async () => {
    if (!made) return; const say = m => { $('saveNote').textContent = m; };
    if (!downloads) return say('저장 기능을 불러오지 못했어요. 파일을 닫고 다시 열어 주세요.');
    $('save').disabled = true; say('');
    try { await downloads.save({ filename: made.name, data: made.blob }); say('내려받기를 시작했어요. 다운로드 폴더에서 확인해 주세요.'); }
    catch (e) {
      say({ declined: '저장을 취소했어요. 다시 누르면 저장할 수 있어요.', rate_limited: '잠시 뒤에 다시 눌러 주세요.', too_large: '파일이 너무 커서 저장하지 못했어요.', host_unavailable: '여기서는 저장할 수 없어요. 최신 Chrome에서 이 파일을 열어 주세요.' }[e?.code] || '저장하지 못했어요. 최신 Chrome에서 이 파일을 열고 다시 해 보세요.');
    } finally { $('save').disabled = false; }
  };
  window.claude?.use?.('downloads').then(d => { downloads = d; }).catch(() => {});

  // ── 실제 영상 밈. 목록에서 고른 영상이나 내 영상이 'clip' 장면 하나가 돼요
  const LIST = window.GALLERY || [], spot = () => { const i = SCENES.findIndex(s => s.id === 'clip'); return i < 0 ? SCENES.length : i; };
  const clips = Clip.setup({ getFace: () => face, quiet, resume: restartSound, fail, use(sc) {
    const i = spot(), old = cards[i], g = LIST.findIndex(g => 'clip:' + g.id === sc.key);
    if (!sc.key && SCENES[i]?.a !== sc.a) delete st.texts.clip; SCENES[i] = sc; // 같은 영상이면 고친 자막을 남겨요
    old?.setAttribute('aria-pressed', false); $('clips').innerHTML = g < 0 ? card(sc, i) : ''; $('clips').hidden = g >= 0; cards[i] = g < 0 ? $('clips').firstChild : $('gallery').children[g];
    thumbs(); choose(i); fonts();
  } });
  if (LIST.length) {
    $('gallery').innerHTML = LIST.map((g, i) => `<button type="button" data-g="${i}" aria-pressed="false"><canvas width="236" height="420" aria-hidden="true"></canvas><span>${g.name}</span></button>`).join('');
    $('picker').hidden = false; $('addClip').textContent = '내 영상 넣기'; $('addClip').classList.remove('main'); $('ideas').hidden = true;
    LIST.forEach(g => { g.img = new Image(); g.img.onload = () => { g.ok = true; posters(); }; g.img.src = g.poster; });
  }
  function posters() { LIST.forEach((g, i) => { const b = $('gallery').children[i]; if (g.ok && face && b && !cards.includes(b)) Clip.poster(b.firstChild, g.img, g, face); }); }
  let pickTurn = 0, picking = false;
  function calloff() { if (!picking) return; pickTurn++; picking = false; clips.stop(); $('make').disabled = false; $('clipState').textContent = ''; } // 가져오는 중에 다른 장면을 고르면 그만둬요
  // 영상과 내 사진이 모두 있으면 누를 것 없이 바로 만들어요
  function guide() { $('pick2').hidden = hasPhoto; }
  function autoMake() { if (hasPhoto && !picking && !st.busy && scene().id === 'clip') $('make').click(); }
  $('gallery').onclick = e => { const b = e.target.closest('button'); if (b) pickClip(b); };
  async function pickClip(b, first) {
    if (st.busy) return; if (cards.includes(b)) { calloff(); choose(cards.indexOf(b)); return autoMake(); } if (b.hasAttribute('aria-busy')) return;
    const g = LIST[+b.dataset.g], me = ++pickTurn, label = b.lastChild; picking = true; fail(''); $('make').disabled = true; b.setAttribute('aria-busy', true); $('clipState').textContent = `${g.name} 영상을 가져오는 중이에요.`;
    try {
      if (await clips.pick(g, p => { label.textContent = `가져오는 중 ${Math.round(p * 100)}%`; })) first || hasPhoto || $('view').scrollIntoView?.({ behavior: calm ? 'auto' : 'smooth', block: 'nearest' }); // 고른 결과가 바로 보이게
      else if (me === pickTurn) $('clipState').textContent = '';
    }
    catch (e) { console.warn(e); $('clipState').textContent = ''; fail('이 영상을 가져오지 못했어요. 인터넷을 확인하고 다시 눌러 주세요.'); }
    finally { label.textContent = g.name; b.removeAttribute('aria-busy'); if (me === pickTurn) { picking = false; $('make').disabled = false; if (scene().key === 'clip:' + g.id) autoMake(); } }
  }

  // ── 시작. 페이지가 새 버전으로 바뀌어도 자막과 장면은 남겨요 (사진은 남기지 않아요)
  function start(d) {
    const at = d ? (Number.isInteger(d.scene) ? d.scene + FRESH : SCENES.findIndex(s => s.id === d.scene)) : -1; // 옛 버전은 번호로 남겼어요
    if (d) st.texts = d.texts || {}; if (SCENES[at]) st.scene = at;
    face = Face.cutFace(src, params, true); thumbs(); choose(st.scene); playLabel(); if (calm) { st.t = scene().thumb; paint(); }
    Promise.resolve(fonts()).then(() => { thumbs(); paint(); }); requestAnimationFrame(t => { last = t; loop(t); });
  }
  const hot = window.claude?.hot; hot?.snapshot?.(() => ({ scene: scene().id, texts: st.texts }));
  hot?.ready ? hot.ready(start) : start(hot?.data);
  if (LIST.length && !hot?.data) pickClip($('gallery').firstChild, true); // 첫 영상을 미리 골라 둬서 사진만 넣어도 돼요
}
