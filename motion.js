// Re-measure wrapped lines in the chosen font, retaining emphasis and real text.
window.lines=(()=>{
 const originals=new WeakMap(),groups=new Map();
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
   }
   for(const row of all('#faq details')){
     split(row.querySelector('summary'));if(row.open)split(row.querySelector('p'));
     groups.set(row,[...row.querySelectorAll('summary .verse')]);
   }
 }
 function show(root,enter,exit=0,progress=enter*.5+exit*.5){
   const parts=groups.get(root);if(!parts)return;
   const question=root.tagName==='DETAILS';
   const drift=(smoothStep(progress)-.5)*Math.min(32,innerWidth*.038);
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
         dx=sign*((on-1+off)*Math.min(innerWidth*.12,165)+drift);
         dy=0;
       }else{
         dy=38*(1-on)-drift*.52-32*off;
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
 function headings(){
   const first=$('.heading'),r=story.stage.clientHeight;
   if(scrollY>=routes.offsetTop-r*.25&&scrollY<=routes.offsetTop+r*1.35){
     const u=(scrollY-routes.offsetTop)/r;
     for(const card of cards){
       card.querySelectorAll('.star,.title,.meta,.price,.detail').forEach((el,i)=>{
         const amount=smoothStep((u-.1-i*.055)/.37);
         el.style.translate='0 '+(15*(1-amount))+'px';
         el.style.opacity=amount;
       });
     }
   }else if(scrollY>routes.offsetTop+r*1.35&&first.dataset.settled!=='1'){
     all('.offer .star,.offer .title,.offer .price,.offer .meta,.offer .detail').forEach(el=>{el.style.translate='none';el.style.opacity=1});
     first.dataset.settled='1';
   }
   if(scrollY<=routes.offsetTop+r*1.35)first.dataset.settled='0';
   const distance=scrollY-routes.offsetTop;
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
   addEventListener('scroll',headings,{passive:true});
   const refresh=()=>{prepare();headings();window.chapters?.measure();story.paint(story.frameAt(scrollY/story.stage.clientHeight))};
   document.fonts.ready.then(refresh);
   let timer;
   addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(refresh,120)});
   for(const row of all('#faq details'))row.addEventListener('toggle',()=>{if(row.open)split(row.querySelector('p'))});
 }
 return {show,headings};
})();

// One pinned viewport. The gift image only scales. Variable-height FAQ content
// scrolls within this same coordinate space before the last photographic reveal.
window.chapters=(()=>{
 const wrap=$('#chapters'), flow=$('.qa-flow'), gift=$('#gift'), faq=$('#questions'), night=$('#winter');
 const curtain=$('.interlude'), print=$('.tracery'), photo=$('.gift-photo');
 const rows=all('#faq details'), gifts=$('.gift-text'), title=$('.qa-title');
 const sat=n=>Math.min(1,Math.max(0,n)), mix=(t,a,b)=>smoothStep((t-a)/(b-a));
 let vh,extra,end,lead,over=0,locations=[],last=-1,winterDraw=()=>{};
 const state={value:0};
 function target(name){
   const at={gift:1.75,questions:3.64,night:lead, winter:lead+2.23,faqEnd:4.15+extra};
   return wrap.offsetTop+vh*at[name];
 }
 function layer(node,opacity,active){
   node.style.visibility=opacity>.001?'visible':'hidden';
   node.style.opacity=opacity;
   node.inert=!active;
 }
 function paint(t){
   last=t;
   const enter=1.35, close=2.2, fall=4.26+extra;
   const swap=t<close?0:t<fall?1:2;
   const u=sat((t-[0,close,fall][swap])/enter);
   const screen=mix(u,0,.49)*(1-mix(u,.48,1));
   const reveal=mix(u,.33,.62);
   const a=swap===0?reveal:swap===1?1-reveal:0;
   const b=swap===1?reveal:swap===2?1-reveal:0;
   const d=swap===2?reveal:0;
   layer(gift,a,a>.9);layer(faq,b,b>.9);layer(night,d,d>.9);
   header.classList.toggle('solid',b>.57);
   curtain.style.visibility=screen>.001?'visible':'hidden';
   if(screen>.001){
     curtain.classList.toggle('paper',swap===1);
     curtain.style.opacity=screen;
     curtain.style.setProperty('--light-x',(20+u*64)+'%');
     curtain.style.setProperty('--sheen',(100-100*u)+'%');
     print.style.transform='translate3d('+((u-.5)*(swap===1?-15:15))+'%,'+(4-8*u)+'%,0) scale('+(.86+.38*u)+')';
     curtain.style.filter='blur('+(Math.pow(Math.abs(u-.48)*2,1.6)*23)+'px)';
   }
   const blur=screen*17;
   if(t<1.6||routes.style.visibility!=='hidden'){
     routes.style.visibility=t>1.3?'hidden':'';
     $('.hall').style.filter=blur>.05&&swap===0?'blur('+blur+'px)':'none';
     $('#tariffs').style.transform='scale('+(1+.14*mix(t,0,.8))+')';
   }
   if(a>0){
     photo.style.transform='scale('+(1.03+.34*mix(t,.35,3.05))+')';
     photo.style.filter='contrast(1.045) saturate(1.13) blur('+blur+'px)';
     lines.show(gifts,sat((t-.75)/.69),sat((t-2.1)/.63),sat((t-.75)/1.98));
   }
   if(b>0){
     const y=Math.min(over,Math.max(0,(t-3.85)*vh));
     flow.style.transform='translate3d(0,'+(-y)+'px,0)';
     const leave=sat((t-fall+.13)/.69);
     lines.show(title,sat((t-2.94)/.69),leave,sat((t-2.94)/(fall+.56-2.94)));
     rows.forEach((row,i)=>{
       const show=sat((t-2.97-i*.044)/.40)*sat((vh*1.03-locations[i]+y)/(.11*vh));
       lines.show(row,show,leave);
       row.style.setProperty('--rule',show*(1-leave));
     });
   }
   if(d>0||t<.1)winterDraw(sat((t-lead)/2.3),sat((t-fall-.68)/.72));
 }
 function measure(){
   vh=story.stage.clientHeight;
   over=Math.max(0,flow.offsetHeight-vh);
   extra=over/vh;
   locations=rows.map(r=>r.offsetTop);
   lead=6.01+extra;end=lead+2.3;
   wrap.style.height=(end+1)*vh+'px';
   paint(state.value*end);
 }
 function init(draw){
   if(reduced)return;
   winterDraw=draw;measure();
   gsap.to(state,{value:1,ease:'none',onUpdate:()=>paint(state.value*end),
     scrollTrigger:{trigger:wrap,start:'top top',end:()=>'+='+end*vh,scrub:.26}});
   let tick;
   new ResizeObserver(()=>{
     cancelAnimationFrame(tick);
     tick=requestAnimationFrame(()=>{measure();ScrollTrigger.refresh()});
   }).observe(flow);
   for(const row of rows)row.addEventListener('toggle',()=>{
     if(!row.open)return;
     requestAnimationFrame(()=>{
       const rect=row.getBoundingClientRect(),needed=rect.bottom-vh*.92;
       if(needed>0)jump(Math.min(target('faqEnd'),Math.max(scrollY,wrap.offsetTop+3.85*vh)+needed));
     });
   });
 }
 return {target,measure,init,redraw(){if(last>=0)paint(last)}};
})();
