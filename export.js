// 화면을 한 장씩 그려 MP4로 묶어요. 안 되는 브라우저에서는 실시간 녹화로 바꿔요
{
  const FPS = 30, SR = 48000;
  const loadMuxer = () => window.Mp4Muxer ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/mp4-muxer@5.2.2/build/mp4-muxer.js'; s.onload = ok; s.onerror = () => no(new Error('muxer')); document.head.append(s); });
  const tick = () => new Promise(r => setTimeout(r, 0));
  const stop = signal => { if (signal?.aborted) throw new DOMException('stopped', 'AbortError'); };

  async function pickVideo() {
    const out = [];
    for (const [w, h, codecs, bitrate] of [[1080, 1920, ['avc1.640028', 'avc1.4d0028', 'avc1.42e028'], 9e6], [720, 1280, ['avc1.64001f', 'avc1.4d001f', 'avc1.42e01f'], 5e6]])
      for (const codec of codecs) {
        const cfg = { codec, width: w, height: h, bitrate, framerate: FPS, avc: { format: 'avc' } };
        try { if ((await VideoEncoder.isConfigSupported(cfg)).supported) { out.push(cfg); break; } } catch { /* 다음 형식 */ }
      }
    return out;
  }
  async function pickAudio() {
    if (!('AudioEncoder' in window)) return null;
    for (const [codec, name] of [['mp4a.40.2', 'aac'], ['opus', 'opus']]) {
      const cfg = { codec, sampleRate: SR, numberOfChannels: 2, bitrate: 128000 };
      try { if ((await AudioEncoder.isConfigSupported(cfg)).supported) return { cfg, name }; } catch { /* 다음 형식 */ }
    }
    return null;
  }

  async function encode(job, cfg, audio) {
    const { scene, face, texts, pcm, onProgress, signal } = job, list = window.Scenes.babble(scene, texts);
    const cv = document.createElement('canvas'); cv.width = cfg.width; cv.height = cfg.height;
    const c = cv.getContext('2d', { alpha: false }), total = Math.round(scene.dur * FPS);
    const target = new Mp4Muxer.ArrayBufferTarget();
    const mux = new Mp4Muxer.Muxer({ target, fastStart: 'in-memory', firstTimestampBehavior: 'offset', video: { codec: 'avc', width: cfg.width, height: cfg.height, frameRate: FPS }, ...(audio && { audio: { codec: audio.name, sampleRate: SR, numberOfChannels: 2 } }) });
    let err, ve, ae;
    try {
      ve = new VideoEncoder({ output: (k, m) => mux.addVideoChunk(k, m), error: e => { err = e; } }); ve.configure(cfg);
      if (audio) {
        ae = new AudioEncoder({ output: (k, m) => mux.addAudioChunk(k, m), error: e => { err = e; } }); ae.configure(audio.cfg);
        for (let i = 0; i < pcm.length; i += 4800) {
          const n = Math.min(4800, pcm.length - i), d = new Float32Array(n * 2); d.set(pcm.subarray(i, i + n), 0); d.set(pcm.subarray(i, i + n), n);
          const a = new AudioData({ format: 'f32-planar', sampleRate: SR, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round(i / SR * 1e6), data: d }); ae.encode(a); a.close();
        }
      }
      for (let i = 0; i < total; i++) {
        stop(signal); if (err) throw err;
        await scene.ready?.(i / FPS); window.Scenes.render(c, cfg.width, scene, i / FPS, face, texts, list);
        const f = new VideoFrame(cv, { timestamp: Math.round(i * 1e6 / FPS), duration: Math.round(1e6 / FPS) });
        ve.encode(f, { keyFrame: i % 60 === 0 }); f.close();
        onProgress((i + 1) / total * 0.96);
        let wait = 0; do { await tick(); if (err) throw err; } while (ve.encodeQueueSize > 6 && ++wait < 4000);
      }
      await ve.flush(); if (ae) await ae.flush(); if (err) throw err;
      mux.finalize(); onProgress(1);
      return { blob: new Blob([target.buffer], { type: 'video/mp4' }), ext: 'mp4', width: cfg.width, height: cfg.height, sound: !!audio };
    } finally { for (const e of [ve, ae]) if (e && e.state !== 'closed') e.close(); }
  }

  async function record(job) {
    const { scene, face, texts, pcm, onProgress, signal } = job;
    const type = window.MediaRecorder && ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t));
    if (!type) throw new Error('unsupported');
    const cv = document.createElement('canvas'); cv.width = 720; cv.height = 1280; const c = cv.getContext('2d', { alpha: false });
    window.Scenes.render(c, 720, scene, 0, face, texts);
    const stream = cv.captureStream(FPS); let ac, src;
    if (pcm) { ac = new AudioContext(); await ac.resume(); const b = ac.createBuffer(1, pcm.length, SR); b.copyToChannel(pcm, 0); src = ac.createBufferSource(); src.buffer = b; const d = ac.createMediaStreamDestination(); src.connect(d); stream.addTrack(d.stream.getAudioTracks()[0]); }
    const rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 6e6 }), parts = []; rec.ondataavailable = e => e.data.size && parts.push(e.data);
    try {
      const done = new Promise((ok, no) => { rec.onstop = ok; rec.onerror = e => no(e.error || new Error('record')); }); done.catch(() => {});
      rec.start(500); src?.start(); const t0 = performance.now(), list = window.Scenes.babble(scene, texts);
      for (;;) { stop(signal); const t = (performance.now() - t0) / 1000; if (t >= scene.dur) break; await scene.ready?.(t); window.Scenes.render(c, 720, scene, t, face, texts, list); onProgress(t / scene.dur); await new Promise(r => requestAnimationFrame(r)); }
      rec.stop(); await done;
      return { blob: new Blob(parts, { type: type.split(';')[0] }), ext: type.includes('mp4') ? 'mp4' : 'webm', width: 720, height: 1280, sound: !!pcm };
    } finally { if (rec.state !== 'inactive') rec.stop(); stream.getTracks().forEach(t => t.stop()); ac?.close(); }
  }

  async function makeVideo(job) { try { return await tryAll(job); } finally { job.scene.done?.(); } }
  async function tryAll(job) {
    if ('VideoEncoder' in window && 'VideoFrame' in window) {
      let tries = [];
      try { await loadMuxer(); tries = await pickVideo(); } catch { /* 녹화로 */ }
      const audio = tries.length && job.pcm ? await pickAudio() : null;
      if (!job.pcm || audio) for (const cfg of tries) {
        try { return await encode(job, cfg, audio); } catch (e) { if (e.name === 'AbortError') throw e; console.warn('encode', cfg.codec, e); }
      }
    }
    return record(job);
  }
  window.Exporter = { makeVideo, SR, FPS };
}
