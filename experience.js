'use strict';
(()=>{
const get=id=>document.getElementById(id), reduced=matchMedia('(prefers-reduced-motion: reduce)');
const services=[
 {id:'braids',category:'Hair',name:'Braids & extensions',desc:'Precision braids, protective styles and extensions.',items:['Stitch braids','Knotless braids','Boho braids','French curls','Hair extensions']},
 {id:'wigs',category:'Hair',name:'Wigs & installations',desc:'Explore installations, styling and wig maintenance.',items:['Frontal installations','Quick weaves','Re-wigging','Hair styling','Wig revamping']},
 {id:'manicure',category:'Nails',name:'Manicure',desc:'Nail care and styling for a polished finish.',items:['Manicure']},
 {id:'pedicure',category:'Feet',name:'Pedicure',desc:'Foot and toenail care.',items:['Pedicure']},
 {id:'lashes',category:'Beauty',name:'Lashes',desc:'Explore the salon’s lash services.',items:['Lashes']},
 {id:'spa',category:'Beauty',name:'Spa & tattoo',desc:'Explore the salon’s listed spa and tattoo services.',items:['Spa services','Tattoo services']}
];
const photos=[
 {id:'updo',category:'hair',kind:'generated',src:'assets/hero-portrait.webp',title:'Braided updo',alt:'Generated braided updo portrait',caption:'Generated inspiration. Not salon work.',service:'Stitch braids'},
 {id:'cornrows',category:'hair',kind:'reference',src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0c/Alicia_key_braids.jpg/500px-Alicia_key_braids.jpg',title:'Sculpted cornrows',alt:'Curved cornrow pattern',caption:'Reference photograph by OA1101. Not salon work.',service:'Stitch braids',source:'https://commons.wikimedia.org/wiki/File:Alicia_key_braids.jpg',license:'https://creativecommons.org/licenses/by-sa/4.0/'},
 {id:'nails',category:'manicure',kind:'reference',src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3b/French_Manicure_with_Glitter_nail_art_on_ring_finger.jpg/500px-French_Manicure_with_Glitter_nail_art_on_ring_finger.jpg',title:'French manicure',alt:'French manicure with glitter accent',caption:'Reference photograph by Theknowhau. Not salon work.',service:'Manicure',source:'https://commons.wikimedia.org/wiki/File:French_Manicure_with_Glitter_nail_art_on_ring_finger.jpg',license:'https://creativecommons.org/licenses/by-sa/4.0/'},
 {id:'feet',category:'pedicure',kind:'reference',src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bf/A_nail_technician_in_her_shop.jpg/500px-A_nail_technician_in_her_shop.jpg',title:'Pedicure care',alt:'Technician performing a pedicure',caption:'Reference photograph by LizzyStev. Not salon work.',service:'Pedicure',source:'https://commons.wikimedia.org/wiki/File:A_nail_technician_in_her_shop.jpg',license:'https://creativecommons.org/licenses/by-sa/4.0/'}
];
// Spherical photo positions: distribute panels over different azimuths and elevations.
// Duplicate positions are decorative views of the same images, never additional client work.
function positions(n){if(n<2)return [];const total=Math.max(n,8);return Array.from({length:total},(_,i)=>({photo:i%n,yaw:(i*137.508)%360,pitch:Math.asin(1-2*(i+.5)/total)*180/Math.PI}))}
const norm=n=>((n%360)+360)%360;
const filtered=key=>photos.filter(p=>key==='salon'?p.kind==='salon':p.kind!=='salon'&&(key==='all'||p.category===key));
let globalPaused=reduced.matches, modelReady=false,modelSpin=false, gallerySpin=false, galleryVisible=false, modelVisible=true,angle=-10,frame=0,last=0,drag=null,suppressUntil=0,items=[],selected=null,opener=null;
const viewer=get('human'),stage=get('orbit-stage'),rotor=get('rotor'),dialog=get('photo-dialog');
function modelMotion(){const active=modelReady&&modelVisible&&modelSpin&&!globalPaused&&!document.hidden;viewer.toggleAttribute('auto-rotate',active);get('model-spin').textContent=modelSpin?'Pause':'Spin';get('model-spin').setAttribute('aria-pressed',String(modelSpin))}
viewer.addEventListener('load',()=>{modelReady=true;get('model-state').hidden=true;['model-left','model-right','model-spin'].forEach(id=>get(id).disabled=false);modelSpin=!globalPaused;modelMotion()});
function modelError(){get('model-state').textContent='3D preview unavailable on this device or connection.';get('model-state').hidden=false;modelReady=false;['model-left','model-right','model-spin'].forEach(id=>get(id).disabled=true);modelMotion()}
viewer.addEventListener('error',modelError);
customElements.whenDefined('model-viewer').then(()=>{if(viewer.loaded){modelReady=true;get('model-state').hidden=true;['model-left','model-right','model-spin'].forEach(id=>get(id).disabled=false);modelSpin=!globalPaused;modelMotion()}});
setTimeout(()=>{if(!modelReady&&(!customElements.get('model-viewer')||!viewer.loaded))modelError()},18000);
function rotateModel(delta){if(!modelReady)return;modelSpin=false;modelMotion();const orbit=viewer.getCameraOrbit();viewer.cameraOrbit=(orbit.theta*180/Math.PI+delta)+'deg '+(orbit.phi*180/Math.PI)+'deg '+orbit.radius+'m'}
get('model-left').onclick=()=>rotateModel(-30);get('model-right').onclick=()=>rotateModel(30);get('model-spin').onclick=()=>{if(globalPaused){setPause(false);return}modelSpin=!modelSpin;modelMotion()};viewer.addEventListener('pointerdown',()=>{modelSpin=false;modelMotion()});
function galleryDraw(){rotor.style.transform='rotateY('+angle+'deg)'}
function gallerySync(){cancelAnimationFrame(frame);frame=0;last=0;const can=items.length>1;['orbit-prev','orbit-next','orbit-play'].forEach(id=>get(id).disabled=!can);get('orbit-play').textContent=gallerySpin?'Pause':'Spin';get('orbit-play').setAttribute('aria-pressed',String(gallerySpin));if(can&&gallerySpin&&galleryVisible&&!globalPaused&&!document.hidden&&!drag)frame=requestAnimationFrame(tick)}
function tick(now){frame=0;if(!gallerySpin||!galleryVisible||globalPaused||document.hidden||drag)return;if(last)angle=norm(angle+Math.min(50,now-last)*.016);last=now;galleryDraw();frame=requestAnimationFrame(tick)}
function stopGallery(){gallerySpin=false;gallerySync()}
function setPause(value){globalPaused=value;document.body.classList.toggle('paused',value);get('motion').setAttribute('aria-pressed',String(value));get('motion').textContent=value?'Resume motion':'Pause motion';if(value){modelSpin=false;gallerySpin=false}else{modelSpin=true;gallerySpin=items.length>1}modelMotion();gallerySync()}
get('motion').onclick=()=>setPause(!globalPaused);reduced.addEventListener?.('change',e=>{if(e.matches)setPause(true)});
function imgFor(p){const im=document.createElement('img');im.src=p.src;im.alt=p.alt;im.loading='lazy';im.decoding='async';im.referrerPolicy='no-referrer';im.onerror=()=>{im.hidden=true;const t=document.createElement('span');t.className='image-error';t.textContent=p.title+' · image unavailable';im.after(t)};return im}
function openPhoto(p,button){selected=p;opener=button;stopGallery();const im=get('photo-large');im.hidden=false;im.src=p.src;im.alt=p.alt;im.onerror=()=>{im.hidden=true};get('photo-title').textContent=p.title;get('photo-caption').textContent=p.caption;const credits=get('photo-credits');credits.replaceChildren();for(const [title,url] of [['Original image',p.source],['CC BY-SA 4.0',p.license]])if(url){const a=document.createElement('a');a.href=url;a.textContent=title;a.target='_blank';a.rel='noopener noreferrer';credits.append(a)}dialog.showModal()}
function closePhoto(){dialog.close();opener?.focus()}
get('photo-close').onclick=closePhoto;dialog.addEventListener('close',()=>opener?.focus());dialog.addEventListener('click',e=>{if(e.target===dialog)closePhoto()});
function filter(key){stopGallery();items=filtered(key);rotor.replaceChildren();get('photo-list').replaceChildren();document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===key)));get('photo-count').textContent=items.length+' unique image'+(items.length===1?'':'s');get('orbit-empty').hidden=items.length!==0;stage.hidden=items.length===1;angle=-10;
for(const pose of positions(items.length)){const p=items[pose.photo],b=document.createElement('button');b.type='button';b.className='panel';b.tabIndex=-1;b.setAttribute('aria-label','Open '+p.title);b.style.setProperty('--yaw',pose.yaw+'deg');b.style.setProperty('--pitch',pose.pitch+'deg');const title=document.createElement('span');title.textContent=p.title;b.append(imgFor(p),title);b.onclick=()=>{if(performance.now()>suppressUntil)openPhoto(p,b)};rotor.append(b)}
for(const p of items){const b=document.createElement('button');b.className='photo-card';b.type='button';const t=document.createElement('span');t.textContent=p.title;b.append(imgFor(p),t);b.onclick=()=>openPhoto(p,b);get('photo-list').append(b)}
galleryDraw();gallerySpin=!globalPaused&&items.length>1;gallerySync()}
document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>filter(b.dataset.filter));function step(d){stopGallery();angle=norm(angle+d*40);galleryDraw()}get('orbit-prev').onclick=()=>step(-1);get('orbit-next').onclick=()=>step(1);get('orbit-play').onclick=()=>{if(globalPaused){setPause(false);return}gallerySpin=!gallerySpin;gallerySync()};
stage.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;stopGallery();drag={id:e.pointerId,x:e.clientX,angle,moved:false}});
stage.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;const dx=e.clientX-drag.x;if(Math.abs(dx)>6&&!drag.moved){drag.moved=true;stage.setPointerCapture(e.pointerId)}if(drag.moved){angle=norm(drag.angle+dx*.7);galleryDraw()}});
for(const event of ['pointerup','pointercancel','pointerleave','lostpointercapture'])stage.addEventListener(event,e=>{if(drag?.id===e.pointerId){if(drag.moved)suppressUntil=performance.now()+400;drag=null}});
stage.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}});get('photo-list').addEventListener('focusin',stopGallery);
if('IntersectionObserver'in window){new IntersectionObserver(es=>{galleryVisible=es[0].isIntersecting;gallerySync()},{threshold:.2}).observe(stage);new IntersectionObserver(es=>{modelVisible=es[0].isIntersecting;modelMotion()},{threshold:.1}).observe(viewer)}else galleryVisible=true;
document.addEventListener('visibilitychange',()=>{gallerySync();modelMotion()});
function option(value){let o=document.createElement('option');o.value=value;o.textContent=value;return o}
const treatment=get('treatment'),booking=get('booking-service');
function choose(id){const s=services.find(x=>x.id===id);if(!s)return;get('service-category').textContent=s.category;get('service-title').textContent=s.name;get('service-copy').textContent=s.desc;treatment.replaceChildren(...s.items.map(option));document.querySelectorAll('[data-service]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.service===id)));get('treatment-note').textContent=s.category==='Hair'?'Final hairstyle-specific 3D assets are pending. The current human model is a short-hair technical preview.':'Exact treatments, availability and prices require salon confirmation.'}
for(const [i,s] of services.entries()){const b=document.createElement('button');b.className='service-tile';b.type='button';b.dataset.service=s.id;b.setAttribute('aria-pressed','false');const tag=document.createElement('small');tag.textContent=String(i+1).padStart(2,'0')+' / '+s.category.toUpperCase();const title=document.createElement('strong');title.textContent=s.name;const arr=document.createElement('span');arr.className='arr';arr.textContent='↗';b.append(tag,title,arr);b.onclick=()=>{choose(s.id);get('service-detail').scrollIntoView({block:'nearest',behavior:reduced.matches?'auto':'smooth'})};get('service-list').append(b);for(const t of s.items)booking.append(option(t))}
function plan(service){booking.value=service;get('booking-result').textContent='';get('booking').scrollIntoView({behavior:reduced.matches?'auto':'smooth'});booking.focus({preventScroll:true})}
get('book-treatment').onclick=()=>plan(treatment.value);get('photo-book').onclick=()=>{if(selected){closePhoto();plan(selected.service)}};
const now=new Date();get('booking-date').min=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
get('booking-form').onsubmit=e=>{e.preventDefault();get('booking-result').textContent='Appointment preview: '+booking.value+' · '+get('booking-date').value+' · '+get('booking-time').value+'. No appointment has been sent or confirmed.'};
choose('braids');filter('all');setPause(reduced.matches);
})();