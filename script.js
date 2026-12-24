/* Avim Fake Chat Studio v1.0 - fictional chat simulator. Not affiliated with WhatsApp. */
const $=s=>document.querySelector(s),K='avimFakeChat1',uid=()=>Math.random().toString(36).slice(2,9);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const DEF={acc:'#25d366',ff:'system-ui,-apple-system,Roboto,sans-serif',theme:'light',font:15,bubble:'round',pics:1,names:1,time:1,sim:1,title:'What Chat',wall:'#f3eee8'};
let S=load(),V={n:'home',tab:'chats',q:'',sq:0,rep:null,draft:'',snd:null};
function load(){try{const d=JSON.parse(localStorage.getItem(K));if(d&&Array.isArray(d.groups))return{groups:d.groups,stories:d.stories||[],set:{...DEF,...d.set}}}catch(e){}return{groups:[],stories:[],set:{...DEF}}}
function save(){try{localStorage.setItem(K,JSON.stringify(S))}catch(e){toast('Storage is full. Remove large images or export your data.')}}
function toast(t){const e=$('#toast');e.textContent=t;e.className='show';clearTimeout(toast.t);toast.t=setTimeout(()=>e.className='',2800)}
const G=id=>S.groups.find(g=>g.id==id),cur=()=>G(V.gid),me=g=>g.members.find(m=>m.me)||g.members[0];
const mem=(g,id)=>g.members.find(m=>m.id==id)||{name:'Unknown',id:0};
const tm=t=>new Date(t).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}).toLowerCase();
const dt=t=>new Date(t).toLocaleDateString([],{day:'numeric',month:'long',year:'numeric'});
const lcl=t=>{const d=new Date(t||Date.now());d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,16)};
/* chat date: each chat keeps an offset from the real clock, so time keeps moving from the chosen date */
const now=g=>Date.now()+(g.off||0);
const setClock=(g,ts)=>{g.off=ts-Date.now()};
function dateForm(){const g=cur();form('Chat date & time',[{k:'when',l:'New messages will use this date & time',t:'datetime-local',v:lcl(now(g))},{k:'real',t:'check',l:'Use the real current date again'}],v=>{
 if(v.real){delete g.off;return}
 const ts=new Date(v.when).getTime();if(!ts)throw Error('Please enter a valid date and time.');setClock(g,ts)})}
const dateBtn=()=>`<button class=mi onclick=dateForm()>📅 Chat date & time: ${dt(now(cur()))}, ${tm(now(cur()))}</button>`;
const sorted=g=>[...g.msgs].sort((a,b)=>a.ts-b.ts);
const COL=['#b45309','#047857','#1d4ed8','#be185d','#7c3aed','#0e7490','#c2410c','#4d7c0f'];
const hc=n=>[...String(n)].reduce((a,c)=>a+c.charCodeAt(0),0)%8;
const PAS=['#a8e6cf','#ffd3b6','#cfe3ff','#f9d0e6','#e3d4ff','#fff3b0','#c7f0f5','#ffd6d6'],ini=n=>String(n||'?').trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase();
const av=(p,n,c='',nc)=>p?`<img class="av ${c}" src="${p}" alt="${esc(n)}"${c.includes('sm')||nc?'':' onclick="event.stopPropagation();showPic(this)"'}>`:`<span class="av ${c}" style="background:${PAS[hc(n)]};color:#1f3d36">${esc(ini(n))}</span>`;
const vb=m=>m.verified?'<span class="vb" title="Simulated badge (not real WhatsApp verification)">✓</span>':'';
const stat=m=>({online:'online',offline:'offline',lastseen:'last seen '+(m.seen?dt(m.seen)+' '+tm(m.seen):'recently'),typing:'typing…',recording:'recording audio…'}[m.status]||'offline');
const TICK={single:'<i class=tk>✓</i>',double:'<i class=tk>✓✓</i>',blue:'<i class="tk b">✓✓</i>'};
const lab=m=>({text:m.text,image:'📷 '+(m.text||'Photo'),video:'🎥 '+(m.name||'Video'),voice:'🎤 Voice message '+(m.dur||'0:10'),doc:'📄 '+(m.name||'Document'),location:'📍 '+(m.text||'Shared location'),call:'📹 Missed video call'}[m.type]||m.text||'');
const mk=o=>({id:uid(),name:'',phone:'+1 555-01'+String(Math.random()*100|0).padStart(2,'0'),bio:'Hey there! (fictional)',pic:'',status:'offline',seen:Date.now()-36e5,admin:0,verified:0,me:0,...o});

const sv=p=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const IC={cam:sv('<path d="M4 8h3l2-2h6l2 2h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'),dots:'<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><circle cx="12" cy="5" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="12" cy="19" r="1.9"/></svg>',back:sv('<path d="M15 5l-7 7 7 7"/>'),vid:sv('<rect x="3" y="7" width="12" height="10" rx="2"/><path d="M15 11l6-3v8l-6-3z"/>'),smile:sv('<circle cx="12" cy="12" r="9"/><path d="M8 14c1 2 7 2 8 0M9 9.5h.01M15 9.5h.01"/>'),clip:sv('<path d="M20 11l-8 8a5 5 0 01-7-7l9-9a3.5 3.5 0 015 5l-9 9a2 2 0 01-3-3l8-8"/>'),mic:sv('<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>'),send:sv('<path d="M3 11l18-8-8 18-2-8z"/>'),lock:sv('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>'),chats:sv('<path d="M4 5h16v11H9l-5 4z"/>'),calls:sv('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"/>'),upd:sv('<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="9" stroke-dasharray="4 3"/>'),set:sv('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>')};
IC.pin='<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M14 3l7 7-2 1-3-1-4 4 1 4-2 2-4-4-5 5-1-1 5-5-4-4 2-2 4 1 4-4-1-3z"/></svg>';
IC.search=sv('<circle cx="11" cy="11" r="7"/><path d="M16 16l5 5"/>');
IC.newchat=sv('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M12 9v6M9 12h6"/>').replace('width="22" height="22"','width="28" height="28"');
IC.miss='<svg viewBox="0 0 24 24" width="30" height="30"><rect x="2.5" y="6" width="13" height="12" rx="2.5" fill="#e11d48"/><path d="M15.5 10.5l5-3v9l-5-3z" fill="#e11d48"/><path d="M7 9l4 4M7 13V9h4" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>';
IC.img=sv('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.5"/><path d="M4 18l5-5 4 4 3-3 4 4"/>');
IC.doc=sv('<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>');
const prevH=m=>({video:IC.vid+' Video',image:IC.img+' '+esc(m.text||'Photo'),voice:IC.mic+' Voice message '+esc(m.dur||''),doc:IC.doc+' '+esc(m.name||'Document'),call:IC.vid+' Missed video call'}[m.type]||esc(lab(m)));
const dayL=t=>{const d=new Date(t),n=new Date(),y=new Date();y.setDate(n.getDate()-1);const f=x=>x.toDateString();return f(d)==f(n)?'Today':f(d)==f(y)?'Yesterday':dt(t)};
const lt=g=>{const l=sorted(g).pop();return l?l.ts:g.created};
/* ---------- images ---------- */
function img(file,max,sq,zoom=1){return new Promise((res,rej)=>{
 if(!['image/jpeg','image/png','image/webp'].includes(file.type))return rej(Error('Unsupported format. Use JPG, JPEG, PNG or WEBP.'));
 if(file.size>8e6)return rej(Error('Image is too large (max 8 MB).'));
 const u=URL.createObjectURL(file),i=new Image();
 i.onload=()=>{let w=i.width,h=i.height,sx=0,sy=0;
  if(sq){const s=Math.min(w,h)/zoom;sx=(w-s)/2;sy=(h-s)/2;w=h=s}
  const k=Math.min(1,max/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);
  c.getContext('2d').drawImage(i,sx,sy,w,h,0,0,c.width,c.height);URL.revokeObjectURL(u);res(c.toDataURL('image/jpeg',.85))};
 i.onerror=()=>rej(Error('Could not read this image.'));i.src=u})}

