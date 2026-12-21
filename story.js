// The same frame coordinates drive the aperture, the pen and the light trails.
const story = (() => {
 const stone=document.querySelector('#stone'), rock=stone.getContext('2d');
 const M=window.portalMath, canvas=document.getElementById('world'),
       stage=document.querySelector('.stage'), video=document.getElementById('film'),
       reduced=stillMode;
 const c=canvas.getContext('2d');
 let w,h,unit,last=0;
 const hero=document.getElementById('hero'), deck=document.querySelector('.deck'),veil=document.querySelector('.veil'),
       captions=[...document.querySelectorAll('.scene')];
 const clamp=t=>Math.max(0,Math.min(1,t));
 const time=(p,a,b)=>clamp((p-a)/(b-a));
 const smooth=t=>t*t*(3-2*t);
 const mix=(p,a,b)=>smooth(time(p,a,b));
 const shape=new Path2D(M.KEYHOLE_PATH);
 // Keep the original particle order. Skip particles outside this frame's time range.
 const dustByFrame=Array.from({length:176},()=>[]);
 if(!reduced)for(const mote of M.SPECKS){
   for(let frame=Math.max(0,Math.floor(mote.birth));frame<=Math.min(175,Math.floor(mote.birth+mote.life));frame++){
     dustByFrame[frame].push(mote);
   }
 }
 const lengthPath=document.createElementNS('http://www.w3.org/2000/svg','path');
 lengthPath.setAttribute('d',M.KEYHOLE_PATH);
 const perimeter=lengthPath.getTotalLength();
 const images={};
 const imageThresholds=[['arrival',.08],['guide',.52],['arch',.93],['map',1.72],['room',2.45],['winter-2027',4.72]];
 for(const [key] of imageThresholds){
   const image=images[key]=new Image();
   image.decoding='async';
   image.onload=()=>{
     if(key==='winter-2027')window.chapters?.redraw?.();
     else invalidate();
   };
 }
 function loadScene(key,image){
   const portrait=phoneCrop.matches&&key!=='map'&&key!=='room';
   image.src='assets/'+(portrait?'portrait/':'')+(key==='map'?'map-light':key)+'.webp';
   image.decode().catch(()=>{});
 }
 phoneCrop.addEventListener('change',()=>{
   for(const [key,image] of Object.entries(images)){
     if(image.hasAttribute('src')&&key!=='map'&&key!=='room')loadScene(key,image);
   }
 });
 function prepareImages(p){
   for(const [key,threshold] of imageThresholds){
     const image=images[key];
     if(p>=threshold&&!image.hasAttribute('src')){
       loadScene(key,image);
     }
   }
 }
 const sparks=[];
 for (const [light,rim] of [['#fff5cd','#ffca62'],['#fff2e3','#e6ab5e']]){
   const node=document.createElement('canvas');node.width=node.height=48;
   const a=node.getContext('2d'),g=a.createRadialGradient(24,24,0,24,24,24);
   for(const [t,col] of [[0,light],[.22,light],[.32,rim+'ac'],[.56,rim+'35'],[1,rim+'00']]) g.addColorStop(t,col);
   a.fillStyle=g;a.fillRect(0,0,48,48);sparks.push(node);
 }
 // The footage advances in real time. Scroll controls the lens and the cut,
 // so slowing down never causes a decoder seek on every wheel tick.
 const clips={};
 let allowed=false,lastPaint=0,pending=0;
 // Several assets may finish decoding together. The scroll frame has priority.
 function invalidate(){
   if(pending)return;
   pending=requestAnimationFrame(()=>{
     pending=0;paint(last);
   });
 }
 function present(shot){
   if(!shot.active||!allowed||shot.el.paused)return;
   if(performance.now()-lastPaint>12)invalidate();
   schedule(shot);
 }
 function schedule(shot){
   const el=shot.el;
   if(shot.frame!=null||el.paused)return;
   const update=()=>{shot.frame=null;present(shot)};
   shot.frame=el.requestVideoFrameCallback?el.requestVideoFrameCallback(update):requestAnimationFrame(update);
 }
 function playClip(shot){
   const el=shot.el;
   if(!shot.active||!allowed){
     el.pause();
     if(shot.frame!=null){
       if(el.cancelVideoFrameCallback)el.cancelVideoFrameCallback(shot.frame);
       else cancelAnimationFrame(shot.frame);
       shot.frame=null;
     }
     return;
   }
   if(!el.ended)el.play().then(()=>schedule(shot)).catch(()=>{});
 }
 function enableClips(on){
   if(allowed===on)return;
   allowed=on;
   Object.values(clips).forEach(playClip);
 }
 if(!reduced)for(const [id,from,to,prefetch] of [['arrival',.595,1.34,.10],['guide',1.12,2.1,.64]]){
   const el=document.createElement('video');
   el.muted=true;el.playsInline=true;el.preload='auto';
   clips[id]={el,id,from,to,prefetch,active:false,rewindWhenDistant:false};
   el.addEventListener('loadeddata',()=>{if(clips[id].active)invalidate()});
   el.addEventListener('ended',()=>{if(clips[id].active)invalidate()});
 }
 function selectClips(p){
   for(const shot of Object.values(clips)){
     if(p>=shot.prefetch&&p<shot.to&&!shot.el.hasAttribute('src')){
       shot.el.src='assets/'+shot.id+'.mp4?v=4';
     }
     const active=p>=shot.from&&p<shot.to;
     if(shot.active!==active){
       shot.active=active;
       if(active)shot.rewindWhenDistant=true;
       playClip(shot);
     }
     // A small reversal at the edit point should resume from the current frame.
     if(shot.rewindWhenDistant&&p<shot.from-.26){
       shot.rewindWhenDistant=false;
       if(shot.el.currentTime>0)shot.el.currentTime=0;
     }
   }
 }
 function picture(key,z=1,x=.5,y=.5,ctx=c) {
    const clip=clips[key]?.el;
    const im=clip?.readyState>=2&&clip.videoWidth?clip:images[key];
    const iw=im.videoWidth||im.naturalWidth,ih=im.videoHeight||im.naturalHeight;
    if(!iw||!ih)return;
    const k=Math.max(w/iw,h/ih)*z;
    const a=iw*k,b=ih*k;
    ctx.drawImage(im,(w-a)*x,(h-b)*y,a,b);
 }
 function shade(dark,light,full=false,c=canvas.getContext('2d'),strength=1) {
   c.save();c.globalAlpha*=strength;
   const mobile=w/h<.94;
   const g=c.createLinearGradient(0,0,mobile?0:w,mobile?h:0);
   g.addColorStop(0,mobile?light:dark);g.addColorStop(mobile?.86:.8,mobile?dark:light);
   c.fillStyle=g;c.fillRect(0,0,w,h);
   const v=c.createLinearGradient(0,0,0,h);
   v.addColorStop(0,'#050d1585');v.addColorStop(.28,'#1716130d');v.addColorStop(1,full?'#1318199c':'#11141742');
   c.fillStyle=v;c.fillRect(0,0,w,h);c.restore();
 }
 function view(key,p,c=canvas.getContext('2d')) {
    if(key==='winter'){
      picture('winter-2027',1.09-.09*mix(p,.16,1),w/h<1?.665:.60,.34,c);
    }else if(key==='arrival'){
      picture(key,1.015+.17*mix(p,.59,1.34),.5,.52,c);
      shade('#1119213a','#18171508',false,c);
    }else if(key==='arch'){
      picture(key,1.005+mix(p,1.88,2.48)*.075,.5,.5,c);
      shade('#161611bc','#2718060d',false,c);
    }else if(key==='guide'){
      const drift=mix(clips.guide?.el.currentTime||0,.25,3.2);
      picture(key,1.015+.20*mix(p,1.12,2.1),w/h<1?.5+.103*drift:.52,.39,c);
      shade('#0c171bd1','#2217090a',false,c);
    }else{
      picture('room',1+.37*mix(p,3.5,5.5),.57,.63,c);
      const lights=1-mix(p,4.38,4.79);
      shade('#13171998','#161a1c50',true,c,1-.74*lights);
    }
 }
 // Mask is rendered below the outlines. Feathering only touches a quarter-size alpha buffer.
 const matte=document.createElement('canvas'), a=matte.getContext('2d');
 function portal(progress,key,p,c=canvas.getContext('2d')){
   if(progress<=0)return;
   if(progress>=1){view(key,p,c);return}
   const f=84+91*progress, fit=M.openingKeyholeFit(f), k=M.kFront(f),
         scale=(key==='arrival'?unit:Math.hypot(w,h)/4200)*fit, radius=scale*M.K*k*Math.max(.02,M.maskGrow(f));
   // The family's shot is opaque as soon as the opening reaches a few pixels.
   const isArrival=key==='arrival';
   const alpha=isArrival ? .96+.04*mix(f,92,98) : Math.max(M.openingMaskOpacity(f),.72*smooth(time(f,84,100)));
   if(f>=137)view(key,p,c);
   else if(f>92){
     // Destination is initially transparent. For a second reveal keep the outgoing plate under it.
     const aa=matte.width/w,bb=matte.height/h;
     a.clearRect(0,0,matte.width,matte.height);
     a.save();a.translate(matte.width/2,matte.height/2);
     const edge=M.featherPx(f)*M.openingMaskFeather(f)*scale*aa;
     if(blurEnabled)a.filter='blur('+Math.min(isArrival?1.8:16,isArrival?edge*.52:edge)+'px)';
     a.scale(aa*radius,bb*radius);a.translate(-M.CXB,-M.CYB);a.fillStyle='white';a.fill(shape);a.restore();
     view(key,p,c);
     c.save();c.globalAlpha=alpha;c.globalCompositeOperation='destination-in';c.drawImage(matte,0,0,w,h);c.restore();
     // Cut the alpha layer itself. The leading edge follows the iris, even on reverse scroll.
     if(key==='arrival'){
       logo.save();logo.globalCompositeOperation='destination-out';
       logo.drawImage(matte,0,0,w,h);logo.restore();
     }
   }
   c.save();c.translate(w/2,h/2);c.globalCompositeOperation='screen';
   for(const line of M.lineScalesAt(f)){
     const k=scale*M.K*line.k;
     if(42.57*k>Math.hypot(w,h)*.53) continue;
     c.save();c.scale(k,k);c.translate(-M.CXB,-M.CYB);
     if(f<92){
       // Start at the original three o'clock point. Expose the end of the same path first.
       const length=perimeter*M.drawP(f);
       c.setLineDash([perimeter,perimeter]);
       c.lineDashOffset=length-perimeter;
     }
     c.lineCap='round';
     const base=Math.max(1.05,1.7*scale+Math.min(3,k*.15));
     for(const [weight,op] of [[7,.09],[2.5,.23],[1,.84]]){
       c.strokeStyle=weight>1?'#fbd699':'#f8efdc';c.lineWidth=weight*base/k;
       c.globalAlpha=op*line.op;c.stroke(shape);
     }
     c.restore();
   }
   const fade=M.stackFade(f);
   for(const m of dustByFrame[Math.floor(f)]){
     if(f<m.birth||f>m.birth+m.life)continue;
     const pt=M.dustAt(m,f);
     if(pt.a<.01||pt.reach>2600)continue;
     const x=(pt.x-M.CX)*scale,y=(pt.y-M.CY)*scale;
     if(Math.abs(x)>w/2+40||Math.abs(y)>h/2+40)continue;
     const r=Math.max(1.1,pt.rad*scale*3);
     c.globalAlpha=Math.min(1,pt.a*fade);
     c.drawImage(sparks[m.id%2],x-r,y-r,2*r,2*r);
   }
   c.restore();
 }
 // Incoming footage and its shading dissolve as a single layer.
 const plate=document.createElement('canvas'),layer=plate.getContext('2d');
 function cut(key,p,start,end){
   if(p<=start)return;
   if(p>=end){view(key,p);return}
   layer.clearRect(0,0,w,h);
   view(key,p,layer);
   c.save();c.globalAlpha=mix(p,start,end);c.drawImage(plate,0,0);c.restore();
 }
 // The map stays behind the stonework until the next keyhole opens on the lounge.
 function mapView(p,ctx){
   const move=mix(p,2.48,4.27),defocus=mix(p,3.32,4.12);
   ctx.save();
   if(blurEnabled&&defocus>0)ctx.filter='blur('+(defocus*4)+'px)';
   picture('map',1.02+move*.09,.40+move*.05,.5,ctx);
   ctx.restore();
   ctx.fillStyle='rgba(22,25,25,'+(.03+.14*defocus)+')';ctx.fillRect(0,0,w,h);
   const top=ctx.createLinearGradient(0,0,0,h*.22);
   top.addColorStop(0,'#1c292a62');top.addColorStop(1,'#1c292a00');
   ctx.fillStyle=top;ctx.fillRect(0,0,w,h*.22);
 }
 // Opening of the inner arch in IMG_5268, measured against an 860 × 574 preview.
 const opening=new Path2D('M377 512 V380 A48 47 0 0 1 473 380 V512Z');
 const masonry=new Path2D(opening);
 masonry.rect(0,0,860,574);
 function archFlight(p){
   const q=mix(p,1.49,2.89), z=1.08*Math.exp(q*2.52);
   const ratio=Math.max(w/860,h/574)*z;
   const x=(w-860*ratio)/2+q*5*ratio;
   const y=(h-574*ratio)/2-q*130*ratio;
   if(!images.arch.naturalWidth)return;
   rock.save(); rock.translate(x,y); rock.scale(ratio,ratio);
   rock.globalAlpha=1-mix(p,2.44,2.86);
   // Keep the doorway and its mask in the original 860-unit coordinate space.
   // The portrait asset contains the middle 1200 of the original 3000 pixels.
   const inset=images.arch.naturalWidth===1200?258:0;
   // The doorway and stonework are disjoint, with an identical projection.
   if(p<1.78){
     rock.save();rock.clip(opening);
     rock.globalAlpha=1-mix(p,1.49,1.78);
     rock.drawImage(images.arch,inset,0,860-2*inset,574);rock.restore();
   }
   rock.clip(masonry,'evenodd');
   rock.drawImage(images.arch,inset,0,860-2*inset,574);
   rock.fillStyle='rgba(20,20,19,'+(.34*mix(p,1.49,1.83))+')';rock.fillRect(0,0,860,574);
   rock.restore();
   if(p<1.88){
     rock.save();rock.globalAlpha=1-mix(p,1.49,1.88);
     shade('#161611bc','#2718060d',false,rock);rock.restore();
   }
   const depth=mix(p,2.06,2.76);
   stone.style.filter='saturate(1.15) contrast(1.045)'+(blurEnabled&&depth>.001?' blur('+(depth*19)+'px)':'');
 }
 // Silhouette measured in the 860 × 573 preview of 05 2.jpg. Reuse the
 // projected pixels over the heading, so both sides of the edge stay aligned.
 const sofa=new Path2D('M310 574V317L329 315 329 298Q344 296 369 298L377 298 379 295 416 293 424 292 449 293 454 291 463 293 482 289 506 293 528 293 570 297 622 301 672 306 678 301 746 306 744 324 758 326 758 574Z');
 function loungeEntrance(p){
   const occlude=p>4.38&&p<4.46;
   if(!occlude)return;
   stone.style.visibility='visible';stone.style.filter=canvas.style.filter;stone.style.zIndex=1;
   rock.clearRect(0,0,w,h);
   const k=Math.max(w/860,h/573)*(1+.37*mix(p,3.5,5.5));
   const transform=new DOMMatrix([k,0,0,k,(w-860*k)*.57,(h-573*k)*.63]);
   const cut=new Path2D();cut.addPath(sofa,transform);
   rock.save();
   rock.globalAlpha=1-mix(p,4.22,4.46);
   rock.clip(cut);rock.drawImage(canvas,0,0);rock.restore();
 }
 function display(el,opacity,y=0,x=0,size=1) {
   el.style.visibility=opacity>.01?'visible':'hidden';
   el.inert=opacity<.6;
   el.style.opacity=opacity;
   el.style.transform='translate3d('+x+'%, '+y+'%, 0) scale('+size+')';
 }
 function showCaption(el,p,enterFrom,enterTo,exitFrom,exitTo){
   const active=p>=enterFrom&&p<exitTo;
   display(el,active?1:0,-50);
   if(active)window.lines?.show(el,time(p,enterFrom,enterTo),time(p,exitFrom,exitTo),time(p,enterFrom,exitTo));
 }
 // The chapter order and scroll distance share one timeline on all viewports.
 const keys=[[0,0],[.12,.28],[.54,1.52],[.79,2.14],[1.04,2.48],[1.18,2.81],[1.62,3.52],[1.88,3.93],[2.12,4.27],[2.48,4.78],[3.04,5.64],[3.36,6.21],[3.84,6.97],[4.4,7.58],[4.95,8.35],[5.5,9]];
 function interpolate(value,i){
   let j=1;while(j<keys.length-1&&value>keys[j][i])j++;
   const a=keys[j-1],b=keys[j],q=time(value,a[i],b[i]);
   return a[1-i]+q*(b[1-i]-a[1-i]);
 }
 const distance=p=>interpolate(p,0), frameAt=y=>interpolate(y,1);
 const finish=distance(5.5);
 const lockup=document.querySelector('#lockup'), logo=lockup.getContext('2d');

 // Registered, tightly packed 480 x 150 frames derived from the approved web cut.
 // The animation clock stays unchanged. Each sheet holds up to 16 frames.
 const plateURL=i=>'assets/intro/plate-'+i+'.webp?v=9';
 const logoScale=1280/480;
 const panels=reduced?[]:Array.from({length:Math.ceil(introFrames.length/16)},(_,i)=>{
   const img=new Image();
   img.decoding='async';
   img.onload=()=>{if(last>0&&last<1.1)invalidate()};
   return img;
 });
 function firstReveal(p){
   // The first frames develop while the title is receding. Keep the original clock from frame 84.
   const f=Math.min(175,Math.max(84*p/.5508,(p-.09)*175/.96));
   const cell=Math.floor(f), panel=cell>>4, grid=panels[panel];
   if(p>0){
     for(let i=panel;i<Math.min(panel+4,panels.length);i++){
       if(!panels[i].hasAttribute('src')){
         panels[i].src=plateURL(i);
         panels[i].decode().catch(()=>{});
       }
     }
   }
   lockup.style.visibility=f>0&&f<introFrames.length?'visible':'hidden';
   if(f>0&&f<introFrames.length){
     logo.clearRect(0,0,w,h);
     if(grid?.naturalWidth){
       const [sx,sy,sw,sh,x,y]=introFrames[cell];
       const k=logoScale*unit;
       logo.drawImage(grid,sx,sy,sw,sh,
         w/2-639.5*unit+x*k,h/2-199.5*unit+y*k,sw*k,sh*k);
     }
   }
   if(f>84)portal(time(f,84,175),'arrival',p);
 }
 function paint(p){
   if(pending){cancelAnimationFrame(pending);pending=0}
   last=p;if(!w||reduced)return;lastPaint=performance.now();prepareImages(p);selectClips(p);
   const leave=mix(p,0,.15);
   display(hero,leave<1?1:0);
   if(leave<1)window.lines?.show(hero,1,leave,.5);
   display(deck,1-leave,-leave*28);
   video.style.transform='scale('+(1.002+.18*mix(p,0,.85))+')';
   veil.style.setProperty('--sky',1-mix(p,0,.53));
   video.style.visibility=p>=.85?'hidden':'visible';
   const tone=mix(p,1.88,2.1);
   const grade='saturate('+(1+.15*tone)+') contrast('+(1+.045*tone)+')';
   canvas.style.filter=grade+(blurEnabled&&p>5.04?' blur('+(mix(p,5.04,5.5)*5)+'px)':'');
   stone.style.zIndex='auto';
   const flight=p>=2.48&&p<3.36;
   stone.style.visibility=flight?'visible':'hidden';
   if(flight)rock.clearRect(0,0,w,h);
   c.clearRect(0,0,w,h);
   if(p>=1.05)lockup.style.visibility='hidden';
   if(p<1.05)firstReveal(p);
   else if(p<2.48){
     if(p<1.34)view('arrival',p);
     if(p<2.10)cut('guide',p,1.12,1.34);
     cut('arch',p,1.88,2.10);
   }else if(flight){
     const u=1.49+(p-2.48)*1.4/.88;
     mapView(p,c);
     stone.style.zIndex=1;
     archFlight(u);
   }else{
     portal(time(p,3.42,4.90),'room',p);
     if(p<4.4){
       rock.clearRect(0,0,w,h);mapView(p,rock);
       c.save();c.globalCompositeOperation='destination-over';c.drawImage(stone,0,0,w,h);c.restore();
     }
   }
   showCaption(captions[0],p,1.24,1.64,1.80,2.06);
   showCaption(captions[1],p,2.00,2.37,2.49,2.78);
   loungeEntrance(p);
   showCaption(captions[2],p,4.38,4.89,5.03,5.43);
   showCaption(captions[3],p,2.82,3.10,3.19,3.65);
   document.querySelector('.progress').style.opacity=1-mix(p,5,5.4);
   document.querySelector('.progress div').style.transform='scaleX('+p/5.5+')';
 }
 function resize(){
   const dpi=Math.min(devicePixelRatio,1.6,2000/Math.max(stage.clientWidth,stage.clientHeight));
   const width=Math.round(stage.clientWidth*dpi),height=Math.round(stage.clientHeight*dpi);
   if(width===w&&height===h)return;
   w=canvas.width=width;h=canvas.height=height;
   stone.width=w;stone.height=h;matte.width=Math.ceil(w/4);matte.height=Math.ceil(h/4);
   unit=Math.min(w*.74/1106,Math.max(h*.58/1106,w*.356/1106));
   // Bound the logo backing store by the union of visible frames. Use the
   // original canvas coordinates for both the logo and the keyhole eraser.
   const k=logoScale*unit,ox=w/2-639.5*unit,oy=h/2-199.5*unit;
   const left=Math.floor(ox+k*Math.min(...introFrames.map(f=>f[4])))-1;
   const top=Math.floor(oy+k*Math.min(...introFrames.map(f=>f[5])))-1;
   lockup.width=Math.ceil(ox+k*Math.max(...introFrames.map(f=>f[4]+f[2])))+1-left;
   lockup.height=Math.ceil(oy+k*Math.max(...introFrames.map(f=>f[5]+f[3])))+1-top;
   Object.assign(lockup.style,{left:left/w*100+'%',top:top/h*100+'%',
     width:lockup.width/w*100+'%',height:lockup.height/h*100+'%'});
   logo.setTransform(1,0,0,1,-left,-top);
   plate.width=w;plate.height=h;paint(last);
   window.chapters?.redraw?.();
 }
 if(!reduced){
   resize();
   let timer,width=stage.clientWidth;
   new ResizeObserver(()=>{
     // CSS fills every toolbar frame. Reallocate the canvas buffers just once.
     clearTimeout(timer);
     if(width!==stage.clientWidth){width=stage.clientWidth;resize()}
     else timer=setTimeout(resize,110);
   }).observe(stage);
 }
 function winterScene(node,p){
   if(node.width!==w||node.height!==h){node.width=w;node.height=h}
   const ctx=node.getContext('2d');
   ctx.clearRect(0,0,w,h);
   portal(time(p,.10,.9),'winter',p,ctx);
 }
 function still(node,key,p){
   if(node.width!==w||node.height!==h){node.width=w;node.height=h}
   const ctx=node.getContext('2d');
   ctx.fillStyle='#242423';ctx.fillRect(0,0,w,h);
   if(key==='home'){
     if(!video.videoWidth||video.readyState<2)return;
     const ratio=Math.max(w/video.videoWidth,h/video.videoHeight);
     const width=video.videoWidth*ratio,height=video.videoHeight*ratio;
     ctx.drawImage(video,(w-width)/2,(h-height)/2,width,height);
   }else if(key==='map')mapView(p,ctx);
   else view(key,p,ctx);
 }
 function prepareSceneImages(){
   prepareImages(Infinity);
   return Promise.all(Object.values(images).map(async img=>{
     let url;
     do{
       url=img.src;
       try{await img.decode()}catch(error){if(img.src===url)throw error}
     }while(img.src!==url);
   }));
 }
 function prepareLogoSheets(){
   return Promise.all(panels.map((img,i)=>{
     if(!img.hasAttribute('src'))img.src=plateURL(i);
     return img.decode();
   }));
 }
 async function prepareClips(loadVideo){
   for(const shot of Object.values(clips)){
     await loadVideo(shot.el,'assets/'+shot.id+'.mp4?v=4');
   }
 }
 function warmMap(){
   if(!w||!images.map.naturalWidth)return;
   mapView(2.49,c);
   if(location.protocol!=='file:')c.getImageData(Math.floor(w/2),Math.floor(h/2),1,1);
   paint(last);
 }
 return {paint,still,enableClips,reduced,stage,frameAt,distance,finish,winterScene,
   prepareSceneImages,prepareLogoSheets,prepareClips,warmMap};
})();
