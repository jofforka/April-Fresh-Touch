'use strict';
(()=>{
const get=id=>document.getElementById(id), reduced=matchMedia('(prefers-reduced-motion: reduce)');
const {services,photos}=window.AprilCatalog;
const params=new URLSearchParams(location.search);
const norm=n=>((n%360)+360)%360;
const filtered=key=>photos.filter(p=>key==='salon'?p.kind==='salon':p.kind!=='salon'&&(key==='all'||p.category===key));
const photoById=id=>photos.find(p=>p.id===id);
const bookingUrl=service=>'booking.html?service='+encodeURIComponent(service);
function positions(n){if(n<2)return [];const total=Math.max(n,8);return Array.from({length:total},(_,i)=>({photo:i%n,yaw:(i*137.508)%360,pitch:Math.asin(1-2*(i+.5)/total)*180/Math.PI}))}
let globalPaused=reduced.matches, pauseHandlers=[];
function setPause(value){globalPaused=value;document.body.classList.toggle('paused',value);get('motion').setAttribute('aria-pressed',String(value));get('motion').textContent=value?'Resume motion':'Pause motion';pauseHandlers.forEach(fn=>fn(value))}
get('motion').onclick=()=>setPause(!globalPaused);reduced.addEventListener?.('change',e=>{if(e.matches)setPause(true)});
function make(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
function image(p){const im=make('img');im.src=p.src;im.alt=p.alt;im.loading='lazy';im.decoding='async';im.referrerPolicy='no-referrer';im.onerror=()=>{im.hidden=true;im.after(make('span','image-error',p.title+' · image unavailable'))};return im}
function button(text,handler,cls=''){const b=make('button',cls,text);b.type='button';b.onclick=handler;return b}
function link(text,url,cls=''){const a=make('a',cls,text);a.href=url;return a}
const dialog=get('photo-dialog');let selected=null,opener=null;let stopOrbit=()=>{};
function openPhoto(p,from){if(!dialog)return;selected=p;opener=from;stopOrbit();const im=get('photo-large');im.hidden=false;im.src=p.src;im.alt=p.alt;im.onerror=()=>{im.hidden=true};get('photo-title').textContent=p.title;get('photo-caption').textContent=p.caption;const credits=get('photo-credits');credits.replaceChildren();for(const [title,url] of [['Original image',p.source],[p.licenseLabel||'CC BY-SA 4.0',p.license]])if(url){const a=link(title,url);a.target='_blank';a.rel='noopener noreferrer';credits.append(a)}if(!dialog.open)dialog.showModal()}
if(dialog){get('photo-close').onclick=()=>dialog.close();dialog.addEventListener('close',()=>opener?.focus());get('photo-book').onclick=()=>{if(!selected)return;location.href=document.body.classList.contains('home-page')?'lookbook.html?photo='+encodeURIComponent(selected.id):bookingUrl(selected.service)};if(document.body.classList.contains('lookbook-page'))get('photo-book').textContent='Plan this service ↗'}
if(get('orbit-stage')){
let gallerySpin=false,galleryVisible=false,angle=-10,frame=0,last=0,drag=null,suppressUntil=0,items=[];
const stage=get('orbit-stage'),rotor=get('rotor');
function galleryDraw(){rotor.style.transform='rotateY('+angle+'deg)'}
function gallerySync(){cancelAnimationFrame(frame);frame=0;last=0;const can=items.length>1;['orbit-prev','orbit-next','orbit-play'].forEach(id=>get(id).disabled=!can);get('orbit-play').textContent=gallerySpin?'Pause':'Spin';get('orbit-play').setAttribute('aria-pressed',String(gallerySpin));if(can&&gallerySpin&&galleryVisible&&!globalPaused&&!document.hidden&&!drag)frame=requestAnimationFrame(tick)}
function tick(now){frame=0;if(!gallerySpin||!galleryVisible||globalPaused||document.hidden||drag)return;if(last)angle=norm(angle+Math.min(50,now-last)*.016);last=now;galleryDraw();frame=requestAnimationFrame(tick)}
function stopGallery(){gallerySpin=false;gallerySync()}

function galleryImage(p){const im=document.createElement('img');im.src=p.src;im.alt=p.alt;im.loading='lazy';im.decoding='async';im.referrerPolicy='no-referrer';im.onerror=()=>{im.hidden=true;const t=document.createElement('span');t.className='image-error';t.textContent=p.title+' · image unavailable';im.after(t)};return im}
function filter(key){stopGallery();items=filtered(key);if(key==='all'){const priority=['updo','afro-fringe','nails','feet','lash-finish','spa-mood','extensions','wig-collection'];items=priority.map(id=>photoById(id)).filter(Boolean)}rotor.replaceChildren();get('photo-list').replaceChildren();document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===key)));get('photo-count').textContent=items.length+' unique image'+(items.length===1?'':'s');get('orbit-empty').hidden=items.length!==0;stage.hidden=items.length===1;angle=-10;
for(const pose of positions(items.length)){const p=items[pose.photo],b=document.createElement('button');b.type='button';b.className='panel';b.tabIndex=-1;b.setAttribute('aria-label','Open '+p.title);b.style.setProperty('--yaw',pose.yaw+'deg');b.style.setProperty('--pitch',pose.pitch+'deg');const title=document.createElement('span');title.textContent=p.title;b.append(galleryImage(p),title);b.onclick=()=>{if(performance.now()>suppressUntil)openPhoto(p,b)};rotor.append(b)}
for(const p of items){const b=document.createElement('button');b.className='photo-card';b.type='button';const t=document.createElement('span');t.textContent=p.title;b.append(galleryImage(p),t);b.onclick=()=>openPhoto(p,b);get('photo-list').append(b)}
galleryDraw();gallerySpin=!globalPaused&&items.length>1;gallerySync()}
function step(d){stopGallery();angle=norm(angle+d*40);galleryDraw()}get('orbit-prev').onclick=()=>step(-1);get('orbit-next').onclick=()=>step(1);get('orbit-play').onclick=()=>{if(globalPaused){setPause(false);return}gallerySpin=!gallerySpin;gallerySync()};
stage.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;stopGallery();drag={id:e.pointerId,x:e.clientX,angle,moved:false}});
stage.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;const dx=e.clientX-drag.x;if(Math.abs(dx)>6&&!drag.moved){drag.moved=true;stage.setPointerCapture(e.pointerId)}if(drag.moved){angle=norm(drag.angle+dx*.7);galleryDraw()}});
for(const event of ['pointerup','pointercancel','pointerleave','lostpointercapture'])stage.addEventListener(event,e=>{if(drag?.id===e.pointerId){if(drag.moved)suppressUntil=performance.now()+400;drag=null}});
stage.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}});get('photo-list').addEventListener('focusin',stopGallery);
if('IntersectionObserver'in window){new IntersectionObserver(es=>{galleryVisible=es[0].isIntersecting;gallerySync()},{threshold:.2}).observe(stage);}else galleryVisible=true;
document.addEventListener('visibilitychange',gallerySync);

