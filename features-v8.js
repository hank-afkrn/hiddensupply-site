(()=>{'use strict';
const section=document.querySelector('#juice-bomb'),crew=document.querySelector('.tableau-juice'),crewImage=crew.querySelector('.tableau-photo img');
function setCrew(key){
 const animal=key==='animal';crew.dataset.crew=key;section.dataset.crew=key;
 section.querySelector('.world-scene-title').innerHTML=animal?'Out with<br>the animals.':'Small crew.<br>Big universe.';
 crewImage.src=animal?'assets/lifestyle-v4/juice.webp':'assets/world7/juice-moon.webp';
 crewImage.alt=animal?'Wax bears on a picnic table, a generated concept based on actual candy photography':'Wax astronaut candy exploring a foil moon, a generated concept based on actual candy photography';
 document.querySelectorAll('button[data-crew]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.crew===key)));
 crew.querySelector('figcaption').textContent=animal?'A little field trip.':'Everyone made it.';
}
document.querySelectorAll('button[data-crew]').forEach(b=>{b.addEventListener('click',()=>setCrew(b.dataset.crew));b.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')setCrew(b.dataset.crew);});b.addEventListener('focus',()=>setCrew(b.dataset.crew));});
crew.querySelectorAll('.scene-product').forEach(b=>{const key=b.dataset.product==='jb-animal'?'animal':'astronaut';b.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')setCrew(key);});b.addEventListener('focus',()=>setCrew(key));});
})();
