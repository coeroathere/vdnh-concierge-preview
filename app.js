const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const {reduced}=story;
const stepMode=!reduced&&pageOptions.get('scroll')==='step';
if(stepMode)document.documentElement.classList.add('stepped');
const preparing=()=>document.documentElement.classList.contains('preparing');
// Embedded mask also works when opening index.html directly from disk.
const silhouette='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 317.01 438.19"><path d="'+data.rim[0]+'"/></svg>';
document.documentElement.style.setProperty('--ticket','url("data:image/svg+xml,'+encodeURIComponent(silhouette)+'")');
const video=$('#film'),header=$('header'),menu=$('#menu'),book=$('#booking'),routes=$('#routes'),gallery=$('.gallery');
function rememberVideo(manual){
   try{if(localStorage.getItem('vdnh.video-consent')==='yes') localStorage.setItem('vdnh.pause',String(manual))}catch{}
 }
 let manualPause=reduced, offscreen=false;
 try{manualPause=manualPause||(localStorage.getItem('vdnh.video-consent')==='yes'&&localStorage.getItem('vdnh.pause')==='true')}catch{}
 const newYear={id:'newyear',name:'Вечер для своих',flat:180000,
 season:{inferredStart:'2026-12-27',inferredEnd:'2027-01-10'},
 detail:'Четыре часа с личным консьержем для компании от двух до четырёх гостей. В стоимость входят поездка на тёплом каре, 30 минут с фотографом, 15 снимков с обработкой и ужин из четырёх блюд в отдельном зале. Напитки оплачиваются отдельно. Консьерж подтвердит дату, время и меню до бронирования.'};
const getDay=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Moscow'}).format(new Date());
const offers=data.programs.filter(o=>!o.season||(getDay()>=o.season.inferredStart&&getDay()<=o.season.inferredEnd));
const money=n=>new Intl.NumberFormat('ru-RU').format(n)+' ₽';
const pad=n=>String(n).padStart(2,'0');
const imageNames={znakomstvo:'sunset',opening_vdnkh:'cosmos',perfect_day:'twilight',family:'sofa',custom:'cabin',event:'terrace',winter:'poster'};
const metadata={znakomstvo:'2,5 часа · 1 место',opening_vdnkh:'4 часа · 3 места',perfect_day:'7 часов · 5 мест',family:'От 2,5 часа · 4+',custom:'В вашем ритме',event:'Для вашей компании',winter:'28 ноября — 31 января'};
function syncFilm(){
 const blocked=manualPause||document.hidden||preparing()||!!$('dialog[open]');
 story.enableClips(!blocked);
 if(blocked||offscreen)video.pause();
 else video.play().catch(()=>{});
}
const movieLayout=()=>phoneCrop.matches?'portrait':'wide';
const movieURL=name=>'assets/'+name+'.mp4?v=5';
function movie(){
 if(preparing())return;
 const name=movieLayout();
 if(video.dataset.layout===name)return;
 video.dataset.layout=name;
 const t=video.currentTime;
 const previousSource=video.getAttribute('src');
 video.src=movieURL(name);
 if(previousSource?.startsWith('blob:'))URL.revokeObjectURL(previousSource);
 video.autoplay=!manualPause;
 video.addEventListener('loadedmetadata',()=>{if(t)video.currentTime=t;syncFilm()},{once:true});
}
// Match the first direct cut to the family.
 function opening(){
   const t=video.currentTime;
   if(!reduced&&t>=4.48)story.stage.classList.add('first-cut');
 }
 video.addEventListener('timeupdate',opening);
 video.addEventListener('seeked',opening);
 movie();phoneCrop.addEventListener('change',movie);
