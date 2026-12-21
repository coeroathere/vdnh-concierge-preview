// Re-measure wrapped lines in the chosen font, retaining emphasis and real text.
window.lines=(()=>{
 const originals=new WeakMap(),groups=new Map(),painted=new WeakMap();
 const sat=x=>Math.min(1,Math.max(0,x));
 function split(el){
   if(!originals.has(el))originals.set(el,el.innerHTML);
   el.innerHTML=originals.get(el);
   let rows;
   if(el.tagName==='H1')rows=innerWidth<=640?['Ваш','<em>идеальный</em>','день <i>на</i> ВДНХ']:el.innerHTML.split('<br>');
   else if(el.tagName==='H2'){
     rows=el.innerHTML.split('<br>');
     if(el.closest('.room-copy')&&innerWidth<=640)rows=['Время','<em>для себя</em>'];
     if(el.closest('.winter-copy')&&matchMedia('(max-aspect-ratio:1/1),(max-height:550px) and (orientation:landscape)').matches)rows=[rows.join(' ')];
   }else{
     const text=el.textContent, node=el.firstChild, r=document.createRange();
     rows=[];
     if(!node||!node.length)return;
     let prev=-Infinity;
     for(const word of text.matchAll(/\S+/g)){
       r.setStart(node,word.index);r.setEnd(node,word.index+word[0].length);
       const y=r.getBoundingClientRect().top;
       if(Math.abs(y-prev)>2){rows.push([]);prev=y}
       rows[rows.length-1].push(word[0]);
     }
     rows=rows.map(words=>words.join(' '));
   }
   const result=document.createDocumentFragment();
   rows.forEach((v,i)=>{
     const s=document.createElement('span');s.className='verse';s.style.setProperty('--line',i);
     if(/^H[12]$/.test(el.tagName))s.innerHTML=v;else s.textContent=v;
     if(i)result.append(' ');result.append(s);
   });
   el.replaceChildren(result);
 }
 function prepare(){
   if(reduced)return;
   for(const root of all('#hero,.scene,.heading,.gift-text,.qa-title,.december,.winter-copy')){
     root.querySelectorAll('h1,h2,p').forEach(split);
     groups.set(root,[...root.querySelectorAll('.eyebrow,.verse,.values,.line,.primary,.winter-price,.winter-terms')]);
     painted.delete(root);
   }
   for(const row of all('#faq details')){
     split(row.querySelector('summary'));if(row.open)split(row.querySelector('p'));
     groups.set(row,[...row.querySelectorAll('summary .verse')]);
     painted.delete(row);
   }
 }
 function show(root,enter,exit=0,progress=enter*.5+exit*.5){
   const parts=groups.get(root);if(!parts)return;
   const previous=painted.get(root);
   if(previous&&previous[0]===enter&&previous[1]===exit&&previous[2]===progress)return;
   painted.set(root,[enter,exit,progress]);
   const question=root.tagName==='DETAILS';
   const drift=(smoothStep(progress)-.5)*Math.min(10,innerWidth*.02);
   let bodyLine=0;
   parts.forEach(item=>{
     const title=item.parentNode.matches('h1,h2');
     const label=item.classList.contains('eyebrow');
     const button=item.matches('.primary,.line,.values');
     const delay=label?0:title?.14:question?bodyLine++*.1:button?.70:Math.min(.66,.36+bodyLine++*.065);
     const on=smoothStep((enter-delay)/(label?.32:title?.6:button?.3:Math.min(.34,1-delay)));
     const off=smoothStep(exit);
     const a=on*(1-off);
     let dx=0,dy=(1-on)*16-off*8;
     if(title){
       if(item.parentNode.childElementCount>1){
         const sign=Number(item.style.getPropertyValue('--line'))%2?-1:1;
         dx=sign*((on-1+off)*Math.min(innerWidth*.035,24)+drift);
         dy=0;
       }else{
         dy=22*(1-on)-drift*.52-15*off;
       }
     }
     if(button){
       dx=dy=0;
       item.style.scale=.83+.17*a+.04*Math.sin(Math.PI*a)*a;
       item.inert=a<.55;
     }
     item.style.opacity=a;
     item.style.translate=dx+'px '+dy+'px';
   });
 }
 function headings(distance=timeline.current*scrollUnit()-routeStart()){
   const first=$('.heading'),r=scrollUnit();

   if(distance>=-r*.25&&distance<=r*1.35){
     const u=distance/r;
     for(const labels of cardLabels){
       labels.forEach((el,i)=>{
         const amount=smoothStep((u-.1-i*.055)/.37);
         el.style.translate='0 '+(15*(1-amount))+'px';
         el.style.opacity=amount;
       });
     }
   }else if(distance>r*1.35&&first.dataset.settled!=='1'){
     all('.offer .star,.offer .title,.offer .price,.offer .meta,.offer .detail').forEach(el=>{el.style.translate='none';el.style.opacity=1});
     first.dataset.settled='1';
   }
   if(distance<=r*1.35)first.dataset.settled='0';
   show(first,sat(distance/(.67*r)),sat((distance-routeTravel())/(.55*r)),sat(distance/(routeTravel()+.55*r)));
 }
 if(!reduced){
   prepare();
   function stagger(items){
     items.forEach((el,i)=>el.animate([
       {opacity:0,translate:'0px 13px',scale:el.matches('button')?.85:1},
       {opacity:1,translate:'0px 0px',scale:1}
     ],{duration:480,delay:i*48,easing:'cubic-bezier(.16,.76,.32,1)',fill:'backwards'}));
   }
   const opened=new MutationObserver(changes=>{
     for(const {target} of changes)if(target.open){
       stagger(target.querySelectorAll(target===menu?'nav a, :scope > a':'.eyebrow,h2,#info,.form-grid > *,form > :not(.form-grid)'));
     }
   });
   for(const dialog of [menu,book,connect])opened.observe(dialog,{attributes:true,attributeFilter:['open']});
   const contacts=new IntersectionObserver(entries=>{
     for(const entry of entries)if(entry.isIntersecting)stagger([...entry.target.children]);
   });
   all('footer > div').forEach(el=>contacts.observe(el));
   setTimeout(()=>document.body.classList.add("entered"),1400);

   const refresh=()=>{prepare();headings();queueScrollRefresh()};
   document.fonts.ready.then(refresh);
   let timer,width=innerWidth;
   addEventListener('resize',()=>{
     if(width===innerWidth)return;
     width=innerWidth;clearTimeout(timer);timer=setTimeout(refresh,120);
   });
   for(const row of all('#faq details'))row.addEventListener('toggle',()=>{if(row.open)split(row.querySelector('p'))});
 }
 return {show,headings};
})();

