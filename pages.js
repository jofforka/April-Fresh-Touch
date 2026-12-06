'use strict';
(()=>{
const get=id=>document.getElementById(id), reduced=matchMedia('(prefers-reduced-motion: reduce)');
const {services,photos}=window.AprilCatalog;
const params=new URLSearchParams(location.search);
const norm=n=>((n%360)+360)%360;
const filtered=key=>photos.filter(p=>key==='salon'?p.kind==='salon':p.kind!=='salon'&&(key==='all'||p.category===key));
const photoById=id=>photos.find(p=>p.id===id);
const serviceFor=p=>services.find(s=>s.items.includes(p.service));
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
if(dialog){get('photo-close').onclick=()=>dialog.close();dialog.addEventListener('close',()=>opener?.focus());get('photo-book').onclick=()=>{if(!selected)return;const category=serviceFor(selected),select=get('service-treatment');if(select&&category?.id===document.querySelector('[data-service-orbit]')?.dataset.serviceOrbit){select.value=selected.service;select.dispatchEvent(new Event('change',{bubbles:true}));dialog.close();get('plan-visit').scrollIntoView({behavior:reduced.matches?'auto':'smooth'});select.focus({preventScroll:true})}else if(category){location.href=category.id+'.html?photo='+encodeURIComponent(selected.id)+'#inspiration'}else{location.href=bookingUrl(selected.service)}};if(document.body.classList.contains('lookbook-page'))get('photo-book').textContent='Plan this service ↗'}
if(get('orbit-stage')){
let gallerySpin=false,galleryVisible=false,angle=-10,frame=0,last=0,drag=null,suppressUntil=0,items=[];
const stage=get('orbit-stage'),rotor=get('rotor'),serviceOrbit=document.querySelector('[data-service-orbit]'),service=services.find(s=>s.id===serviceOrbit?.dataset.serviceOrbit);let poses=[];
function galleryDraw(){rotor.style.transform='rotateY('+angle+'deg)'}
function gallerySync(){cancelAnimationFrame(frame);frame=0;last=0;const can=items.length>1;['orbit-prev','orbit-next','orbit-play'].forEach(id=>get(id).disabled=!can);get('orbit-play').textContent=gallerySpin?'Pause':'Spin';get('orbit-play').setAttribute('aria-pressed',String(gallerySpin));if(can&&gallerySpin&&galleryVisible&&!globalPaused&&!document.hidden&&!drag)frame=requestAnimationFrame(tick)}
function tick(now){frame=0;if(!gallerySpin||!galleryVisible||globalPaused||document.hidden||drag)return;if(last)angle=norm(angle+Math.min(50,now-last)*.016);last=now;galleryDraw();frame=requestAnimationFrame(tick)}
function stopGallery(){gallerySpin=false;gallerySync()}

function galleryImage(p){const im=document.createElement('img');im.src=p.src;im.alt=p.alt;im.loading='lazy';im.decoding='async';im.referrerPolicy='no-referrer';im.onerror=()=>{im.hidden=true;const t=document.createElement('span');t.className='image-error';t.textContent=p.title+' · image unavailable';im.after(t)};return im}
function filter(key){stopGallery();items=filtered(key);if(service){items=photos.filter(p=>service.items.includes(p.service));const approved=items.filter(p=>p.kind==='salon');if(approved.length)items=approved}else if(key==='all'){const priority=['updo','afro-fringe','nails','feet','lash-finish','spa-mood','extensions','wig-collection'];items=priority.map(id=>photoById(id)).filter(Boolean)}rotor.replaceChildren();get('photo-list').replaceChildren();document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===key)));get('photo-count').textContent=items.length+' unique image'+(items.length===1?'':'s');if(service){const label=serviceOrbit.querySelector('.collection-disclosure');if(label&&items.some(p=>p.kind==='salon'))label.textContent='Approved salon portfolio.'}get('orbit-empty').hidden=items.length!==0;stage.hidden=!service&&items.length===1;angle=service?0:-10;poses=service?items.map((p,i)=>({photo:i,yaw:i*360/items.length,pitch:0})):positions(items.length);
for(const pose of poses){const p=items[pose.photo],b=document.createElement('button');b.type='button';b.className='panel';b.tabIndex=-1;b.setAttribute('aria-label','Open '+p.title);b.style.setProperty('--yaw',pose.yaw+'deg');b.style.setProperty('--pitch',pose.pitch+'deg');const title=document.createElement('span');title.textContent=p.title;const img=galleryImage(p);if(service)img.loading='eager';b.append(img,title);b.onclick=()=>{if(performance.now()>suppressUntil)openPhoto(p,b)};rotor.append(b)}
for(const [i,p] of items.entries()){const b=document.createElement('button');b.className=service?'orbit-name':'photo-card';b.type='button';const t=document.createElement('span');t.textContent=p.title;if(!service)b.append(galleryImage(p));b.append(t);b.onclick=()=>{if(service){angle=norm(-poses[i].yaw);galleryDraw()}openPhoto(p,b)};get('photo-list').append(b)}
galleryDraw();gallerySpin=!globalPaused&&items.length>1;gallerySync()}
function step(d){stopGallery();angle=norm(angle+d*(service?360/Math.max(1,items.length):40));galleryDraw()}get('orbit-prev').onclick=()=>step(-1);get('orbit-next').onclick=()=>step(1);get('orbit-play').onclick=()=>{if(globalPaused){setPause(false);return}gallerySpin=!gallerySpin;gallerySync()};
stage.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;stopGallery();drag={id:e.pointerId,x:e.clientX,angle,moved:false}});
stage.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;const dx=e.clientX-drag.x;if(Math.abs(dx)>6&&!drag.moved){drag.moved=true;stage.setPointerCapture(e.pointerId)}if(drag.moved){angle=norm(drag.angle+dx*.7);galleryDraw()}});
for(const event of ['pointerup','pointercancel','pointerleave','lostpointercapture'])stage.addEventListener(event,e=>{if(drag?.id===e.pointerId){if(drag.moved)suppressUntil=performance.now()+400;drag=null}});
stage.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}});get('photo-list').addEventListener('focusin',stopGallery);
if('IntersectionObserver'in window){new IntersectionObserver(es=>{galleryVisible=es[0].isIntersecting;gallerySync()},{threshold:.2}).observe(stage);}else galleryVisible=true;
document.addEventListener('visibilitychange',gallerySync);

stopOrbit=stopGallery;
pauseHandlers.push(value=>{gallerySpin=!value&&items.length>1;gallerySync()});
filter('all');if(service){const requested=photoById(params.get('photo'));const i=items.findIndex(p=>p.id===requested?.id);if(i>=0){stopGallery();angle=norm(-poses[i].yaw);galleryDraw();const select=get('service-treatment');if(select)select.value=requested.service}}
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