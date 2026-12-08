/* Avim Fake Chat Studio v1.0 - fictional chat simulator. Not affiliated with WhatsApp. */
const $=s=>document.querySelector(s),K='avimFakeChat1',uid=()=>Math.random().toString(36).slice(2,9);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const DEF={theme:'light',font:15,bubble:'round',pics:1,names:1,time:1,sim:1,wall:'#efeae2'};
let S=load(),V={n:'home',tab:'chats',q:'',sq:0,rep:null,draft:'',snd:null};
function load(){try{const d=JSON.parse(localStorage.getItem(K));if(d&&Array.isArray(d.groups))return{groups:d.groups,set:{...DEF,...d.set}}}catch(e){}return{groups:[],set:{...DEF}}}
function save(){try{localStorage.setItem(K,JSON.stringify(S))}catch(e){toast('Storage is full. Remove large images or export your data.')}}
function toast(t){const e=$('#toast');e.textContent=t;e.className='show';clearTimeout(toast.t);toast.t=setTimeout(()=>e.className='',2800)}
const G=id=>S.groups.find(g=>g.id==id),cur=()=>G(V.gid),me=g=>g.members.find(m=>m.me)||g.members[0];
const mem=(g,id)=>g.members.find(m=>m.id==id)||{name:'Unknown',id:0};
const tm=t=>new Date(t).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
const dt=t=>new Date(t).toLocaleDateString([],{day:'numeric',month:'long',year:'numeric'});
const lcl=t=>{const d=new Date(t||Date.now());d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,16)};
const sorted=g=>[...g.msgs].sort((a,b)=>a.ts-b.ts);
const COL=['#e57373','#ba68c8','#4db6ac','#ff8a65','#7986cb','#4fc3f7','#7cb342','#f06292'];
const hc=n=>[...String(n)].reduce((a,c)=>a+c.charCodeAt(0),0)%8;
const av=(p,n,c='')=>p?`<img class="av ${c}" src="${p}" alt="">`:`<span class="av ${c}" style="background:${COL[hc(n)]}">${esc((n||'?')[0].toUpperCase())}</span>`;
const vb=m=>m.verified?'<span class="vb" title="Simulated badge (not real WhatsApp verification)">✓</span>':'';
const stat=m=>({online:'online',offline:'offline',lastseen:'last seen '+(m.seen?dt(m.seen)+' '+tm(m.seen):'recently'),typing:'typing…',recording:'recording audio…'}[m.status]||'offline');
const TICK={single:'<i class=tk>✓</i>',double:'<i class=tk>✓✓</i>',blue:'<i class="tk b">✓✓</i>'};
const lab=m=>({text:m.text,image:'📷 '+(m.text||'Photo'),video:'🎥 '+(m.name||'Video'),voice:'🎤 Voice message '+(m.dur||'0:10'),doc:'📄 '+(m.name||'Document'),location:'📍 '+(m.text||'Shared location')}[m.type]||m.text||'');
const mk=o=>({id:uid(),name:'',phone:'+1 555-01'+String(Math.random()*100|0).padStart(2,'0'),bio:'Hey there! (fictional)',pic:'',status:'offline',seen:Date.now()-36e5,admin:0,verified:0,me:0,...o});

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
function openChat(id){Object.assign(V,{gid:id,snd:null,draft:'',rep:null});go('chat')}
function openProf(id){go('prof',{mid:id})}
function sset(k,v){S.set[k]=v;save();render()}
function render(){
 document.body.dataset.theme=S.set.theme;document.body.dataset.b=S.set.bubble;document.documentElement.style.setProperty('--fs',S.set.font+'px');
 const n=V.n;if(n!='home'&&!cur())V.n='home';
 $('#app').innerHTML={chat:chatV,info:infoV,prof:profV}[V.n]?{chat:chatV,info:infoV,prof:profV}[V.n]():homeV();
 if(V.n=='chat'){const b=$('#msgs');if(b&&!V.q)b.scrollTop=b.scrollHeight;$('#inp').value=V.draft;tgl()}
 const s=$('#sq');if(s){s.focus();s.setSelectionRange(99,99)}}
