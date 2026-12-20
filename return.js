// Optional comparison mode. Freeze the outgoing composition at the turn, then
// slide the previous completed page in. A short counter-gesture follows the
// same pair of pages until the visitor reaches either end of the interval.
function createPageReturn(draw){
 const stage=$('.cinema'),sheet=document.createElement('div');
 sheet.className='return-still';
 sheet.hidden=true;
 stage.append(sheet);
 const canvas=document.createElement('canvas');
 const faq=$('#questions');
 let pair=null;
 function stops(){
   const at=id=>chapters.target(id)/unit;
   return [
     {at:0,key:'home'},
     {at:story.distance(1.04),key:'arrival'},
     {at:story.distance(1.62),key:'guide',text:'.guide-copy'},
     {at:story.distance(2.36),key:'arch',text:'.gate-copy'},
     {at:story.distance(3.36),key:'map'},
     {at:story.distance(4.89),key:'room',text:'.room-copy'},
     {at:routeLanding()/unit,key:'routes',node:routes},
     {at:at('gift'),key:'gift',node:$('#gift')},
     {at:at('questions'),key:'questions',node:faq},
     {at:at('faqEnd'),key:'faqEnd',node:faq},
     {at:at('night'),key:'night',text:'.december'}
   ];
 }
 // Opening shots share one live canvas. Only the preceding shot needs a still.
 function still(page){
   sheet.replaceChildren();
   sheet.dataset.shot=page.key;
   if(page.key==='night'){
     const dusk=document.createElement('div');dusk.className='dusk';sheet.append(dusk);
   }else{
     story.still(canvas,page.key,story.frameAt(page.at));
     sheet.append(canvas);
   }
   function copy(selector){
     const original=$(selector),el=original.cloneNode(true);
     el.removeAttribute('id');el.inert=false;
     el.querySelectorAll('[id]').forEach(item=>item.removeAttribute('id'));
     el.querySelectorAll('a,button').forEach((button,i)=>{
       button.inert=false;
       button.onclick=e=>{e.preventDefault();original.querySelectorAll('a,button')[i].click()};
     });
     sheet.append(el);
     return el;
   }
   if(page.text)copy(page.text);
   if(page.key==='home'){
     const veil=document.createElement('div');veil.className='veil';sheet.append(veil);
     const title=copy('#hero');title.classList.add('return-title');
     if(story.stage.classList.contains('first-cut'))title.querySelector('.primary').hidden=true;
     copy('.deck');
   }
   sheet.hidden=false;
 }
 function clear(){
   if(!pair)return;
   if(pair.node){
     pair.node.classList.remove('return-page');
     pair.node.inert=pair.inert;
   }
   sheet.hidden=true;
   sheet.replaceChildren();
   header.style.removeProperty('--return-tone');
   stage.classList.remove('returning');
   stage.style.removeProperty('--return-shift');
   pair=null;
 }
 function place(y){
   const amount=Math.max(0,Math.min(1,(pair.bottom-y)/(pair.bottom-pair.at)));
   stage.style.setProperty('--return-shift',100*amount+'%');
   const tone=Math.max(0,Math.min(1,amount*10,(1-amount)*10));
   header.style.setProperty('--return-tone',tone*.93);
   header.classList.toggle('solid',amount>.10?pair.node===faq:pair.solid);
   header.classList.toggle('through',amount<.1&&pair.through);
 }
 function begin(page,bottom){
   pair={...page,bottom,solid:header.classList.contains('solid'),through:header.classList.contains('through')};
   if(page.node){
     pair.inert=page.node.inert;
     page.node.inert=false;
     page.node.classList.add('return-page');
     if(page.node===routes){
       carousel(position);
       lines.headings(page.at*unit-routeStart());
     }else if(page.node===faq){
       $('.qa-flow').style.transform='translateY('+(-Math.max(0,$('.qa-flow').offsetHeight-unit))+'px)';
     }else if(page.key==='gift'){
       lines.show($('.gift-text'),1,0,.5);
     }
   }else still(page);
   stage.classList.add('returning');
 }
 function move(y,before){
   if(pair){
     if(y>pair.at&&y<pair.bottom){place(y);return true}
     const bottom=pair.bottom,at=pair.at;
     clear();
     if(y>=bottom){draw(y,true);return true}
     before=at;
   }
   if(y>=before||y<=0||before<.52)return false;
   const pages=stops();
   // Do not move the same block twice when turning inside its reading pause.
   // A long FAQ keeps its native content travel between its first and last row.
   const faqTop=pages.find(page=>page.key==='questions').at;
   const faqEnd=pages.find(page=>page.key==='faqEnd').at;
   if(y>=faqTop&&y<=faqEnd&&before<=faqEnd+.65)return false;
   let bottom=before;
   for(let i=pages.length-1;i>=0;i--){
     const page=pages[i];
     if(page.at>=bottom)continue;
     if(page.key==='faqEnd'&&bottom<faqEnd+.65)continue;
     if(page.key==='questions'&&bottom<=faqEnd+.65){
       if(y>=faqTop)return false;
       bottom=faqTop;continue;
     }
     const gap=bottom-page.at;
     // Leave the actual card or gift in place until the pattern covers it.
     if(page.at>0&&gap<(page.node&&page.node!==faq?1.02:.64))continue;
     if(y<=page.at){bottom=page.at;continue}
     if(timeline.rendered!==bottom)draw(bottom);
     begin(page,bottom);
     place(y);
     return true;
   }
   return false;
 }
 function refresh(){
   if(!pair)return false;
   const bottom=pair.bottom;
   clear();draw(bottom,true);
   return move(Math.max(0,scrollY/unit),bottom);
 }
 return {clear,move,refresh};
}
