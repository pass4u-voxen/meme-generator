// 배경음과 옹알이 소리. 전부 계산으로 만든 소리라 저작권 걱정이 없어요
{
  const TAU = Math.PI * 2, hz = n => 440 * 2 ** ((n - 69) / 12);
  // 장면마다 앞부분과 뒷부분의 음 (미디 번호)
  const TUNES = {
    sad: [[[57, 60, 64, 60], [53, 57, 60, 57]], [[55, 58, 62, 58], [50, 53, 57, 53]]],
    party: [[[60], [60]], [[57, 64, 69, 64], [53, 60, 65, 60], [60, 67, 72, 67], [55, 62, 67, 71]]],
    rise: [[[60, 64, 67, 72], [62, 65, 69, 74], [64, 67, 71, 76]], [[60, 58, 56, 54], [53, 51, 49, 47]]],
    lazy: [[[60, 64, 67, 64], [65, 69, 72, 69]], [[57, 60, 64, 67], [53, 57, 60, 64]]],
    holy: [[[60, 60, 67, 67], [62, 62, 69, 69]], [[60, 67, 72, 76], [65, 69, 72, 77]]],
    mystery: [[[52, 55, 58, 55], [51, 54, 57, 54]], [[52, 58, 63, 58], [53, 59, 64, 59]]],
  };
  function synth(sc, texts, sr = 48000) {
    const N = Math.ceil(sc.dur * sr), out = new Float32Array(N);
    let seed = 7; const noise = () => { seed = (seed * 16807) % 2147483647; return seed / 1073741823.5 - 1; };
    // f(초) → 주파수, shape: 파형, 앞뒤를 부드럽게 해 '틱' 소리를 막아요
    const tone = (at, dur, f, vol, shape = 'tri', decay = 4) => {
      let ph = 0; const s = Math.floor(at * sr), n = Math.floor(dur * sr);
      for (let i = 0; i < n && s + i < N; i++) {
        const t = i / sr, k = i / n; ph += (typeof f === 'function' ? f(t) : f) / sr; const p = ph % 1;
        const w = shape === 'sin' ? Math.sin(TAU * p) : shape === 'sq' ? (Math.sin(TAU * p) + Math.sin(TAU * 3 * p) / 3 + Math.sin(TAU * 5 * p) / 5) * 0.8 : shape === 'noise' ? noise() : 4 * Math.abs(p - 0.5) - 1;
        out[s + i] += w * vol * Math.exp(-decay * k) * Math.min(1, t * 250) * Math.min(1, (n - i) / (sr * 0.008));
      }
    };
    const kick = at => tone(at, 0.2, t => 46 + 110 * Math.exp(-t * 32), 0.55, 'sin', 3);
    const snare = at => { tone(at, 0.13, 1, 0.17, 'noise', 5); tone(at, 0.1, 190, 0.16, 'tri', 4); };
    const hat = at => tone(at, 0.04, 1, 0.07, 'noise', 5);
    const [A, B] = TUNES[sc.tune], q = 60 / sc.bpm;
    const part = (bars, t0, t1, second) => {
      for (let i = 0; t0 + i * q / 2 < t1 - 0.05; i++) {
        const at = t0 + i * q / 2, bar = bars[Math.floor(i / 8) % bars.length], n = bar[i % bar.length];
        const lively = second && ['party', 'holy', 'mystery'].includes(sc.tune) || !second && sc.tune === 'rise';
        if (sc.tune === 'party' && !second) { if (i % 2 === 0) tone(at, 0.05, 1500 + (i % 4 ? 0 : 400), 0.16, 'sq', 5); continue; } // 째깍째깍
        tone(at, q * (lively ? 0.45 : 0.9), hz(n + (lively ? 12 : 0)), 0.12, lively ? 'sq' : 'tri', 3);
        if (i % 4 === 0) tone(at, q * 1.7, hz(bar[0] - 12 - (bar[0] > 62 ? 12 : 0)), 0.22, 'tri', 2);
        if (lively) { if (i % 2 === 0) kick(at); else hat(at); if (i % 4 === 2) snare(at); }
      }
    };
    part(A, 0, sc.split, false); part(B, sc.split, sc.dur, true);
    // 반전 직전에 올라갔다가 쿵
    tone(sc.split - 0.45, 0.43, t => 260 + t * 1500, 0.1, 'tri', 0.3);
    if (sc.id === 'payday') tone(sc.split, 1.1, t => 900 - t * 700, 0.16, 'tri', 1);
    tone(sc.split, 0.9, t => 42 + 90 * Math.exp(-t * 12), 0.7, 'sin', 4); tone(sc.split, 0.3, 1, 0.2, 'noise', 6);
    // 옹알이: 자막 글자마다 한 번, 입 모양과 같은 순간에
    for (const b of window.Scenes.babble(sc, texts)) {
      const f0 = (b.part ? 250 : 205) * (0.86 + 0.42 * window.Scenes.rnd(b.i * 3 + b.part * 31));
      tone(b.at, b.dur, t => f0 * (1 + 0.25 * Math.sin(t * 30)), 0.26, 'sq', 1.2);
    }
    const fade = sr * 0.35; for (let i = 0; i < N; i++) { const e = Math.min(1, (N - i) / fade); out[i] = Math.tanh(out[i] * 1.15) * 0.9 * e; }
    return out;
  }
  window.Sound = { synth };
}