function tgl(){const b=$('#sb');if(b)b.textContent=V.draft.trim()?'➤':'🎤'}

function homeV(){const t=V.tab,q=V.q.toLowerCase(),gs=S.groups.filter(g=>g.name.toLowerCase().includes(q));let b;
 if(t=='settings')b=setV();
 else b=gs.length?gs.map(g=>{const l=sorted(g).pop();return `<div class=row onclick="openChat('${g.id}')">${av(g.pic,g.name)}<div class=rt><b>${esc(g.name)}</b><small>${t=='chats'?(l?esc(lab(l)):'No messages yet'):g.members.length+' members'}</small></div>${t=='chats'?(l?`<small>${tm(l.ts)}</small>`:''):`<button class=ic onclick="event.stopPropagation();editGroup('${g.id}')">✎</button>`}</div>`}).join(''):'<p class=empty>No groups yet.<br>Tap + to create a fictional group.</p>';
 return `<header><h1>Avim Fake Chat Studio<small>Create Your Own Fictional Conversations</small></h1><button class=ic onclick="V.sq=!V.sq;render()">🔍</button><button class=ic onclick="V.tab='settings';render()">👤</button><button class=ic onclick=homeMenu()>⋮</button></header>
 ${V.sq?`<div class=sb><input id=sq placeholder="Search groups" value="${esc(V.q)}" oninput="V.q=this.value;render()"></div>`:''}
 <div class=tabs>${[['chats','Chats'],['groups','Groups'],['settings','Settings']].map(x=>`<button class="${t==x[0]?'on':''}" onclick="V.tab='${x[0]}';render()">${x[1]}</button>`).join('')}</div>
 <div class=scr>${b}<div class=foot>Developed for Avim Studio · Version 1.0<br>Fictional simulator – not affiliated with WhatsApp</div></div>${t!='settings'?'<button class=fab onclick="editGroup()" aria-label="New chat">＋</button>':''}`}
function homeMenu(){menu('Menu',[['New group',()=>editGroup()],['Export project data',expData],['Import project data',()=>$('#imp').click()],['Clear project data',clrData]])}
function setV(){const s=S.set,sel=(k,o)=>`<select onchange="sset('${k}',this.value)">${o.map(x=>`<option value="${x[0]}" ${x[0]==s[k]?'selected':''}>${x[1]}</option>`).join('')}</select>`,
 tg=(k,l)=>`<label class=chk><input type=checkbox ${s[k]?'checked':''} onchange="sset('${k}',this.checked?1:0)"> ${l}</label>`;
 return `<div class=pad><label>Theme${sel('theme',[['light','Light'],['dark','Dark']])}</label><label>Chat wallpaper${sel('wall',[['#efeae2','Classic beige'],['#ffffff','White'],['#dcf8c6','Soft green'],['#cfe9f1','Soft blue'],['#0b141a','Dark']])}</label>
 <label>Font size (${s.font}px)<input type=range min=12 max=20 value=${s.font} onchange="sset('font',+this.value)"></label><label>Bubble style${sel('bubble',[['round','Rounded'],['square','Square']])}</label>
 ${tg('pics','Show profile pictures')}${tg('names','Show member names')}${tg('time','Show timestamps')}${tg('sim','Show simulation label in chat (always kept in exported images)')}
 <h4 style="margin-top:16px">Project data</h4><button class=mi onclick=expData()>Export project data</button><button class=mi onclick="$('#imp').click()">Import project data</button><button class=mi onclick=clrData()>Clear project data</button></div>`}

