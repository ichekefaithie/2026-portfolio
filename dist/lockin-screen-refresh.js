(()=>{
 document.querySelectorAll('[data-screen-offset]').forEach(view=>{
  const im=view.querySelector('img');const position=()=>view.scrollTop=Number(view.dataset.screenOffset)||0;
  if(im.complete)position();else im.addEventListener('load',position,{once:true});
 });
 document.querySelectorAll('.live-lockin-cover').forEach(scene=>{
  Promise.all([...scene.querySelectorAll('img')].filter(im=>im.getClientRects().length>0).map(im=>im.complete&&im.naturalWidth?Promise.resolve():new Promise(resolve=>im.addEventListener('load',resolve,{once:true})))).then(()=>scene.classList.add('screens-ready'));
 });
})();
(()=>{
 const view=document.querySelector('[data-space-view]');
 document.querySelectorAll('[data-space-offset]').forEach(button=>button.addEventListener('click',()=>{
  if(!view)return;
  document.querySelectorAll('[data-space-offset]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  view.scrollTo({top:Number(button.dataset.spaceOffset),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 }));
})();
