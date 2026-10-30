(()=>{
 const scenes=[...document.querySelectorAll('.botanical-scene')];
 const resize=scene=>{const scale=Math.max(scene.clientWidth/1536,scene.clientHeight/1024);scene.querySelector('.botanical-stage').style.transform=`translate(${(scene.clientWidth-1536*scale)/2}px,${(scene.clientHeight-1024*scale)/2}px) scale(${scale})`;};
 const observer=new ResizeObserver(entries=>entries.forEach(({target})=>resize(target)));
 scenes.forEach(scene=>{observer.observe(scene);resize(scene);Promise.all([...scene.querySelectorAll('img')].map(img=>img.complete&&img.naturalWidth?Promise.resolve():new Promise(resolve=>img.addEventListener('load',resolve,{once:true})))).then(()=>scene.classList.add('ready'));});
 const homeImage=document.querySelector('[data-home-screen]');
 document.querySelectorAll('[data-home-view]').forEach(button=>button.addEventListener('click',()=>{if(!homeImage)return;document.querySelectorAll('[data-home-view]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));homeImage.src=`eden-screens/${button.dataset.homeView}.webp`;homeImage.alt=button.dataset.homeView==='home'?'Eden homepage with search and product categories':'Eden homepage scrolled to the filtered product catalogue';}));
 const image=document.querySelector('[data-routine-screen]');
 const descriptions={routines:'Eden app suggested daily routines','routine-detail':'Fresh beginnings routine, showing the first product and how to use it'};
 document.querySelectorAll('[data-routine-view]').forEach(button=>button.addEventListener('click',()=>{if(!image)return;document.querySelectorAll('[data-routine-view]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));image.src=`eden-screens/${button.dataset.routineView}.webp`;image.alt=descriptions[button.dataset.routineView];}));
 const syncStories={
 edit:{title:'A change on one side reaches the other.',copy:'The API saves the account’s cart. A Realtime event prompts the other client to refetch; an incoming refresh does not overwrite a pending local edit.',steps:['Save the change','Notify the other client','Refetch the saved bag']},
 resume:{title:'Back in the app? Catch up first.',copy:'When the app becomes active, it restarts token refresh and reloads the saved cart. Changes made on the website while the app was backgrounded can be picked up again.',steps:['App becomes active','Refresh the session','Reload the saved bag']},
 account:{title:'A new account gets its own bag.',copy:'Changing users clears the visible cart and advances an account generation counter. Responses from the previous generation are ignored, and the new account loads its own saved cart.',steps:['Clear the previous bag','Ignore stale responses','Load the new account’s cart']}
 };
 document.querySelectorAll('[data-sync-view]').forEach(button=>button.addEventListener('click',()=>{const story=syncStories[button.dataset.syncView];document.querySelectorAll('[data-sync-view]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));document.querySelector('[data-sync-title]').textContent=story.title;document.querySelector('[data-sync-copy]').textContent=story.copy;const list=document.querySelector('[data-sync-steps]');list.replaceChildren(...story.steps.map(label=>{const li=document.createElement('li');li.textContent=label;return li;}));}));
})();