// The carousel, the gift photo, and later chapters use the same pinned viewport.
window.chapters=(()=>{
 const gift=$('#gift'), faq=$('#questions'), night=$('#winter');
 const curtain=$('.interlude'), print=$('.tracery'), photo=$('.gift-photo');
 const rows=all('#faq details'), gifts=$('.gift-text'), title=$('.qa-title');
 const read=3.64;
 const sat=n=>Math.min(1,Math.max(0,n)), mix=(t,a,b)=>smoothStep((t-a)/(b-a));
 let vh,lead,last=-1,winterDraw=()=>{};

 function target(name){
   const at={gift:1.75,questions:read,night:lead,winter:lead+2.23,faqEnd:read};
   return routeStart()+routeTravel()+vh*at[name];
 }
 function layer(node,opacity,active){
   node.style.visibility=opacity>.001?'visible':'hidden';
   node.style.opacity=opacity;
   node.inert=!active;
 }
 function paint(t){
   last=t;
   const enter=1.35, close=2.2, fall=read+.24;
   const swap=t<close?0:t<fall?1:2;
   const u=sat((t-[0,close,fall][swap])/enter);
   const covering=mix(u,0,.46);
   const uncovering=mix(u,.56,1);
   const screen=covering*(1-uncovering);
   // Swap opaque scenes only while the ornament fully covers the viewport.
   const reveal=u>=.51?1:0;
   const a=swap===0?reveal:swap===1?1-reveal:0;
   const b=swap===1?reveal:swap===2?1-reveal:0;
   const d=swap===2?reveal:0;
   layer(gift,a,a>.9);layer(faq,b,b>.9);layer(night,d,d>.9);
   header.classList.toggle('solid',b>.57);
   curtain.style.visibility=screen>.001?'visible':'hidden';
   curtain.style.opacity=screen;
   if(screen>.001){
     curtain.classList.toggle('paper',swap===1);
     curtain.style.setProperty('--sheen-x',(-64+128*u)+'%');
     print.style.setProperty('--pattern-ink',.27+.23*screen);
     print.style.transform='translate3d('+((u-.5)*(swap===1?-15:15))+'%,'+(4-8*u)+'%,0) scale('+(.86+.38*u)+')';
   }
   const carousel=t<enter*.51;
   routes.style.opacity=carousel?1:0;
   if(carousel)$('#tariffs').style.transform='scale('+(1+.14*mix(t,0,.8))+')';
   if(a>0){
     photo.style.transform='scale('+(1.03+.34*mix(t,.35,3.05))+')';
     lines.show(gifts,sat((t-.75)/.69),sat((t-2.1)/.63),sat((t-.75)/1.98));
   }
   if(b>0){
     const leave=sat((t-fall+.13)/.69);
     lines.show(title,sat((t-2.94)/.69),leave,sat((t-2.94)/(fall+.56-2.94)));
     rows.forEach((row,i)=>{
       const show=sat((t-2.93-i*.028)/.34);
       lines.show(row,show,leave);
       row.style.setProperty('--rule',show*(1-leave));
     });
   }
   if(d>0)winterDraw(sat((t-lead)/2.3),sat((t-fall-.68)/.72));
 }
 function measure(){
   unit=journey.offsetHeight;vh=unit;
   lead=read+.24+1.4;
   timeline.measure(lead+2.3);
 }
 function init(draw){
   if(reduced)return;
   winterDraw=draw;measure();
   timeline.sync();
 }
 return {target,measure,init,paint,redraw(){if(last>=0)paint(last)}};
})();