/* ---------- chat ---------- */
function sender(g){return g.members.find(m=>m.id==V.snd)||me(g)}
function chatV(){const g=cur(),s=S.set,q=V.q.toLowerCase(),ms=sorted(g).filter(m=>!q||lab(m).toLowerCase().includes(q));let d='',h='';
 for(const m of ms){const day=dt(m.ts);if(day!=d){d=day;h+=`<div class=day>${day}</div>`}h+=msgH(g,m)}
 const act=g.members.find(x=>!x.me&&(x.status=='typing'||x.status=='recording')),
 sub=act?`${esc(act.name)} is ${stat(act)}`:`${g.members.length} members, ${g.members.filter(x=>x.status=='online').length} online`,
 r=V.rep&&g.msgs.find(m=>m.id==V.rep);
 return `<header><button class=ic onclick="go('home')">←</button><div class=hd onclick="go('info')">${av(g.pic,g.name,'sm')}<div><b>${esc(g.name)}</b><small>${sub}</small></div></div><button class=ic onclick="V.sq=!V.sq;render()">🔍</button><button class=ic onclick=chatMenu()>⋮</button></header>
 ${V.sq?`<div class=sb><input id=sq placeholder="Search messages" value="${esc(V.q)}" oninput="V.q=this.value;render()"></div>`:''}
 <div id=msgs style="background:${s.wall}">${s.sim?'<div class=simtag>SIMULATION · FICTIONAL CHAT</div>':''}${h||'<p class=empty>No messages. Pick a sender below and type.</p>'}</div>
 <div class=cmp>${r?`<div class=rb><span><b>${esc(mem(g,r.mid).name)}</b> ${esc(lab(r).slice(0,60))}</span><button class=ic onclick="V.rep=null;render()">×</button></div>`:''}
 <div class=cr><select id=snd onchange="V.snd=this.value">${g.members.map(m=>`<option value="${m.id}" ${m.id==sender(g).id?'selected':''}>${esc(m.name)}</option>`).join('')}</select>
 <div class=ib><button class=ic onclick=emoji()>😊</button><input id=inp placeholder="Message" autocomplete=off oninput="V.draft=this.value;tgl()" onkeydown="if(event.key=='Enter')send()"><button class=ic onclick="attach()">📎</button><button class=ic onclick="attach('image')">📷</button></div>
 <button class=sendb id=sb onclick=mainBtn()>🎤</button></div></div>`}
function body(m){const c=m.text?`<span>${esc(m.text)}</span>`:'';
 return({text:c,image:(m.data?`<img class=mi2 src="${m.data}">`:'<div class=ph>🖼</div>')+c,video:`<div class=ph>▶<small>${esc(m.name||'Video')}</small></div>${c}`,
 voice:`<div class=vo>▶<span class=wv></span><small>${esc(m.dur||'0:10')}</small></div>`,doc:`<div class=ph>📄<small>${esc(m.name||'Document')}</small></div>${c}`,
 location:`<div class=ph>📍<small>Location</small></div>${c}`})[m.type]||c}
function msgH(g,m){const s=S.set,p=mem(g,m.mid),o=!!p.me;let c='';
 if(m.fwd)c+='<small class=fw>↪ Forwarded</small>';
 if(!o&&s.names)c+=`<b class=nm style="color:${COL[hc(p.name)]}">${esc(p.name)}${vb(p)}</b>`;
 if(m.reply)c+=`<div class=rp><b>${esc(m.reply.name)}</b><span>${esc(m.reply.text)}</span></div>`;
 c+=body(m)+`<span class=mt>${m.edited?'edited ':''}${s.time?tm(m.ts):''}${o&&m.tick?TICK[m.tick]:''}</span>`;
 return `<div class="mr ${o?'o':'i'}">${!o&&s.pics?av(p.pic,p.name,'xs'):''}<div class=bb onclick="msgMenu('${m.id}')">${c}</div></div>`}
function addMsg(g,m){m.id=uid();if(V.rep){const r=g.msgs.find(x=>x.id==V.rep);if(r)m.reply={name:mem(g,r.mid).name,text:lab(r).slice(0,80)}}g.msgs.push(m)}
function send(){const g=cur(),t=V.draft.trim();if(!t)return toast('Type a message first.');const sd=sender(g);
 addMsg(g,{type:'text',text:t,mid:sd.id,ts:Date.now(),tick:sd.me?'double':null});V.draft='';V.rep=null;save();render();$('#inp').focus()}