document.addEventListener('visibilitychange',syncFilm);
$('#burger').onclick=()=>{menu.showModal();syncFilm()};
const connect=$('#connect');
$('.contact').onclick=()=>{connect.showModal();syncFilm()};
$('.max-link').href=data.contacts.max;
$('#discuss').onclick=()=>{connect.close();booking('custom')};
for(const d of [menu,book,connect]){
 d.querySelector('.close').onclick=()=>d.close();
 d.onclick=e=>{
   const r=d.getBoundingClientRect();
   if(e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.close();
 };
 d.addEventListener('close',syncFilm);
}
$('#faq').innerHTML=data.faq.map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join('');
if(!reduced)for(const item of all('#faq details'))item.setAttribute('name','questions');
$('#max').href=data.contacts.max;
$('#total').textContent=pad(offers.length);
// Match --card in style.css. The full-screen gift photo keeps its own source.
const cardSizes='(max-width:640px) min(70vw,36svh), (max-width:950px) min(38vw,33svh), min(26vw,33svh,420px)';
const cardSources=name=>[420,600,780].map(w=>'assets/cards/'+name+'-'+w+'.webp '+w+'w').join(', ');
const mediaAttr=preparing()?'data-':'';
const drawCard=(o,i)=>`<article class="offer">
<img class="plinth" ${mediaAttr}src="assets/column.webp" loading="lazy" decoding="async" alt="">
<button data-index="${i}" aria-label="${o.name}, ${metadata[o.id]}, ${o.fromRubPerGuest?'от '+money(o.fromRubPerGuest)+' за гостя':'по запросу'}">
<div class="card-bg"><img sizes="${cardSizes}" ${mediaAttr}srcset="${cardSources(imageNames[o.id])}" ${mediaAttr}src="assets/cards/${imageNames[o.id]}-600.webp" loading="lazy" decoding="async" alt=""></div>
<svg class="star"><use href="#star"/></svg>
<span class="title">${o.name}</span><span class="meta">${metadata[o.id]}</span>
<span class="price">${o.fromRubPerGuest?'от '+money(o.fromRubPerGuest):'По запросу'}</span><span class="detail">Подробнее</span>
</button></article>`;
$('#tariffs').innerHTML=offers.map(drawCard).join('');
const cards=all('.offer'),count=cards.length;
const cardFaces=cards.map(card=>card.querySelector('button'));
const cardLabels=cards.map(card=>[...card.querySelectorAll('.star,.title,.meta,.price,.detail')]);
const cardImages=[...gallery.querySelectorAll('img')];
function loadCardMedia(){
 for(const img of cardImages){
   img.loading='eager';
   if(img.dataset.srcset)img.srcset=img.dataset.srcset;
   if(img.dataset.src)img.src=img.dataset.src;
   delete img.dataset.srcset;
   delete img.dataset.src;
 }
 return Promise.all(cardImages.map(img=>img.decode()));
}
let position=0,active=-1;
const slider={unfold:reduced?1:0};
const smoothStep=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
function carousel(pos){
 position=pos;
 const center=gsap.utils.wrap(0,count,Math.round(pos));
 if(center!==active){active=center;$('#current').textContent=pad(center+1)}
 const mobile=innerWidth<740, narrow=innerWidth<960;
 const span=innerWidth*(mobile?.695:narrow?.364:.304);
 const step=(mobile?23:Math.min(19,28*unit/innerWidth))*Math.PI/180;
 const radius=span/Math.sin(step);
 cards.forEach((card,i)=>{
  const d=gsap.utils.wrap(-count/2,count/2,i-position),n=Math.abs(d);
  if(n>=1.82&&card.style.visibility==='hidden')return;
  const theta=d*step, lit=1-smoothStep(n/1.26), scale=(mobile?.71:.75)+(mobile?.29:.25)*lit;
  // Only the face turns around Y. The stone plinth remains on the radial axis.
  const side=d<0?1:-1;
  const turn=Math.min(1,n/1.45);
  const yaw=side*90*(1-(1-turn)*slider.unfold);
  const face=cardFaces[i];
  face.style.transform='perspective(1100px) rotateY('+yaw+'deg)';
  card.style.transform='translate3d(calc(-50% + '+(Math.sin(theta)*radius)+'px),'+
    (radius*(1-Math.cos(theta)))+'px,0) rotateZ('+theta+'rad) scale('+scale+')';
  card.style.opacity=1-smoothStep((n-1.13)/.68);
  card.style.setProperty('--light',.32+.4*lit);
  card.style.visibility=n<1.82?'visible':'hidden';
  card.style.pointerEvents=n<1.41?'auto':'none';
  card.style.zIndex=String(20-Math.round(n*6));
  const sweep=Math.max(-1,Math.min(1,.61+yaw/38));
  card.style.setProperty('--beam',(50-88*sweep)+'%');
  card.style.setProperty('--shine',String(.12+.88*Math.max(0,1-sweep*sweep)));
  face.tabIndex=i===center?0:-1;
 });
}
// Keep the scroll ruler stable when the browser toolbar resizes the visible stage.
const journey=$('.journey');
let unit=journey.offsetHeight;
function scrollUnit(){return unit}
function routeStart(){return reduced?routes.offsetTop:story.finish*unit}
function routeTravel(){return 1.38*unit}
function routeLanding(){return routeStart()+.93*unit}
let scrollRefreshTimer;
function queueScrollRefresh(){
 if(reduced)return;
 clearTimeout(scrollRefreshTimer);
 scrollRefreshTimer=setTimeout(()=>window.chapters?.measure?.(),80);
}
function jump(y,instant=false){
 window.sceneSteps?.cancel();
 window.scrollTo({top:Math.max(0,y),behavior:reduced||instant?'instant':'smooth'});
 if(instant&&!reduced)timeline.sync();
}

// Vertical travel only opens the gallery. Selection belongs to the visitor.
let drag=null,dragged=false,settling,wheelTimer,hint,hinted=false;
function cancelHint(){
 hint?.cancel();hint=null;
}
function hintSwipe(){
 if(hinted||reduced)return;
 hinted=true;
 const face=cards[active].querySelector('button');
 hint=face.animate([
   {translate:'0px',rotate:'0deg'},
   {translate:'-8%',rotate:'-2deg',offset:.32},
   {translate:'4%',rotate:'1deg',offset:.69},
   {translate:'0px',rotate:'0deg'}
 ],{duration:960,easing:'ease-in-out'});
}
function stopSlide(){
 cancelHint();
 clearTimeout(wheelTimer);
 settling?.kill();settling=null;
}
function slideTo(to){
 stopSlide();
 const from=position;
 if(reduced||Math.abs(to-from)<.001){
   carousel(to);return;
 }
 const state={x:from};
 settling=gsap.to(state,{x:to,duration:Math.min(.54,.28+.22*Math.abs(to-from)),ease:'power2.out',
   onUpdate:()=>carousel(state.x),
   onComplete:()=>{settling=null}});
}
function moveCard(i){
 const next=gsap.utils.wrap(0,count,i);
 if(cards.some(card=>card.contains(document.activeElement))){
   cards[next].querySelector('button').focus({preventScroll:true});
 }
 slideTo(Math.round(position)+gsap.utils.wrap(-count/2,count/2,next-active));
}
$('.prev').onclick=()=>moveCard(active-1);
$('.forward').onclick=()=>moveCard(active+1);
const dragWidth=()=>Math.max(160,innerWidth*(innerWidth<740?.69:.32));
gallery.addEventListener('dragstart',e=>e.preventDefault());
gallery.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0)return;
 cancelHint();dragged=false;
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,last:e.clientX,time:e.timeStamp,v:0};
});
gallery.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const dx=drag.x-e.clientX,dy=drag.y-e.clientY;
 if(!dragged){
   if(Math.max(Math.abs(dx),Math.abs(dy))<7)return;
   if(Math.abs(dx)<=Math.abs(dy)){drag=null;return}
   gallery.setPointerCapture(e.pointerId);
   stopSlide();dragged=true;drag.start=position;
 }
 const dt=e.timeStamp-drag.time;
 if(dt>0)drag.v=(drag.last-e.clientX)/dt;
 drag.time=e.timeStamp;drag.last=e.clientX;
 const value=drag.start+dx/dragWidth();
 carousel(value);
});
function endDrag(e){
 // A touch implicitly captured by the card button is transferred to the gallery.
 if(e.type==='lostpointercapture'&&e.target!==gallery)return;
 if(!drag||drag.id!==e.pointerId)return;
 const data=drag;drag=null;
 if(!dragged)return;
 const shift=position-data.start;
 const flick=e.type==='pointerup'&&e.timeStamp-data.time<90&&Math.abs(data.v)>.38;
 let next=Math.round(position);
 if(flick||Math.abs(shift)>.2){
   const dir=flick?Math.sign(data.v):Math.sign(shift);
   if(next===Math.round(data.start))next+=dir;
 }
 slideTo(next);
}
for(const name of ['pointerup','pointercancel','lostpointercapture'])gallery.addEventListener(name,endDrag);
gallery.addEventListener('click',e=>{
 if(dragged&&e.detail){e.preventDefault();e.stopPropagation();dragged=false}
},true);
gallery.addEventListener('wheel',e=>{
 if(e.ctrlKey||Math.abs(e.deltaX)<=Math.abs(e.deltaY)||drag)return;
 e.preventDefault();stopSlide();
 const dx=e.deltaX*(e.deltaMode===1?16:e.deltaMode===2?innerWidth:1);
 carousel(position+Math.max(-.48,Math.min(.48,dx/dragWidth())));
 wheelTimer=setTimeout(()=>slideTo(Math.round(position)),110);
},{passive:false});
gallery.addEventListener('keydown',e=>{
 if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();moveCard(active+(e.key==='ArrowRight'?1:-1))}
});
cards.forEach((card,i)=>card.querySelector('button').onclick=()=>{
 if(i!==active)moveCard(i);else booking(offers[i].id);
});