/* ---------- modal helpers ---------- */
function modal(h){const m=$('#modal');m.innerHTML=`<div class=sheet>${h}</div>`;m.hidden=false;m.onclick=e=>{if(e.target==m)closeM()}}
function closeM(){$('#modal').hidden=true}
function pv(i){const f=i.files[0],p=i.nextElementSibling;p.innerHTML='';if(f&&f.type.startsWith('image/'))p.innerHTML=`<img src="${URL.createObjectURL(f)}">`}
function form(title,fs,ok){
 modal(`<h3>${title}</h3><form id=f>${fs.map(f=>{const n=`name=${f.k}`,v=f.v??'';let i;
  if(f.t=='area')i=`<textarea ${n} rows=3>${esc(v)}</textarea>`;
  else if(f.t=='select')i=`<select ${n}>${f.o.map(o=>`<option value="${o[0]}" ${o[0]==v?'selected':''}>${o[1]}</option>`).join('')}</select>`;
  else if(f.t=='check')return `<label class=chk><input type=checkbox ${n} ${v?'checked':''}> ${f.l}</label>`;
  else if(f.t=='file')i=`<input type=file ${n} accept="${f.a||'image/jpeg,image/png,image/webp'}" onchange="pv(this)"><div class=pv>${f.pv?`<img src="${f.pv}">`:''}</div>`;
  else i=`<input type=${f.t||'text'} ${n} value="${esc(v)}">`;
  return `<label>${f.l}${i}</label>`}).join('')}<div class=btns><button type=button onclick=closeM()>Cancel</button><button class=pri>Save</button></div></form>`);
 $('#f').onsubmit=async e=>{e.preventDefault();const v={};
  for(const f of fs){const el=$('#f [name='+f.k+']');v[f.k]=f.t=='check'?el.checked:f.t=='file'?el.files[0]:el.value}
  try{if(await ok(v)!==false){save();closeM();render()}}catch(er){toast(er.message)}}}
function menu(t,items){window.MI=items;modal(`<h3>${t}</h3>`+items.map((x,i)=>`<button class=mi onclick="closeM();MI[${i}][1]()">${x[0]}</button>`).join(''))}
function ask(t,fn){modal(`<h3>${t}</h3><div class=btns><button onclick=closeM()>Cancel</button><button class="pri dng" id=yes>Confirm</button></div>`);$('#yes').onclick=()=>{closeM();fn()}}

/* ---------- navigation / render ---------- */
function go(n,o){Object.assign(V,o||{},{n,q:'',sq:0});render()}
function openChat(id){G(id).unread=0;save();Object.assign(V,{gid:id,snd:null,draft:'',rep:null});go('chat')}
function openProf(id){go('prof',{mid:id})}
function sset(k,v){S.set[k]=v;save();render()}
function render(){const had=document.activeElement&&document.activeElement.id=='sq';
 document.body.dataset.theme=S.set.theme;document.body.dataset.b=S.set.bubble;document.documentElement.style.setProperty('--fs',S.set.font+'px');document.documentElement.style.setProperty('--ac',S.set.acc);document.body.style.fontFamily=S.set.ff;
 const n=V.n;if(n!='home'&&n!='story'&&!cur())V.n='home';
 clearTimeout(V.tm);const fn=({chat:chatV,info:infoV,prof:profV,story:storyV})[V.n];$('#app').innerHTML=fn?fn():homeV();if(V.n=='story')V.tm=setTimeout(()=>stepStory(1),5000);
 if(V.n=='chat'){const b=$('#msgs');if(b&&!V.q)b.scrollTop=b.scrollHeight;$('#inp').value=V.draft;tgl()}
 const s=$('#sq');if(s&&(had||(V.n=='chat'&&V.sq))){s.focus();s.setSelectionRange(99,99)}}
function tgl(){const b=$('#sb');if(b)b.innerHTML=V.draft.trim()?IC.send:IC.mic}

