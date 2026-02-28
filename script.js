/* ══════════════════════════════════════
   타이핑 효과
══════════════════════════════════════ */
const bioLines = [
  'AI와 함께 놀고 있습니다.',
  '같이 노실 분?',
];
const bioEl = document.getElementById('typingText');
let lineIdx = 0, charIdx = 0, isDeleting = false;

function typeWriter() {
  const currentLine = bioLines[lineIdx];
  const displayed = isDeleting
    ? currentLine.slice(0, charIdx--)
    : currentLine.slice(0, charIdx++);

  bioEl.textContent = displayed + (lineIdx === bioLines.length - 1 && !isDeleting ? '' : '\n');

  // 여러 줄일 때 줄바꿈
  if (lineIdx < bioLines.length - 1 && !isDeleting && charIdx > currentLine.length) {
    lineIdx++;
    charIdx = 0;
    setTimeout(typeWriter, 400);
    return;
  }

  if (!isDeleting && lineIdx === bioLines.length - 1 && charIdx > currentLine.length) {
    setTimeout(() => { isDeleting = true; setTimeout(typeWriter, 80); }, 3000);
    return;
  }

  if (isDeleting && charIdx < 0) {
    isDeleting = false;
    lineIdx = 0;
    charIdx = 0;
    setTimeout(typeWriter, 600);
    return;
  }

  setTimeout(typeWriter, isDeleting ? 50 : 80);
}

window.addEventListener('load', () => setTimeout(typeWriter, 800));

/* ══════════════════════════════════════
   레이더 캔버스 애니메이션
══════════════════════════════════════ */
(function initRadar() {
  const canvas = document.getElementById('radarCanvas');
  const ctx = canvas.getContext('2d');
  const size = Math.max(window.innerWidth, window.innerHeight) * 1.2;
  canvas.width = size;
  canvas.height = size;

  const cx = size / 2;
  const cy = size / 2;
  const maxR = size / 2;
  const rings = 6;
  let angle = 0;

  // 블립(비행기 점) 목록
  const blips = Array.from({ length: 8 }, () => ({
    r: (0.2 + Math.random() * 0.7) * maxR,
    a: Math.random() * Math.PI * 2,
    alpha: 0,
  }));

  function drawRadar() {
    ctx.clearRect(0, 0, size, size);

    // 동심원
    for (let i = 1; i <= rings; i++) {
      const r = (i / rings) * maxR;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(167,139,250,${0.15 - i * 0.01})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // 십자선
    ctx.strokeStyle = 'rgba(167,139,250,0.1)';
    ctx.lineWidth = 1;
    [[0, maxR], [Math.PI/2, maxR], [Math.PI, maxR], [Math.PI*1.5, maxR]].forEach(([a, r]) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      ctx.stroke();
    });

    // 레이더 스윕 (그라디언트 부채꼴)
    const sweepGrad = ctx.createConicalGradient
      ? null  // 브라우저 지원 여부 체크
      : null;

    // 스윕 직접 그리기 (conic gradient 대체)
    const steps = 60;
    for (let i = 0; i < steps; i++) {
      const t = i / steps;
      const a1 = angle - t * 1.2;
      const a2 = angle - (t + 1/steps) * 1.2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, maxR, a1, a2);
      ctx.closePath();
      ctx.fillStyle = `rgba(139,92,246,${(1 - t) * 0.07})`;
      ctx.fill();
    }

    // 스윕 선
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(angle) * maxR, cy + Math.sin(angle) * maxR);
    ctx.strokeStyle = 'rgba(167,139,250,0.5)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // 블립 (스윕이 지나간 자리에 깜빡이는 점)
    blips.forEach(b => {
      const diff = ((angle - b.a) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      if (diff < 0.08) b.alpha = 1;
      b.alpha = Math.max(0, b.alpha - 0.008);

      if (b.alpha > 0) {
        const bx = cx + Math.cos(b.a) * b.r;
        const by = cy + Math.sin(b.a) * b.r;
        ctx.beginPath();
        ctx.arc(bx, by, 3, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(105,240,174,${b.alpha})`;
        ctx.shadowColor = '#69f0ae';
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    });

    angle += 0.008;
    requestAnimationFrame(drawRadar);
  }

  drawRadar();
})();

/* ══════════════════════════════════════
   카드 3D 틸트 효과
══════════════════════════════════════ */
(function initTilt() {
  const card = document.querySelector('.card');

  document.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const cardCx = rect.left + rect.width / 2;
    const cardCy = rect.top + rect.height / 2;
    const dx = (e.clientX - cardCx) / (window.innerWidth / 2);
    const dy = (e.clientY - cardCy) / (window.innerHeight / 2);

    const maxTilt = 10;
    const rotX = -dy * maxTilt;
    const rotY =  dx * maxTilt;

    card.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
  });

  document.addEventListener('mouseleave', () => {
    card.style.transform = 'rotateX(0deg) rotateY(0deg)';
  });
})();