function mainBtn(){V.draft.trim()?send():attach('voice')}
const attach=t=>msgForm(cur(),null,t);
function emoji(){modal('<div class=eg>'+'😀😂😍😎😢😡👍🙏🔥🎉❤️💯😅🤔👏🙌😴🤝🥳😉😘🤣😇🤩😋'.match(/\p{Extended_Pictographic}\uFE0F?/gu).map(e=>`<button onclick="V.draft+='${e}';closeM();render()">${e}</button>`).join('')+'</div>')}
function msgForm(g,m,type){const nw=!m,t=m?m.type:type||'text';
 form(nw?'New message':'Edit message',[
 {k:'mid',l:'Sender',t:'select',o:g.members.map(x=>[x.id,esc(x.name)+(x.me?' (You)':'')]),v:m?m.mid:sender(g).id},
 ...(nw?[{k:'type',l:'Type',t:'select',o:[['text','Text / emoji'],['image','Image'],['video','Video placeholder'],['voice','Voice message'],['doc','Document placeholder'],['location','Location']],v:t}]:[]),
 {k:'text',l:'Text / caption / place name',t:'area',v:m?m.text:''},
 {k:'file',l:'Image or file (image / video / document)',t:'file',a:'image/jpeg,image/png,image/webp,video/*,audio/*,.pdf,.doc,.docx,.xls,.xlsx,.txt'},
 {k:'dur',l:'Voice duration (m:ss)',v:m?.dur||'0:12'},
 {k:'when',l:'Date & time (past dates allowed)',t:'datetime-local',v:lcl(m?m.ts:Date.now())},
 {k:'tick',l:'Delivery ticks (own messages)',t:'select',o:[['single','Single grey'],['double','Double grey'],['blue','Double blue']],v:m?.tick||'double'}],
 async v=>{const ty=m?m.type:v.type,ts=new Date(v.when).getTime(),text=v.text.trim();
  if(!ts)throw Error('Please enter a valid date and time.');
  const o={mid:v.mid,ts,text,type:ty};
  if(ty=='text'&&!text)throw Error('Message text cannot be empty.');
  if(ty=='image'){if(v.file)o.data=await img(v.file,900,false);else if(m?.data)o.data=m.data;else throw Error('Please choose an image.')}
  if(ty=='video'||ty=='doc'){o.name=v.file?v.file.name:m?.name;if(!o.name)throw Error('Choose a file for the placeholder.')}
  if(ty=='voice'){if(!/^\d{1,2}:\d\d$/.test(v.dur))throw Error('Duration must look like 0:12.');o.dur=v.dur}
  if(ty=='location'&&!text)o.text='Shared location';
  o.tick=mem(g,v.mid).me?v.tick:null;
  if(m)Object.assign(m,o,{edited:1});else addMsg(g,o)})}
function tick(m,t){m.tick=t;save();render()}
function msgMenu(id){const g=cur(),m=g.msgs.find(x=>x.id==id),o=mem(g,m.mid).me;
 menu('Message',[['↩ Reply',()=>{V.rep=id;render();$('#inp').focus()}],['↪ Forward',()=>fwd(m)],['✎ Edit / change time & date',()=>msgForm(g,m)],
 ...(o?[['✓ Single grey tick',()=>tick(m,'single')],['✓✓ Double grey ticks',()=>tick(m,'double')],['✓✓ Double blue ticks',()=>tick(m,'blue')]]:[]),
 ['🗑 Delete',()=>ask('Delete this message?',()=>{g.msgs=g.msgs.filter(x=>x!=m);save();render()})]])}