function homeV(){const t=V.tab,q=V.q.toLowerCase(),f=V.f||'all';let b='';
 const dot=S.groups.some(g=>g.members.some(m=>!m.me&&m.status=='online')),nl=S.groups.filter(g=>g.locked).length,tu=S.groups.reduce((a,g)=>a+(g.unread||0),0);
 if(t=='chats'){
  const gs=S.groups.filter(g=>g.name.toLowerCase().includes(q)&&!!g.locked==!!V.lk&&(f!='unread'||g.unread>0)&&(f!='fav'||g.fav)&&(f!='groups'||!g.dm)).sort((a,b)=>(b.pin?1:0)-(a.pin?1:0)||lt(b)-lt(a));
  const row=g=>{const l=sorted(g).pop(),o=l&&mem(g,l.mid).me,who=l&&!o&&g.members.length>2?esc(mem(g,l.mid).name)+': ':'';
   return `<div class=row onclick="openChat('${g.id}')">${av(g.pic,g.name)}<div class=rt><b>${esc(g.name)}</b><small>${o&&l.tick?TICK[l.tick]+' ':''}${l?who+prevH(l):'No messages yet'}</small></div><div class=rm><small class="${g.unread?'gr':''}">${l?tm(l.ts):''}</small><span>${g.pin?`<span class=pn>${IC.pin}</span>`:''}${g.unread?`<i class=bd>${g.unread}</i>`:''}</span></div></div>`};
  b=`<div class=sb2><span class=si>${IC.search}</span><input id=sq placeholder="Search..." value="${esc(V.q)}" oninput="V.q=this.value;render()"></div>
  <div class=chips>${[['all','All'],['unread','Unread'+(tu?' '+tu:'')],['fav','Favourites'],['groups','Groups '+S.groups.filter(g=>!g.dm).length]].map(c=>`<button class="${f==c[0]?'on':''}" onclick="V.f='${c[0]}';render()">${c[1]}</button>`).join('')}</div>
  <div class=lk onclick="V.lk=!V.lk;render()">${IC.lock}<b>${V.lk?'Back to chats':'Locked chats'}</b><small>${nl||''}</small></div>
  ${gs.length?gs.map(row).join(''):'<p class=empty>No chats here.<br>Tap + to create a fictional group.</p>'}`}
 else if(t=='calls'){const cs=S.groups.flatMap(g=>g.msgs.filter(m=>m.type=='call').map(m=>({g,m}))).sort((a,b)=>b.m.ts-a.m.ts);
  b=cs.length?cs.map(c=>{const p=mem(c.g,c.m.mid);return `<div class=row onclick="openChat('${c.g.id}')">${av(p.pic,p.name)}<div class=rt><b>${esc(p.name)}</b><small style="color:#d32f2f">↙ Missed video call · ${esc(c.m.text||'')}</small></div><small>${dayL(c.m.ts)}, ${tm(c.m.ts)}</small></div>`}).join(''):'<p class=empty>No calls yet.<br>Open a chat and tap the video icon to add a missed video call.</p>'}
 else if(t=='updates'){const st=[...(S.stories||[])].sort((a,b)=>b.ts-a.ts),by=st.reduce((m,x)=>((m[x.who]=m[x.who]||[]).push(x),m),{}),mine=by['You']||[];
  window.SW=Object.keys(by);const ix=n=>SW.indexOf(n);
  b=`<div class=pad><b style="font-size:20px">Status</b></div>
  <div class=row onclick="${mine.length?`openStory(${ix('You')})`:`statusForm('You')`}"><div class=sr><span class="${mine.length?'ring':''}">${av(picOf('You'),'You','',1)}</span><i class=sp onclick="event.stopPropagation();statusForm('You')">＋</i></div><div class=rt><b>My status</b><small>${mine.length?mine.length+' update(s) · '+tm(mine[0].ts):'Tap to add status update'}</small></div></div>
  <div class=pad><small>Recent updates</small></div>`+(SW.filter(n=>n!='You').map(n=>`<div class=row onclick="openStory(${ix(n)})"><span class=ring>${av(picOf(n),n,'',1)}</span><div class=rt><b>${esc(n)}</b><small>${dayL(by[n][0].ts)}, ${tm(by[n][0].ts)}</small></div></div>`).join('')||'<p class=empty>No updates yet.<br>Tap My status to add a photo, video or text status for you or any member.</p>')+`<button class=fab2 onclick="statusForm()">${IC.cam}</button>`}
 else b=setV();
 const nv=[['chats','Chats',IC.chats],['calls','Calls',IC.calls],['updates','Updates',IC.upd],['settings','Settings',IC.set]];
 return `<header><h1 onclick="editTitle()" style="cursor:pointer">${esc(S.set.title||'What Chat')}</h1><button class=ic onclick="newMenu()" aria-label="New chat">${IC.cam}</button><button class=ic onclick=homeMenu()>${IC.dots}</button></header>
 <div class=scr>${b}<div class=foot>Developed for Avim Studio · Version 1.0<br>Fictional simulator – not affiliated with WhatsApp</div></div>${t=='chats'?`<button class=fab2 onclick="newMenu()">${IC.newchat}</button>`:''}
 <nav class=nav>${nv.map(n=>`<button class="${t==n[0]?'on':''}" onclick="V.tab='${n[0]}';render()"><span>${n[2]}${n[0]=='chats'&&tu?`<i class=bd>${tu}</i>`:''}${n[0]=='updates'&&dot?'<i class=dot></i>':''}</span>${n[1]}</button>`).join('')}</nav>`}
function editTitle(){form('App title',[{k:'t',l:'Title (tap to rename)',v:S.set.title||'What Chat'}],v=>{const t=v.t.trim();
 if(!t)throw Error('Title cannot be empty.');
 if(/whats\s*app/i.test(t))throw Error('WhatsApp ka naam use nahi kar sakte. Apna koi aur naam likho.');
 S.set.title=t.slice(0,24)})}
function newMenu(){menu('Create',[['👤 New chat (one person)',newDm],['👥 New group',()=>editGroup()]])}
function newDm(){form('New chat',[{k:'name',l:'Contact name *'},{k:'phone',l:'Phone (fictional)'},{k:'bio',l:'About'},{k:'pic',l:'Profile picture (JPG, PNG, WEBP)',t:'file'},{k:'status',l:'Status',t:'select',o:STAT,v:'online'},{k:'seen',l:'Last seen time',t:'datetime-local',v:lcl()}],async v=>{
 const n=v.name.trim();if(!n)throw Error('Please enter a contact name.');
 const pic=v.pic?await img(v.pic,512,true):'',c={name:n,bio:v.bio.trim(),pic,status:v.status,seen:new Date(v.seen).getTime()||Date.now()};
 if(v.phone.trim())c.phone=v.phone.trim();
 S.groups.push({id:uid(),name:n,desc:'',pic,created:Date.now(),dm:1,msgs:[],members:[mk({name:'You',me:1,admin:1,status:'online'}),mk(c)]})})}
const picOf=n=>{for(const g of S.groups){const m=g.members.find(x=>x.name===n&&!x.me);if(m&&m.pic)return m.pic}return ''};
const people=()=>{const n=new Set(['You']);S.groups.forEach(g=>g.members.forEach(m=>{if(!m.me)n.add(m.name)}));return[...n]};
const stl=()=>(S.stories||[]).filter(x=>x.who===V.sw).sort((a,b)=>a.ts-b.ts);
function vthumb(file){return new Promise((res,rej)=>{const u=URL.createObjectURL(file),v=document.createElement('video');v.muted=true;v.preload='metadata';v.src=u;
 v.onloadedmetadata=()=>{v.currentTime=Math.min(.5,(v.duration||1)/2)};
 v.onseeked=()=>{const k=Math.min(1,700/Math.max(v.videoWidth,v.videoHeight)),c=document.createElement('canvas');c.width=Math.round(v.videoWidth*k);c.height=Math.round(v.videoHeight*k);c.getContext('2d').drawImage(v,0,0,c.width,c.height);const d=Math.round(v.duration||0);URL.revokeObjectURL(u);res({thumb:c.toDataURL('image/jpeg',.8),dur:Math.floor(d/60)+':'+String(d%60).padStart(2,'0')})};
 v.onerror=()=>{URL.revokeObjectURL(u);rej(Error('Could not read this video. Try another file or pick a photo.'))}})}
