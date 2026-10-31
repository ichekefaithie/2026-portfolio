(()=>{
 const stories={"food": {"title": "Let the food take up space.", "idea": "I gave this series oversized dish names and generous food photography. The plate pulls you in; the ingredient notes give you something to stay for.", "visual": "Blue accents, pale backgrounds and handwritten touches keep the layouts recognisable, even when the cuisine changes."}, "craft": {"title": "A little less noise. A lot more detail.", "idea": "I used dark backgrounds and overhead compositions to give the craft series a slower, more editorial feel. The food carries the colour.", "visual": "Fine labels point out ingredients and technique. Small type has a purpose here: it rewards a closer look without competing with the plate."}, "business": {"title": "Make the numbers look interesting.", "idea": "I gave the business series the boldest headline hierarchy. Blue picks out the part that should stick; the supporting copy stays compact.", "visual": "Cropped plates, menus and packaging make the subject visible. Soft background shapes leave the type enough room to do its job."}, "debate": {"title": "Pick a side. That\u2019s the layout.", "idea": "I built the debate flyers around a clear visual choice: two pans, two knives, competing pairings. You can get the question before reading every word.", "visual": "Handwritten labels and arrows make it feel like someone is talking you through the options. The invitation to comment sits naturally in the composition."}, "product": {"title": "Give the offer a scene.", "idea": "I used food, packed orders and deliveries to put the product message somewhere familiar. Large headlines lead; the blue call to action finishes the route.", "visual": "The photography fills the lower half, while the lighter space above keeps the message readable. Practical, but it still had to look appetising."}};
 let flyers=[],series='food',position=0,lastFocus=null,previousOverflow='';
 const dialog=document.querySelector('.flyer-dialog');
 const originalButton=document.querySelector('[data-current-flyer]');
 const rail=document.createElement('div');
 rail.className='series-flyer-rail';
 rail.tabIndex=0;
 rail.setAttribute('aria-label','Flyers in the selected series. Swipe or scroll to browse.');
 originalButton.replaceWith(rail);
 const gallery=document.createElement('div');
 gallery.className='campaign-closeup-gallery';
 gallery.tabIndex=0;
 gallery.setAttribute('aria-label','All campaign flyers. Scroll to browse.');
 dialog.querySelector('[data-dialog-image]').replaceWith(gallery);
 const title=document.querySelector('[data-dialog-title]');
 const syncGallery=()=>{
  let current=0;
  [...gallery.children].forEach((figure,index)=>{if(figure.offsetTop<=gallery.scrollTop+Math.min(100,gallery.clientHeight*.2))current=index});
  const figure=gallery.children[current];
  if(figure)title.textContent=figure.dataset.title+' · '+(current+1)+' / '+flyers.length;
 };
 gallery.addEventListener('scroll',syncGallery,{passive:true});
 const open=flyer=>{
  if(!flyer)return;
  lastFocus=document.activeElement;
  gallery.replaceChildren(...flyers.map(f=>{
   const figure=document.createElement('figure');figure.dataset.title=f.title;
   const img=new Image();img.src=f.src;img.alt=f.title+' · complete EatCheffie campaign flyer';
   img.width=1080;img.height=1350;img.loading=f.id===flyer.id?'eager':'lazy';img.decoding='async';
   const caption=document.createElement('figcaption');caption.textContent=f.title;
   figure.append(img,caption);return figure;
  }));
  previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';
  dialog.showModal();
  const selected=gallery.children[flyers.indexOf(flyer)];
  gallery.scrollTop=selected.offsetTop;syncGallery();
  requestAnimationFrame(()=>{gallery.scrollTop=selected.offsetTop;syncGallery()});
 };
 const syncRail=()=>{
  const slides=[...rail.children];if(!slides.length)return;
  position=slides.reduce((best,slide,index)=>Math.abs(slide.offsetLeft-rail.scrollLeft)<Math.abs(slides[best].offsetLeft-rail.scrollLeft)?index:best,0);
  document.querySelector('[data-flyer-counter]').textContent=(position+1)+' / '+slides.length;
  document.querySelectorAll('[data-flyer-direction]').forEach(b=>{b.disabled=Number(b.dataset.flyerDirection)<0?position===0:position===slides.length-1});
 };
 const render=()=>{
  const group=flyers.filter(f=>f.series===series);
  rail.replaceChildren(...group.map(f=>{
   const b=document.createElement('button');b.className='open-flyer';b.dataset.openId=f.id;b.setAttribute('aria-label','View the complete '+f.title+' flyer');
   const img=new Image();img.src=f.display;img.alt=f.title+' · EatCheffie campaign';img.width=1080;img.height=1350;img.loading='lazy';img.decoding='async';img.draggable=false;
   b.append(img);return b;
  }));
  rail.scrollLeft=0;position=0;syncRail();
 };
 rail.addEventListener('scroll',syncRail,{passive:true});
 document.querySelectorAll('[data-series]').forEach(button=>{
  button.addEventListener('click',()=>{
   series=button.dataset.series;position=0;
   document.querySelectorAll('[data-series]').forEach(b=>{b.setAttribute('aria-selected',String(b===button));b.tabIndex=b===button?0:-1});
   const tabs=button.parentElement;tabs.scrollTo({left:button.offsetLeft-tabs.offsetLeft-12,behavior:'smooth'});
   for(const [key,value] of Object.entries(stories[series])){
    const target=document.querySelector('[data-series-'+key+']');if(target)target.textContent=value;
   }
   document.querySelector('#series-panel').setAttribute('aria-labelledby',button.id);render();
  });
  button.addEventListener('keydown',event=>{
   const tabs=[...document.querySelectorAll('[data-series]')],i=tabs.indexOf(button);let n;
   if(event.key==='ArrowRight')n=(i+1)%tabs.length;if(event.key==='ArrowLeft')n=(i-1+tabs.length)%tabs.length;
   if(event.key==='Home')n=0;if(event.key==='End')n=tabs.length-1;
   if(n!==undefined){event.preventDefault();tabs[n].focus();tabs[n].click()}
  });
 });
 const move=direction=>{
  const target=rail.children[Math.max(0,Math.min(rail.children.length-1,position+direction))];
  if(target)rail.scrollTo({left:target.offsetLeft,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
 };
 rail.addEventListener('keydown',e=>{if(e.target===rail&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}});
 document.querySelectorAll('[data-flyer-direction]').forEach(b=>b.addEventListener('click',()=>move(Number(b.dataset.flyerDirection))));
 document.addEventListener('click',e=>{const b=e.target.closest('[data-open-id]');if(b)open(flyers.find(f=>f.id===b.dataset.openId))});
 document.querySelectorAll('[data-week]').forEach(button=>button.addEventListener('click',()=>{
  document.querySelectorAll('[data-week]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  const grid=document.querySelector('[data-week-grid]');
  grid.replaceChildren(...flyers.filter(f=>f.week===Number(button.dataset.week)).map(f=>{
   const b=document.createElement('button');b.className='open-flyer week-flyer';b.dataset.openId=f.id;b.setAttribute('aria-label','View '+f.title);
   const img=new Image();img.src=f.thumb;img.loading='lazy';img.decoding='async';img.width=720;img.height=900;img.alt=f.title;img.draggable=false;
   const label=document.createElement('span');label.textContent=document.querySelector('#tab-'+f.series).textContent;
   b.append(img,label);return b;
  }));grid.scrollLeft=0;
 }));
 document.querySelector('[data-close-flyer]').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 dialog.addEventListener('close',()=>{document.body.style.overflow=previousOverflow;lastFocus?.focus({preventScroll:true})});
 fetch('cheffie/flyers.json').then(r=>{if(!r.ok)throw Error('Campaign unavailable');return r.json()}).then(data=>{flyers=data;render()}).catch(()=>{document.querySelector('[data-flyer-counter]').textContent='Campaign unavailable'});
})();
