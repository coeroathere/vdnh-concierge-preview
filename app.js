const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const {reduced}=story;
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
 const blocked=manualPause||document.hidden||!!$('dialog[open]');
 story.enableClips(!blocked);
 if(blocked||offscreen)video.pause();
 else video.play().catch(()=>{});
}
function movie(){
 const small=matchMedia('(max-aspect-ratio: 4/5)').matches;
 const name=small?'portrait':'wide';
 if(video.dataset.layout===name)return;
 video.dataset.layout=name;
 const t=video.currentTime;
 video.src='assets/'+name+'.mp4?v=4';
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
 movie();addEventListener('resize',movie);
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
$('#max').href=data.contacts.max;
$('#total').textContent=pad(offers.length);
const drawCard=(o,i)=>`<article class="offer">
<img class="plinth" src="assets/column.webp" loading="lazy" decoding="async" alt="">
<button data-index="${i}" aria-label="${o.name}, ${metadata[o.id]}, ${o.fromRubPerGuest?'от '+money(o.fromRubPerGuest)+' за гостя':'по запросу'}">
<div class="card-bg"><img src="assets/${imageNames[o.id]}.webp" loading="lazy" decoding="async" alt=""></div>
<svg viewBox="0 0 317.01 438.19" class="rim" aria-hidden="true">
<defs><linearGradient id="gold${i}" x2="95%" y2="60%"><stop stop-color="#88562b"/><stop offset=".23" stop-color="#ffecb9"/><stop offset=".5" stop-color="#c59a63"/><stop offset=".78" stop-color="#ffebba"/><stop offset="1" stop-color="#a57740"/></linearGradient>
<linearGradient id="flash${i}" class="glint" gradientUnits="userSpaceOnUse" x1="25" y1="170" x2="300" y2="267"><stop stop-color="#fff3c2" stop-opacity="0"/><stop offset=".41" stop-color="#ffdea1" stop-opacity=".1"/><stop offset=".51" stop-color="#fffce7"/><stop offset=".63" stop-color="#ffe4a8" stop-opacity=".14"/><stop offset="1" stop-color="#ffe3a1" stop-opacity="0"/></linearGradient></defs>
<path d="${data.rim[0]}" stroke="url(#gold${i})" stroke-width="2.6"/><path d="${data.rim[1]}" stroke="url(#gold${i})" stroke-width=".85"/>
<path class="rim-light" d="${data.rim[0]}" stroke="url(#flash${i})" stroke-width="3.2"/>
<path class="rim-light" d="${data.rim[1]}" stroke="url(#flash${i})" stroke-width="1.5"/></svg>
<svg class="star"><use href="#star"/></svg>
<span class="title">${o.name}</span><span class="meta">${metadata[o.id]}</span>
<span class="price">${o.fromRubPerGuest?'от '+money(o.fromRubPerGuest):'По запросу'}</span><span class="detail">Подробнее</span>
</button></article>`;
$('#tariffs').innerHTML=offers.map(drawCard).join('');
const cards=all('.offer'),count=cards.length;
let position=0,active=-1;
const slider={value:0,unfold:reduced?1:0};
const smoothStep=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
const easeSlot=value=>{
 const index=Math.floor(value),u=value-index;
 return index+smoothStep(u);
};
function carousel(pos){
 position=pos;
 const center=gsap.utils.wrap(0,count,Math.round(pos));
 if(center!==active){active=center;$('#current').textContent=pad(center+1)}
 const mobile=innerWidth<740, narrow=innerWidth<960;
 const span=innerWidth*(mobile?.695:narrow?.364:.304);
 const step=(mobile?23:Math.min(19,28*innerHeight/innerWidth))*Math.PI/180;
 const radius=span/Math.sin(step);
 cards.forEach((card,i)=>{
  const d=gsap.utils.wrap(-count/2,count/2,i-position),n=Math.abs(d);
  if(n>=1.82&&card.style.visibility==='hidden')return;
  const theta=d*step, lit=1-smoothStep(n/1.26), scale=(mobile?.71:.75)+(mobile?.29:.25)*lit;
  // Only the face turns around Y. The stone plinth remains on the radial axis.
  const side=d<0?1:-1;
  const turn=Math.min(1,n/1.45);
  const yaw=side*90*(1-(1-turn)*slider.unfold);
  const face=card.querySelector('button');
  face.style.transform='perspective(1100px) rotateY('+yaw+'deg)';
  card.style.transform='translate3d(calc(-50% + '+(Math.sin(theta)*radius)+'px),'+
    (radius*(1-Math.cos(theta)))+'px,0) rotateZ('+theta+'rad) scale('+scale+')';
  card.style.opacity=1-smoothStep((n-1.13)/.68);
  card.style.visibility=n<1.82?'visible':'hidden';
  card.style.pointerEvents=n<1.41?'auto':'none';
  card.style.zIndex=String(20-Math.round(n*6));
  card.style.filter='brightness('+(.58+.48*lit)+') saturate('+(.71+.42*lit)+')';
  const sweep=Math.max(-1,Math.min(1,.61+yaw/38));
  face.style.setProperty('--edge-depth',(-Math.sin(yaw*Math.PI/180)*3)+'px');
  card.style.setProperty('--beam',(50-88*sweep)+'%');
  card.style.setProperty('--shine',String(.12+.88*Math.max(0,1-sweep*sweep)));
  card.querySelector('.glint').setAttribute('gradientTransform','translate('+(-345*sweep)+' 0)');
  card.querySelector('button').tabIndex=i===center?0:-1;
 });
}
// Keep the scroll ruler stable when the browser toolbar resizes the visible stage.
const journey=$('.journey');
let unit=journey.offsetHeight;
function scrollUnit(){return unit}
function routeStart(){return reduced?routes.offsetTop:story.finish*unit}
function routeTravel(){return 3.3*unit}
let scrollRefreshTimer;
function queueScrollRefresh(){
 if(reduced)return;
 clearTimeout(scrollRefreshTimer);
 scrollRefreshTimer=setTimeout(()=>window.chapters?.measure(),80);
}
function jump(y,instant=false){
 window.scrollTo({top:Math.max(0,y),behavior:reduced||instant?'instant':'smooth'});
 if(instant&&!reduced)timeline.sync();
}

// Horizontal input changes the index offset only. Vertical scrolling still spans
// the whole carousel, including after a wrap between the last and first cards.
let offset=0,drag=null,dragged=false,settling,wheelTimer;
function stopSlide(){
 clearTimeout(wheelTimer);
 settling?.kill();settling=null;
}
function slideTo(to){
 stopSlide();
 const from=position;
 if(reduced||Math.abs(to-from)<.001){
   offset=to-slider.value;carousel(to);return;
 }
 const state={x:from};
 settling=gsap.to(state,{x:to,duration:Math.min(.54,.28+.22*Math.abs(to-from)),ease:'power2.out',
   onUpdate:()=>{offset=state.x-slider.value;carousel(state.x)},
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
 dragged=false;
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
 offset=value-slider.value;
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
 offset+=Math.max(-.48,Math.min(.48,dx/dragWidth()));
 carousel(slider.value+offset);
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
 else if(id==='routes')y=routeStart()+(reduced?0:routeTravel()*.235);
 else y=document.getElementById(id)?.offsetTop;
 if(y!==undefined)jump(y,Math.abs(y-scrollY)>innerHeight*1.5);
 });
}
all('a[href^="#"]').forEach(a=>a.onclick=e=>{e.preventDefault();let id=a.hash.slice(1);if(location.hash!==a.hash)history.pushState(null,'',a.hash);go(id)});
addEventListener('popstate',()=>go(location.hash.slice(1)||'home'));
carousel(0);
// One reversible playhead drives both canvases, every heading and every layer.
// Only explicit navigation can jump. Touch inertia and wheel events stay native.
const timeline=(()=>{
 if(reduced)return;
 const hall=$('.hall'),back=$('.hall-back');
 const reveal=gsap.timeline({paused:true,defaults:{ease:'none'}})
   .fromTo(hall,{autoAlpha:0},{autoAlpha:1,duration:.64},0)
   .fromTo(gallery,{yPercent:16,scale:.92},{yPercent:0,scale:1,duration:1},0)
   .to(slider,{unfold:1,ease:'power2.inOut',duration:.83},.12);
 const zoom=gsap.fromTo(back,{scale:1.29,'--hall-blur':0},
   {scale:1.51,'--hall-blur':1,paused:true,ease:'none'});
 const sat=n=>Math.min(1,Math.max(0,n));
 let warmed=false;
 let frame=0,previous=0,current=0,limit=0;
 function target(){return Math.min(limit,Math.max(0,scrollY/unit))}
 function draw(y,force=false){
   const old=current;current=y;
   const r=y-story.finish, travel=routeTravel()/unit;
   if(!warmed&&r>=-2.4){
     warmed=true;
     for(const img of gallery.querySelectorAll('img')){
       img.loading='eager';img.decode().catch(()=>{});
     }
   }
   if(force||y<=story.finish||old<story.finish){
     const p=story.frameAt(Math.min(story.finish,y));
     story.paint(p);setFilmOffscreen(p>=.85);
   }
   if(force||(Math.max(old,y)>=story.finish&&Math.min(old,y)<=story.finish+travel+1.35)){
     reveal.progress(sat(r/.73));
     zoom.progress(sat(r/(travel+1.35)));
     const value=easeSlot((count-1)*sat((r/travel-.24)/.69));
     if(r<0||r>travel+.85){
       stopSlide();drag=null;
       if(r<0)offset=0;
     }else if(drag&&dragged){
       // Keep the grabbed card under the finger as vertical inertia settles.
       offset=position-value;
     }else if(value!==slider.value&&!settling){
       clearTimeout(wheelTimer);
     }
     if(force||value!==slider.value||r<.8||position!==value+offset)carousel(value+offset);
     slider.value=value;
     routes.inert=r<.32||r>travel+.24;
     lines.headings(r*unit);
   }
   if(force||Math.max(old,y)>=story.finish+travel)chapters.paint(Math.max(0,r-travel));
   header.classList.toggle('through',y>.14&&y<2.35);
 }
 function tick(now){
   frame=0;
   const goal=target(),delta=goal-current;
   if(Math.abs(delta)*unit<.45){
     if(delta)draw(goal);
     previous=0;return;
   }
   const dt=previous?Math.min(32,now-previous):16.67;
   previous=now;
   // Ignore stale frame time after a stall. Limit travel even on a fast fling,
   // tightening the step for the short dissolves, carousel and patterned wipes.
   const fine=(current>2.6&&current<4.32)||current>story.finish+.7;
   const step=Math.min(Math.abs(delta)*(1-Math.exp(-dt/54)),dt*(fine?.0036:.0049),fine?.047:.075);
   draw(current+Math.sign(delta)*step);
   request();
 }
 function request(){if(!frame)frame=requestAnimationFrame(tick)}
 function sync(){
   cancelAnimationFrame(frame);frame=previous=0;
   draw(target(),true);
 }
 function measure(end){
   limit=story.finish+routeTravel()/unit+end;
   $('main').style.height='calc(var(--h) + '+(limit*unit)+'px)';
   draw(Math.min(current,limit),true);
   request();
 }
 addEventListener('scroll',request,{passive:true});
 new ResizeObserver(queueScrollRefresh).observe(journey);
 return {measure,sync,get current(){return current}};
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
addEventListener('load',()=>{track();if(location.hash&&location.hash!=='#tour')go(location.hash.substring(1))});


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
