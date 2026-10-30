(async()=>{
 const data=await fetch('homepage-projects.json').then(r=>r.json());
 const projects=data.categories.flatMap(c=>c.projects);
 const dialog=document.querySelector('#project-dialog');
 document.querySelectorAll('[data-project-detail]').forEach(b=>b.addEventListener('click',()=>{
  const p=projects.find(p=>p.id===b.dataset.projectDetail);
  document.querySelector('#modal-title').textContent=p.title;
  document.querySelector('#modal-type').textContent=data.categories.find(c=>c.projects.includes(p)).title;
  document.querySelector('#modal-text').textContent=p.description+(p.art==='pending'?' The project cover and detailed presentation will be added here.':' A detailed presentation will be added here.');
  dialog.showModal();
 }));
 dialog.querySelector('.close').onclick=()=>dialog.close();
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 document.querySelectorAll('.category-row').forEach(row=>{
  const rail=row.querySelector('.project-rail'),buttons=row.querySelectorAll('[data-direction]');
  const update=()=>{buttons[0].disabled=rail.scrollLeft<5;buttons[1].disabled=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-5};
  buttons.forEach(b=>b.onclick=()=>rail.scrollBy({left:Number(b.dataset.direction)*(rail.querySelector('article,a,button').getBoundingClientRect().width+25),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'}));
  rail.addEventListener('scroll',update,{passive:true});rail.addEventListener('keydown',e=>{if(e.target!==rail)return;if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();buttons[e.key==='ArrowRight'?1:0].click()}});new ResizeObserver(update).observe(rail);update();
 });
 const md=document.querySelector('.motion-dialog'),full=md.querySelector('.motion-fullscreen');
 const motionStates=[];
 document.querySelectorAll('[data-motion-id]').forEach(card=>{
  const project=projects.find(p=>p.id===card.dataset.motionId),video=card.querySelector('video'),pause=card.querySelector('.motion-pause');
  if(!video)return;
  const state={card,video,userPaused:false,visible:false};motionStates.push(state);
  const sync=()=>{pause.textContent=video.paused?'▷':'Ⅱ';pause.setAttribute('aria-label',`${video.paused?'Play':'Pause'} ${project.title}`)};
  video.addEventListener('play',sync);video.addEventListener('pause',sync);sync();
  pause.onclick=e=>{e.stopPropagation();state.userPaused=!video.paused;if(state.userPaused)video.pause();else video.play().catch(()=>{});sync()};
  card.querySelector('.motion-open').onclick=async()=>{
   video.pause();const v=document.createElement('video');v.src=project.video;v.poster=project.poster;v.controls=true;v.playsInline=true;v.loop=true;v.preload='auto';v.setAttribute('aria-label',project.title);full.replaceChildren(v);md.setAttribute('aria-label',project.title);md.showModal();
   v.addEventListener('loadedmetadata',()=>{v.currentTime=video.currentTime},{once:true});v.play().catch(()=>{});
   try{if(md.requestFullscreen)await md.requestFullscreen();else if(v.webkitEnterFullscreen)v.webkitEnterFullscreen()}catch{}
  };
 });
 const motionObserver=new IntersectionObserver(entries=>{entries.forEach(entry=>{const state=motionStates.find(s=>s.card===entry.target);state.visible=entry.isIntersecting;if(state.visible&&!state.userPaused&&!md.open){if(!state.video.getAttribute('src')&&state.video.dataset.src)state.video.src=state.video.dataset.src;state.video.play().catch(()=>{});}else state.video.pause()})},{threshold:.15});motionStates.forEach(s=>motionObserver.observe(s.card));
 md.querySelector('.close-motion').onclick=()=>md.close();md.addEventListener('close',()=>{full.querySelector('video')?.pause();full.replaceChildren();if(document.fullscreenElement===md)document.exitFullscreen().catch(()=>{});motionStates.forEach(s=>{if(s.visible&&!s.userPaused)s.video.play().catch(()=>{})})});
 const arena=document.querySelector('.tag-arena'),tags=[...arena.querySelectorAll('.falling-tag')],reduce=matchMedia('(prefers-reduced-motion:reduce)');
 if(!window.Matter||reduce.matches){arena.classList.add('static-tags');document.querySelector('.drop-again').hidden=true;return}
 tags.forEach(tag=>{const label=document.createElement('span');label.className='tag-label';label.append(...tag.childNodes);tag.append(label)});
 const {Engine,Bodies,Body,Composite,Mouse,MouseConstraint}=Matter;
 const engine=Engine.create({enableSleeping:true});engine.gravity.y=1.15;
 let bodies=[],started=false,inView=false,raf=0,spawnTimers=[],last=0,accumulator=0,sharedMouse;
 function draw(){bodies.forEach((b,i)=>{tags[i].style.transform=`translate(${b.position.x-b.plugin.w/2}px,${b.position.y-b.plugin.h/2}px) rotate(${b.angle}rad)`;tags[i].firstElementChild.style.transform=Math.cos(b.angle)<0?'rotate(180deg)':'none'})}
 function tick(now){if(!arena.isConnected)return;accumulator+=Math.min(50,last?now-last:1000/60);last=now;while(accumulator>=1000/60){Engine.update(engine,1000/60);accumulator-=1000/60}draw();raf=requestAnimationFrame(tick)}
 function reset(){spawnTimers.forEach(clearTimeout);cancelAnimationFrame(raf);Composite.clear(engine.world,false);Engine.clear(engine);last=0;accumulator=0;const w=arena.clientWidth,h=arena.clientHeight;
  Composite.add(engine.world,[Bodies.rectangle(w/2,h+30,w+100,60,{isStatic:true,friction:.8}),Bodies.rectangle(-35,h/2,70,h*5,{isStatic:true}),Bodies.rectangle(w+35,h/2,70,h*5,{isStatic:true})]);
  bodies=tags.map((tag,i)=>{const bw=Math.min(tag.offsetWidth,w-12),bh=tag.offsetHeight;const x=Math.min(w-bw/2-5,Math.max(bw/2+5,(.12+((i*.61803398875)%1)*.76)*w));const b=Bodies.rectangle(x,-45-(i%3)*28,bw,bh,{chamfer:{radius:bh/2-1},restitution:.18,friction:.45,frictionStatic:.65,frictionAir:.008,angle:(i%2?1:-1)*(.12+(i%5)*.12),sleepThreshold:90});b.plugin={w:bw,h:bh};Body.setVelocity(b,{x:(i%2?1:-1)*(.3+(i%3)*.25),y:0});Body.setAngularVelocity(b,(i%2?1:-1)*.012);return b});
  draw();bodies.forEach((b,i)=>spawnTimers.push(setTimeout(()=>Composite.add(engine.world,b),i*135)));
  if(matchMedia('(pointer:fine)').matches){const mouse=sharedMouse||(sharedMouse=Mouse.create(arena));mouse.element.removeEventListener('mousewheel',mouse.mousewheel);mouse.element.removeEventListener('DOMMouseScroll',mouse.mousewheel);const constraint=MouseConstraint.create(engine,{mouse,constraint:{stiffness:.18,render:{visible:false}}});Composite.add(engine.world,constraint);}raf=requestAnimationFrame(tick);
 }
 const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting&&!inView){inView=true;started=true;document.fonts.ready.then(()=>{if(inView)reset()})}else if(!entry.isIntersecting&&inView){inView=false;cancelAnimationFrame(raf);spawnTimers.forEach(clearTimeout)}}},{threshold:.12});observer.observe(arena);
 document.querySelector('.drop-again').onclick=()=>{started=true;reset()};
 let oldWidth=arena.clientWidth;new ResizeObserver(()=>{if(Math.abs(arena.clientWidth-oldWidth)>20){oldWidth=arena.clientWidth;if(started&&inView)reset()}}).observe(arena);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelAnimationFrame(raf);else if(started&&inView){last=0;raf=requestAnimationFrame(tick)}});
})();
