// 샘플 얼굴: 코드로 그린 가상의 인물이에요. 실제 사람 사진이 아니에요.
window.SAMPLE_FACE = { cx: 300, cy: 392, w: 300, rot: 0, mouth: 0.805 };
window.drawSampleFace = function (c) { // 600 x 800 좌표
  const g = (x0, y0, r0, x1, y1, r1, a, b) => { const q = c.createRadialGradient(x0, y0, r0, x1, y1, r1); q.addColorStop(0, a); q.addColorStop(1, b); return q; };
  const E = (x, y, rx, ry, r = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, r, 0, 7); };
  c.fillStyle = '#b9d6d2'; c.fillRect(0, 0, 600, 800);
  // 뒤쪽 머리와 목, 옷
  c.fillStyle = '#2a201d'; E(300, 330, 190, 220); c.fill();
  c.fillStyle = '#cf9a7b'; c.beginPath(); c.moveTo(232, 520); c.lineTo(228, 680); c.lineTo(372, 680); c.lineTo(368, 520); c.fill();
  c.fillStyle = '#ef6c4a'; c.beginPath(); c.moveTo(60, 800); c.quadraticCurveTo(90, 660, 235, 640); c.quadraticCurveTo(300, 720, 365, 640); c.quadraticCurveTo(510, 660, 540, 800); c.fill();
  // 귀, 얼굴
  c.fillStyle = '#d9a283'; E(142, 402, 24, 44); c.fill(); E(458, 402, 24, 44); c.fill();
  const face = () => { c.beginPath(); c.moveTo(148, 350); c.bezierCurveTo(140, 180, 460, 180, 452, 350); c.bezierCurveTo(456, 470, 408, 590, 300, 598); c.bezierCurveTo(192, 590, 144, 470, 148, 350); };
  c.fillStyle = g(260, 330, 40, 300, 400, 260, '#f6cfb2', '#d79f80'); face(); c.fill();
  c.save(); face(); c.clip();
  c.fillStyle = g(205, 455, 4, 205, 455, 62, 'rgba(232,112,96,.45)', 'rgba(232,112,96,0)'); c.fillRect(130, 380, 150, 150);
  c.fillStyle = g(395, 455, 4, 395, 455, 62, 'rgba(232,112,96,.45)', 'rgba(232,112,96,0)'); c.fillRect(320, 380, 150, 150);
  c.restore();
  // 눈
  for (const s of [-1, 1]) {
    const x = 300 + s * 68, y = 372;
    c.fillStyle = g(x, y, 10, x, y, 52, 'rgba(120,66,48,.35)', 'rgba(120,66,48,0)'); c.fillRect(x - 55, y - 45, 110, 90);
    c.fillStyle = '#fff'; E(x, y, 34, 18); c.fill();
    c.save(); E(x, y, 34, 18); c.clip(); c.fillStyle = '#3a2317'; E(x, y - 1, 17, 17); c.fill(); c.fillStyle = '#0d0705'; E(x, y - 1, 8, 8); c.fill(); c.fillStyle = '#fff'; E(x - 6, y - 7, 4.5, 4.5); c.fill(); c.restore();
    c.strokeStyle = '#2a1712'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.ellipse(x, y + 2, 36, 21, 0, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
    c.lineWidth = 13; c.strokeStyle = '#2f211c'; c.beginPath(); c.moveTo(x - 40, 322 + (s < 0 ? 8 : -4)); c.quadraticCurveTo(x, 304, x + 40, 322 + (s < 0 ? -4 : 8)); c.stroke();
  }
  // 코
  c.fillStyle = g(312, 420, 4, 306, 430, 46, 'rgba(160,92,66,.38)', 'rgba(160,92,66,0)'); c.fillRect(255, 370, 100, 110);
  c.fillStyle = 'rgba(255,240,226,.55)'; E(297, 420, 7, 26); c.fill();
  c.fillStyle = '#8d4f3b'; E(284, 462, 8, 4.5); c.fill(); E(316, 462, 8, 4.5); c.fill();
  // 입
  c.fillStyle = '#b8483f'; c.beginPath(); c.moveTo(244, 508); c.quadraticCurveTo(285, 494, 300, 501); c.quadraticCurveTo(315, 494, 356, 508); c.quadraticCurveTo(300, 556, 244, 508); c.fill();
  c.strokeStyle = '#6d231f'; c.lineWidth = 4; c.beginPath(); c.moveTo(246, 509); c.quadraticCurveTo(300, 527, 354, 509); c.stroke();
  // 앞머리
  c.fillStyle = '#2a201d'; c.beginPath(); c.moveTo(136, 372); c.bezierCurveTo(110, 120, 470, 100, 466, 372); c.bezierCurveTo(446, 330, 440, 290, 420, 268); c.bezierCurveTo(360, 300, 250, 292, 214, 252); c.bezierCurveTo(186, 280, 160, 320, 136, 372); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.13)'; c.lineWidth = 9; c.beginPath(); c.arc(300, 300, 150, Math.PI * 1.2, Math.PI * 1.55); c.stroke();
};