function fwd(m){menu('Forward to',S.groups.map(t=>[esc(t.name),()=>{t.msgs.push({...m,id:uid(),mid:me(t).id,ts:Date.now(),fwd:1,tick:'single',reply:null});save();toast('Forwarded');render()}]))}
function chatMenu(){const g=cur();menu('Chat',[['New message',()=>attach()],['Group info',()=>go('info')],['Export chat (latest) as PNG',()=>exportChat(0)],['Export complete conversation as PNG',()=>exportChat(1)],['Export group info as PNG',exportInfo],['Edit group',()=>editGroup(g.id)],
 ['Clear chat',()=>ask('Delete ALL messages in this group?',()=>{g.msgs=[];save();render()})],['Delete group',()=>ask('Delete this group, its members and messages?',()=>{S.groups=S.groups.filter(x=>x!=g);save();go('home')})]])}

/* ---------- groups & members ---------- */
function editGroup(id){const g=id&&G(id);form(g?'Edit group':'New group',[
 {k:'name',l:'Group name *',v:g?.name},{k:'desc',l:'Group description',t:'area',v:g?.desc},{k:'pic',l:'Group picture',t:'file',pv:g?.pic},
 {k:'cd',l:'Creation date',t:'date',v:lcl(g?g.created:Date.now()).slice(0,10)},
 ...(g?[]:[{k:'mem',l:'Members (one fictional name per line; you are added as admin)',t:'area'}])],async v=>{
 const n=v.name.trim();if(!n)throw Error('Please enter a group name.');
 const pic=v.pic?await img(v.pic,256,true):g?.pic||'',created=new Date(v.cd+'T00:00').getTime()||Date.now(),desc=v.desc.trim();
 if(g)Object.assign(g,{name:n,desc,pic,created});
 else S.groups.push({id:uid(),name:n,desc,pic,created,msgs:[],members:[mk({name:'You',me:1,admin:1,status:'online'}),...v.mem.split('\n').map(s=>s.trim()).filter(Boolean).map(s=>mk({name:s}))]})})}
const STAT=[['online','Online'],['offline','Offline'],['lastseen','Last seen'],['typing','Typing…'],['recording','Recording audio…']],ZOOM=[[1,'Normal'],[1.5,'1.5×'],[2,'2×']];
function memberForm(id){const g=cur(),m=id&&mem(g,id);form(m?'Edit member':'Add member',[
 {k:'name',l:'Full name *',v:m?.name},{k:'phone',l:'Phone (fictional)',v:m?.phone},{k:'bio',l:'About / bio',v:m?.bio},
 {k:'pic',l:'Profile picture (JPG, PNG, WEBP)',t:'file',pv:m?.pic},{k:'zoom',l:'Crop zoom (centered)',t:'select',o:ZOOM,v:1},
 ...(m&&m.pic?[{k:'rm',t:'check',l:'Remove current photo'}]:[]),
 {k:'status',l:'Status',t:'select',o:STAT,v:m?.status||'offline'},{k:'seen',l:'Last seen time',t:'datetime-local',v:lcl(m?.seen)},
 {k:'admin',t:'check',l:'Group admin',v:m?.admin},{k:'ver',t:'check',l:'Simulated verified badge (not real verification)',v:m?.verified}],async v=>{
 const name=v.name.trim();if(!name)throw Error('Please enter a member name.');
 let pic=m?.pic||'';if(v.rm)pic='';if(v.pic)pic=await img(v.pic,256,true,+v.zoom);
 const o={name,phone:v.phone.trim()||mk({}).phone,bio:v.bio.trim(),pic,status:v.status,seen:new Date(v.seen).getTime()||Date.now(),admin:v.admin?1:0,verified:v.ver?1:0};
 if(m)Object.assign(m,o);else g.members.push(mk(o))})}