function attachMenu(){menu('Attach',[['🖼 Photo (gallery)',()=>attach('image')],['🎥 Video',()=>attach('video')],['📄 Document',()=>attach('doc')],['🎤 Voice message',()=>attach('voice')],['📍 Location',()=>attach('location')],['📹 Missed video call',()=>attach('call')],['✏ Text message',()=>attach('text')]])}
function statusForm(who){form('Add status',[{k:'who',l:'Posted by',t:'select',o:people().map(n=>[esc(n),esc(n)]),v:esc(who||'You')},
 {k:'type',l:'Type',t:'select',o:[['image','Photo'],['video','Video'],['text','Text']],v:'image'},
 {k:'file',l:'Photo / video from gallery',t:'file',a:'image/jpeg,image/png,image/webp,video/*'},{k:'text',l:'Caption / text',t:'area'},
 {k:'dur',l:'Video length (m:ss, if no video file)',v:'0:15'},{k:'when',l:'Date & time',t:'datetime-local',v:lcl()}],async v=>{
 const ts=new Date(v.when).getTime();if(!ts)throw Error('Please enter a valid date and time.');
 const o={id:uid(),who:v.who,type:v.type,text:v.text.trim(),ts,dur:/^\d{1,2}:\d\d$/.test(v.dur)?v.dur:'0:15'};
 if(v.type=='text'){if(!o.text)throw Error('Write some text for the status.')}
 else{if(!v.file)throw Error('Please choose a photo or video.');
  if(v.file.type.startsWith('video/')){const r=await vthumb(v.file);o.data=r.thumb;o.dur=r.dur;o.type='video'}else o.data=await img(v.file,900,false)}
 (S.stories=S.stories||[]).push(o)})}
function openStory(i){go('story',{sw:SW[i],si:0})}
function stepStory(d){const L=stl();let i=(V.si||0)+d;if(i<0)i=0;if(i>=L.length)return go('home');V.si=i;render()}
function delStory(id){ask('Delete this status?',()=>{S.stories=(S.stories||[]).filter(x=>x.id!=id);save();const n=stl().length;if(!n)return go('home');V.si=Math.min(V.si||0,n-1);render()})}
function storyV(){const L=stl(),i=Math.min(V.si||0,L.length-1),s=L[i];if(!s){setTimeout(()=>go('home'),0);return ''}
 const body=s.type=='text'?`<div class=stx style="background:${COL[hc(s.who)]}">${esc(s.text)}</div>`:`<div class=sim${s.data?` style="background-image:url(${s.data})"`:''}>${s.type=='video'?'<i class=spl>▶</i>':''}</div>`;
 return `<div class=story><div class=sbars>${L.map((x,k)=>`<span class="${k<i?'dn':k==i?'cu':''}"></span>`).join('')}</div>
 <div class=sh><button class=ic onclick="go('home')">${IC.back}</button>${av(picOf(s.who),s.who,'sm')}<div class=rt><b>${esc(s.who)}</b><small>${dayL(s.ts)}, ${tm(s.ts)}${s.type=='video'?' · '+esc(s.dur||''):''}</small></div><button class=ic onclick="delStory('${s.id}')">🗑</button></div>
 <div class=sbody><div class=tl onclick="stepStory(-1)"></div><div class=tr onclick="stepStory(1)"></div>${body}</div>${s.type!='text'&&s.text?`<div class=scap>${esc(s.text)}</div>`:''}</div>`}
function showPic(el){const o=document.createElement('div');o.className='picv';o.innerHTML=`<button class=ic aria-label="Close">✕</button><img src="${el.src}" alt=""><b>${esc(el.alt)}</b>`;o.onclick=()=>o.remove();document.body.appendChild(o)}
function homeMenu(){menu('Menu',[['New chat',newDm],['New group',()=>editGroup()],['Export project data',expData],['Import project data',()=>$('#imp').click()],['Clear project data',clrData]])}
function setV(){const s=S.set,sel=(k,o)=>`<select onchange="sset('${k}',this.value)">${o.map(x=>`<option value="${x[0]}" ${x[0]==s[k]?'selected':''}>${x[1]}</option>`).join('')}</select>`,
 tg=(k,l)=>`<label class=chk><input type=checkbox ${s[k]?'checked':''} onchange="sset('${k}',this.checked?1:0)"> ${l}</label>`;
 return `<div class=pad><label>Theme${sel('theme',[['light','Light'],['dark','Dark mode']])}</label><label>Chat wallpaper${sel('wall',[['#f3eee8','Soft beige'],['#efeae2','Classic beige'],['#ffffff','White'],['#dcf8c6','Soft green'],['#cfe9f1','Soft blue'],['#0b141a','Dark']])}</label>
 <label>Font size (${s.font}px)<input type=range min=12 max=20 value=${s.font} onchange="sset('font',+this.value)"></label><label>Bubble style${sel('bubble',[['round','Rounded'],['square','Square']])}</label>
 <label>Accent colour${sel('acc',[['#25d366','Green'],['#1d9bf0','Blue'],['#8b5cf6','Purple'],['#f59e0b','Amber']])}</label><label>Font${sel('ff',[['system-ui,-apple-system,Roboto,sans-serif','System'],['Georgia,serif','Serif'],['ui-monospace,Menlo,monospace','Monospace']])}</label>${tg('pics','Show profile pictures')}${tg('names','Show member names')}${tg('time','Show timestamps')}${tg('sim','Show simulation label in chat (always kept in exported images)')}
 <h4 style="margin-top:16px">Project data</h4><button class=mi onclick=expData()>Export project data</button><button class=mi onclick="$('#imp').click()">Import project data</button><button class=mi onclick=clrData()>Clear project data</button></div>`}

