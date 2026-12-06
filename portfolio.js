'use strict';
// Add owner-approved photographs here. Never mark generated inspiration as salon work.
const portfolioPhotos=[
 {src:'assets/hero-portrait.webp',title:'Braided updo',caption:'AI-generated beauty inspiration — not a salon client or completed salon work.',alt:'Photorealistic generated beauty model with a braided updo'}
];
const track=document.getElementById('portfolio-track'),dialog=document.getElementById('portfolio-dialog'),prev=document.getElementById('gallery-prev'),next=document.getElementById('gallery-next'),play=document.getElementById('gallery-play'),count=document.getElementById('gallery-count');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let active=0,playing=false,timer=null,lastFocus=null;
function showPhoto(item,button){lastFocus=button;document.getElementById('large-photo').src=item.src;document.getElementById('large-photo').alt=item.alt;document.getElementById('photo-title').textContent=item.title;document.getElementById('photo-caption').textContent=item.caption;stop();if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','')}
document.getElementById('close-photo').onclick=()=>{if(typeof dialog.close==='function')dialog.close();else dialog.removeAttribute('open');lastFocus?.focus()};
dialog.addEventListener('close',()=>lastFocus?.focus());
portfolioPhotos.forEach(item=>{const b=document.createElement('button');b.className='portfolio-card';b.type='button';const img=document.createElement('img');img.src=item.src;img.alt=item.alt;img.loading='lazy';const title=document.createElement('strong');title.textContent=item.title;const caption=document.createElement('small');caption.textContent=item.caption;b.append(img,title,caption);b.onclick=()=>showPhoto(item,b);track.append(b)});
function update(){count.textContent=portfolioPhotos.length===1?'1 preview photograph':(active+1)+' / '+portfolioPhotos.length;prev.disabled=next.disabled=play.disabled=portfolioPhotos.length<2;play.textContent=playing?'Pause gallery':'Play gallery';play.setAttribute('aria-pressed',String(playing))}
function move(delta){if(portfolioPhotos.length<2)return;active=(active+delta+portfolioPhotos.length)%portfolioPhotos.length;const card=track.children[active];track.scrollTo({left:card.offsetLeft-track.children[0].offsetLeft,behavior:reduced.matches?'instant':'smooth'});update()}
function stop(){if(timer!==null)clearInterval(timer);timer=null;playing=false;update()}
function start(){if(portfolioPhotos.length<2||document.hidden||reduced.matches)return;stop();playing=true;timer=setInterval(()=>move(1),4500);update()}
prev.onclick=()=>{stop();move(-1)};next.onclick=()=>{stop();move(1)};play.onclick=()=>playing?stop():start();
track.addEventListener('pointerdown',stop);track.addEventListener('focusin',stop);track.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();stop();move(e.key==='ArrowLeft'?-1:1)}});
track.addEventListener('scroll',()=>{if(!track.children.length)return;const start=track.children[0].offsetLeft;let closest=0;for(let i=1;i<track.children.length;i++)if(Math.abs(track.children[i].offsetLeft-start-track.scrollLeft)<Math.abs(track.children[closest].offsetLeft-start-track.scrollLeft))closest=i;active=closest;update()},{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});document.getElementById('motion').addEventListener('click',()=>{if(document.getElementById('motion').getAttribute('aria-pressed')==='true')stop()});reduced.addEventListener?.('change',e=>{if(e.matches)stop()});update();
