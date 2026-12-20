// Optional scene-by-scene navigation. The same renderer and scroll coordinates
// are used for hand scrolling, these short trips and the full guided tour.
if(stepMode)window.sceneSteps=(()=>{
 document.documentElement.classList.add('stepped');
 const faq=$('#questions');
 const shot=p=>unit*story.distance(p);
 const at=name=>chapters.target(name);
 function stops(){
   // Duration belongs to the interval ending here, in either direction.
   const list=[
     ['home',0,0],['family',shot(1.09),2.45],['service',shot(1.62),1.12],
     ['gate',shot(2.36),1.22],['lounge',shot(4.89),3.55],
     ['routes',routeLanding(),1.42],['gift',at('gift'),1.42],
     ['questions',at('questions'),1.35]
   ];
   list.push(['night',at('night'),1.48],['winter',at('winter'),1.85]);
   const bottom=document.documentElement.scrollHeight-innerHeight;
   for(let y=at('winter')+.78*unit;y<bottom-.15*unit;y+=.78*unit)
     list.push(['footer'+list.length,y,.55]);
   list.push(['contacts',bottom,.68]);
   return list;
 }
 let tween=null,destination=null;
 function cancel(){
   tween?.kill();
   tween=null;destination=null;
 }
 function reflow(){
   if(!destination)return;
   const next=stops().find(row=>row[0]===destination[0]);
   if(!next){cancel();return}
   if(!tween&&Math.abs(scrollY-destination[1])<2)scrollTo(0,next[1]);
   destination=next;
 }
 // Overlapping curves slow the flight at the map title without stopping.
 const flight=t=>.3*smoothStep(t/.5)+.7*smoothStep((t-.41)/.59);
 function step(direction){
   if(tween)return;
   const list=stops(),from=scrollY;
   let i=direction>0?0:list.length-1;
   while(list[i]&&(list[i][1]-from)*direction<=2)i+=direction;
   if(!list[i])return;
   destination=list[i];
   const [scene,,duration]=list[direction>0?i:i+1]||['',0,.6];
   const ease=scene!=='lounge'?'sine.inOut':direction>0?flight:t=>1-flight(1-t);
   const move={progress:0};
   tween=gsap.to(move,{progress:1,duration,ease,
     onUpdate:()=>scrollTo(0,from+(destination[1]-from)*move.progress),
     onComplete:()=>{tween=null}
   });
 }
 function blocked(){
   return !!document.querySelector('dialog[open]')||window.visualViewport?.scale>1.01;
 }
 // Keep a gesture inside the real scroll container until the next gesture.
 // Reaching the last answer in a fling must never trigger the night scene.
 function canRead(direction){
   if(tween||faq.inert)return false;
   return direction>0?faq.scrollTop+faq.clientHeight<faq.scrollHeight-1:faq.scrollTop>1;
 }
 // Treat the decaying wheel events after a trackpad flick as the same gesture.
 let lastWheel=-Infinity,delta=0,consumed=false,reading=false;
 addEventListener('wheel',e=>{
   if(e.defaultPrevented||e.ctrlKey||e.shiftKey||blocked()||Math.abs(e.deltaX)>=Math.abs(e.deltaY))return;
   if(e.timeStamp-lastWheel>175){
     delta=0;consumed=!!tween;
     reading=faq.contains(e.target)&&canRead(e.deltaY);
   }
   lastWheel=e.timeStamp;
   if(reading&&faq.contains(e.target))return;
   e.preventDefault();
   if(consumed)return;
   delta+=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?unit:1);
   if(Math.abs(delta)<12)return;
   consumed=true;
   step(Math.sign(delta));
 },{passive:false});
 let finger=null;
 addEventListener('touchstart',e=>{
   const t=e.touches[0];
   finger=e.touches.length===1&&!blocked()?{x:t.clientX,y:t.clientY,used:!!tween,inFAQ:faq.contains(e.target)}:null;
 },{passive:true});
 addEventListener('touchmove',e=>{
   if(!finger||e.touches.length!==1||blocked())return;
   const t=e.touches[0],dx=t.clientX-finger.x,dy=finger.y-t.clientY;
   if(finger.inFAQ&&!finger.used&&canRead(dy)){finger=null;return}
   if(e.cancelable)e.preventDefault();
   if(finger.used)return;
   if(Math.abs(dx)>Math.max(8,Math.abs(dy))){finger.used=true;return}
   if(Math.abs(dy)<26)return;
   finger.used=true;
   step(Math.sign(dy));
 },{passive:false});
 for(const type of ['touchend','touchcancel'])addEventListener(type,()=>{finger=null},{passive:true});
 addEventListener('keydown',e=>{
   if(e.defaultPrevented||blocked()||e.altKey||e.ctrlKey||e.metaKey||
      e.target.closest('input,textarea,select,[contenteditable]'))return;
   if(e.key===' '&&e.target.closest('a,button,summary'))return;
   const direction={ArrowDown:1,PageDown:1,ArrowUp:-1,PageUp:-1,' ':e.shiftKey?-1:1}[e.key];
   if(!direction){
     if(e.key==='Home'||e.key==='End')cancel();
     return;
   }
   e.preventDefault();
   if(canRead(direction)){
     faq.scrollBy(0,direction*(e.key.startsWith('Arrow')?64:faq.clientHeight*.72));
     return;
   }
   if(!e.repeat)step(direction);
 });
 return {cancel,reflow};
})();