/* ---------- chat ---------- */
function sender(g){return g.members.find(m=>m.id==V.snd)||me(g)}
function chatV(){const g=cur(),s=S.set,q=V.q.toLowerCase(),ms=sorted(g).filter(m=>!q||lab(m).toLowerCase().includes(q));let d='',h='';
 for(const m of ms){const day=dayL(m.ts);if(day!=d){d=day;h+=`<div class=day>${day}</div>`}h+=msgH(g,m)}
 const act=g.members.find(x=>!x.me&&(x.status=='typing'||x.status=='recording')),
 sub=g.dm?stat(g.members.find(x=>!x.me)||g.members[0]):act?`${esc(act.name)} is ${stat(act)}`:g.members.slice(0,5).map(m=>esc(m.me?'You':m.name)).join(', '),
 r=V.rep&&g.msgs.find(m=>m.id==V.rep);
 return `<header><button class=ic onclick="go('home')">${IC.back}</button><div class=hd onclick="go('info')">${av(g.pic,g.name,'sm')}<div><b>${esc(g.name)}</b><small>${sub}</small></div></div><button class=ic onclick="attach('call')" aria-label="Add missed video call">${IC.vid}<small class=cv>▾</small></button><button class=ic onclick=chatMenu()>${IC.dots}</button></header>
 ${V.sq?`<div class=sb2><span class=si>${IC.search}</span><input id=sq placeholder="Search messages" value="${esc(V.q)}" oninput="V.q=this.value;render()"></div>`:''}
 <div id=msgs class=doodle style="background-color:${s.wall}">${s.sim?'<div class=simtag>SIMULATION · FICTIONAL CHAT</div>':''}${h||'<p class=empty>No messages. Pick a sender below and type.</p>'}</div>
 <div class=cmp style="background:${s.wall}">${r?`<div class=rb><span><b>${esc(mem(g,r.mid).name)}</b> ${esc(lab(r).slice(0,60))}</span><button class=ic onclick="V.rep=null;render()">×</button></div>`:''}
 <div class=cr><div class=ib><button class=ic onclick=emoji()>${IC.smile}</button><input id=inp placeholder="Message" autocomplete=off oninput="V.draft=this.value;tgl()" onkeydown="if(event.key=='Enter')send()"><button class=ic onclick="attachMenu()">${IC.clip}</button><button class=ic onclick="attach('image')">${IC.cam}</button></div>
 <button class=sendb id=sb onclick=mainBtn()></button></div></div>`}
function body(m){const c=m.text?`<span>${esc(m.text)}</span>`:'';
 return({text:c,image:(m.data?`<img class=mi2 src="${m.data}">`:'<div class=ph>🖼</div>')+c,video:`<div class=vt${m.data?` style="background-image:url(${m.data});background-size:cover;background-position:center"`:''}><i>▶</i><small>${IC.vid} ${esc(m.dur||'0:28')}</small></div>${c}`,call:`<div class=cc><span class=ci>${IC.miss}</span><div><b>Missed video call</b><small>${esc(m.text||'6 secs · 1 joined')}</small></div></div>`,
 voice:`<div class=vo>▶<span class=wv></span><small>${esc(m.dur||'0:10')}</small></div>`,doc:`<div class=ph>📄<small>${esc(m.name||'Document')}</small></div>${c}`,
 location:`<div class=ph>📍<small>Location</small></div>${c}`})[m.type]||c}
function msgH(g,m){const s=S.set,p=mem(g,m.mid),o=!!p.me;let c='';
 if(m.fwd)c+='<small class=fw>↪ Forwarded</small>';
 if(!o&&s.names&&!g.dm)c+=`<b class=nm style="color:${COL[hc(p.name)]}">${esc(p.name)}${vb(p)}</b>`;
 if(m.reply)c+=`<div class=rp><b>${esc(m.reply.name)}</b><span>${esc(m.reply.text)}</span></div>`;
 c+=body(m)+`<span class=mt>${m.edited?'edited ':''}${s.time?tm(m.ts):''}${o&&m.tick?TICK[m.tick]:''}</span>`;
 const fb=['image','video','doc'].includes(m.type)?`<button class=fwb onclick="fwdId('${m.id}')">↪</button>`:'';
 return `<div class="mr ${o?'o':'i'}">${!o&&s.pics&&!g.dm?av(p.pic,p.name,'xs'):''}${o?fb:''}<div class=bb onclick="msgMenu('${m.id}')">${c}</div>${o?'':fb}</div>`}
function fwdId(id){fwd(cur().msgs.find(x=>x.id==id))}
function addMsg(g,m){m.id=uid();if(V.rep){const r=g.msgs.find(x=>x.id==V.rep);if(r)m.reply={name:mem(g,r.mid).name,text:lab(r).slice(0,80)}}g.msgs.push(m)}
function send(){const g=cur(),t=V.draft.trim();if(!t)return toast('Type a message first.');
 const done=sd=>{addMsg(g,{type:'text',text:t,mid:sd.id,ts:now(g),tick:sd.me?'double':null});V.draft='';V.rep=null;V.snd=sd.id;save();render();setTimeout(()=>{const i=$('#inp');i&&i.focus()},60)};
 if(g.members.length<2)return done(me(g));
 menu('Message kiski taraf se?',g.members.map(m=>[esc(m.me?'You':m.name),()=>done(m)]))}
function mainBtn(){V.draft.trim()?send():attach('voice')}
const attach=t=>msgForm(cur(),null,t);
function emoji(){modal('<div class=eg>'+'😀😂😍😎😢😡👍🙏🔥🎉❤️💯😅🤔👏🙌😴🤝🥳😉😘🤣😇🤩😋'.match(/\p{Extended_Pictographic}\uFE0F?/gu).map(e=>`<button onclick="V.draft+='${e}';closeM();render()">${e}</button>`).join('')+'</div>')}
function msgForm(g,m,type){const when0=lcl(m?m.ts:now(g)),nw=!m,t=m?m.type:type||'text';
 form(nw?'New message':'Edit message',[
 {k:'mid',l:'Sender',t:'select',o:g.members.map(x=>[x.id,esc(x.name)+(x.me?' (You)':'')]),v:m?m.mid:sender(g).id},
 ...(nw?[{k:'type',l:'Type',t:'select',o:[['text','Text / emoji'],['image','Image'],['video','Video placeholder'],['voice','Voice message'],['doc','Document placeholder'],['location','Location'],['call','Missed video call']],v:t}]:[]),
 {k:'text',l:'Text / caption / place name',t:'area',v:m?m.text:''},
 {k:'file',l:'Image or file (image / video / document)',t:'file',a:'image/jpeg,image/png,image/webp,video/*,audio/*,.pdf,.doc,.docx,.xls,.xlsx,.txt'},
 {k:'dur',l:'Duration for voice / video (m:ss)',v:m?.dur||'0:12'},
 {k:'when',l:'Date & time (past dates allowed)',t:'datetime-local',v:when0},
 {k:'tick',l:'Delivery ticks (own messages)',t:'select',o:[['single','Single grey'],['double','Double grey'],['blue','Double blue']],v:m?.tick||'double'}],
 async v=>{const ty=m?m.type:v.type,ts=nw&&v.when==when0?now(g):new Date(v.when).getTime(),text=v.text.trim();
  if(!ts)throw Error('Please enter a valid date and time.');
  const o={mid:v.mid,ts,text,type:ty};
  if(ty=='text'&&!text)throw Error('Message text cannot be empty.');
  if(ty=='image'){if(v.file)o.data=await img(v.file,900,false);else if(m?.data)o.data=m.data;else throw Error('Please choose an image.')}
  if(ty=='video'||ty=='doc'){o.name=v.file?v.file.name:m?.name;if(!o.name)throw Error('Please choose a file.');
   if(ty=='video'){if(v.file&&v.file.type.startsWith('video/')){const r=await vthumb(v.file);o.data=r.thumb;o.dur=r.dur}else if(v.file&&v.file.type.startsWith('image/'))o.data=await img(v.file,700,false);else if(m?.data)o.data=m.data}}
  if(ty=='voice'){if(!/^\d{1,2}:\d\d$/.test(v.dur))throw Error('Duration must look like 0:12.');o.dur=v.dur}
  if(ty=='location'&&!text)o.text='Shared location';
  if(ty=='video'&&!o.dur)o.dur=/^\d{1,2}:\d\d$/.test(v.dur)?v.dur:'0:28';
  if(ty=='call')o.text=text||'6 secs · 1 joined';
  o.tick=mem(g,v.mid).me?v.tick:null;
  if(m)Object.assign(m,o,{edited:1});else{if(v.when!=when0)setClock(g,ts);addMsg(g,o)}})}
