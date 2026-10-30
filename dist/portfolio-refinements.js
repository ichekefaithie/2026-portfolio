(()=>{
 document.querySelectorAll('.editorial-display.scroll').forEach(view=>{const image=view.querySelector('img');const position=()=>view.scrollTop=parseFloat(view.style.getPropertyValue('--offset'))||0;if(image.complete)position();else image.addEventListener('load',position,{once:true});});
 document.querySelectorAll('.next-projects').forEach(section=>{
  const rail=section.querySelector('.next-projects-rail');const buttons=section.querySelectorAll('[data-next-direction]');
  const sync=()=>buttons.forEach(b=>b.disabled=Number(b.dataset.nextDirection)<0?rail.scrollLeft<4:rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-4);
  buttons.forEach(b=>b.addEventListener('click',()=>rail.scrollBy({left:Number(b.dataset.nextDirection)*(rail.querySelector('.portfolio-card').getBoundingClientRect().width+24),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})));
  rail.addEventListener('scroll',sync,{passive:true});new ResizeObserver(sync).observe(rail);sync();
 });
})();
