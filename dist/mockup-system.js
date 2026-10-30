(()=>{
 const mobile=matchMedia('(max-width:767px)');
 function scale(scene){const stage=scene.querySelector('.scene-stage');if(!stage)return;let width=Number(scene.dataset.sceneWidth),x=width===800?-736:0,y=0;
  if(scene.closest('.thumbnail-plate')){const desktop=scene.classList.contains('desktop');const s=Math.max(scene.clientWidth/1536,scene.clientHeight/1024);const tx=desktop?(scene.clientWidth-1536*s)/2:(mobile.matches?scene.clientWidth-1536*s:(scene.clientWidth-1536*s)/2);stage.style.transform=`translate(${tx}px,${(scene.clientHeight-1024*s)/2}px) scale(${s})`;return;}
  if(mobile.matches&&scene.closest('.case-hero')&&!scene.classList.contains('desktop')){width=950;x=-600;y=0;scene.style.aspectRatio='950 / 1024';}
  else if(mobile.matches&&scene.parentElement.classList.contains('study-canvas')){width=800;x=-736;}
  stage.style.transform=`scale(${scene.clientWidth/width}) translate(${x}px,${y}px)`;
 }
 const observer=new ResizeObserver(entries=>entries.forEach(e=>scale(e.target)));document.querySelectorAll('.photo-scene').forEach(e=>{observer.observe(e);scale(e)});mobile.addEventListener('change',()=>document.querySelectorAll('.photo-scene').forEach(scale));
})();