function go(id){
 if(menu.open)menu.close();
 requestAnimationFrame(()=>{
 let y;
 if(id==='home')y=0;
 else if(id==='service'||id==='lounge'){
   const t=id==='service'?1.62:4.89;
   y=reduced?$(id==='service'?'.guide-copy':'.room-copy').offsetTop:unit*story.distance(t);
 }else if(!reduced&&['gift','questions','winter'].includes(id))y=chapters.target(id);
 else if(id==='routes')y=reduced?routeStart():routeLanding();
 else y=document.getElementById(id)?.offsetTop;
 if(y!==undefined)jump(y,true);
 });
}
all('a[href^="#"]').forEach(a=>a.onclick=e=>{e.preventDefault();let id=a.hash.slice(1);if(location.hash!==a.hash)history.pushState(null,'',a.hash);go(id)});
addEventListener('popstate',()=>go(location.hash.slice(1)||'home'));
carousel(0);
// One playhead for the entire pinned sequence. Native scrolling owns the target.
const timeline=(()=>{
 if(reduced)return;
 const hall=$('.hall'),world=$('#world');
 const reveal=gsap.timeline({paused:true,defaults:{ease:'none'}})
   .fromTo(hall,{autoAlpha:0},{autoAlpha:1,duration:.64},0)
   .fromTo(gallery,{yPercent:16,scale:.92},{yPercent:0,scale:1,duration:1},0)
   .to(slider,{unfold:1,ease:'power2.inOut',duration:.83},.12);
 const sat=n=>Math.min(1,Math.max(0,n));
 let warmed=false;
 let current=0,rendered=0,limit=0;
 function target(){return Math.min(limit,Math.max(0,scrollY/unit))}
 function draw(y,force=false){
   const old=rendered;rendered=y;
   const r=y-story.finish, travel=routeTravel()/unit;
   if(!warmed&&r>=-2.4){
     warmed=true;
     if(cardImages.some(img=>!img.complete||!img.naturalWidth))loadCardMedia().catch(()=>{});
   }
   if(force||y<=story.finish||old<story.finish){
     const p=story.frameAt(Math.min(story.finish,y));
     story.paint(p);setFilmOffscreen(p>=.85);
   }
   if(force||(Math.max(old,y)>=story.finish&&Math.min(old,y)<=story.finish+travel+1.35)){
     reveal.progress(sat(r/.73));
     world.style.transform=r>0?'scale('+(1+.14*sat(r/(travel+.68)))+')':'none';
     if(force||r<.8||old-story.finish<.8)carousel(position);
     if(r>=.78&&r<=travel+.1)hintSwipe();
     else cancelHint();
     routes.inert=r<.32||r>travel+.24;
     lines.headings(r*unit);
   }
   if(force||Math.max(old,y)>=story.finish+travel)chapters.paint(Math.max(0,r-travel));
   header.classList.toggle('through',y>.14&&y<2.35);
 }
 const plain=!stepMode&&pageOptions.get('return')==='plain';
 const rewind=plain?createPageReturn(draw):null;
 let frame=0,previous=0,touchAnchor=null;
 function tick(now){
   frame=0;
   const goal=target();
   if(touchAnchor!==null){
     if(Math.abs(goal-touchAnchor)*unit<=1)return;
     touchAnchor=null;
   }
   const delta=goal-current;
   if(!delta){previous=0;return}
   // Keep the tail short on normal gestures and bound the stride on fast flicks.
   // Every frame follows the latest native position, including after a reversal.
   const dt=previous?Math.min(32,now-previous):16.67;
   const direct=stepMode||plain||document.body.classList.contains('touring')||Math.abs(delta)*unit<.6;
   const distance=Math.abs(delta);
   const lag=Math.min(distance*Math.pow(.5,dt/54),Math.min(64,unit*.09)/unit);
   const stride=Math.min(distance-lag,.09+.09*distance,.18);
   const y=direct?goal:current+Math.sign(delta)*stride;
   const before=current;current=y;
   if(!rewind?.move(y,before))draw(y);
   previous=direct?0:now;
   if(!direct)request();
 }
 function request(){if(!frame)frame=requestAnimationFrame(tick)}
 function sync(){
   cancelAnimationFrame(frame);frame=previous=0;touchAnchor=null;
   rewind?.clear();current=target();
   draw(current,true);
 }
 function measure(end,previousUnit=unit){
   const previousEnd=limit*previousUnit,y=scrollY;
   limit=story.finish+routeTravel()/unit+end;
   $('main').style.height='calc(var(--render-height) + '+(limit*unit)+'px)';
   if(previousEnd>0&&previousUnit!==unit){
     const next=y<=previousEnd?y*unit/previousUnit:limit*unit+y-previousEnd;
     scrollTo({top:next,behavior:'instant'});
   }
   window.sceneSteps?.reflow();
   if(rewind?.refresh())return;
   sync();
 }
 addEventListener('scroll',stepMode?()=>tick(performance.now()):request,{passive:true});
 if(!stepMode&&!plain){
   addEventListener('touchstart',event=>{
     if(event.touches.length!==1||preparing()||event.target.closest?.('dialog'))return;
     touchAnchor=target();
     cancelAnimationFrame(frame);frame=previous=0;
   },{passive:true});
   for(const name of ['touchend','touchcancel'])addEventListener(name,()=>{
     if(touchAnchor!==null)request();
     touchAnchor=null;
   },{passive:true});
 }
 new ResizeObserver(queueScrollRefresh).observe(journey);
 return {measure,sync,get current(){return current},get rendered(){return rendered}};
})();
function setFilmOffscreen(hide){
 if(offscreen===hide)return;
 offscreen=hide;
 syncFilm();
}
function track(){
 if(reduced)setFilmOffscreen(scrollY>innerHeight);
 header.classList.toggle('scrolled',scrollY>45);
 if(reduced)header.classList.toggle('solid',scrollY+88>$('#questions').offsetTop&&scrollY<$('#winter').offsetTop);
}
addEventListener('scroll',track,{passive:true});
addEventListener('resize',()=>{track();if(reduced)carousel(position)});
addEventListener(reduced?'load':'show-ready',()=>{track();if(location.hash&&location.hash!=='#tour')go(location.hash.substring(1))});

