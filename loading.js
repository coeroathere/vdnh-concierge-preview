// Queue the show in phases so the opening movie gets the connection to itself.
if(preparing())(async()=>{
 const root=document.documentElement;
 const status=$('#loader-status');
 const alternative=$('#loader-alternative');
 const content=all('body > header, body > main, body > footer, #cookie');
 content.forEach(node=>node.inert=true);
 const controller=new AbortController();
 const {signal}=controller;
 const sources=[];
 let deadline;
 const limit=new Promise((_,reject)=>{
   deadline=setTimeout(()=>reject(new Error('Show load timed out')),150000);
 });

 async function loadVideo(element,url){
   let source=url;
   if(location.protocol!=='file:'){
     const response=await fetch(url,{signal});
     if(!response.ok)throw new Error('Could not load '+url);
     source=URL.createObjectURL(await response.blob());
     sources.push(source);
   }
   await new Promise((resolve,reject)=>{
     function cleanup(){
       clearTimeout(timer);
       element.removeEventListener('loadeddata',ready);
       element.removeEventListener('error',failed);
       signal.removeEventListener('abort',failed);
     }
     function ready(){cleanup();resolve()}
     function failed(){cleanup();reject(new Error('Video unavailable '+url))}
     let timer;
     if(signal.aborted){failed();return}
     element.addEventListener('loadeddata',ready,{once:true});
     element.addEventListener('error',failed,{once:true});
     signal.addEventListener('abort',failed,{once:true});
     element.autoplay=false;
     element.preload='auto';
     element.src=source;
     // On HTTP the entire file is local by this point. Some phones suppress
     // loadeddata for hidden videos. The poster covers that case.
     if(source!==url)timer=setTimeout(ready,750);
   });
 }

 function decode(url){
   const img=new Image();
   img.src=url;
   return img.decode();
 }
 async function prepare(){
   await Promise.all([document.fonts.ready,decode(video.poster)]);
   status.textContent='Загружаем вступление';
   let layout;
   do{
     layout=movieLayout();
     await loadVideo(video,movieURL(layout));
     if(layout!==movieLayout()&&video.src.startsWith('blob:'))URL.revokeObjectURL(video.src);
   }while(layout!==movieLayout());
   video.dataset.layout=layout;

   status.textContent='Готовим переходы';
   await story.prepareLogoSheets();
   await story.prepareClips(loadVideo);
   await story.prepareSceneImages();
   story.warmMap();

   status.textContent='Готовим маршруты';
   const portrait=phoneCrop.matches?'portrait/':'';
   await Promise.all([decode('assets/'+portrait+'cabin.webp'),decode('assets/'+portrait+'fountain-night.webp'),
     decode('assets/rim.webp'),loadCardMedia()]);
 }
 try{
   await Promise.race([prepare(),limit]);
   timeline.sync();
   root.classList.remove('preparing');
   content.forEach(node=>node.inert=false);
   syncFilm();
   dispatchEvent(new Event('show-ready'));
 }catch(error){
   controller.abort();
   sources.forEach(url=>URL.revokeObjectURL(url));
   status.textContent='Прогулка не загрузилась';
   alternative.textContent='Открыть текстовую версию';
   root.classList.add('load-failed');
 }finally{
   clearTimeout(deadline);
 }
})();
