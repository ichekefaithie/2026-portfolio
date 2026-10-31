(()=>{
 const dialog=document.querySelector('.art-inspector');
 const images=dialog?.querySelector('.inspector-images');
 let opener, previousOverflow='', frame;
 const controls=[...document.querySelectorAll('[data-inspect]')];
 if(dialog&&images){
  images.setAttribute('tabindex','0');
  images.setAttribute('aria-label','Full-size case study gallery. Scroll to browse all images.');
  const title=dialog.querySelector('[data-inspector-title]');
  const syncTitle=()=>{
   const figures=[...images.children];
   const position=images.scrollTop+Math.min(100,images.clientHeight*.2);
   let current=0;
   figures.forEach((figure,index)=>{if(figure.offsetTop<=position)current=index});
   if(figures[current])title.textContent=figures[current].dataset.title+' · '+(current+1)+' / '+figures.length;
  };
  images.addEventListener('scroll',()=>{
   cancelAnimationFrame(frame);frame=requestAnimationFrame(syncTitle);
  },{passive:true});
  controls.forEach(button=>button.addEventListener('click',()=>{
   opener=button;
   const entries=[],seen=new Set();
   controls.forEach(control=>control.dataset.inspect.split(',').map(src=>src.trim()).filter(Boolean).forEach(src=>{
    if(seen.has(src))return;
    seen.add(src);
    const thumbnail=control.querySelector('img');
    entries.push({src,title:control.dataset.imageAlt||control.getAttribute('aria-label')?.replace(/^Inspect /,'')||'Original artwork',thumbnail});
   }));
   const selectedSource=button.dataset.inspect.split(',')[0].trim();
   const selectedIndex=Math.max(0,entries.findIndex(entry=>entry.src===selectedSource));
   images.replaceChildren();
   entries.forEach((entry,index)=>{
    const figure=document.createElement('figure');
    figure.dataset.title=entry.title;
    const image=new Image();
    image.alt=entry.title;
    image.loading=index===selectedIndex?'eager':'lazy';
    image.decoding='async';
    if(entry.thumbnail?.getAttribute('width')&&entry.thumbnail?.getAttribute('height')){
     image.width=Number(entry.thumbnail.getAttribute('width'));
     image.height=Number(entry.thumbnail.getAttribute('height'));
    }
    image.src=entry.src;
    const caption=document.createElement('figcaption');
    caption.textContent=entry.title;
    figure.append(image,caption);
    images.append(figure);
   });
   previousOverflow=document.body.style.overflow;
   document.body.style.overflow='hidden';
   dialog.showModal();
   images.scrollTop=images.children[selectedIndex].offsetTop;
   syncTitle();
   requestAnimationFrame(()=>{images.scrollTop=images.children[selectedIndex].offsetTop;syncTitle()});
  }));
  dialog.querySelector('[data-inspector-close]')?.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});
  dialog.addEventListener('close',()=>{
   cancelAnimationFrame(frame);
   document.body.style.overflow=previousOverflow;
   opener?.focus({preventScroll:true});
  });
 }
 const states={active:{scene:'cover',source:'home',alt:'Straw active account'},private:{scene:'home-private',source:'privacy',alt:'Straw with balances hidden'},empty:{scene:'home-empty',source:'first-use',alt:'Straw first-use account'}};
 document.querySelectorAll('[data-straw-state]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-straw-state]').forEach(t=>t.setAttribute('aria-pressed',String(t===b)));const s=states[b.dataset.strawState],art=document.querySelector('[data-straw-home]'),im=art.querySelector('img');im.src=`straw/${s.scene}-1080.webp`;im.srcset=[720,1080,1536].map(w=>`straw/${s.scene}-${w}.webp ${w}w`).join(',');im.alt=s.alt;art.dataset.inspect=`straw/${s.source}.webp`;art.setAttribute('aria-label',`Inspect ${s.alt}`)}));
 document.querySelectorAll('[data-swipe-gallery]').forEach(g=>{const rail=g.querySelector('.slide-rail'),buttons=g.querySelectorAll('[data-swipe]'),count=g.querySelector('.slide-count');const sync=()=>{const step=rail.children[0].getBoundingClientRect().width+18;const current=Math.round(rail.scrollLeft/step)+1;count.textContent=`${current} / ${rail.children.length}`;buttons.forEach(b=>b.disabled=+b.dataset.swipe<0?rail.scrollLeft<4:rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-4)};buttons.forEach(b=>b.addEventListener('click',()=>rail.scrollBy({left:+b.dataset.swipe*(rail.children[0].getBoundingClientRect().width+18),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})));rail.addEventListener('scroll',sync,{passive:true});rail.addEventListener('keydown',e=>{if(e.target===rail&&['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();buttons[e.key==='ArrowRight'?1:0].click()}});new ResizeObserver(sync).observe(rail);sync()});
})();
