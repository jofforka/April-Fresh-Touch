'use strict';
(()=>{
const config={"styles":[{"service":"Stitch braids","description":"Defined cornrows"},{"service":"Knotless braids","description":"Individual protective braids"},{"service":"Boho braids","description":"Braids with loose curls"},{"service":"French curls","description":"Curled braid ends"},{"service":"Hair extensions","description":"Added length or fullness"},{"service":"Frontal installations","description":"Wig and hairline styling"},{"service":"Quick weaves","description":"Weave styling"},{"service":"Hair styling","description":"Straight, curly or custom finish"}],"options":{"length":["Short","Shoulder length","Mid-back","Waist length"],"colour":["Natural black","Dark brown","Chestnut","Copper","Burgundy","Custom colour"],"texture":["Straight","Wavy","Curly","Coily","Braided"],"parting":["Centre","Side","No visible part","Custom"],"volume":["Natural","Medium","Full"],"finish":["Natural","Sleek","Textured","Curled ends","Beads or accessories"]}};
const get=id=>document.getElementById(id);
const KEYS={saved:'april-style-designs-v1',booking:'april-appointment-design-v1'};
const defaultDesign=()=>({service:config.styles[0].service,name:'',notes:'',...Object.fromEntries(Object.entries(config.options).map(([k,v])=>[k,v[0]]))});
function normalize(value){if(!value||typeof value!=='object'||!config.styles.some(s=>s.service===value.service))return null;const result={service:value.service,name:typeof value.name==='string'?value.name.trim().slice(0,60):'',notes:typeof value.notes==='string'?value.notes.trim().slice(0,300):''};for(const [k,v] of Object.entries(config.options)){if(!v.includes(value[k]))return null;result[k]=value[k]}if(typeof value.id==='string'&&/^[a-zA-Z0-9-]{1,80}$/.test(value.id))result.id=value.id;return result}
function read(store,key,fallback){try{return JSON.parse(store.getItem(key)||'null')??fallback}catch{return fallback}}
function write(store,key,value){try{store.setItem(key,JSON.stringify(value));return true}catch{return false}}
function remove(store,key){try{store.removeItem(key)}catch{}}
function node(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e}
function describe(d){return [['Hairstyle',d.service],...Object.keys(config.options).map(k=>[k[0].toUpperCase()+k.slice(1),d[k]]),...(d.notes?[['Notes',d.notes]]:[])]}
function show(container,d){const dl=node('dl',undefined,'design-details');for(const [label,value] of describe(d)){const row=node('div');row.append(node('dt',label),node('dd',value));dl.append(row)}container.replaceChildren(dl)}
function title(d){return d.name||d.service+' design'}
function btn(label,fn){const b=node('button',label,'pill outline');b.type='button';b.addEventListener('click',fn);return b}
if(get('design-form')){
 const form=get('design-form'),status=get('design-status'),a=get('design-compare-a'),b=get('design-compare-b');
 let raw=read(localStorage,KEYS.saved,[]);let saved=Array.isArray(raw)?raw.map(normalize).filter(d=>d&&d.id).slice(0,20):[];
 function current(){const d={service:get('design-service').value,name:get('design-name').value,notes:get('design-notes').value};for(const k of Object.keys(config.options))d[k]=get('design-'+k).value;return normalize(d)}
 function fill(d){get('design-service').value=d.service;get('design-name').value=d.name;get('design-notes').value=d.notes;for(const k of Object.keys(config.options))get('design-'+k).value=d[k];update()}
 function update(){const d=current();if(!d)return;get('design-preview-name').textContent=d.name||'My signature look';show(get('design-summary'),d);const colours={'Natural black':'#211a20','Dark brown':'#4a2f28','Chestnut':'#7c4a34','Copper':'#b76b46','Burgundy':'#743345','Custom colour':'linear-gradient(90deg,#704f6a,#b98265)'};get('design-colour-chip').style.background=colours[d.colour];get('design-colour-chip').textContent=d.colour+' · colour reference only'}
 function comparison(){const container=get('design-compare');container.replaceChildren();for(const select of [a,b]){const d=saved.find(x=>x.id===select.value);const card=node('article',undefined,'compare-card');if(d){card.append(node('h3',title(d)));const detail=node('div');show(detail,d);card.append(detail)}else card.append(node('p','Choose a saved design to compare.'));container.append(card)}}
 function render(){const prevA=a.value,prevB=b.value;const list=get('design-list');list.replaceChildren();for(const select of [a,b]){select.replaceChildren(node('option','Choose a saved design'));select.options[0].value='';for(const d of saved){const o=node('option',title(d));o.value=d.id;select.append(o)}}if(saved.some(d=>d.id===prevA))a.value=prevA;if(saved.some(d=>d.id===prevB))b.value=prevB;for(const d of saved){const card=node('article',undefined,'design-saved');card.append(node('h4',title(d)),node('p',d.service+' · '+d.length+' · '+d.colour),btn('Load',()=>{fill(d);status.textContent='Design loaded. Edit it or save a new version.'}),btn('Remove',()=>{saved=saved.filter(x=>x.id!==d.id);const ok=write(localStorage,KEYS.saved,saved);status.textContent=ok?'Design removed.':'Removed for this session only.';render()}));list.append(card)}get('design-empty').hidden=!!saved.length;comparison()}
 form.addEventListener('submit',e=>e.preventDefault());form.addEventListener('input',update);form.addEventListener('change',update);form.addEventListener('reset',()=>setTimeout(update,0));a.addEventListener('change',comparison);b.addEventListener('change',comparison);
 get('design-save').addEventListener('click',()=>{const d=current();if(!d)return;if(saved.length>=20){status.textContent='Remove a saved design before adding another (maximum 20).';return}d.id=globalThis.crypto?.randomUUID?.()||'d-'+Date.now()+'-'+Math.random().toString(36).slice(2);saved.unshift(d);const ok=write(localStorage,KEYS.saved,saved);status.textContent=ok?'Design saved on this device.':'Design saved for this session only; local storage unavailable.';render()});
 get('design-book').addEventListener('click',()=>{const d=current();if(!d)return;if(!write(sessionStorage,KEYS.booking,d)){status.textContent='Could not transfer this design. Save or copy your preferences before opening appointments.';return}location.href='booking.html?service='+encodeURIComponent(d.service)+'&design=1'});
 update();render();
}
if(get('booking-design')){
 const panel=get('booking-design'),select=get('booking-service'),params=new URLSearchParams(location.search);
 let d=params.get('design')==='1'?normalize(read(sessionStorage,KEYS.booking,null)):null;
 function clear(){d=null;panel.hidden=true;remove(sessionStorage,KEYS.booking)}
 if(d&&select.value===d.service){panel.hidden=false;get('booking-design-name').textContent=title(d);show(get('booking-design-details'),d)}
 else if(d)clear();
 get('booking-design-clear').addEventListener('click',clear);select.addEventListener('change',()=>{if(d&&select.value!==d.service)clear()});
}
})();