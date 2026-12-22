(() => {
 'use strict';
 if(!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
 const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
   if(!entry.isIntersecting) return;
   entry.target.classList.add('has-arrived');
   observer.unobserve(entry.target);
  });
 },{threshold:.08});
 document.querySelectorAll('.world-description,.chicken-intro,.season-heading,.range-grid').forEach(el => {
  el.classList.add('arrival'); observer.observe(el);
 });
})();