// Some browsers keep a rubber-band gesture on the viewport. Only intercept
// outward swipes that start at a document edge.
addEventListener('touchstart',event=>{
 if(event.touches.length!==1||event.target.closest?.('dialog'))return;
 const faq=event.target.closest?.('#questions');
 if(faq&&faq.scrollHeight>faq.clientHeight+1)return;
 const root=document.scrollingElement;
 const atStart=root.scrollTop<=0,atEnd=root.scrollHeight-root.clientHeight-root.scrollTop<=1;
 if(!atStart&&!atEnd)return;
 const {clientX,clientY}=event.touches[0];
 function end(){
   removeEventListener('touchmove',blockOutward);
   removeEventListener('touchend',end);
   removeEventListener('touchcancel',end);
 }
 function blockOutward(move){
   if(move.touches.length!==1){end();return}
   const touch=move.touches[0],dy=touch.clientY-clientY;
   if(Math.abs(dy)<=Math.abs(touch.clientX-clientX))return;
   if((dy>0&&atStart&&root.scrollTop<=0)||(dy<0&&atEnd&&root.scrollHeight-root.clientHeight-root.scrollTop<=1)){
     if(move.cancelable)move.preventDefault();
   }else end();
 }
 addEventListener('touchmove',blockOutward,{passive:false});
 for(const name of ['touchend','touchcancel'])addEventListener(name,end,{passive:true});
},{passive:true});