function tick(m,t){m.tick=t;save();render()}
function msgMenu(id){const g=cur(),m=g.msgs.find(x=>x.id==id),o=mem(g,m.mid).me;
 menu('Message',[['↩ Reply',()=>{V.rep=id;render();$('#inp').focus()}],['↪ Forward',()=>fwd(m)],['✎ Edit / change time & date',()=>msgForm(g,m)],
 ...(o?[['✓ Single grey tick',()=>tick(m,'single')],['✓✓ Double grey ticks',()=>tick(m,'double')],['✓✓ Double blue ticks',()=>tick(m,'blue')]]:[]),
 ['🗑 Delete',()=>ask('Delete this message?',()=>{g.msgs=g.msgs.filter(x=>x!=m);save();render()})]])}
function fwd(m){menu('Forward to',S.groups.map(t=>[esc(t.name),()=>{t.msgs.push({...m,id:uid(),mid:me(t).id,ts:now(t),fwd:1,tick:'single',reply:null});save();toast('Forwarded');render()}]))}
function chatMenu(){const g=cur();menu('Chat',[['New message',()=>attach()],['📅 Chat date & time',dateForm],['Search messages',()=>{V.sq=1;render()}],['📌 Pin / unpin chat',()=>{g.pin=!g.pin;save();toast(g.pin?'Pinned':'Unpinned')}],['⭐ Favourite / unfavourite',()=>{g.fav=!g.fav;save();toast(g.fav?'Added to Favourites':'Removed from Favourites')}],['🔒 Lock / unlock chat',()=>{g.locked=!g.locked;save();toast(g.locked?'Moved to Locked chats':'Unlocked');go('home')}],['Set unread badge (home list)',()=>form('Unread badge',[{k:'n',l:'Unread count',t:'number',v:g.unread||0}],v=>{g.unread=Math.max(0,+v.n||0)})],[g.dm?'Contact info':'Group info',()=>go('info')],['Export chat (latest) as PNG',()=>exportChat(0)],['Export complete conversation as PNG',()=>exportChat(1)],['Export group info as PNG',exportInfo],['Edit group',()=>editGroup(g.id)],
 ['Clear chat',()=>ask('Delete ALL messages in this group?',()=>{g.msgs=[];save();render()})],['Delete group',()=>ask('Delete this group, its members and messages?',()=>{S.groups=S.groups.filter(x=>x!=g);save();go('home')})]])}

/* ---------- groups & members ---------- */
function editGroup(id){const g=id&&G(id);form(g?'Edit group':'New group',[
 {k:'name',l:'Group name *',v:g?.name},{k:'desc',l:'Group description',t:'area',v:g?.desc},{k:'pic',l:'Group picture',t:'file',pv:g?.pic},
 {k:'cd',l:'Creation date',t:'date',v:lcl(g?g.created:Date.now()).slice(0,10)},
 ...(g?[]:[{k:'mem',l:'Members (one fictional name per line; you are added as admin)',t:'area'}])],async v=>{
 const n=v.name.trim();if(!n)throw Error('Please enter a group name.');
 const pic=v.pic?await img(v.pic,512,true):g?.pic||'',created=new Date(v.cd+'T00:00').getTime()||Date.now(),desc=v.desc.trim();
 if(g){Object.assign(g,{name:n,desc,pic,created});if(g.dm){const c=g.members.find(x=>!x.me);if(c){c.name=n;c.pic=pic}}}
 else S.groups.push({id:uid(),name:n,desc,pic,created,msgs:[],members:[mk({name:'You',me:1,admin:1,status:'online'}),...v.mem.split('\n').map(s=>s.trim()).filter(Boolean).map(s=>mk({name:s}))]})})}
const STAT=[['online','Online'],['offline','Offline'],['lastseen','Last seen'],['typing','Typing…'],['recording','Recording audio…']],ZOOM=[[1,'Normal'],[1.5,'1.5×'],[2,'2×']];
function memberForm(id){const g=cur(),m=id&&mem(g,id);form(m?'Edit member':'Add member',[
 {k:'name',l:'Full name *',v:m?.name},{k:'phone',l:'Phone (fictional)',v:m?.phone},{k:'bio',l:'About / bio',v:m?.bio},
 {k:'pic',l:'Profile picture (JPG, PNG, WEBP)',t:'file',pv:m?.pic},{k:'zoom',l:'Crop zoom (centered)',t:'select',o:ZOOM,v:1},
 ...(m&&m.pic?[{k:'rm',t:'check',l:'Remove current photo'}]:[]),
 {k:'status',l:'Status',t:'select',o:STAT,v:m?.status||'offline'},{k:'seen',l:'Last seen time',t:'datetime-local',v:lcl(m?.seen)},
 {k:'admin',t:'check',l:'Group admin',v:m?.admin},{k:'ver',t:'check',l:'Simulated verified badge (not real verification)',v:m?.verified}],async v=>{
 const name=v.name.trim();if(!name)throw Error('Please enter a member name.');
 let pic=m?.pic||'';if(v.rm)pic='';if(v.pic)pic=await img(v.pic,512,true,+v.zoom);
 const o={name,phone:v.phone.trim()||mk({}).phone,bio:v.bio.trim(),pic,status:v.status,seen:new Date(v.seen).getTime()||Date.now(),admin:v.admin?1:0,verified:v.ver?1:0};
 if(m){Object.assign(m,o);if(g.dm&&!m.me){g.name=m.name;g.pic=m.pic}}else g.members.push(mk(o))})}