function photoForm(id){const m=mem(cur(),id);form('Change photo',[{k:'pic',l:'New photo (JPG, PNG, WEBP)',t:'file',pv:m.pic},{k:'zoom',l:'Crop zoom (centered)',t:'select',o:ZOOM,v:1},{k:'rm',t:'check',l:'Remove photo'}],async v=>{
 if(v.rm)m.pic='';else if(v.pic)m.pic=await img(v.pic,256,true,+v.zoom);else throw Error('Choose a photo or tick Remove photo.')})}
function rmMember(id){const g=cur(),m=mem(g,id);ask(`Remove ${esc(m.name)}? Their messages in this group are deleted too.`,()=>{g.members=g.members.filter(x=>x.id!=id);g.msgs=g.msgs.filter(x=>x.mid!=id);save();go('info')})}
function infoV(){const g=cur(),ad=g.members.filter(m=>m.admin);
 return `<header><button class=ic onclick="go('chat')">←</button><h2>Group info</h2><button class=ic onclick="editGroup('${g.id}')">✎</button></header><div class=scr>
 <div class=ctr>${av(g.pic,g.name,'lg')}<h2>${esc(g.name)}</h2><small>Group · ${g.members.length} members</small></div>
 <div class=card><small>Description</small><p>${esc(g.desc||'No description')}</p><small>Created</small><p>${dt(g.created)}</p><small>Admins</small><p>${ad.map(a=>esc(a.name)).join(', ')||'None'}</p></div>
 <div class=card><b>${g.members.length} members</b>${g.members.map(m=>`<div class=row onclick="openProf('${m.id}')">${av(m.pic,m.name)}<div class=rt><b>${esc(m.name)}${m.me?' (You)':''}${vb(m)}</b><small>${esc(m.bio||'')}</small></div>${m.admin?'<span class=ad>Admin</span>':''}</div>`).join('')}<button class=mi onclick=memberForm()>＋ Add member</button></div>
 <div class=card><button class=mi onclick=exportInfo()>Export group info as PNG</button></div><div class=foot>SIMULATION · badges shown are simulated</div></div>`}
function profV(){const g=cur(),m=mem(g,V.mid);if(!m.id)return infoV();
 return `<header><button class=ic onclick="go('info')">←</button><h2>Profile</h2></header><div class=scr><div class=ctr>${av(m.pic,m.name,'xl')}<h2>${esc(m.name)}${vb(m)}</h2>${m.verified?'<span class=simn>Simulated badge – not real WhatsApp verification</span>':''}</div>
 <div class=card><small>Phone (fictional)</small><p>${esc(m.phone)}</p><small>About</small><p>${esc(m.bio||'—')}</p><small>Status</small><p>${stat(m)}</p><small>Last seen</small><p>${dt(m.seen)} ${tm(m.seen)}</p><small>Group membership</small><p>${esc(g.name)} · ${m.admin?'Admin':'Member'}</p></div>
 <div class=card><button class=mi onclick="memberForm('${m.id}')">✎ Edit profile</button><button class=mi onclick="photoForm('${m.id}')">📷 Change photo</button>
 <button class=mi onclick="mem(cur(),'${m.id}').admin^=1;save();render()">★ ${m.admin?'Remove admin':'Make admin'}</button><button class=mi onclick="exportProf('${m.id}')">Export profile as PNG</button>
 ${m.me?'':`<button class=mi onclick="rmMember('${m.id}')">🗑 Remove from group</button>`}</div></div>`}

/* ---------- project data ---------- */
function expData(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({app:'avim-fake-chat-studio',v:1,...S})],{type:'application/json'}));a.download='avim-fake-chat-project.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3)}
function clrData(){ask('Delete ALL groups, members, messages and settings? This cannot be undone.',()=>{localStorage.removeItem(K);S={groups:[],set:{...DEF}};V.tab='chats';go('home');toast('Project data cleared.')})}
$('#imp').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
 try{const d=JSON.parse(await f.text());if(!Array.isArray(d.groups))throw 0;ask('Replace the current project with the imported file?',()=>{S={groups:d.groups,set:{...DEF,...d.set}};save();go('home')})}catch(er){toast('Invalid project file.')}};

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
