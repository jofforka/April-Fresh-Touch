'use strict';
(()=>{
const get=id=>document.getElementById(id), reduced=matchMedia('(prefers-reduced-motion: reduce)');
const {services,photos}=window.AprilCatalog;
const params=new URLSearchParams(location.search);
// Open the design disclosure before the existing renderer hands off a look.
document.addEventListener('click',e=>{if(e.target.closest('#hair-use, a[href="#design-options"]')){const panel=get('design-options');if(panel)panel.open=true;}},true);
if(['#design-options','#design-studio'].includes(location.hash)&&get('design-options'))get('design-options').open=true;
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
const dialog=get('photo-dialog');let selected=null,opener=null;let stopOrbit=()=>{},photoCollection=[],selectOrbit=()=>{};
function openPhoto(p,from){if(!dialog)return;selected=p;if(from)opener=from;stopOrbit();const im=get('photo-large'),fallback=get('photo-unavailable');im.hidden=false;if(fallback)fallback.hidden=true;im.alt=p.alt;let tried=false;im.onerror=()=>{if(!tried&&p.source?.includes('/wiki/File:')){tried=true;im.src='https://commons.wikimedia.org/wiki/Special:FilePath/'+p.source.split('/wiki/File:')[1]+'?width=500';return}im.hidden=true;if(fallback)fallback.hidden=false};im.src=p.src;const pos=photoCollection.findIndex(x=>x.id===p.id);if(get('photo-detail-count'))get('photo-detail-count').textContent=pos>=0?(pos+1)+' / '+photoCollection.length:'';for(const id of ['photo-detail-prev','photo-detail-next'])if(get(id))get(id).disabled=photoCollection.length<2;get('photo-title').textContent=p.title;get('photo-caption').textContent=p.caption;const credits=get('photo-credits');credits.replaceChildren();for(const [title,url] of [['Original image',p.source],[p.licenseLabel||'CC BY-SA 4.0',p.license]])if(url){const a=link(title,url);a.target='_blank';a.rel='noopener noreferrer';credits.append(a)}if(!dialog.open)dialog.showModal()}
if(dialog){function detailStep(d){const i=photoCollection.findIndex(p=>p.id===selected?.id);if(i<0||photoCollection.length<2)return;const n=(i+d+photoCollection.length)%photoCollection.length;selectOrbit(n);openPhoto(photoCollection[n],null)}get('photo-detail-prev').onclick=()=>detailStep(-1);get('photo-detail-next').onclick=()=>detailStep(1);dialog.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();detailStep(e.key==='ArrowLeft'?-1:1)}});get('photo-close').onclick=()=>dialog.close();dialog.addEventListener('close',()=>opener?.focus());get('photo-book').onclick=()=>{if(!selected)return;const category=serviceFor(selected),select=get('service-treatment');if(select&&category?.id===document.querySelector('[data-service-orbit]')?.dataset.serviceOrbit){select.value=selected.service;select.dispatchEvent(new Event('change',{bubbles:true}));dialog.close();get('plan-visit').scrollIntoView({behavior:reduced.matches?'auto':'smooth'});select.focus({preventScroll:true})}else if(category){location.href=category.id+'.html?photo='+encodeURIComponent(selected.id)+'#inspiration'}else{location.href=bookingUrl(selected.service)}};if(document.body.classList.contains('lookbook-page'))get('photo-book').textContent='Plan this service ↗'}
// Pointer-responsive card depth, with a static layered appearance on touch devices.
if(matchMedia('(hover:hover) and (pointer:fine)').matches&&!reduced.matches)for(const card of document.querySelectorAll('.service-tile')){card.addEventListener('pointermove',e=>{if(reduced.matches)return;const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;card.style.setProperty('--rx',(-y*8).toFixed(2)+'deg');card.style.setProperty('--ry',(x*8).toFixed(2)+'deg')});card.addEventListener('pointerleave',()=>{card.style.removeProperty('--rx');card.style.removeProperty('--ry')})}
// Home is a self-running visual sculpture, independent of the interactive service galleries.
function attachPhotoFallback(im,p){let tried=false;im.addEventListener('error',()=>{if(!tried&&p.source?.includes('/wiki/File:')){tried=true;const fallback='https://commons.wikimedia.org/wiki/Special:FilePath/'+p.source.split('/wiki/File:')[1]+'?width=500';if(im.src!==fallback){im.src=fallback;return}}im.hidden=true})}
for(const im of document.querySelectorAll('[data-photo-id]')){const p=photoById(im.dataset.photoId);if(p)attachPhotoFallback(im,p)}
if(get('home-orbit')){
 const stage=get('home-orbit'),rotor=get('home-rotor'),items=["updo","afro-fringe","nails","polished-feet","lash-finish","spa-mood","knotless-detail","wig-collection","gem-nail-art","floral-toes","lash-detail","hot-stone"].map(photoById).filter(Boolean);
 const poses=items.map((p,i)=>{if(i<6)return {yaw:i*60,pitch:0};return {yaw:((i-6)%3)*120+(i<9?30:90),pitch:i<9?48:-48}});
 const cards=items.map(p=>{const card=make('div','home-photo'),im=make('img');im.alt='';im.decoding='async';im.referrerPolicy='no-referrer';attachPhotoFallback(im,p);im.src=p.src;card.append(im);rotor.append(card);return card});
 const rad=Math.PI/180;let yaw=0,last=0,frame=0;
 function draw(){const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;const s=Math.min(w,h),radius=s*.32,tilt=(12*Math.sin(yaw*rad))*rad,angle=yaw*rad;const positions=poses.map((p,i)=>{const a=p.yaw*rad+angle,b=p.pitch*rad,x=Math.sin(a)*Math.cos(b),z=Math.cos(a)*Math.cos(b),y=Math.sin(b);return {i,x,y:y*Math.cos(tilt)-z*Math.sin(tilt),z:y*Math.sin(tilt)+z*Math.cos(tilt)}}).sort((a,b)=>b.z-a.z);const placed=[];for(const p of positions){const el=cards[p.i],depth=Math.max(0,p.z),size=s*(.21+.26*Math.pow(depth,4)),height=size*1.19,cx=w/2+p.x*radius,cy=h/2-p.y*radius,l=cx-size/2,t=cy-height/2;const r={l,t,r:l+size,b:t+height};const overlap=placed.some(q=>Math.max(0,Math.min(q.r,r.r)-Math.max(q.l,r.l))*Math.max(0,Math.min(q.b,r.b)-Math.max(q.t,r.t))>size*height*.13);const show=true;el.style.width=size+'px';el.style.height=height+'px';el.style.transform='translate3d('+l+'px,'+t+'px,0)';el.style.opacity=String(.18+.82*Math.pow((p.z+1)/2,2));el.style.zIndex=String(100+Math.round(p.z*90));if(show)placed.push(r)}rotor.dataset.yaw=yaw.toFixed(2)}
 function tick(now){frame=0;if(globalPaused||document.hidden)return;if(last)yaw=norm(yaw+Math.min(100,now-last)*.009);last=now;draw();frame=requestAnimationFrame(tick)}
 function sync(){cancelAnimationFrame(frame);frame=0;last=0;if(!globalPaused&&!document.hidden)frame=requestAnimationFrame(tick)}
 pauseHandlers.push(sync);document.addEventListener('visibilitychange',sync);
 window.addEventListener('pageshow',sync);
 if('ResizeObserver'in window)new ResizeObserver(draw).observe(stage);else window.addEventListener('resize',draw);draw();sync();
}
if(get('orbit-stage')){
const stage=get('orbit-stage'),rotor=get('rotor'),serviceOrbit=document.querySelector('[data-service-orbit]'),service=services.find(s=>s.id===serviceOrbit?.dataset.serviceOrbit);
const list=get('photo-list'),count=get('photo-count'),play=get('orbit-play'),prev=get('orbit-prev'),next=get('orbit-next');
let items=service?photos.filter(p=>service.items.includes(p.service)):photos.slice();
if(service&&items.some(p=>p.kind==='salon'))items=items.filter(p=>p.kind==='salon');
if(!service){const priority=['updo','afro-fringe','nails','feet','lash-finish','spa-mood'];items.sort((a,b)=>(priority.includes(a.id)?priority.indexOf(a.id):100)-(priority.includes(b.id)?priority.indexOf(b.id):100))}
const rad=Math.PI/180,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),short=(a,b)=>(((b-a+180)%360+360)%360)-180;
photoCollection=items;
const poses=items.map((p,i)=>{const n=items.length;if(n===1)return {yaw:0,pitch:0};if(n<=5)return {yaw:i*360/n,pitch:i===0?0:(i%2?24:-24)};return {yaw:(i*137.508)%360,pitch:Math.asin(1-2*(i+.5)/n)/rad}});
let lastFrame=0;let yaw=0,pitch=0,index=0,spin=!globalPaused,visible=true,frame=0,drag=null,transition=null,nextAt=0,suppressUntil=0;
const cards=[],selectors=[];
stage.classList.add('free-orbit');stage.setAttribute('aria-label','Rotate photos horizontally or vertically. Arrow keys rotate; Home resets.');
const controls=play.parentElement;
const up=button('↑',()=>tilt(-28),'orbit-axis'),down=button('↓',()=>tilt(28),'orbit-axis'),reset=button('Reset',()=>focus(0,true),'orbit-axis');
up.id='orbit-up';down.id='orbit-down';reset.id='orbit-reset';up.setAttribute('aria-label','Rotate gallery up');down.setAttribute('aria-label','Rotate gallery down');reset.setAttribute('aria-label','Reset gallery view');controls.append(up,down,reset);
const readout=make('p','orbit-readout');readout.setAttribute('aria-live','polite');stage.after(readout);
function photoImage(p){const im=make('img');im.alt=p.alt;im.loading='eager';im.decoding='async';im.referrerPolicy='no-referrer';let tried=false;im.onerror=()=>{if(!tried&&p.source?.includes('/wiki/File:')){tried=true;const name=p.source.split('/wiki/File:')[1];const url='https://commons.wikimedia.org/wiki/Special:FilePath/'+name+'?width=500';if(im.src!==url){im.src=url;return}}im.hidden=true;im.after(make('span','image-error',p.title+' · image unavailable'))};im.src=p.src;return im}
function target(i){return {yaw:-poses[i].yaw,pitch:poses[i].pitch}}
function project(p){const y=p.yaw*rad,t=p.pitch*rad,x=Math.sin(y)*Math.cos(t),z=Math.cos(y)*Math.cos(t),v=Math.sin(t),a=yaw*rad,b=pitch*rad;const xx=x*Math.cos(a)+z*Math.sin(a),zz=-x*Math.sin(a)+z*Math.cos(a);return {x:xx,y:v*Math.cos(b)-zz*Math.sin(b),z:v*Math.sin(b)+zz*Math.cos(b)}}
function draw(){const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;const size=Math.min(w,h),radius=size*.34,base=size*.38;const projected=poses.map((p,i)=>({...project(p),i})).sort((a,b)=>b.z-a.z);const placed=[];for(const q of projected){const el=cards[q.i],scale=.58+.82*Math.pow(Math.max(0,q.z),5),cw=base*scale,ch=cw*1.22,cx=w/2+q.x*radius,cy=h/2-q.y*radius;const rect={l:cx-cw/2,r:cx+cw/2,t:cy-ch/2,b:cy+ch/2};const overlap=placed.some(a=>Math.max(0,Math.min(a.r,rect.r)-Math.max(a.l,rect.l))*Math.max(0,Math.min(a.b,rect.b)-Math.max(a.t,rect.t))>cw*ch*.23);const show=q.z>0;el.style.width=cw+'px';el.style.height=ch+'px';el.style.transform='translate('+rect.l+'px,'+rect.t+'px)';el.style.zIndex=String(100+Math.round(q.z*90));el.style.opacity=String(.15+.85*Math.pow((q.z+1)/2,2));el.style.pointerEvents=show?'auto':'none';el.setAttribute('aria-hidden',String(!show));if(show)placed.push(rect)}rotor.dataset.yaw=yaw.toFixed(2);rotor.dataset.pitch=pitch.toFixed(2);rotor.style.setProperty('--orbit-yaw',yaw+'deg');rotor.style.setProperty('--orbit-pitch',pitch+'deg')}
selectOrbit=i=>focus(i,true);
function announce(){readout.textContent=items.length?(index+1)+' / '+items.length+' · '+items[index].title:'No photographs yet';selectors.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)))}
function sync(){cancelAnimationFrame(frame);frame=0;lastFrame=0;play.setAttribute('aria-pressed',String(spin));play.textContent=spin?'Pause':'Spin';if(visible&&!document.hidden&&(spin||transition))frame=requestAnimationFrame(tick)}
function stop(){spin=false;transition=null;sync()}
function focus(i,manual=false){if(!items.length)return;if(manual)stop();index=(i+items.length)%items.length;const t=target(index);if(reduced.matches||globalPaused||!visible||manual){yaw=t.yaw;pitch=t.pitch;transition=null;draw()}else{transition={start:performance.now(),yaw,pitch,dy:short(yaw,t.yaw),dp:t.pitch-pitch};}nextAt=performance.now()+4000;announce();sync()}
function tick(now){frame=0;if(!visible||document.hidden)return;if(transition){const f=clamp((now-transition.start)/600,0,1),ease=f*f*(3-2*f);yaw=transition.yaw+transition.dy*ease;pitch=transition.pitch+transition.dp*ease;draw();if(f>=1)transition=null}if(spin&&!globalPaused&&!drag&&!transition){if(lastFrame)yaw=norm(yaw+Math.min(100,now-lastFrame)*.009);draw();}lastFrame=now;if(transition||(spin&&!globalPaused))frame=requestAnimationFrame(tick)}
function tilt(delta){stop();pitch=clamp(pitch+delta,-89,89);draw();nearest()}
function nearest(){let best=0,z=-Infinity;for(let i=0;i<poses.length;i++){const q=project(poses[i]);if(q.z>z){best=i;z=q.z}}index=best;announce()}
for(const [i,p] of items.entries()){const card=button('',()=>{if(performance.now()>suppressUntil){focus(i,true);openPhoto(p,card)}},'panel');card.tabIndex=-1;card.setAttribute('aria-label','Open '+p.title);card.append(photoImage(p),make('span','',p.title));cards.push(card);rotor.append(card);const selector=button('',()=>{focus(i,true);openPhoto(p,selector)},'photo-card orbit-selector');selector.setAttribute('aria-label','Open '+p.title);selector.append(photoImage(p),make('span','',p.title));selectors.push(selector);list.append(selector)}
count.textContent=items.length+' unique images';get('orbit-empty').hidden=items.length>0;
if(service&&items.some(p=>p.kind==='salon'))serviceOrbit.querySelector('.collection-disclosure').textContent='Approved salon portfolio.';
[prev,next,play,up,down,reset].forEach(b=>b.disabled=items.length<2);
prev.onclick=()=>focus(index-1,true);next.onclick=()=>focus(index+1,true);play.onclick=()=>{if(globalPaused){setPause(false);return}spin=!spin;nextAt=performance.now()+1000;sync()};
stage.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;const resume=spin;stop();drag={resume,id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch,moved:false}});
stage.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>6&&!drag.moved){drag.moved=true;stage.setPointerCapture(e.pointerId)}if(drag.moved){yaw=norm(drag.yaw+dx*.65);pitch=clamp(drag.pitch+dy*.65,-89,89);draw();nearest()}});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(ev,e=>{if(drag?.id===e.pointerId){if(drag.moved)suppressUntil=performance.now()+400;const resume=drag.resume;drag=null;if(resume&&!globalPaused){spin=true;sync()}}});
stage.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key))return;e.preventDefault();if(e.key==='ArrowUp')tilt(-28);else if(e.key==='ArrowDown')tilt(28);else if(e.key==='Home')focus(0,true);else focus(index+(e.key==='ArrowRight'?1:-1),true)});
list.addEventListener('focusin',stop);stopOrbit=stop;
pauseHandlers.push(value=>{spin=!value&&items.length>1;nextAt=performance.now()+3200;if(value&&transition){const t=target(index);yaw=t.yaw;pitch=t.pitch;transition=null;draw()}sync()});
document.addEventListener('visibilitychange',sync);
if('IntersectionObserver'in window)new IntersectionObserver(es=>{visible=es[0].isIntersecting;nextAt=performance.now()+3200;sync()},{threshold:.2}).observe(stage);else {visible=true;sync()}
if('ResizeObserver'in window)new ResizeObserver(draw).observe(stage);else window.addEventListener('resize',draw);
const requested=items.findIndex(p=>p.id===params.get('photo'));focus(requested>=0?requested:0,requested>=0);if(requested>=0&&service&&get('service-treatment'))get('service-treatment').value=items[requested].service;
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