function photoForm(id){const m=mem(cur(),id);form('Change photo',[{k:'pic',l:'New photo (JPG, PNG, WEBP)',t:'file',pv:m.pic},{k:'zoom',l:'Crop zoom (centered)',t:'select',o:ZOOM,v:1},{k:'rm',t:'check',l:'Remove photo'}],async v=>{
 if(v.rm)m.pic='';else if(v.pic)m.pic=await img(v.pic,512,true,+v.zoom);else throw Error('Choose a photo or tick Remove photo.');const gg=cur();if(gg.dm&&!m.me)gg.pic=m.pic})}
function rmMember(id){const g=cur(),m=mem(g,id);ask(`Remove ${esc(m.name)}? Their messages in this group are deleted too.`,()=>{g.members=g.members.filter(x=>x.id!=id);g.msgs=g.msgs.filter(x=>x.mid!=id);save();go('info')})}
function dmV(g){const m=g.members.find(x=>!x.me)||g.members[0],md=g.msgs.filter(x=>['image','video','doc'].includes(x.type)),im=md.filter(x=>x.data).slice(-4);
 return `<header><button class=ic onclick="go('chat')">${IC.back}</button><h2></h2><button class=ic onclick="memberForm('${m.id}')">✎</button></header><div class=scr>
 <div class=ctr>${av(m.pic,m.name,'xl')}<h2>${esc(m.name)}${vb(m)}</h2><p>${esc(m.phone)}</p><small>${stat(m)}</small>${m.verified?'<span class=simn>Simulated badge – not real verification</span>':''}</div>
 <div class=acts><button onclick="go('chat');attach('call')"><span>${IC.vid}</span>Video</button><button onclick="go('chat');V.sq=1;render()"><span>${IC.search}</span>Search</button></div>
 <div class=card onclick="go('chat')"><b>Media, links and docs</b> <small>${md.length}</small>${im.length?`<div class=mg>${im.map(x=>`<img src="${x.data}">`).join('')}</div>`:''}</div>
 <div class=card><small>About</small><p>${esc(m.bio||'—')}</p><small>Phone (fictional)</small><p>${esc(m.phone)}</p><small>Status</small><p>${stat(m)}</p><small>Last seen</small><p>${dt(m.seen)} ${tm(m.seen)}</p></div>
 <div class=card>${dateBtn()}<button class=mi onclick="memberForm('${m.id}')">✎ Edit profile</button><button class=mi onclick="photoForm('${m.id}')">📷 Change photo</button><button class=mi onclick="exportProf('${m.id}')">Export profile as PNG</button>
 <button class=mi onclick="ask('Delete ALL messages in this chat?',()=>{g.msgs=[];save();go('chat')})">Clear chat</button><button class=mi onclick="ask('Delete this chat?',()=>{S.groups=S.groups.filter(x=>x!=cur());save();go('home')})">🗑 Delete chat</button></div></div>`}
function infoV(){const g=cur();if(g.dm)return dmV(g);const ad=g.members.filter(m=>m.admin);
 return `<header><button class=ic onclick="go('chat')">←</button><h2>Group info</h2><button class=ic onclick="editGroup('${g.id}')">✎</button></header><div class=scr>
 <div class=ctr>${av(g.pic,g.name,'lg')}<h2>${esc(g.name)}</h2><small>Group · ${g.members.length} members</small></div>
 <div class=card><small>Description</small><p>${esc(g.desc||'No description')}</p><small>Created</small><p>${dt(g.created)}</p><small>Admins</small><p>${ad.map(a=>esc(a.name)).join(', ')||'None'}</p></div>
 <div class=card><b>${g.members.length} members</b>${g.members.map(m=>`<div class=row onclick="openProf('${m.id}')">${av(m.pic,m.name)}<div class=rt><b>${esc(m.name)}${m.me?' (You)':''}${vb(m)}</b><small>${esc(m.bio||'')}</small></div>${m.admin?'<span class=ad>Admin</span>':''}</div>`).join('')}<button class=mi onclick=memberForm()>＋ Add member</button></div>
 <div class=card>${dateBtn()}<button class=mi onclick=exportInfo()>Export group info as PNG</button></div><div class=foot>SIMULATION · badges shown are simulated</div></div>`}
function profV(){const g=cur(),m=mem(g,V.mid);if(!m.id)return infoV();
 return `<header><button class=ic onclick="go('info')">←</button><h2>Profile</h2></header><div class=scr><div class=ctr>${av(m.pic,m.name,'xl')}<h2>${esc(m.name)}${vb(m)}</h2>${m.verified?'<span class=simn>Simulated badge – not real WhatsApp verification</span>':''}</div>
 <div class=card><small>Phone (fictional)</small><p>${esc(m.phone)}</p><small>About</small><p>${esc(m.bio||'—')}</p><small>Status</small><p>${stat(m)}</p><small>Last seen</small><p>${dt(m.seen)} ${tm(m.seen)}</p><small>Group membership</small><p>${esc(g.name)} · ${m.admin?'Admin':'Member'}</p></div>
 <div class=card>${dateBtn()}<button class=mi onclick="memberForm('${m.id}')">✎ Edit profile</button><button class=mi onclick="photoForm('${m.id}')">📷 Change photo</button>
 <button class=mi onclick="mem(cur(),'${m.id}').admin^=1;save();render()">★ ${m.admin?'Remove admin':'Make admin'}</button><button class=mi onclick="exportProf('${m.id}')">Export profile as PNG</button>
 ${m.me?'':`<button class=mi onclick="rmMember('${m.id}')">🗑 Remove from group</button>`}</div></div>`}

/* ---------- project data ---------- */
function expData(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({app:'avim-fake-chat-studio',v:1,...S})],{type:'application/json'}));a.download='avim-fake-chat-project.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3)}
function clrData(){ask('Delete ALL groups, members, messages and settings? This cannot be undone.',()=>{localStorage.removeItem(K);S={groups:[],stories:[],set:{...DEF}};V.tab='chats';go('home');toast('Project data cleared.')})}
$('#imp').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
 try{const d=JSON.parse(await f.text());if(!Array.isArray(d.groups))throw 0;ask('Replace the current project with the imported file?',()=>{S={groups:d.groups,stories:d.stories||[],set:{...DEF,...d.set}};save();go('home')})}catch(er){toast('Invalid project file.')}};