stopOrbit=stopGallery;
pauseHandlers.push(value=>{gallerySpin=!value&&items.length>1;gallerySync()});
filter('all');
}
if(get('look-grid')){
const a=get('compare-a'),b=get('compare-b'),grid=get('compare-grid'),status=get('compare-status');let saved=[];
try{const v=JSON.parse(localStorage.getItem('april-lookbook-v1')||'[]');if(Array.isArray(v))saved=v.filter(x=>photoById(x)).slice(0,50)}catch{}
function save(p){if(saved.includes(p.id))saved=saved.filter(x=>x!==p.id);else saved.push(p.id);try{localStorage.setItem('april-lookbook-v1',JSON.stringify(saved))}catch{}renderLooks(activeFilter)}
function option(value,label){const o=make('option','',label);o.value=value;return o}
for(const p of photos){a.append(option(p.id,p.title));b.append(option(p.id,p.title))}
function compare(){const pa=photoById(a.value),pb=photoById(b.value);grid.replaceChildren();for(const [i,p] of [pa,pb].entries()){const c=make('article','compare-card');if(p){c.append(image(p),make('h3','',p.title),make('p','',p.caption),link('Plan this look ↗',bookingUrl(p.service),'pill bright'))}else c.append(make('p','','Choose look '+(i===0?'A':'B')));grid.append(c)}status.textContent=pa&&pb?(pa.id===pb.id?'Choose two different looks.':'Comparing '+pa.title+' and '+pb.title+'.'): 'Select two different looks to compare.'}
function selectCompare(p){if(a.value===p.id||b.value===p.id){status.textContent=p.title+' is already selected.';return}if(!a.value)a.value=p.id;else b.value=p.id;compare()}
a.onchange=compare;b.onchange=compare;get('clear-compare').onclick=()=>{a.value=b.value='';compare()};
let activeFilter='all';function renderLooks(key){activeFilter=key;const list=get('look-grid'),items=key==='saved'?photos.filter(p=>saved.includes(p.id)):filtered(key);list.replaceChildren();get('look-empty').hidden=items.length>0;get('look-empty').textContent=key==='saved'?'No saved inspiration yet.': 'Original salon work photographs have not yet been supplied.';document.querySelectorAll('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.filter===key)));for(const p of items){const card=make('article','reference-card'),actions=make('div','card-actions');const detail=button('View',()=>openPhoto(p,detail));const compareButton=button('Compare',()=>selectCompare(p));const saveButton=button(saved.includes(p.id)?'Saved':'Save',()=>save(p));saveButton.setAttribute('aria-pressed',String(saved.includes(p.id)));actions.append(detail,compareButton,saveButton);card.append(image(p),make('strong','',p.title),make('small','',p.caption),actions);list.append(card)}}
const savedButton=button('Saved looks',()=>renderLooks('saved'));savedButton.dataset.filter='saved';get('look-grid').previousElementSibling.append(savedButton);
document.querySelectorAll('[data-filter]').forEach(x=>x.onclick=()=>renderLooks(x.dataset.filter));const requested=photoById(params.get('photo'));const initial=['hair','manicure','pedicure','lashes','spa','salon'].includes(params.get('category'))?params.get('category'):'all';renderLooks(initial);if(requested){a.value=requested.id;const other=photos.find(p=>p.id!==requested.id&&p.category===requested.category);if(other)b.value=other.id}compare();
}
if(get('human')){
const viewer=get('human');let modelReady=false,modelSpin=false,modelVisible=true;
function modelMotion(){const active=modelReady&&modelVisible&&modelSpin&&!globalPaused&&!document.hidden;viewer.toggleAttribute('auto-rotate',active);get('model-spin').textContent=modelSpin?'Pause':'Spin';get('model-spin').setAttribute('aria-pressed',String(modelSpin))}
function ready(){if(modelReady)return;modelReady=true;try{const d=viewer.getDimensions(),c=viewer.getBoundingBoxCenter();if(Number.isFinite(d.y)&&d.y>0&&Number.isFinite(c.y)){const y=c.y+d.y*.29;viewer.cameraTarget=c.x+'m '+y+'m '+c.z+'m';viewer.minCameraOrbit='auto 60deg '+(d.y*.68)+'m';viewer.maxCameraOrbit='auto 105deg '+(d.y*1.8)+'m';viewer.cameraOrbit='0deg 85deg '+(d.y*.91)+'m';viewer.jumpCameraToGoal?.()}}catch{}get('model-state').hidden=true;['model-left','model-right','model-spin'].forEach(id=>get(id).disabled=false);document.querySelectorAll('[data-angle]').forEach(x=>x.disabled=false);modelSpin=false;modelMotion()}
function fail(){if(modelReady)return;get('model-state').textContent='3D preview unavailable on this device or connection.';get('model-state').hidden=false}
viewer.addEventListener('load',ready);viewer.addEventListener('error',fail);customElements.whenDefined('model-viewer').then(()=>{if(viewer.loaded)ready()});setTimeout(()=>{if(!modelReady)fail()},18000);
function rotateModel(value,absolute=false){if(!modelReady)return;modelSpin=false;modelMotion();const o=viewer.getCameraOrbit();viewer.cameraOrbit=(absolute?value:o.theta*180/Math.PI+value)+'deg '+o.phi*180/Math.PI+'deg '+o.radius+'m';viewer.jumpCameraToGoal?.()}
get('model-left').onclick=()=>rotateModel(-30);get('model-right').onclick=()=>rotateModel(30);document.querySelectorAll('[data-angle]').forEach(x=>x.onclick=()=>rotateModel(Number(x.dataset.angle),true));get('model-spin').onclick=()=>{if(globalPaused)setPause(false);modelSpin=!modelSpin;modelMotion()};viewer.addEventListener('pointerdown',()=>{modelSpin=false;modelMotion()});
pauseHandlers.push(value=>{if(value)modelSpin=false;modelMotion()});if('IntersectionObserver'in window)new IntersectionObserver(es=>{modelVisible=es[0].isIntersecting;modelMotion()},{threshold:.1}).observe(viewer);document.addEventListener('visibilitychange',modelMotion);
}
if(get('service-treatment')){const select=get('service-treatment'),cta=get('service-book-link');function sync(){cta.href=bookingUrl(select.value)}select.addEventListener('change',sync);document.querySelectorAll('[data-treatment]').forEach(a=>a.addEventListener('click',()=>{select.value=a.dataset.treatment;sync()}));sync()}
if(get('booking-form')){const booking=get('booking-service'),date=get('booking-date'),now=new Date(),service=params.get('service');if(services.some(s=>s.items.includes(service)))booking.value=service;date.min=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');get('booking-form').onsubmit=e=>{e.preventDefault();get('booking-result').textContent='Appointment preview: '+booking.value+' · '+date.value+' · '+get('booking-time').value+'. No appointment has been sent or confirmed.'}}
setPause(globalPaused);
})();