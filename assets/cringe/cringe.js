
(() => {
 const root=document.getElementById('hs-cringe-max');
 const enter=root.querySelector('.cr-enter');
 const status=root.querySelector('.cr-status');
 const book=root.querySelector('.cr-book');
 const guestbook=root.querySelector('.cr-guestbook');
 root.querySelectorAll('.cr-nav a').forEach(link=>link.addEventListener('click',event=>{event.preventDefault();root.querySelector('.cr-candy').scrollIntoView({block:'start'});}));
 let active=false;
 enter.addEventListener('click',()=>{
   active=!active;
   root.classList.toggle('cr-activated',active);
   enter.textContent=active?'UR IN THE CANDY ZONE':'CLICK 4 CANDY!!!';
   status.textContent=active?'epic snack moment xD':'u know u want 2';
 });
 guestbook.addEventListener('click',()=>{
   book.hidden=!book.hidden;
   guestbook.setAttribute('aria-expanded', String(!book.hidden));
   if(!book.hidden)book.scrollIntoView({block:'nearest'});
 });
 root.querySelector('.cr-book-close').addEventListener('click',()=>{book.hidden=true;guestbook.setAttribute('aria-expanded','false');guestbook.focus();});

})();