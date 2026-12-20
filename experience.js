// The last chapter uses the same aperture, feather and contour timing as the first one.
(() => {
 const section=$('#winter'), stage=$('.winter-stage'), layer=$('#winter-view');
 const snow=$('#snow'), ctx=snow.getContext('2d'), dusk=$('.dusk'), copy=$('.winter-copy'), evening=$('.december');
 const clamp=n=>Math.min(1,Math.max(0,n));
 const ramp=(t,a,b)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)};
 const flakes=Array.from({length:220},(_,i)=>{
   const z=(i+.45)/220;
   return {x:Math.random(),y:Math.random(),phase:Math.random()*6.28,z,
     radius:.55+z**4*3.3,speed:13+z*z*68};
 });
 const sprites=[0,1,2].map(i=>{
   const disk=document.createElement('canvas');disk.width=disk.height=48;
   const dc=disk.getContext('2d'),g=dc.createRadialGradient(24,24,0,24,24,24);
   g.addColorStop(0,'#fffcf8');g.addColorStop([.64,.41,.19][i],'#eff7ffce');
   g.addColorStop(1,'#e3efff00');dc.fillStyle=g;dc.fillRect(0,0,48,48);return disk;
 });
 let snowing=false,lastTime=0,raf=0,time=0,width,height,progress=-1;
 function fall(now){
   raf=0;if(!snowing||document.hidden||reduced)return;
   time+=Math.min(.045,(now-lastTime)/1000);lastTime=now;
   ctx.clearRect(0,0,width,height);
   for(const f of flakes){
     if(width<650&&f.z<.4)continue;
     const drift=time*(6+f.z*14)+Math.sin(f.phase+time*.67)*(7+19*f.z);
     const x=((f.x*width+drift+width+28)%(width+28))-14, y=((f.y*height+time*f.speed)%(height+28))-14;
     const r=f.radius*(f.z>.9?2.45:1.55);
     ctx.globalAlpha=(.28+f.z*.48)*(f.z>.9?.64:1);
     ctx.drawImage(sprites[f.z>.9?2:f.z>.48?1:0],x-r,y-r,2*r,2*r);
   }
   raf=requestAnimationFrame(fall);
 }
 function resume(){if(!raf&&snowing&&!document.hidden)raf=requestAnimationFrame(fall)}
 function season(t,arrival){
   if(t>0||progress!==t||layer.width!==$('#world').width||layer.height!==$('#world').height){
     story.winterScene(layer,t);progress=t;
   }
   const emerge=ramp(t,.60,.88);
   // Snow starts once and keeps its own forward-running clock for this page visit.
   if(!snowing&&t>=.64){snowing=true;snow.classList.add('falling');resume()}
   stage.style.setProperty('--night',ramp(t,.45,.82));
   copy.inert=emerge<.72;
   copy.style.visibility=emerge?'visible':'hidden';
   lines.show(copy,emerge,0,clamp((t-.6)/.4));
   lines.show(evening,arrival,ramp(t,.01,.25),.65*arrival+.35*clamp(t/.25));
   dusk.style.transform='scale('+(1+.15*(1-arrival)+.22*ramp(t,0,.56))+')';
 }
 if(!reduced){
   function sizeSnow(){
     width=innerWidth;height=innerHeight;
     const scale=Math.min(1.6,devicePixelRatio);
     snow.width=width*scale;snow.height=height*scale;ctx.setTransform(scale,0,0,scale,0,0);
   }
   let timer;
   sizeSnow();
   addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(sizeSnow,110)});
   document.addEventListener('visibilitychange',resume);
   chapters.init(season);
   addEventListener('load',()=>chapters.redraw());
 }
 // Store only the media preference, and only after the visitor opts in.
 const notice=$('#cookie');
 let consent;
 try{consent=localStorage.getItem('vdnh.video-consent')}catch{}
 let showSettings=false;
 notice.hidden=consent==='yes';
 const options=$('#preferences'),configure=$('#configure'),auto=$('#autoplay');
 function settings(open){
   options.hidden=!open;
   configure.setAttribute('aria-expanded',String(open));
   $('#allow').textContent=open?'Сохранить':'Принять';
   auto.checked=!manualPause;
 }
 configure.onclick=()=>settings(options.hidden);
 $('#privacy-settings').onclick=()=>{showSettings=true;notice.hidden=false;settings(true);auto.focus({preventScroll:true})};
 function choose(save){
   if(!options.hidden){manualPause=!auto.checked;syncFilm()}
   try{
     if(save){localStorage.setItem('vdnh.video-consent','yes');rememberVideo(manualPause)}
     else{localStorage.removeItem('vdnh.video-consent');localStorage.removeItem('vdnh.pause')}
   }catch{}
   notice.hidden=true;consent='answered';showSettings=false;settings(false);
 }
 $('#allow').onclick=()=>choose(true);
 $('#reject').onclick=()=>choose(false);
 function locationState(){
   document.body.classList.toggle('at-start',scrollY<30);
   if(!showSettings)notice.hidden=!!consent||scrollY>70;
   story.stage.classList.toggle('leaving',!reduced&&scrollY>3);
 }
 locationState();
 addEventListener('scroll',locationState,{passive:true});
 // A visitor can watch the whole scroll path without losing manual control.
 const start=$('#tour-start');
 let trip;
 function cancel(){
   if(!trip)return;
   trip.kill();trip=null;video.playbackRate=1;document.body.classList.remove('touring');
 }
 function tour(){
   if(reduced){location.assign('?motion=on#tour');return}
   window.sceneSteps?.cancel();
   cancel();
   const pos={y:0},vh=scrollUnit();
   document.body.classList.add('touring');
   const slide=(top,duration,ease='none')=>trip.to(pos,{y:top,duration,ease});
   trip=gsap.timeline({onUpdate:()=>scrollTo(0,pos.y),onComplete:cancel});
   // During the guided preview keep the tracking shot moving until the mask covers it.
   // The full montage runs at its normal speed during manual browsing.
   if(!video.paused){
     if(video.currentTime>.25)video.currentTime=0;
     video.playbackRate=.46;
   }
   slide(0,1.9);
   slide(2.42*vh,7.3);
   trip.call(()=>{video.playbackRate=1});
   slide(story.distance(1.17)*vh,1.35,'sine.out');
   slide(story.distance(1.62)*vh,2.1,'sine.inOut');
   slide(story.distance(1.90)*vh,2.05,'sine.in');
   slide(story.distance(2.39)*vh,2.25,'sine.out');
   slide(story.distance(3.12)*vh,3.8,'power1.inOut');
   slide(story.distance(3.75)*vh,1.9);
   slide(story.distance(4.9)*vh,3.4,'power1.out');
   slide(routeLanding(),3,'power1.inOut');
   slide(routeStart()+routeTravel(),2.6);
   slide(chapters.target('gift'),4.6,'sine.inOut');
   slide(chapters.target('questions'),4.6,'sine.inOut');
   if(stepMode)trip.to($('#questions'),{scrollTop:()=>$('#questions').scrollHeight-$('#questions').clientHeight,duration:2.1,ease:'power1.inOut'});
   else slide(chapters.target('faqEnd'),2.1,'power1.inOut');
   slide(chapters.target('night'),4.9,'sine.inOut');
   slide(chapters.target('winter'),5.6,'sine.inOut');
 }
 if(reduced)start.lastElementChild.textContent='Включить эффекты';
 start.onclick=tour;
 for(const type of ['wheel','touchstart','pointerdown','keydown'])addEventListener(type,cancel,{passive:true});
 if(location.hash==='#tour')addEventListener('load',()=>{
   try{history.replaceState(null,'',location.href.split('#')[0])}catch{}
   tour();
 },{once:true});
})();
