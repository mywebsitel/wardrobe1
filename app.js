const $=s=>document.querySelector(s),m=$('#m');
let items=[],cam=null,q='';
try{items=JSON.parse(localStorage.wardrobe||'[]')}catch(e){}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
function save(){try{localStorage.wardrobe=JSON.stringify(items);return true}catch(e){alert('Phone storage is full. Remove a photo and try again.');return false}}
async function stop(){const c=cam;cam=null;if(c){try{await c.stop();c.clear()}catch(e){}}}
function show(html){stop();m.innerHTML=html;scrollTo(0,0)}
const status=i=>i.out?'OUT':'IN';
const row=i=>`<button class="row" data-id="${i.id}">${i.photo?`<img src="${i.photo}" alt="">`:''}<span><b>${esc(i.name)}</b><small>${esc([i.brand,i.size,i.owner].filter(Boolean).join(', '))}</small></span><b class="${status(i)}">${status(i)}</b></button>`;
function rows(list){m.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>detail(b.dataset.id))}
function home(){
show(`<h1>My Wardrobe</h1><div style="position:relative"><input id="q" placeholder="Search name, brand, code" value="${esc(q)}" style="padding-right:52px"><button id="qscan" aria-label="Scan barcode or QR" style="position:absolute;right:0;top:0;bottom:0;width:48px;min-height:0;padding:0;background:transparent;color:#1c1c1e"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 7V4h4M17 4h4v3M21 17v3h-4M7 20H3v-3M7 8v8M10.5 8v8M14 8v8M17 8v8"/></svg></button></div><p id="count"></p><div id="list"></div>
<button class="soft wide" id="all">All history</button><button class="soft wide" id="exp">Save backup</button><label class="file soft wide" style="display:block;text-align:center">Restore backup<input type="file" id="imp" accept=".json" hidden></label>
<div class="bar"><button id="scan">Scan</button><button id="add" aria-label="Add new item">+</button></div>`);
const draw=()=>{const l=items.filter(i=>[i.name,i.brand,i.code,i.owner].join(' ').toLowerCase().includes(q.toLowerCase()));
const o=items.filter(i=>i.out).length;$('#count').textContent=`All ${items.length}, in ${items.length-o}, out ${o}`;
$('#list').innerHTML=l.map(row).join('')||'<p>No clothes here. Tap Scan or + to add one.</p>';rows()};
draw();$('#q').oninput=e=>{q=e.target.value;draw()};$('#scan').onclick=$('#qscan').onclick=scan;$('#add').onclick=()=>form();$('#all').onclick=history_;
$('#exp').onclick=async()=>{const f=new File([JSON.stringify(items)],'wardrobe-backup.json',{type:'application/json'});
if(navigator.canShare?.({files:[f]}))return navigator.share({files:[f]}).catch(()=>{});
const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click()};
$('#imp').onchange=async e=>{try{const d=JSON.parse(await e.target.files[0].text());if(!Array.isArray(d))throw 0;
if(confirm('Replace all clothes with this backup?')){items=d;save();home()}}catch(x){alert('That file is not a wardrobe backup.')}};
}
function form(item,code=''){
const i=item||{code};let photo=i.photo||'';
const f=(k,l)=>`<label>${l}<input id="${k}" value="${esc(i[k])}"></label>`;
show(`<h1>${item?'Edit item':'Add item'}</h1><label>Photo (optional)<input type="file" id="ph" accept="image/*"></label>
${f('name','Name')}${f('desc','Description')}${f('brand','Company / brand')}${f('code','Barcode / QR code')}${f('size','Size')}${f('owner','Whose is it')}
<button class="wide" id="ok">Save item</button><button class="soft wide" id="no">Cancel</button>`);
$('#ph').onchange=e=>{const file=e.target.files[0];if(!file)return;const im=new Image();im.onload=()=>{const k=Math.min(1,400/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);photo=c.toDataURL('image/jpeg',.7)};im.src=URL.createObjectURL(file)};
$('#no').onclick=()=>item?detail(item.id):home();
$('#ok').onclick=()=>{const d={photo};for(const k of ['name','desc','brand','code','size','owner'])d[k]=$('#'+k).value.trim();
if(!d.name)return alert('Enter a name.');
let t=item;if(t)Object.assign(t,d);else{t={id:String(Date.now()),out:false,log:[{t:Date.now(),a:'Added'}],...d};items.unshift(t)}
if(save())detail(t.id)};
}
function detail(id){
const i=items.find(x=>x.id===id);if(!i)return home();
show(`<h1>${esc(i.name)}</h1>${i.photo?`<img class="photo" src="${i.photo}" alt="">`:''}
<p><b class="${status(i)}">${i.out?'OUT, you are wearing it or it is away':'IN wardrobe'}</b></p>
<p>${[['Brand',i.brand],['Size',i.size],['Whose',i.owner],['Barcode / QR',i.code],['Description',i.desc]].map(([k,v])=>`${k}: ${esc(v||'-')}`).join('<br>')}</p>
<button class="wide" id="go">${i.out?'Put back (IN)':'Wear (OUT)'}</button><h2>History</h2>
${[...i.log].reverse().map(h=>`<p>${h.a}<small>${when(h.t)}</small></p>`).join('')}
<button class="soft wide" id="ed">Edit</button><button class="soft wide" id="del">Delete</button><button class="soft wide" id="back">Home</button>`);
$('#go').onclick=()=>{i.out=!i.out;i.log.push({t:Date.now(),a:i.out?'Worn (OUT)':'Put back (IN)'});save();detail(id)};
$('#ed').onclick=()=>form(i);$('#back').onclick=home;
$('#del').onclick=()=>{if(confirm('Delete this item and its history?')){items=items.filter(x=>x!==i);save();home()}};
}
const when=t=>new Date(t).toLocaleString('en-IN',{weekday:'short',day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit',hour12:true});
function history_(){
const l=items.flatMap(i=>i.log.map(h=>({i,h}))).sort((a,b)=>b.h.t-a.h.t);
show(`<h1>All history</h1><button class="soft wide" id="back">Home</button>${l.map(({i,h})=>`<button class="row" data-id="${i.id}"><span><b>${esc(i.name)}</b><small>${when(h.t)}</small></span>${esc(h.a)}</button>`).join('')||'<p>No history yet.</p>'}`);
rows();$('#back').onclick=home;
}
function found(code){
const l=items.filter(i=>i.code===code);
if(!l.length)return form(null,code);
if(l.length===1)return detail(l[0].id);
show(`<h1>Which one?</h1>${l.map(row).join('')}<button class="soft wide" id="back">Home</button>`);rows();$('#back').onclick=home;
}
async function scan(){
show(`<h1>Scan barcode or QR</h1><div id="reader"></div><p id="msg">Allow camera, then point at the barcode or QR code.</p>
<label>Or type the code<input id="n"></label><button class="wide" id="use">Find</button><button class="soft wide" id="back">Home</button>`);
$('#back').onclick=home;$('#use').onclick=()=>{const v=$('#n').value.trim();if(v)found(v)};
const box=$('#reader'),c=new Html5Qrcode('reader');let done=false;
try{await c.start({facingMode:'environment'},{fps:10,qrbox:(w,h)=>({width:Math.floor(w*.85),height:Math.floor(h*.7)})},code=>{if(!done&&box.isConnected){done=true;found(code)}});
if(box.isConnected)cam=c;else await c.stop()}
catch(e){const p=$('#msg');if(p)p.textContent='Camera did not open. Allow camera access in Settings, or type the code.'}
}
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
home();
