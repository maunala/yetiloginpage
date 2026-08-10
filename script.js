/* ============================================================
   Yetti.AI — 3D perspective tilt interaction
   The card rotates in 3D based on cursor / touch position,
   with layered depth (panel, form, buttons) via translateZ,
   plus a soft light "sheen" that follows the pointer.
   ============================================================ */

(() => {
  const stage = document.getElementById('stage');
  const card = document.getElementById('card');
  const hint = document.getElementById('hint');

  const MAX_TILT = 10;      // degrees
  const SCALE_HOVER = 1.02;

  let rect = null;
  let raf = null;
  let targetX = 0, targetY = 0;
  let currentX = 0, currentY = 0;

  function updateRect() {
    rect = card.getBoundingClientRect();
  }

  function setTransform(px, py) {
    // px, py: 0..1 across the card
    const rotY = (px - 0.5) * MAX_TILT * 2;   // left/right
    const rotX = (0.5 - py) * MAX_TILT * 2;   // up/down

    card.style.transform =
      `rotateX(${rotX}deg) rotateY(${rotY}deg) scale3d(${SCALE_HOVER}, ${SCALE_HOVER}, ${SCALE_HOVER})`;

    card.style.setProperty('--mx', `${px * 100}%`);
    card.style.setProperty('--my', `${py * 100}%`);
  }

  function loop() {
    // Smooth easing toward the pointer target
    currentX += (targetX - currentX) * 0.12;
    currentY += (targetY - currentY) * 0.12;
    setTransform(currentX, currentY);
    raf = requestAnimationFrame(loop);
  }

  function onMove(clientX, clientY) {
    if (!rect) updateRect();
    const px = Math.min(Math.max((clientX - rect.left) / rect.width, 0), 1);
    const py = Math.min(Math.max((clientY - rect.top) / rect.height, 0), 1);
    targetX = px;
    targetY = py;
  }

  function startHover() {
    card.classList.add('is-hovering');
    if (hint) hint.style.opacity = '0.15';
    updateRect();
    if (!raf) raf = requestAnimationFrame(loop);
  }

  function endHover() {
    card.classList.remove('is-hovering');
    if (hint) hint.style.opacity = '1';
    targetX = 0.5;
    targetY = 0.5;
    // let it ease back to flat, then stop the loop
    setTimeout(() => {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = null;
      }
      card.style.transform = 'rotateX(0deg) rotateY(0deg) scale3d(1,1,1)';
    }, 350);
  }

  // Skip the effect entirely if the user prefers reduced motion
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!prefersReducedMotion && window.matchMedia('(min-width: 721px)').matches) {
    stage.addEventListener('mouseenter', startHover);
    stage.addEventListener('mousemove', (e) => onMove(e.clientX, e.clientY));
    stage.addEventListener('mouseleave', endHover);

    // Basic touch support (tilt while dragging a finger)
    stage.addEventListener('touchstart', (e) => {
      startHover();
      const t = e.touches[0];
      onMove(t.clientX, t.clientY);
    }, { passive: true });

    stage.addEventListener('touchmove', (e) => {
      const t = e.touches[0];
      onMove(t.clientX, t.clientY);
    }, { passive: true });

    stage.addEventListener('touchend', endHover);

    window.addEventListener('resize', updateRect);
  } else if (hint) {
    hint.textContent = 'Welcome back';
  }

  // ---------- Simple front-end form feedback (no backend) ----------
  const form = document.getElementById('loginForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = form.querySelector('.btn--primary span');
      const original = btn.textContent;
      btn.textContent = 'Signing in…';
      setTimeout(() => { btn.textContent = original; }, 1200);
    });
  }
})();
