const K='rota2',$=s=>document.querySelector(s);
const E=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const day=(n=0,f)=>{const d=f?new Date(f+'T12:00'):new Date();d.setDate(d.getDate()+n);return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
const id=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const GAP=[1,3,7,21,60],WHY=['Konu eksikliği','Bilgi eksikliği','Dikkat hatası','İşlem hatası','Soruyu yanlış anlama','Zaman yetersizliği','Yanlış yöntem','Kavram karıştırma','Diğer'];
const SPEC={tasks:'id:s title:s subj:s date:d time:t dur:n prio:n done:b',sessions:'id:s date:d subj:s min:n',q:'id:s date:d subj:s topic:s d:n y:n b:n min:n',wrong:'id:s date:d subj:s topic:s why:s fix:s due:d stage:n ok:n fail:n',exams:'id:s date:d name:s type:s d:n y:n b:n min:n',notes:'id:s date:d text:s'};
const blank=()=>({v:2,tasks:[],sessions:[],q:[],wrong:[],exams:[],notes:[],timer:null,set:{pen:4,cap:240,rest:0,goal:150,target:80,exam:'',theme:'dark'}});
const valid={s:v=>typeof v=='string',n:v=>Number.isFinite(v)&&v>=0,b:v=>typeof v=='boolean',d:v=>/^\d{4}-\d\d-\d\d$/.test(v),t:v=>/^(\d\d:\d\d)?$/.test(v)};
function clean(x){const o=blank();let bad=0;
 for(const k in SPEC){const f=SPEC[k].split(' ').map(a=>a.split(':'));
  for(const r of Array.isArray(x[k])?x[k]:[]){if(r&&f.every(([n,t])=>valid[t](r[n]))&&/^[\w-]+$/.test(r.id))o[k].push(Object.fromEntries(f.map(([n])=>[n,r[n]])));else bad++}}
 const s=x.set||{};for(const k of ['pen','cap','rest','goal','target'])if(valid.n(s[k]))o.set[k]=s[k];
 if(valid.d(s.exam))o.set.exam=s.exam;if(s.theme=='light')o.set.theme='light';
 const t=x.timer;if(t&&valid.s(t.subj)&&valid.n(t.acc)&&valid.n(t.since))o.timer={task:String(t.task||''),subj:t.subj,acc:t.acc,since:t.since};
 return{o,bad}}
function old(x){const o=blank();for(const[date,d]of Object.entries(x.days||{})){if(!valid.d(date))continue;
 (d.questions||[]).forEach(q=>o.q.push({id:id(),date,subj:String(q.subject),topic:'',d:+q.correct||0,y:+q.wrong||0,b:+q.blank||0,min:0}));
 (d.mistakes||[]).forEach(m=>o.wrong.push({id:id(),date,subj:String(m.subject),topic:'',why:'Diğer',fix:String(m.why),due:day(m.resolved?7:0),stage:m.resolved?1:0,ok:0,fail:0}));
 if(d.focusSeconds>=60)o.sessions.push({id:id(),date,subj:'Genel',min:Math.round(d.focusSeconds/60)});
 if(d.notes)o.notes.push({id:id(),date,text:String(d.notes)})}return o}
let S=blank(),lock=false,period=7;
function load(){try{const r=localStorage.getItem(K);if(r)S=clean(JSON.parse(r)).o;else{const p=localStorage.getItem('rota-winter-v1');if(p){S=old(JSON.parse(p));save()}}}catch(e){lock=true;alert('Kayıt okunamadı. Mevcut veriyi korumak için kaydetme kapatıldı.')}}
function save(){if(lock)return;try{localStorage.setItem(K,JSON.stringify(S))}catch(e){say('Kaydedilemedi: depolama dolu veya kapalı. Yedek al.')}}
function say(t){const m=$('#msg');m.textContent=t;m.hidden=false;clearTimeout(say.t);say.t=setTimeout(()=>m.hidden=true,3000)}
const sum=(a,f)=>a.reduce((n,x)=>n+f(x),0);
const net=r=>+(r.d-(S.set.pen?r.y/S.set.pen:0)).toFixed(2);
const mins=t=>+t.slice(0,2)*60+ +t.slice(3);
const hm=n=>String(n/60|0).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
const clash=t=>!t.done&&t.time&&S.tasks.some(o=>o!==t&&!o.done&&o.date==t.date&&o.time&&mins(o.time)<mins(t.time)+t.dur&&mins(t.time)<mins(o.time)+o.dur);
function suggest(t){const now=new Date();for(let i=0;i<14;i++){const date=day(i);if(new Date(date+'T12:00').getDay()==S.set.rest)continue;
 const L=S.tasks.filter(o=>o.date==date&&!o.done&&o!==t);if(sum(L,o=>o.dur)+t.dur>S.set.cap)continue;
 let s=i?540:Math.max(540,Math.ceil((now.getHours()*60+now.getMinutes())/15)*15);
 L.filter(o=>o.time).sort((a,b)=>mins(a.time)-mins(b.time)).forEach(o=>{if(s<mins(o.time)+o.dur&&mins(o.time)<s+t.dur)s=mins(o.time)+o.dur});
 if(s+t.dur<=1320)return{date,time:hm(s)}}}
const btn=(a,i,t,c='')=>`<button class="${c}" data-a="${a}" data-i="${i}">${t}</button>`;
const inp=(n,l,type='text',v='',x='')=>`<label>${l}<input name="${n}" type="${type}" value="${E(v)}" ${x}></label>`;
const num=(n,l,v=0)=>inp(n,l,'number',v,'min="0" max="100000" step="1" required');
const sel=(n,l,a,v)=>`<label>${l}<select name="${n}">${a.map(o=>`<option ${o==v?'selected':''}>${E(o)}</option>`).join('')}</select></label>`;
const form=(f,h,b)=>`<form data-f="${f}">${h}<button class="p">${b}</button></form>`;
const box=(h,b)=>`<section><h2>${h}</h2>${b}</section>`;
const bar=p=>`<div class="bar"><i style="width:${Math.min(100,p)}%"></i></div>`;
const task=t=>`<div class="row ${t.done?'done':''}"><div><b>${E(t.title)}</b><br><small>${t.date} ${t.time} · ${E(t.subj)} · ${t.dur} dk · ${['','Düşük','Orta','Yüksek'][t.prio]||''}</small>${clash(t)?' <small class="no">Saat çakışıyor</small>':''}</div><span>${t.done?'':t.date<day()?btn('move',t.id,'Yeni zaman öner'):btn('start',t.id,'Başlat')} ${btn('done',t.id,t.done?'Geri al':'Tamamla')} ${btn('del',t.id,'Sil')}</span></div>`;
const list=(a,f,e)=>a.length?a.map(f).join(''):`<p class="mu">${e}</p>`;
const order=(a,b)=>(a.date+a.time).localeCompare(b.date+b.time);
const since=n=>a=>n==0||a.date>day(-n);
function chart(v,label){if(!v.length)return'<p class="mu">Henüz veri yok.</p>';const m=Math.max(1,...v),w=600/v.length;
 return`<svg viewBox="0 0 600 150" preserveAspectRatio="none" role="img" aria-label="${label}: ${v.join(', ')}">${v.map((x,i)=>`<rect x="${i*w+w*.15}" y="${150-Math.max(0,x)/m*145}" width="${w*.7}" height="${Math.max(0,x)/m*145}" fill="var(--ac)"><title>${x}</title></rect>`).join('')}</svg><small>${label}. En yüksek: ${m}</small>`}
const V={
'Bugün'(){const T=day(),today=S.tasks.filter(t=>t.date==T).sort(order),late=S.tasks.filter(t=>t.date<T&&!t.done).sort((a,b)=>b.prio-a.prio),due=S.wrong.filter(w=>w.due<=T),next=today.find(t=>!t.done)||late[0];
 const done=today.filter(t=>t.done).length,m=sum(S.sessions.filter(x=>x.date==T),x=>x.min),wm=sum(S.sessions.filter(since(7)),x=>x.min),note=S.notes.find(n=>n.date==T);
 const left=S.set.exam?Math.round((new Date(S.set.exam)-new Date(T))/864e5):null;
 return box('Sıradaki adım',next?`<div class="big">${E(next.title)}</div>`+task(next):due.length?`<p>${due.length} soru tekrar bekliyor. <a href="#Tekrar">Tekrara geç</a></p>`:'<p>Bekleyen görev yok. <a href="#Plan">Görev ekle</a></p>')+timerBox()+
 `<div class="g">${box('İlerleme',`<p>Görevler: ${done}/${today.length}</p>${bar(today.length?done/today.length*100:0)}<p>Bugün: ${m}/${S.set.goal} dk</p>${bar(m/(S.set.goal||1)*100)}<p>Son 7 gün: ${wm}/${S.set.goal*6} dk</p>${bar(wm/(S.set.goal*6||1)*100)}<p>Bugün ${sum(S.q.filter(x=>x.date==T),x=>x.d+x.y+x.b)} soru · ${due.length} tekrar${left>=0&&left!=null?` · sınava ${left} gün`:''}</p>`)}${box('Bugünün rotası',`<div class="route">${list(today,task,'Bugün için plan yok.')}</div>`)}</div>`+
 (late.length?box('Geciken görevler',late.map(task).join('')):'')+box('Günün notu',form('note',`<textarea name="text" rows="3" aria-label="Günün notu">${E(note?.text)}</textarea>`,'Notu kaydet'))},
'Plan'(){return box('Görev ekle',form('task',inp('title','Görev','text','','required')+inp('subj','Ders','text','','required')+inp('date','Tarih','date',day(),'required')+inp('time','Saat','time')+num('dur','Süre (dk)',30)+sel('prio','Öncelik',['Orta','Yüksek','Düşük'])+num('rep','Haftalık tekrar sayısı',1),'Ekle'))+box('Takvim',list(S.tasks.filter(t=>t.date>=day(-7)||!t.done).sort(order),task,'Henüz görev yok.'))},
'Soru'(){return box('Soru oturumu',form('q',inp('subj','Ders','text','','required')+inp('topic','Konu / kaynak / test')+num('d','Doğru')+num('y','Yanlış')+num('b','Boş')+num('min','Süre (dk)'),'Kaydet'))+box('Kayıtlar',list([...S.q].reverse().slice(0,50),r=>`<div class="row"><div><b>${E(r.subj)}</b> ${E(r.topic)}<br><small>${r.date} · ${r.d}D ${r.y}Y ${r.b}B · net ${net(r)}</small></div>${btn('del',r.id,'Sil')}</div>`,'Henüz kayıt yok.'))},
'Tekrar'(){return box('Yanlış ekle',form('wrong',inp('subj','Ders','text','','required')+inp('topic','Konu / soru','text','','required')+sel('why','Neden',WHY)+inp('fix','Doğru çözüm / hatam'),'Tekrara ekle'))+box('Tekrar sırası',list([...S.wrong].sort((a,b)=>a.due.localeCompare(b.due)),w=>`<div class="row"><div><b>${E(w.subj)} · ${E(w.topic)}</b><br><small>${E(w.why)} · ${E(w.fix)}<br>${w.ok} başarılı, ${w.fail} başarısız</small></div><span><input type="date" data-due="${w.id}" value="${w.due}" aria-label="Tekrar tarihi"> ${w.due<=day()?btn('ok',w.id,'Çözdüm','p')+' '+btn('fail',w.id,'Yapamadım'):''} ${btn('del',w.id,'Sil')}</span></div>`,'Henüz yanlış kaydı yok.'))},
'Deneme'(){const types=[...new Set(S.exams.map(x=>x.type))];return box('Deneme ekle',form('exam',inp('name','Ad / yayın','text','','required')+sel('type','Tür',['TYT','AYT','Diğer'])+inp('date','Tarih','date',day(),'required')+num('d','Doğru')+num('y','Yanlış')+num('b','Boş')+num('min','Süre (dk)'),'Kaydet'))+types.map(t=>{const a=S.exams.filter(x=>x.type==t).sort((a,b)=>a.date.localeCompare(b.date)),l=a.at(-1),p=a.at(-2);return box(E(t),`<p>Son net <b>${net(l)}</b>${p?` · öncekine göre ${(net(l)-net(p)).toFixed(2)}`:''} · hedefe ${Math.max(0,S.set.target-net(l)).toFixed(2)}</p>${chart(a.map(net),'Net değişimi')}${a.map(x=>`<div class="row"><span>${x.date} ${E(x.name)}: ${net(x)} net, ${x.min} dk</span>${btn('del',x.id,'Sil')}</div>`).join('')}`)}).join('')},
'Analiz'(){const q=S.q.filter(since(period)),s=S.sessions.filter(since(period)),n=period||30,group=(a,k,f)=>a.reduce((o,x)=>(o[k(x)]=(o[k(x)]||0)+f(x),o),Object.create(null));
 const key=x=>x.subj+(x.topic?' · '+x.topic:''),tot=group(q,key,x=>x.d+x.y+x.b),wr=group(q,key,x=>x.y),weak=Object.keys(tot).filter(k=>tot[k]>=10).sort((a,b)=>wr[b]/tot[b]-wr[a]/tot[a]).slice(0,5);
 const D=sum(q,x=>x.d),Y=sum(q,x=>x.y),ts=S.tasks.filter(t=>since(period)(t)&&t.date<=day());
 return`<p><select id="period" aria-label="Dönem">${[[7,'Son 7 gün'],[30,'Son 30 gün'],[90,'Son 90 gün'],[0,'Tüm zamanlar']].map(([v,l])=>`<option value="${v}" ${v==period?'selected':''}>${l}</option>`).join('')}</select> <button data-a="print">Yazdır / PDF</button></p>`+box('Rapor',`<p>${sum(s,x=>x.min)} dk çalışma · ${sum(q,x=>x.d+x.y+x.b)} soru · doğruluk ${D+Y?Math.round(D/(D+Y)*100)+'%':'—'}<br>Görev: ${ts.filter(t=>t.done).length} tamamlandı, ${ts.filter(t=>!t.done).length} açık</p>${chart([...Array(Math.min(n,30))].map((_,i,a)=>sum(S.sessions.filter(x=>x.date==day(i-a.length+1)),x=>x.min)),'Günlük dakika (en fazla 30 gün)')}`)+`<div class="g">${box('Derslere göre süre',list(Object.entries(group(s,x=>x.subj,x=>x.min)),([k,v])=>`<div class="row"><span>${E(k)}</span><b>${v} dk</b></div>`,'Süre kaydı yok.'))}${box('Tekrar ayırabileceğin konular',list(weak.filter(k=>wr[k]),k=>`<div class="row"><span>${E(k)}</span><b>%${Math.round(wr[k]/tot[k]*100)} yanlış (${tot[k]} soru)</b></div>`,'Yorum için bir konuda en az 10 soru gerekli.'))}</div>`},
'Ayarlar'(){const s=S.set;return box('Hedefler',form('set',num('goal','Günlük hedef (dk)',s.goal)+num('cap','Günlük kapasite (dk)',s.cap)+num('target','Hedef net',s.target)+num('pen','Kaç yanlış 1 doğru götürür (0: yok)',s.pen)+num('rest','Dinlenme günü (0 Paz, 1 Pzt … 7 yok)',s.rest)+inp('exam','Sınav tarihi','date',s.exam),'Ayarları kaydet'))+box('Veri',`<p class="mu">Veriler yalnızca bu cihazdaki tarayıcıda durur, bulut eşitlemesi yoktur.</p><button data-a="theme">Temayı değiştir</button> <button data-a="export">Yedek indir</button> <label>Yedek yükle (eski ROTA yedeği de olur)<input type="file" id="file" accept=".json"></label>`)}};
function timerBox(){const t=S.timer;return box('Zamanlayıcı',t?`<div class="big" id="clock">${clock()}</div><p>${E(t.subj)}</p>${btn('pause','',t.since?'Duraklat':'Devam et','p')} ${btn('finish','','Bitir ve kaydet')} ${btn('cancel','','Vazgeç')}`:`<p class="mu">Bir görevde “Başlat”a bas ya da serbest çalış.</p>${btn('start','','Serbest çalışma başlat')}`)}
const elapsed=()=>S.timer.acc+(S.timer.since?Math.max(0,Date.now()-S.timer.since):0);
function clock(){const s=elapsed()/1000|0;return hm(s/60|0)+':'+String(s%60).padStart(2,'0')}
function render(){const p=decodeURIComponent(location.hash.slice(1)),page=Object.hasOwn(V,p)?p:'Bugün';document.documentElement.dataset.t=S.set.theme;
 $('#nav').innerHTML=Object.keys(V).map(k=>`<a href="#${k}" class="${k==page?'on':''}">${k}</a>`).join('');$('#app').innerHTML=(page=='Bugün'?hero():`<h1>${page}</h1>`)+V[page]()}
function hero(){const x=S.set.exam?Math.round((new Date(S.set.exam)-new Date(day()))/864e5):-1;
 return`<div class="hero"><div><h1>Hedefine giden yol, bugünkü adımdan geçer.</h1><p>Planla, çöz, yanlışını tekrar et, gelişimini gör.</p><a class="cta" href="#Plan">Görev ekle</a> <a href="#Deneme">Deneme kaydet</a></div>${x>=0?`<div class="count"><b>${x}</b>gün kaldı</div>`:'<a class="count" href="#Ayarlar">Sınav tarihini ekle</a>'}</div>`}
const done=t=>{save();render();t&&say(t)};
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target.dataset.f,x=Object.fromEntries(new FormData(e.target));
 for(const k of ['d','y','b','min','dur','rep','goal','cap','target','pen','rest'])if(k in x)x[k]=+x[k];
 for(const k of ['title','subj','topic','name'])if(k in x){x[k]=x[k].trim();if(!x[k]&&k!='topic')return say('Boş alan bırakma.')}
 if((f=='q'||f=='exam')&&!(x.d+x.y+x.b))return say('En az bir soru gir.');
 if(f=='task'){if(!x.dur)return say('Süre 0 olamaz.');const{rep,...t}=x;t.prio={Düşük:1,Orta:2,Yüksek:3}[t.prio];for(let i=0;i<Math.min(Math.max(rep,1),52);i++)S.tasks.push({...t,id:id(),date:day(i*7,t.date),done:false})}
 else if(f=='q')S.q.push({...x,id:id(),date:day()});
 else if(f=='exam')S.exams.push({...x,id:id()});
 else if(f=='wrong')S.wrong.push({...x,id:id(),date:day(),due:day(1),stage:0,ok:0,fail:0});
 else if(f=='note'){S.notes=S.notes.filter(n=>n.date!=day());S.notes.push({id:id(),date:day(),text:x.text})}
 else if(f=='set')Object.assign(S.set,x);
 done('Kaydedildi.')});
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const{a,i}=b.dataset,t=S.tasks.find(x=>x.id==i),w=S.wrong.find(x=>x.id==i);
 if(a=='print')return print();
 if(a=='export'){const u=URL.createObjectURL(new Blob([JSON.stringify({app:'ROTA',...S})],{type:'application/json'})),l=document.createElement('a');l.href=u;l.download=`rota-${day()}.json`;l.click();setTimeout(()=>URL.revokeObjectURL(u),1000);return say('Yedek hazırlandı.')}
 if(a=='theme')S.set.theme=S.set.theme=='dark'?'light':'dark';
 if(a=='start'){if(S.timer)return say('Önce açık zamanlayıcıyı bitir.');S.timer={task:i,subj:t?t.subj:'Genel',acc:0,since:Date.now()};location.hash='Bugün'}
 if(a=='pause'){const q=S.timer;q.acc=elapsed();q.since=q.since?0:Date.now()}
 if(a=='cancel'){if(!confirm('Süre kaydedilmeden silinsin mi?'))return;S.timer=null}
 if(a=='finish'){const m=Math.round(elapsed()/6e4);if(m>240&&!confirm(m+' dakika kaydedilsin mi?'))return;if(m)S.sessions.push({id:id(),date:day(),subj:S.timer.subj,min:m});const o=S.tasks.find(x=>x.id==S.timer.task);S.timer=null;if(o&&confirm('Görev de tamamlandı mı?'))o.done=true;return done(m?m+' dk kaydedildi.':'1 dakikadan kısa, kaydedilmedi.')}
 if(a=='done')t.done=!t.done;
 if(a=='move'){const s=suggest(t);if(!s)return say('14 gün içinde uygun boşluk yok. Kapasiteyi kontrol et.');if(!confirm(`Öneri: ${s.date} ${s.time}. Taşınsın mı?`))return;Object.assign(t,s)}
 if(a=='ok'){w.ok++;w.due=day(GAP[Math.min(++w.stage,4)])}
 if(a=='fail'){w.fail++;w.stage=0;w.due=day(1);if(confirm('Bu konu için yarına çalışma görevi eklensin mi?'))S.tasks.push({id:id(),title:'Konu tekrarı: '+w.topic,subj:w.subj,date:day(1),time:'',dur:30,prio:3,done:false})}
 if(a=='del'){if(!confirm('Kayıt silinsin mi?'))return;for(const k in SPEC)S[k]=S[k].filter(x=>x.id!=i)}
 done()});
document.addEventListener('change',async e=>{const el=e.target;
 if(el.id=='period'){period=+el.value;render()}
 if(el.dataset.due&&el.value){S.wrong.find(x=>x.id==el.dataset.due).due=el.value;done('Tekrar tarihi güncellendi.')}
 if(el.id=='file'&&el.files[0]){try{const x=JSON.parse(await el.files[0].text());if(x.app!='ROTA'||!(x.v==2||x.version==1&&x.days))throw 0;
  const{o,bad}=clean(x.v==2?x:old(x));if(!confirm(`Yedek mevcut kayıtlara eklenecek (${bad} bozuk kayıt atlanacak). Devam?`))return;
  for(const k in SPEC){const seen=new Set(S[k].map(r=>JSON.stringify({...r,id:0})));S[k].push(...o[k].filter(r=>!seen.has(JSON.stringify({...r,id:0}))))}done('Yedek eklendi.')}catch(err){say('Geçerli bir ROTA yedeği değil.')}el.value=''}});
addEventListener('hashchange',render);
addEventListener('storage',e=>{if(e.key==K){load();render()}});
let today=day();setInterval(()=>{const c=$('#clock');if(c&&S.timer)c.textContent=clock();if(day()!=today){today=day();render()}},500);
load();render();
