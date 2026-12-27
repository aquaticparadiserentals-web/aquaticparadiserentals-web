// ── SIGNATURE PAD (reusable — mount into any canvas to capture a drawn
// signature as a base64 PNG on demand. Built generically so a future
// agreement/addendum can reuse it without rewriting canvas logic; the waiver
// below is just the first caller.) ──
// Minimum cumulative stroke length (CSS px) before a mark counts as a real
// signature rather than a stray tap/jiggle — this is the legal waiver
// acceptance, so a near-invisible dot must not satisfy it.
var SIGNATURE_MIN_INK_PX = 24;

function mountSignaturePad(canvas, opts) {
  const onChange = (opts && opts.onChange) || function(){};
  const ctx = canvas.getContext('2d');
  let drawing = false, hasInk = false, inkLength = 0, last = null;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    // Hidden (details step / typed mode is display:none): sizing now would make
    // a 1x1 canvas that can't show strokes and saves a blank PNG. Wait until shown.
    if (!rect.width || !rect.height) return;
    const dpr = window.devicePixelRatio || 1;
    if (canvas.width === Math.round(rect.width * dpr) && canvas.height === Math.round(rect.height * dpr)) return;
    const prevData = hasInk ? canvas.toDataURL() : null;
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.scale(dpr, dpr);
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#0B1E2D';
    if (prevData) {
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0, rect.width, rect.height);
      img.src = prevData;
    }
  }

  function posFromEvent(e) {
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  function start(e) {
    resize(); // fallback for browsers without ResizeObserver
    drawing = true;
    last = posFromEvent(e);
    if (canvas.setPointerCapture && e.pointerId != null) {
      try { canvas.setPointerCapture(e.pointerId); } catch (capErr) { /* not fatal */ }
    }
  }
  function move(e) {
    if (!drawing) return;
    const p = posFromEvent(e);
    ctx.beginPath();
    ctx.moveTo(last.x, last.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    inkLength += Math.hypot(p.x - last.x, p.y - last.y);
    last = p;
    if (inkLength >= SIGNATURE_MIN_INK_PX) hasInk = true;
    if (e.cancelable) e.preventDefault();
    onChange();
  }
  function end() { drawing = false; last = null; }

  canvas.addEventListener('pointerdown', start);
  canvas.addEventListener('pointermove', move);
  window.addEventListener('pointerup', end);
  canvas.addEventListener('pointerleave', end);
  window.addEventListener('resize', resize);
  // The pad mounts while its step is hidden, so also resize when it appears.
  if (window.ResizeObserver) new ResizeObserver(resize).observe(canvas);
  resize();

  return {
    clear() {
      const rect = canvas.getBoundingClientRect();
      ctx.clearRect(0, 0, rect.width, rect.height);
      hasInk = false;
      inkLength = 0;
      onChange();
    },
    isEmpty() { return !hasInk; },
    getBase64() {
      if (!hasInk) return null;
      // Flatten onto white so the saved file reads the same in Drive and admin.
      const out = document.createElement('canvas');
      out.width = canvas.width; out.height = canvas.height;
      const octx = out.getContext('2d');
      octx.fillStyle = '#ffffff';
      octx.fillRect(0, 0, out.width, out.height);
      octx.drawImage(canvas, 0, 0);
      const dataUrl = out.toDataURL('image/png');
      const commaIdx = dataUrl.indexOf(',');
      return commaIdx === -1 ? null : dataUrl.slice(commaIdx + 1);
    }
  };
}
