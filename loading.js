// Wait for the selected assets before a visitor can start the cinematic route.
if(!reduced)(async()=>{
 const root=document.documentElement;
 const controller=new AbortController();
 const {signal}=controller;
 let timeout;
 const deadline=new Promise((_,reject)=>{
   timeout=setTimeout(()=>reject(new Error('Loading timed out')),120000);
 });
 const screen=$('#loading-screen');
 const content=all('body > header, body > main, body > footer, #cookie');
 content.forEach(node=>node.inert=true);
 screen.hidden=false;

 // Mobile data saving can suppress loadeddata even for a downloaded clip.
 // The poster covers decoding when this event isn't available.
 function waitForFrame(element,url){
   return new Promise((resolve,reject)=>{
     let frameTimeout;
     function cleanup(){
       clearTimeout(frameTimeout);
       element.removeEventListener('loadeddata',ready);
       element.removeEventListener('error',failed);
       signal.removeEventListener('abort',failed);
     }
     function ready(){cleanup();resolve()}
     function failed(){cleanup();reject(new Error('Video not ready'))}
     if(signal.aborted){failed();return}
     element.addEventListener('loadeddata',ready,{once:true});
     element.addEventListener('error',failed,{once:true});
     signal.addEventListener('abort',failed,{once:true});
     element.preload='auto';
     element.autoplay=false;
     element.src=url;
     frameTimeout=setTimeout(ready,750);
   });
 }

 async function prepareVideo(element,url){
   if(location.protocol==='file:')return waitForFrame(element,url);
   const response=await fetch(url,{signal});
   if(!response.ok)throw new Error('Video download failed');
   const source=URL.createObjectURL(await response.blob());
   try{
     await waitForFrame(element,source);
   }catch(error){
     URL.revokeObjectURL(source);
     throw error;
   }
   return source;
 }

 function decode(url){
   const img=new Image();
   img.src=url;
   return img.decode();
 }
 function backgrounds(selector,pseudo){
   const value=getComputedStyle($(selector),pseudo).backgroundImage;
   return Array.from(value.matchAll(/url\("(.*?)"\)/g),match=>match[1]);
 }

 try{
   const figures=[...gallery.querySelectorAll('img'),...all('header img, footer img')];
   figures.forEach(img=>img.loading='eager');
   const scenery=[video.poster,'assets/rim.webp',
     ...backgrounds('.gift-photo'),...backgrounds('.dusk'),
     ...backgrounds('.tracery'),...backgrounds('#questions','::after')];
   const assets=Promise.all([
     document.fonts.ready,story.preload(prepareVideo),
     ...figures.map(img=>img.decode()),...Array.from(new Set(scenery),decode)
   ]);
   let name=movieLayout();
   let source;
   await Promise.race([deadline,Promise.all([
     assets,prepareVideo(video,movieURL(name)).then(url=>{source=url})
   ])]);
   while(name!==movieLayout()){
     if(source)URL.revokeObjectURL(source);
     name=movieLayout();
     source=await Promise.race([deadline,prepareVideo(video,movieURL(name))]);
   }
   video.dataset.layout=name;
   timeline.sync();
   root.classList.remove('loading');
   content.forEach(node=>node.inert=false);
   screen.hidden=true;
   syncFilm();
   dispatchEvent(new Event('show-ready'));
 }catch(error){
   controller.abort();
   $('#loading-status').textContent='Не удалось загрузить прогулку. Обновите страницу и попробуйте ещё раз.';
   $('#loading-fallback').hidden=false;
 }finally{
   clearTimeout(timeout);
 }
})();