let giftValue=data.gift.valuesRub[0],chosen;
function values(){
 $('.values').innerHTML=data.gift.valuesRub.map(v=>'<button aria-pressed="'+(v===giftValue)+'" data-value="'+v+'">'+money(v)+'</button>').join('');
 all('[data-value]').forEach(b=>b.onclick=()=>{giftValue=Number(b.dataset.value);values()});
}
values();
all('[data-book]').forEach(b=>b.onclick=()=>booking(b.dataset.book));
const choices=keys=>keys.map(k=>'<option>'+data.places[k]+'</option>').join('');
function booking(id){
 const grid=$('.form-grid'),isGift=id==='gift';
 const o=chosen=isGift?data.gift:id==='newyear'?newYear:offers.find(a=>a.id===id);
 $('#booktitle').textContent=isGift?'Подарочная карта':o.name;
 $('#info').textContent=(o.fromRubPerGuest?metadata[id]+' · от '+money(o.fromRubPerGuest)+' за гостя. ':'')+o.detail;
 $('#details').value='';
 $('#details').placeholder=isGift?'Удобный способ связи':id==='family'?'Возраст детей, интересы и пожелания':'Что вам хотелось бы увидеть?';
 grid.innerHTML=isGift?'<label class="full">Номинал карты<select name="value">'+data.gift.valuesRub.map(v=>'<option '+(giftValue===v?'selected':'')+'>'+money(v)+'</option>').join('')+'</select></label>':
 '<label>Дата поездки<input type="date" name="date" min="'+getDay()+'"></label><label>Гости<input name="guests" type="number" step="1" min="1" '+(o.builder?'max="7"':'')+' value="2" required></label>';
 if(o.flat){
   const guests=grid.querySelector('[name=guests]');
   guests.min=2;guests.max=4;
 }
 if(o.season){
   const date=grid.querySelector('[name=date]');
   date.min=getDay()>o.season.inferredStart?getDay():o.season.inferredStart;
   date.max=o.season.inferredEnd;
 }
 if(id==='znakomstvo')grid.insertAdjacentHTML('beforeend','<label class="full">Место на выбор<select name="venue"><option>Обсудить с консьержем</option>'+choices(o.options.chooseOne)+'</select></label>');
 if(o.builder){
   const options=data.builder.options;
   const check=(keys,key)=>keys.map(k=>'<label><input type="checkbox" name="'+key+'" value="'+k+'">'+data.places[k]+'</label>').join('');
   grid.insertAdjacentHTML('beforeend','<details><summary>Выбрать места <span id="selected"></span></summary>'+check(options.main,'stops')+'</details><details><summary>Обед, кофе и прогулка</summary><label>Ресторан<select name="restaurant"><option value="">Выбрать позже</option>'+choices(options.restaurant)+'</select></label><p></p>'+check(options.coffee,'extras')+check(options.walk,'extras')+'</details><small class="full">До 7 гостей. Можно оставить выбор консьержу. Для большей компании <a href="tel:+79100507919"><u>позвоните нам</u></a>.</small>');
 }else if(o.options&&id!=='znakomstvo'){
  const keys=Object.entries(o.options).filter(([k])=>k!=='exampleOnly').flatMap(([,a])=>a);
  grid.insertAdjacentHTML('beforeend','<details><summary>Что хотелось бы посетить?</summary>'+keys.map(k=>'<label><input type="checkbox" name="stops" value="'+k+'">'+data.places[k]+'</label>').join('')+'</details>');
 }
 estimate();book.showModal();book.scrollTop=0;syncFilm();
}
function estimate(){
 const o=chosen,form=$('#request');
 const n=Number(form.elements.guests?.value);
 $('#estimate').textContent=o.flat?money(o.flat)+' за компанию':o.fromRubPerGuest&&form.elements.guests.validity.valid?'От '+money(n*o.fromRubPerGuest)+' за поездку':'';
 if(o.builder){
  const count=all('input[name="stops"]:checked').length;
  $('#selected').textContent='('+count+' из '+o.choiceCount+')';
  all('input[name="stops"]').forEach(b=>b.disabled=!b.checked&&count>=o.choiceCount);
 }
}
$('#request').oninput=estimate;
$('#request').onsubmit=e=>{
 e.preventDefault();
 const f=new FormData(e.target),o=chosen;
 const lines=['Здравствуйте! Меня интересует «'+o.name+'».'];
 if(o.flat)lines.push('Новогодняя программа 2027 · '+money(o.flat)+' за компанию');
 if(f.get('value'))lines.push('Номинал — '+f.get('value'));
 if(f.get('date'))lines.push('Дата — '+f.get('date').split('-').reverse().join('.'));
 if(f.get('guests'))lines.push('Гостей — '+f.get('guests'));
 const list=[f.get('venue'),...f.getAll('stops').map(k=>data.places[k]),f.get('restaurant'),...f.getAll('extras').map(k=>data.places[k])].filter(Boolean);
 if(list.length)lines.push('Пожелания к маршруту — '+list.join(', '));
 if($('#details').value.trim())lines.push($('#details').value.trim());
 window.open(data.contacts.whatsapp+'?text='+encodeURIComponent(lines.join('\n')),'_blank','noopener,noreferrer');
};
