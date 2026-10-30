(()=>{
 const resize=new ResizeObserver(entries=>entries.forEach(({target})=>{target.querySelector('.editorial-stage').style.transform=`scale(${target.clientWidth/1536})`}));
 document.querySelectorAll('.editorial-photo').forEach(scene=>{
  resize.observe(scene);
  Promise.all([...scene.querySelectorAll('img')].map(img=>img.complete&&img.naturalWidth?Promise.resolve():new Promise(resolve=>img.addEventListener('load',resolve,{once:true})))).then(()=>scene.classList.add('art-ready'));
 });
})();
