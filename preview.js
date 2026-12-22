(() => {
 const frame = document.querySelector('iframe');
 const surface = document.querySelector('.preview-surface');
 const phone = document.body.dataset.preview === 'mobile';
 const width = phone ? 404 : 1440;
 function fit() {
  const pad = innerWidth < 560 ? 10 : 18;
  const available = Math.max(200, surface.clientWidth - pad * 2);
  const scale = Math.min(1, available / width);
  frame.style.width = width + 'px';
  frame.style.height = Math.max(400, (surface.clientHeight - pad * 2) / scale) + 'px';
  frame.style.transform = 'translateX(-50%) scale(' + scale + ')';
 }
 window.addEventListener('resize', fit); fit();
})();