/* ---------- PNG export (simulation label is ALWAYS drawn) ---------- */
const ld=s=>new Promise(r=>{if(!s)return r(null);const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=s});
function dl(c,n){c.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3)},'image/png')}
function circ(x,im,name,cx,cy,r){x.save();x.beginPath();x.arc(cx,cy,r,0,7);x.clip();if(im)x.drawImage(im,cx-r,cy-r,2*r,2*r);else{x.fillStyle=COL[hc(name)];x.fillRect(cx-r,cy-r,2*r,2*r);x.fillStyle='#fff';x.font=`bold ${r}px sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText((name||'?')[0].toUpperCase(),cx,cy)}x.restore()}
function stamp(x,W,H){for(let y=150;y<H;y+=320){x.save();x.globalAlpha=.12;x.fillStyle='#000';x.font='bold 36px sans-serif';x.textAlign='center';x.translate(W/2,y);x.rotate(-.5);x.fillText('SIMULATION',0,0);x.restore()}
 x.fillStyle='rgba(0,0,0,.6)';x.fillRect(0,H-24,W,24);x.fillStyle='#fff';x.font='11px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('SIMULATION · Fictional chat · Avim Fake Chat Studio',W/2,H-12)}
async function exportChat(all){const g=cur(),s=S.set,ms=sorted(g).slice(all?0:-14),W=420,sc=2,x0=document.createElement('canvas').getContext('2d'),dk=s.theme=='dark';
 if(!ms.length)return toast('Nothing to export yet.');
 x0.font='14px sans-serif';
 const wrap=(t,mw)=>{const o=[];String(t).split('\n').forEach(p=>{let l='';p.split(' ').forEach(w=>{const n=l?l+' '+w:w;if(x0.measureText(n).width>mw&&l){o.push(l);l=w}else l=n});o.push(l)});return o};
 const it=[];let H=68;
 for(const m of ms){const p=mem(g,m.mid),out=!!p.me,im=m.type=='image'?await ld(m.data):null,t=m.type=='image'?m.text:lab(m),ls=t?wrap(t,250):[],nm=!out&&s.names;
  const h=(nm?18:0)+(m.reply?32:0)+(im?150:0)+ls.length*19+22,w=Math.max(90,im?210:0,...ls.map(l=>x0.measureText(l).width+24),nm?x0.measureText(p.name).width+34:0);
  it.push({m,p,out,im,ls,nm,h,w});H+=h+8}
 H+=40;const c=document.createElement('canvas');c.width=W*sc;c.height=H*sc;const x=c.getContext('2d');x.scale(sc,sc);
 x.fillStyle=s.wall;x.fillRect(0,0,W,H);x.fillStyle=dk?'#1f2c34':'#075e54';x.fillRect(0,0,W,56);
 circ(x,await ld(g.pic),g.name,32,28,18);x.fillStyle='#fff';x.textAlign='left';x.textBaseline='alphabetic';x.font='bold 16px sans-serif';x.fillText(g.name,58,26);x.font='12px sans-serif';x.fillText(g.members.length+' members',58,43);
 let y=68;
 for(const i of it){const bx=i.out?W-i.w-12:12;x.fillStyle=i.out?(dk?'#005c4b':'#d9fdd3'):(dk?'#202c33':'#f0f0f0');x.beginPath();x.roundRect(bx,y,i.w,i.h,s.bubble=='round'?10:2);x.fill();
  let ty=y+16;x.textAlign='left';x.textBaseline='alphabetic';
  if(i.nm){x.fillStyle=COL[hc(i.p.name)];x.font='bold 12px sans-serif';x.fillText(i.p.name,bx+10,ty);if(i.p.verified){x.fillStyle='#1d9bf0';x.fillText('✔',bx+14+x.measureText(i.p.name).width,ty)}ty+=18}
  if(i.m.reply){x.fillStyle='rgba(0,0,0,.08)';x.fillRect(bx+8,ty-10,i.w-16,28);x.fillStyle='#25d366';x.fillRect(bx+8,ty-10,3,28);x.fillStyle=dk?'#e9edef':'#111';x.font='bold 11px sans-serif';x.fillText(i.m.reply.name.slice(0,30),bx+16,ty+1);x.font='11px sans-serif';x.fillText(i.m.reply.text.slice(0,34),bx+16,ty+14);ty+=32}
  if(i.im){const k=Math.min(190/i.im.width,140/i.im.height);x.drawImage(i.im,bx+10,ty-8,i.im.width*k,i.im.height*k);ty+=150}
  x.fillStyle=dk?'#e9edef':'#111b21';x.font='14px sans-serif';i.ls.forEach(l=>{x.fillText(l,bx+10,ty+3);ty+=19});
  x.textAlign='right';x.font='10px sans-serif';x.fillStyle='#667781';
  const tk=i.out&&i.m.tick?({single:' ✓',double:' ✓✓',blue:' ✓✓'}[i.m.tick]):'';
  if(tk){x.fillStyle=i.m.tick=='blue'?'#53bdeb':'#667781';x.fillText(tk,bx+i.w-8,y+i.h-6);x.fillStyle='#667781';x.fillText(s.time?tm(i.m.ts):'',bx+i.w-8-x.measureText(tk).width,y+i.h-6)}
  else x.fillText(s.time?tm(i.m.ts):'',bx+i.w-8,y+i.h-6);
  y+=i.h+8}
 stamp(x,W,H);dl(c,'avim-chat-'+(all?'full':'latest'))}
async function card(name,pic,vf,rows,file){const W=420,sc=2,H=260+rows.length*46+40,c=document.createElement('canvas');c.width=W*sc;c.height=H*sc;const x=c.getContext('2d'),dk=S.set.theme=='dark',tc=dk?'#e9edef':'#111b21';x.scale(sc,sc);
 x.fillStyle=dk?'#111b21':'#fff';x.fillRect(0,0,W,H);x.fillStyle=dk?'#1f2c34':'#075e54';x.fillRect(0,0,W,110);circ(x,await ld(pic),name,W/2,120,55);
 x.textAlign='center';x.textBaseline='alphabetic';x.fillStyle=tc;x.font='bold 20px sans-serif';x.fillText(name+(vf?' ✔':''),W/2,210);
 if(vf){x.font='11px sans-serif';x.fillStyle='#1d9bf0';x.fillText('Simulated verified badge – not real WhatsApp verification',W/2,228)}
 x.textAlign='left';let y=262;rows.forEach(r=>{x.fillStyle='#667781';x.font='12px sans-serif';x.fillText(r[0],20,y);x.fillStyle=tc;x.font='15px sans-serif';x.fillText(String(r[1]).slice(0,48),20,y+20);y+=46});
 stamp(x,W,H);dl(c,file)}
function exportInfo(){const g=cur();card(g.name,g.pic,0,[['Description',g.desc||'—'],['Created',dt(g.created)],['Members',g.members.length],['Admins',g.members.filter(m=>m.admin).map(m=>m.name).join(', ')||'None'],...g.members.slice(0,10).map(m=>['Member',m.name+(m.verified?' ✔ (simulated)':'')])],'avim-group-info')}
function exportProf(id){const g=cur(),m=mem(g,id);card(m.name,m.pic,m.verified,[['Phone (fictional)',m.phone],['About',m.bio||'—'],['Status',stat(m)],['Group',g.name+' · '+(m.admin?'Admin':'Member')]],'avim-profile-'+m.name.replace(/\W+/g,'-'))}

render();
