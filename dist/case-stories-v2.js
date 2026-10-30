(()=>{
 document.querySelectorAll('[data-gallery-src]').forEach(button=>button.addEventListener('click',()=>{
  const gallery=button.closest('.screen-gallery'),image=gallery.querySelector('[data-gallery-image]');
  gallery.querySelectorAll('[data-gallery-src]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  image.src=button.dataset.gallerySrc;image.alt=button.dataset.galleryAlt;
  image.parentElement.style.setProperty('--screen-offset',(button.dataset.galleryOffset||0)+'px');
 }));
 document.querySelectorAll('video').forEach(video=>{if(video.querySelector('source[data-src]')){
  const load=()=>{video.querySelectorAll('source[data-src]').forEach(s=>{s.src=s.dataset.src;s.removeAttribute('data-src')});video.load();};
  const playButton=document.createElement('button');playButton.className='walkthrough-play';playButton.textContent='Play walkthrough';playButton.setAttribute('aria-label','Play product walkthrough');video.parentElement.append(playButton);playButton.addEventListener('click',()=>{if(video.querySelector('source[data-src]'))load();video.play().catch(()=>{playButton.textContent='Try playing again'});});video.addEventListener('play',()=>playButton.hidden=true);video.addEventListener('ended',()=>{playButton.hidden=false;playButton.textContent='Watch again'});
  const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){load();observer.disconnect()}},{rootMargin:'180px'});observer.observe(video);
 }});
 document.querySelectorAll('[data-load-site]').forEach(button=>button.addEventListener('click',()=>{
  const box=button.closest('.embed-placeholder'),frame=document.createElement('iframe');
  frame.src=button.dataset.loadSite;frame.title=button.dataset.siteTitle+' interactive website';frame.loading='lazy';frame.referrerPolicy='no-referrer-when-downgrade';
  const note=document.createElement('p');note.className='embed-note';note.append('Prefer a full window? ');const link=document.createElement('a');link.href=frame.src;link.target='_blank';link.rel='noopener';link.textContent='Open '+button.dataset.siteTitle+' ↗';note.append(link);
  box.replaceWith(frame,note);
 }));
})();
