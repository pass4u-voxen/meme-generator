// 영상 목록 만들기: tools/clips.json의 영상을 자르고, 얼굴이 따라갈 길을 미리 계산해 clips/*.js와 gallery.js로 저장해요.
// 쓰는 법: node tools/add-clip.js [영상 폴더=raw] [다시 만들 id ...]  (ffmpeg 필요)
// keys: [초, x, y, 얼굴 크기(짧은 변 기준), 기울기(도)]. x와 y는 0~1. 고정점 사이는 앱과 같은 추적기가 채워요.
const fs = require('fs'), path = require('path'), os = require('os'), vm = require('vm'), { execFile } = require('child_process');
const root = path.join(__dirname, '..'), raw = path.resolve(process.argv[2] || path.join(root, 'raw')), FPS = 30, SMALL = 480;
const run = args => new Promise((ok, no) => execFile('ffmpeg', ['-v', 'error', '-y', ...args], { encoding: 'buffer', maxBuffer: 1 << 28 }, (e, out, err) => e ? no(new Error(String(err) || e.message)) : ok(out)));

// 앱의 추적기를 그대로 불러와요
const win = {}, ctx = vm.createContext({ window: win, document: {}, console, Math, Float32Array, Uint8Array, Map, Set });
for (const f of ['face.js', 'scenes.js', 'clip.js']) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
const { between, before } = win.Clip._test;

async function build(g, tmp) {
  const src = path.join(raw, g.file); if (!fs.existsSync(src)) throw new Error(`${src} 없음. 받을 곳: ${g.source}`);
  const mp4 = path.join(tmp, g.id + '.mp4'), legs = g.legs || 1, chain = `${g.vf},setsar=1,fps=${FPS},format=yuv420p`, tags = c => Array.from({ length: legs }, (_, i) => `[${c}${i}]`).join(''); // legs: 갔다가 되돌아오는 횟수
  await run(['-threads', '2', '-ss', String(g.ss), '-t', String(g.dur), '-i', src, '-an', '-filter_complex', legs > 1 ? `${chain},split=${legs}${tags('s')};${Array.from({ length: legs }, (_, i) => `[s${i}]${i % 2 ? 'reverse' : 'null'}[t${i}]`).join(';')};${tags('t')}concat=n=${legs}` : chain, '-c:v', 'libx264', '-threads', '2', '-preset', 'medium', '-crf', '26', '-g', '15', '-movflags', '+faststart', mp4]);
  const [, W, H] = g.vf.match(/scale=(\d+):(\d+)/).map(Number), k = SMALL / Math.max(W, H), w = Math.round(W * k), h = Math.round(H * k), m = Math.min(w, h);
  const buf = await run(['-i', mp4, '-vf', `scale=${w}:${h}`, '-pix_fmt', 'gray', '-f', 'rawvideo', '-']);
  const n = Math.floor(buf.length / (w * h)), frames = Array.from({ length: n }, (_, i) => ({ g: new Uint8Array(buf.subarray(i * w * h, (i + 1) * w * h)), w, h }));
  const keys = g.keys.map(([t, x, y, s, r]) => ({ i: Math.min(n - 1, Math.round(t * FPS)), x: x * w, y: y * h, s: s * m, rot: r * Math.PI / 180 }));
  const line = new Array(n); keys.forEach((key, j) => between(frames, line, key, keys[j + 1])); if (keys[0].i > 0) before(frames, line, keys[0]);
  const turn = [], rot = i0 => { const i = turn[i0] ?? i0; const b = keys.findIndex(q => q.i > i); if (b < 0) return keys.at(-1).rot; if (!b) return keys[0].rot; const p = keys[b - 1], q = keys[b]; return p.rot + (q.rot - p.rot) * (i - p.i) / (q.i - p.i); };
  if (legs > 1) { const one = Math.round(n / legs); for (let i = one; i < n; i++) { const leg = Math.floor(i / one), k = i % one; const j = leg % 2 ? one - 1 - k : k; line[i] = line[Math.max(0, j)]; turn[i] = Math.max(0, j); } }
  const flat = line.flatMap((p, i) => [p.x / w, p.y / h, p.s / m, rot(i)].map(v => Math.round(v * 1e4)));
  if (flat.length !== n * 4 || flat.some(v => !Number.isFinite(v))) throw new Error('길 계산 실패');
  const video = fs.readFileSync(mp4);
  fs.writeFileSync(path.join(root, 'clips', g.id + '.js'), `(window.CLIP_PACKS??={})[${JSON.stringify(g.id)}]=${JSON.stringify({ fps: FPS, path: flat, video: video.toString('base64') })};\n`);
  // 카드 그림: 얼굴이 가운데 오게 세로로 잘라요
  const i = Math.min(n - 1, Math.round((g.split + 0.6) * FPS)), p = line[i], cw = Math.min(W, H * 9 / 16), cx = Math.max(0, Math.min(W - cw, p.x / k - cw / 2));
  const jpg = await run(['-ss', String(i / FPS), '-i', mp4, '-frames:v', '1', '-vf', `crop=${Math.floor(cw)}:${H}:${Math.floor(cx)}:0,scale=236:420`, '-q:v', '5', '-f', 'mjpeg', '-']);
  console.error(`${g.id}: ${n}장, ${(video.length / 1048576).toFixed(1)}MB, 놓친 장면 ${line.filter(q => q.q < 0.42).length}`);
  const { id, name, a, b, tune, bpm, split, zoom, capY, blend, source, license } = g;
  return { id, name, a, b, tune, bpm, split, zoom, capY, blend, source, license, at: [(p.x / k - cx) / cw, p.y / h, p.s / k / cw, rot(i)].map(v => +v.toFixed(4)), poster: 'data:image/jpeg;base64,' + jpg.toString('base64') };
}
const one = (args, id) => new Promise((ok, no) => execFile(process.execPath, [__filename, ...args, '--one', id], { maxBuffer: 1 << 26 }, (e, out, err) => { process.stderr.write(err); e ? no(new Error(id + ' 실패')) : ok(JSON.parse(out)); }));
(async () => {
  const list = JSON.parse(fs.readFileSync(path.join(__dirname, 'clips.json'), 'utf8')), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'clip-'));
  try {
    if (process.argv.includes('--one')) return process.stdout.write(JSON.stringify(await build(list.find(g => g.id === process.argv.at(-1)), tmp)));
    // 이름을 적으면 그 영상만 다시 만들고 나머지는 그대로 둬요. 영상마다 따로 돌려 네 개씩 함께 만들어요
    const ids = process.argv.slice(3), old = {}; if (fs.existsSync(path.join(root, 'gallery.js'))) { const w = {}; vm.runInNewContext(fs.readFileSync(path.join(root, 'gallery.js'), 'utf8'), { window: w }); for (const g of w.GALLERY) old[g.id] = g; }
    const todo = list.filter(g => !ids.length || ids.includes(g.id) || !old[g.id]).map(g => g.id); fs.mkdirSync(path.join(root, 'clips'), { recursive: true });
    await Promise.all([0, 1, 2, 3].map(async () => { while (todo.length) { const id = todo.shift(); old[id] = await one([raw], id); } }));
    fs.writeFileSync(path.join(root, 'gallery.js'), `// 한 번 눌러 고르는 실제 영상 목록. tools/add-clip.js가 만들어요. 직접 고치지 마세요.\nwindow.GALLERY = ${JSON.stringify(list.map(g => old[g.id]), null, 1)};\n`);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
})().catch(e => { console.error(e.message); process.exit(1); });
