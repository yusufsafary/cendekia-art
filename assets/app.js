const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const API='https://api.cendekia.art';
/* akun server + kunci soal: sesi dan kode akses dikirim ke server, server yang memutuskan */
const sessionToken=()=>localStorage.getItem('skd45-session')||'';
const accessCode=()=>localStorage.getItem('skd45-access-code')||'';
function authHeaders(extra={}){const h={...extra};const t=sessionToken();if(t)h.Authorization='Bearer '+t;const c=accessCode();if(c)h['X-Access-Code']=c;return h}
const API_BASES=[API,'https://skd45.pages.dev/api','https://skd45-api.houseartbase.workers.dev'];
async function apiFetch(path,opts={}){const{timeout=9000,...rest}=opts;let last=null;for(const base of API_BASES){const ctrl=new AbortController();const timer=setTimeout(()=>ctrl.abort(),timeout);try{const r=await fetch(base+path,{...rest,signal:ctrl.signal,headers:authHeaders(rest.headers||{})});let d=null;try{d=await r.json()}catch(e){}return{ok:r.ok,status:r.status,d}}catch(e){last=e}finally{clearTimeout(timer)}}throw last||new Error('koneksi gagal')}
let syncT=null,lastSyncHash='';
function collectProgress(){
 const out={};
 for(let n=1;n<=10;n++){for(const k of['skd45-progress-'+n,'skd45-result-'+n]){const v=localStorage.getItem(k);if(v)try{out[k]=JSON.parse(v)}catch(e){}}}
 for(const k of['skd45-plan','skd45-roadmap','skd45-harih','skd45-trend-v2']){const v=localStorage.getItem(k);if(v)try{out[k]=JSON.parse(v)}catch(e){}}
 return out;
}
async function pushProgress(){
 if(!sessionToken())return;
 const data=collectProgress();const hash=JSON.stringify(data);
 if(hash===lastSyncHash)return;lastSyncHash=hash;
 try{await apiFetch('/progress',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({progress:data})})}catch(e){lastSyncHash=''}
}
function scheduleSync(){if(!sessionToken())return;clearTimeout(syncT);syncT=setTimeout(pushProgress,2500)}
setInterval(()=>{if(sessionToken()&&!document.hidden)pushProgress()},30000);
async function pullProgress(){
 if(!sessionToken())return false;
 try{
  const{ok,d}=await apiFetch('/progress');
  if(!ok||!d||!d.progress||!d.progress.data)return false;
  const remote=d.progress.data;let changed=false;
  for(const[k,v]of Object.entries(remote)){
   if(!/^skd45-(progress|result)-([1-9]|10)$/.test(k)&&!['skd45-plan','skd45-roadmap','skd45-harih','skd45-trend-v2'].includes(k))continue;
   const localRaw=localStorage.getItem(k);
   if(!localRaw){localStorage.setItem(k,JSON.stringify(v));changed=true;continue}
   if(k.startsWith('skd45-progress-')){
    try{const local=JSON.parse(localRaw);
     const ra=Object.keys(v.answers||{}).length,la=Object.keys(local.answers||{}).length;
     if((v.finished&&!local.finished)||ra>la){localStorage.setItem(k,JSON.stringify(v));changed=true}
    }catch(e){}
   }else if(k.startsWith('skd45-result-')){
    localStorage.setItem(k,JSON.stringify(v));changed=true;
   }
  }
  lastSyncHash=JSON.stringify(collectProgress());
  return changed;
 }catch(e){return false}
}
let toastT;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('show'),2800)}
/* aktivitas roadmap: latihan fokus, kilat, drill tersimpan di perangkat */
function recordRoadmapActivity(kind,data){
 try{
  const cur=JSON.parse(localStorage.getItem('skd45-roadmap')||'{}');
  if(kind==='focus'){
   cur.focus=cur.focus||{};
   const prev=cur.focus[data.sub]||{best:0,sessions:0};
   cur.focus[data.sub]={best:Math.max(prev.best||0,data.right||0),sessions:(prev.sessions||0)+1};
  }else if(kind==='kilat'){
   const prev=cur.kilat||{best:0,sessions:0};
   cur.kilat={best:Math.max(prev.best||0,data.right||0),sessions:(prev.sessions||0)+1};
  }else if(kind==='drill'){
   cur.drillBest=Math.max(cur.drillBest||0,data.score||0);
  }
  localStorage.setItem('skd45-roadmap',JSON.stringify(cur));scheduleSync();
 }catch(e){}
}

/* hitungan internal untuk progres peta, tanpa angka hari ditampilkan */
const target=new Date('2027-02-02T00:00:00+07:00');
const sisaHariSKD=()=>Math.max(0,Math.floor((target-Date.now())/864e5));
/* ===== CAT engine 110 soal: soal dari server, tanpa kunci jawaban ===== */
let QS=[],REVIEW=null,pkgLoaded=false,pkgLoading=false,pkgLoadPromise=null,pkgLoadError=false,pkgLoadedFor=0,pkgLoadingFor=0;
function cachedPackage(n){try{const c=JSON.parse(localStorage.getItem('skd45-qs-'+n)||'null');return Array.isArray(c)&&c.length===110?c:null}catch(e){return null}}
function paintStart(){try{if(typeof showStart==='function')showStart()}catch(e){}}
async function fetchPackageOnce(n){
 /* Paket 01 gratis: soal tanpa kunci jawaban disajikan statis satu domain agar
    tidak bergantung pada workers.dev. Paket berbayar tetap hanya dari server. */
 if(n===1){
  try{
   const ctrl=new AbortController();const timer=setTimeout(()=>ctrl.abort(),5000);
   try{
    const r=await fetch('assets/paket-01.json?v=2',{signal:ctrl.signal});
    if(r.ok){const d=await r.json();if(d&&Array.isArray(d.questions)&&d.questions.length===110)return{ok:true,status:200,d}}
   }finally{clearTimeout(timer)}
  }catch(e){}
 }
 return apiFetch('/questions/package?n='+n,{timeout:6000});
}
async function loadPackage(n){
 if(lockedPkg(n)){QS=[];REVIEW=null;pkgLoaded=false;pkgLoadedFor=0;pkgLoadError=false;return false}
 if(pkgLoading&&pkgLoadPromise){
  if(pkgLoadingFor===n)return pkgLoadPromise;
  await pkgLoadPromise.catch(()=>false);
  if(pkg!==n)return pkgLoadedFor===n;
  return loadPackage(n);
 }
 const cached=cachedPackage(n);
 if(cached){QS=cached;pkgLoaded=true;pkgLoadedFor=n;pkgLoadError=false;paintStart()}
 pkgLoading=true;pkgLoadingFor=n;
 pkgLoadPromise=(async()=>{
  let lastStatus=0;
  for(let attempt=0;attempt<2;attempt++){
   try{
    const{ok,status,d}=await fetchPackageOnce(n);lastStatus=status;
    if(ok&&d&&Array.isArray(d.questions)&&d.questions.length===110){
     if(pkg===n){QS=d.questions;pkgLoaded=true;pkgLoadedFor=n;pkgLoadError=false}
     try{localStorage.setItem('skd45-qs-'+n,JSON.stringify(d.questions))}catch(e){}
     break;
    }
    if(status===403){
     if(pkg===n){QS=[];pkgLoaded=false;pkgLoadedFor=0;pkgLoadError=false}
     toast('Paket '+n+' terkunci di server. Bayar '+(n<=5?'Paket Dasar Rp29rb':'Paket Lengkap Rp49rb')+' untuk membuka.');
     break;
    }
    throw new Error('server '+status);
   }catch(e){
    if(attempt===0)await new Promise(r=>setTimeout(r,400));
    else if(pkg===n&&!cached){pkgLoaded=false;pkgLoadedFor=0;pkgLoadError=true;toast('Soal belum bisa dimuat. Periksa koneksi lalu klik Coba Muat Lagi.')}
   }
  }
  pkgLoading=false;pkgLoadingFor=0;pkgLoadPromise=null;
  try{REVIEW=JSON.parse(localStorage.getItem('skd45-review-'+n)||'null')}catch(e){REVIEW=null}
  if(pkg===n)paintStart();
  return pkgLoadedFor===n;
 })();
 return pkgLoadPromise;
}
const accessParam=new URLSearchParams(location.search).get('akses');
try{const accessToast=sessionStorage.getItem('skd45-access-toast');if(accessToast){sessionStorage.removeItem('skd45-access-toast');setTimeout(()=>toast(accessToast),350)}}catch(e){}
async function applyAccessParam(){
 if(!accessParam)return;
 if(!/^[a-f0-9]{24}$/i.test(accessParam)){history.replaceState(null,'',location.pathname+location.hash);return}
 const code=accessParam.toLowerCase();
 try{
  const{ok,d}=await apiFetch('/access?code='+encodeURIComponent(code));
  if(ok&&d.level){
   localStorage.setItem('skd45-access-code',code);
   localStorage.setItem('skd45-access',d.level);localStorage.setItem('skd45-access-expires',d.expires||'');
   if(sessionToken()){
    const claim=await apiFetch('/access/claim',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code})});
    if(claim.ok&&claim.d.user){localStorage.setItem('skd45-access',claim.d.user.level);localStorage.setItem('skd45-user',JSON.stringify(claim.d.user))}
   }
   try{sessionStorage.setItem('skd45-access-toast','Akses Program SKD '+(d.level==='lengkap'?'Lengkap':'Dasar')+' aktif sampai 21 Februari 2027'+(sessionToken()?' dan tertaut ke akunmu.':'. Daftar atau masuk agar akses tertaut ke akun dan bisa dipakai di perangkat lain.'))}catch(e){}
   location.replace(location.pathname+location.hash);
  }else{toast('Link akses tidak valid atau sudah berakhir. Hubungi bantuan Cendekia.art.');history.replaceState(null,'',location.pathname+location.hash)}
 }catch(e){toast('Gagal memeriksa link akses. Periksa koneksi lalu klik link itu lagi.')}
}
const accessExpires=localStorage.getItem('skd45-access-expires');
if(accessExpires&&Date.now()>new Date(accessExpires).getTime()){localStorage.setItem('skd45-access','gratis');localStorage.removeItem('skd45-access-expires')}
let accessLevel=localStorage.getItem('skd45-access')||'gratis';
let maxPkg=accessLevel==='lengkap'?10:accessLevel==='dasar'?5:1;
const lockedPkg=n=>n>maxPkg;
const lockPlan=n=>n<=5?'dasar':'lengkap';
let pkg=Math.max(1,Math.min(10,Math.round(+(localStorage.getItem('skd45-pkg')||1))||1)),started=false,advanceT=null,finishArm=false,lastScore=null,deadline=0,rankSent=false;
let cur=0,answers={},flags=new Set(),secs=100*60,finished=false;
function loadState(n){answers={};flags=new Set();secs=100*60;cur=0;finished=false;
 try{const saved=JSON.parse(localStorage.getItem('skd45-progress-'+n)||'null');
  if(saved&&typeof saved==='object'){
   for(const [k,v] of Object.entries(saved.answers||{})){const i=+k;if(Number.isInteger(i)&&i>=0&&i<110&&Number.isInteger(v)&&v>=0&&v<5)answers[i]=v}
   flags=new Set((saved.flags||[]).filter(i=>Number.isInteger(i)&&i>=0&&i<110));
   if(Number.isFinite(saved.secs))secs=Math.max(0,Math.min(6000,Math.round(saved.secs)));
   if(Number.isInteger(saved.cur))cur=Math.max(0,Math.min(109,saved.cur));
   finished=!!saved.finished;
  }}catch(e){}}
loadState(pkg);
function syncSecs(){if(started&&!finished&&deadline)secs=Math.max(0,Math.ceil((deadline-Date.now())/1000));return secs}
function save(){syncSecs();try{localStorage.setItem('skd45-progress-'+pkg,JSON.stringify({answers,flags:[...flags],secs,cur,finished}))}catch(e){}scheduleSync()}
function renderQ(){
 if(!QS.length)return;
 const q=QS[cur];const rv=REVIEW&&REVIEW[cur];
 $$('.tab').forEach(t=>t.classList.toggle('active',t.dataset.tab===q.sub));
 $('#q-pos').textContent='SOAL '+(cur+1)+' / 110';
 $('#q-cat').textContent=q.sub+' · '+q.topic;
 $('#q-text').textContent=q.q;
 const box=$('#options');box.innerHTML='';
 q.options.forEach((opt,i)=>{
  const b=document.createElement('button');b.className='opt';
  b.innerHTML='<span class="key">'+'ABCDE'[i]+'</span>'+opt;
  if(answers[cur]!==undefined){
   if(finished&&rv){if(i===rv.answer)b.classList.add('correct');else if(i===answers[cur])b.classList.add('wrong')}
   else if(i===answers[cur])b.classList.add('selected');
  }
  b.onclick=()=>{if(finished)return;answers[cur]=i;finishArm=false;save();renderQ();
   clearTimeout(advanceT);
   if(cur<109)advanceT=setTimeout(()=>{cur++;save();renderQ()},380);
   else toast('Soal terakhir. Klik Selesai untuk melihat skor.')};
  box.appendChild(b);
 });
 const ex=$('#explain');
 if(finished){const a=answers[cur];
  ex.innerHTML=rv?('<b>Pembahasan:</b> '+(a===undefined?'Soal ini belum dijawab. Jawaban terbaik '+'ABCDE'[rv.answer]+'. ':'')
   +(q.sub==='TKP'&&a!==undefined&&rv.scores?'Pilihanmu bernilai '+rv.scores[a]+' dari 5. ':'')+rv.explain)
   :'<b>Pembahasan</b> dibuka server setelah skor dihitung. Periksa koneksi, lalu klik Selesai lagi.';
  ex.classList.add('show')}
 else{ex.classList.remove('show');ex.innerHTML=''}
 const nb=$('#next-btn');if(nb)nb.textContent=finished?(cur>=109?'Soal Terakhir':'Berikutnya →'):(cur>=109?'Periksa & Kumpul →':(answers[cur]!==undefined?'Berikutnya →':'Lewati →'));
 const pb=$('#prev-btn');if(pb){pb.disabled=cur===0;pb.style.opacity=cur===0?'.35':'1'}
 const hint=$('#answer-hint');if(hint)hint.textContent=finished?'Mode review: klik nomor soal untuk membaca pembahasan.':'Klik jawaban, otomatis lanjut ke soal berikut.';
 const fb=$('#flag-btn');if(fb){const on=flags.has(cur);fb.textContent=on?'⚑ Ditandai ragu':'⚑ Tandai ragu';fb.setAttribute('aria-pressed',on)}
 ['TWK','TIU','TKP'].forEach(sub=>{const el=$('#tab-'+sub.toLowerCase());if(!el)return;
  const tot=QS.filter(q=>q.sub===sub).length;
  const done=QS.filter((q,i)=>q.sub===sub&&answers[i]!==undefined).length;
  el.textContent=done+'/'+tot+' terjawab'});
 renderNav();
}
function renderNav(){
 if(!QS.length)return;
 const g=$('#navgrid');g.innerHTML='';
 for(let n=0;n<110;n++){
  const b=document.createElement('button');b.className='sample';b.textContent=n+1;b.title='Soal '+(n+1);
  if(answers[n]!==undefined)b.classList.add('done');
  else if(flags.has(n))b.classList.add('ragu');
  if(n===cur)b.classList.add('now');
  b.setAttribute('aria-label','Soal '+(n+1)+(answers[n]!==undefined?', terjawab':flags.has(n)?', ragu':', belum dijawab'));if(n===cur)b.setAttribute('aria-current','true');b.onclick=()=>{clearTimeout(advanceT);cur=n;save();renderQ()};
  g.appendChild(b);
 }
 const answered=Object.keys(answers).length;
 const ragu=[...flags].filter(i=>answers[i]===undefined).length;
 $('#lg-done').textContent='Terjawab '+answered;
 $('#lg-ragu').textContent='Ragu '+ragu;
 $('#lg-left').textContent='Belum '+(110-answered-ragu);
 const pct=Math.round(answered/110*100);
 $('#prog-bar').style.width=pct+'%';$('#prog-pct').textContent=answered+' dari 110 terjawab';const pw=$('#prog-wrap');if(pw)pw.setAttribute('aria-valuenow',answered);
}
$('#prev-btn').onclick=()=>{clearTimeout(advanceT);if(cur>0)cur--;save();renderQ()};
$('#next-btn').onclick=()=>{clearTimeout(advanceT);if(cur<109){cur++;save();renderQ()}else if(!finished)$('#finish-btn').click()};
$('#flag-btn').onclick=()=>{if(finished){toast('Mode pembahasan. Tanda ragu sudah dikunci.');return}flags.has(cur)?flags.delete(cur):flags.add(cur);save();renderNav();
 toast(flags.has(cur)?'Soal ditandai ragu. Kembali lagi di menit 85 sampai 100.':'Tanda ragu dilepas.')};
$$('.tab').forEach(t=>t.onclick=()=>{clearTimeout(advanceT);let i=QS.findIndex((q,n)=>q.sub===t.dataset.tab&&answers[n]===undefined);if(i<0)i=QS.findIndex(q=>q.sub===t.dataset.tab);if(i>=0){cur=i;save();renderQ()}});
document.addEventListener('keydown',e=>{
 if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
 if(document.querySelector('.modal-bg.show'))return;
 const k=e.key.toUpperCase();
 if(!started)return;
 const keyIdx='ABCDE'.includes(k)&&k.length===1?'ABCDE'.indexOf(k):('12345'.includes(k)?+k-1:-1);
 if(keyIdx>=0&&!finished){answers[cur]=keyIdx;finishArm=false;save();renderQ();
  clearTimeout(advanceT);if(cur<109)advanceT=setTimeout(()=>{cur++;save();renderQ()},380)}
 if(e.key==='ArrowRight')$('#next-btn').click();
 if(e.key==='ArrowLeft')$('#prev-btn').click();
});
let lastShownSecs=-1,lastSavedSecs=-1;
setInterval(()=>{if(!started||finished)return;syncSecs();
 if(secs!==lastShownSecs){lastShownSecs=secs;
  $('#timer').textContent=String(Math.floor(secs/60)).padStart(2,'0')+':'+String(secs%60).padStart(2,'0');}
 if(secs%10===0&&secs!==lastSavedSecs){lastSavedSecs=secs;save()}
 if(secs===0)finish(true);
},250);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&started&&!finished){syncSecs();$('#timer').textContent=fmtTime(secs);if(secs===0)finish(true)}});
$('#timer').textContent=String(Math.floor(secs/60)).padStart(2,'0')+':'+String(secs%60).padStart(2,'0');
/* pemilih paket */
const pkgSel=$('#pkg-select');
if(pkgSel){[...pkgSel.options].forEach(o=>{const n=+o.value;o.textContent='Paket '+String(n).padStart(2,'0')+' · 110 soal'+(lockedPkg(n)?' · 🔒 '+(n<=5?'Dasar Rp29rb':'Lengkap Rp49rb'):' · terbuka')});
 pkgSel.value=String(pkg);
 pkgSel.onchange=async()=>{save();pkg=+pkgSel.value;localStorage.setItem('skd45-pkg',pkg);
  QS=[];REVIEW=null;pkgLoaded=false;pkgLoadedFor=0;pkgLoadError=false;loadState(pkg);deadline=0;rankSent=false;
  $('#console-title').textContent='CAT SKD · PAKET '+String(pkg).padStart(2,'0');
  $('#timer').textContent=String(Math.floor(secs/60)).padStart(2,'0')+':'+String(secs%60).padStart(2,'0');
  started=false;finishArm=false;showStart();
  if(!lockedPkg(pkg))await loadPackage(pkg);
  showStart();renderQ();
  toast(lockedPkg(pkg)?'Paket '+pkg+' terkunci. Bayar '+(pkg<=5?'Paket Dasar Rp29rb':'Paket Lengkap Rp49rb')+' untuk membuka.':'Paket '+pkg+' dipilih. Klik Mulai saat siap.');};
document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
window.addEventListener('pagehide',save);
 $('#console-title').textContent='CAT SKD · PAKET '+String(pkg).padStart(2,'0');
}
function storedResult(n){try{return JSON.parse(localStorage.getItem('skd45-result-'+n)||'null')}catch(e){return null}}
function scoreAll(){const r=storedResult(pkg);return r?{twk:r.twk,tiu:r.tiu,tkp:r.tkp,total:r.total}:{twk:0,tiu:0,tkp:0,total:0}}
let submitting=false;
async function finish(auto){
 if(submitting)return;
 if(finished&&REVIEW&&storedResult(pkg)){showResult(auto);return}
 finished=true;deadline=0;rankSent=false;const rb2=$('#rank-btn');if(rb2)rb2.disabled=false;const rs2=$('#rank-save');if(rs2)rs2.style.display='';save();renderQ();
 submitting=true;toast('Mengirim jawaban ke server untuk dinilai...');
 try{
  const{ok,d}=await apiFetch('/questions/submit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({package:pkg,answers})});
  if(!ok||!d||!d.score)throw new Error((d&&d.error)||'server');
  REVIEW=d.review;
  try{localStorage.setItem('skd45-review-'+pkg,JSON.stringify(REVIEW));
   localStorage.setItem('skd45-result-'+pkg,JSON.stringify({...d.score,topics:d.topics,answered:d.answered,at:new Date().toISOString()}))}catch(e){}
  scheduleSync();
  submitting=false;renderQ();showResult(auto);if(window.cendekiaNotifyDone)window.cendekiaNotifyDone(pkg,scoreAll());
 }catch(e){
  submitting=false;
  toast('Skor belum bisa dihitung server. Jawabanmu tersimpan, periksa koneksi lalu klik Selesai lagi.');
 }
}
function showResult(auto){
 const s=scoreAll();const answered=Object.keys(answers).length;
 const pass=s.twk>=65&&s.tiu>=80&&s.tkp>=166;
 $('#modal-kicker').textContent='HASIL PAKET '+String(pkg).padStart(2,'0')+(auto?' · WAKTU HABIS':'');
 $('#modal-score').innerHTML=s.total+'<small> / 550</small>';
 $('#modal-note').textContent=(pass?'Semua subtes melewati ambang resmi. ':'Ada subtes di bawah ambang resmi. ')
  +answered+' dari 110 soal terjawab. Pembahasan tiap soal kini terbuka di konsol, klik nomor soal untuk review.';
 const rows=[['TWK',s.twk,150,65],['TIU',s.tiu,175,80],['TKP',s.tkp,225,166]];
 $('#modal-rows').innerHTML=rows.map(r=>
  '<div class="bar-row"><div class="lab">'+r[0]+' <span>'+r[1]+' / '+r[2]+' · ambang '+r[3]+(r[1]>=r[3]?' · lulus':' · belum')+'</span></div>'+
  '<div class="bar"><i style="width:'+(r[1]/r[2]*100)+'%;background:'+(r[1]>=r[3]?'var(--green)':'var(--red)')+'"></i>'+
  '<span class="thresh" data-l="'+r[3]+'" style="left:'+(r[3]/r[2]*100)+'%"></span></div></div>').join('');
 $('#modal-bg').classList.add('show');
 updateAnalysis(s);
 lastScore=s;
 const rs=$('#rank-save');if(rs)rs.style.display=answered>=30?'block':'none';
}
$('#finish-btn').onclick=()=>{const left=110-Object.keys(answers).length;
 if(left>0&&!finishArm){finishArm=true;toast('Masih '+left+' soal belum dijawab. Klik Selesai sekali lagi untuk tetap mengumpulkan.');return}
 finish(false)};
$('#rank-btn').onclick=async()=>{if(rankSent)return;rankSent=true;$('#rank-btn').disabled=true;const name=($('#player-name')?.value||'').trim();
 if(!name){toast('Isi nama dulu, atau langsung lihat pembahasan.');return}
 if(!lastScore)return;
 try{const r=await fetch(API+'/leaderboard',{method:'POST',headers:{'Content-Type':'application/json'},
  body:JSON.stringify({name,score:lastScore.total,package:pkg,twk:lastScore.twk,tiu:lastScore.tiu,tkp:lastScore.tkp})});
  const jj=await r.json();if(jj.ok){toast(jj.rank?'Skor masuk ranking. Peringkat '+jj.rank+'.':'Skor masuk ranking.');const rb=$('#rank-big');if(rb)rb.textContent='#'+jj.rank;$('#rank-save').style.display='none';loadRanking()}
  else{rankSent=false;$('#rank-btn').disabled=false;toast(jj.error||'Gagal menyimpan skor.')}
 }catch(e){rankSent=false;$('#rank-btn').disabled=false;toast('Koneksi gagal. Coba lagi sebentar.')}};
$('#modal-close').onclick=()=>$('#modal-bg').classList.remove('show');
$('#modal-bg').onclick=e=>{if(e.target.id==='modal-bg')e.target.classList.remove('show')};
const resetBtn=$('#reset-btn');
let resetArm=false;
if(resetBtn)resetBtn.onclick=()=>{if(!resetArm&&Object.keys(answers).length){resetArm=true;toast('Jawaban paket ini akan dihapus. Klik Ulang sekali lagi untuk memastikan.');return}
 resetArm=false;answers={};flags=new Set();secs=100*60;cur=0;finished=false;started=false;deadline=0;rankSent=false;finishArm=false;REVIEW=null;try{localStorage.removeItem('skd45-review-'+pkg);localStorage.removeItem('skd45-result-'+pkg)}catch(e){}save();showStart();renderQ();
 toast('Paket diulang dari awal.')};
function fmtTime(s){return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
function showStart(){const sp=$('#start-panel'),ex=$('#exam-ui');if(!sp||!ex)return;
 document.body.classList.remove('exam-on');
 sp.style.display='block';ex.style.display='none';
 const rb2=$('#reset-btn');if(rb2)rb2.style.display=Object.keys(answers).length?'block':'none';
 const answered=Object.keys(answers).length;
 $('#timer').textContent=fmtTime(secs);
 if(!lockedPkg(pkg)&&!pkgLoaded){
  if(pkgLoadError&&!pkgLoading){$('#start-title').textContent='Soal belum termuat';
   $('#start-desc').textContent='Koneksi ke server soal terputus atau terlalu lama. Jawaban dan progresmu aman. Klik tombol di bawah untuk mencoba lagi.';
   $('#start-btn').textContent='Coba Muat Lagi →';return}
  $('#start-title').textContent='Memuat soal dari server...';
  $('#start-desc').textContent='Soal paket ini diambil dari server Cendekia.art. Bila lebih dari 10 detik, tombol coba lagi akan muncul.';
  $('#start-btn').textContent='Memuat...';return}
 if(lockedPkg(pkg)){$('#start-title').textContent='Paket '+String(pkg).padStart(2,'0')+' terkunci';
  $('#start-desc').textContent='Paket 01 gratis untuk semua. Paket ini terbuka setelah bayar '+(pkg<=5?'Program SKD Dasar Rp29.000':'Program SKD Lengkap Rp49.000')+' memakai QRIS, kirim konfirmasi, lalu klik link akses yang dikirim ke kontakmu.';
  $('#start-btn').textContent='Bayar '+(pkg<=5?'Paket Dasar':'Paket Lengkap')+' →';return}
 if(finished&&answered>0){$('#start-title').textContent='Paket '+pkg+' sudah selesai';
  $('#start-desc').textContent='Skor dan pembahasan tiap soal sudah terbuka. Klik untuk membaca pembahasan, atau ulang paket dari awal.';
  $('#start-btn').textContent='Lihat Pembahasan →';}
 else if(answered>0){$('#start-title').textContent='Lanjut paket '+pkg+'?';
  $('#start-desc').textContent='Sudah '+answered+' dari 110 soal terjawab. Sisa waktu '+fmtTime(secs)+'. Jawabanmu tersimpan, tinggal lanjutkan.';
  $('#start-btn').textContent='Lanjutkan →';}
 else{$('#start-title').textContent='Siap mulai?';
  $('#start-desc').textContent='Satu paket penuh seperti ujian asli. Tidak perlu daftar, tidak perlu isi nama. Timer baru berjalan setelah kamu klik mulai.';
  $('#start-btn').textContent='Mulai Sekarang →';}}
async function startExam(){if(lockedPkg(pkg)){location.href='/bayar?paket='+lockPlan(pkg);return}if(!pkgLoaded){showStart();await loadPackage(pkg);showStart();if(!pkgLoaded)return}started=true;if(!finished)deadline=Date.now()+secs*1000;document.body.classList.add('exam-on');$('#start-panel').style.display='none';$('#exam-ui').style.display='block';
 renderQ();$('#simulasi').scrollIntoView({behavior:'auto',block:'start'});
 toast(finished?'Mode pembahasan. Klik nomor soal untuk review.':'Timer berjalan. Klik jawaban, otomatis lanjut.')}
$('#start-btn').onclick=startExam;
function startFree(){if(lockedPkg(pkg)){const sel=$('#pkg-select');if(sel){sel.value='1';sel.dispatchEvent(new Event('change'))}toast('Paket 01 gratis dimulai. Paket terkunci bisa dibuka dari bagian Paket.')}startExam()}
$('#hero-start').onclick=startFree;
$('#nav-start').onclick=startFree;
$('#nav-toggle').onclick=()=>{const w=$('#nav-wrap'),open=w.style.display==='none';
 w.style.display=open?'block':'none';
 $('#nav-toggle').textContent=open?'Sembunyikan nomor soal ▴':'Lihat semua nomor soal ▾';$('#nav-toggle').setAttribute('aria-expanded',open)};
showStart();
/* analisis dari hasil nyata + contoh awal berlabel jelas */
const EXAMPLE_TREND=[311,328,342,359,371,388,394,408];
function finishedPkgs(){
 const out=[];
 for(let n=1;n<=10;n++){
  try{
   const st=JSON.parse(localStorage.getItem('skd45-progress-'+n)||'null');
   const r=storedResult(n);
   if(!st||!st.finished||!r)continue;
   out.push({pkg:n,answers:st.answers,topics:r.topics||[],twk:r.twk,tiu:r.tiu,tkp:r.tkp,total:r.total});
  }catch(e){}
 }
 return out;
}
let realPkgs=finishedPkgs();
let trend=realPkgs.length?realPkgs.map(x=>x.total).slice(-8):EXAMPLE_TREND.slice();
function paintAnalysis(s){
 const el=$('#last-score');if(el)el.innerHTML=s.total+'<small> / 550</small>';
 const setBar=(id,v,max)=>{const e=$(id);if(e)e.style.width=(v/max*100)+'%'};
 setBar('#bar-twk',s.twk,150);setBar('#bar-tiu',s.tiu,175);setBar('#bar-tkp',s.tkp,225);
 const setLab=(id,t)=>{const e=$(id);if(e)e.textContent=t};
 setLab('#lab-twk',s.twk+' / 150');setLab('#lab-tiu',s.tiu+' / 175');setLab('#lab-tkp',s.tkp+' / 225');
 const calcNow=$('#calc-now');if(calcNow){calcNow.value=Math.max(280,Math.min(500,s.total));try{calc()}catch(e){}}
}
function updateAnalysis(s){
 realPkgs=finishedPkgs();
 trend=realPkgs.length?realPkgs.map(x=>x.total).slice(-8):[s.total];
 try{localStorage.setItem('skd45-trend-v2',JSON.stringify(trend))}catch(e){}
 drawTrend();paintAnalysis(s);
 const note=$('#last-score-note');if(note)note.textContent='Skor simulasi terakhirmu';
 const gain=$('#gain-big');
 if(gain)gain.textContent=trend.length>1?((trend[trend.length-1]-trend[trend.length-2]>=0?'+':'')+(trend[trend.length-1]-trend[trend.length-2])):'-';
 const pill=$('#trend-pill');
 if(pill)pill.textContent=trend.length>1?('SKOR ASLI · '+(trend[trend.length-1]-trend[0]>=0?'+':'')+(trend[trend.length-1]-trend[0])+' DARI SIMULASI PERTAMA'):'SKOR ASLI · 1 SIMULASI';
 const tn=$('#trend-note');if(tn)tn.textContent='Grafik memakai skor paket selesai di akun/perangkat ini. Arahkan kursor ke titik grafik.';
 const cn=$('#analisis-contoh-note');if(cn)cn.textContent='Bar memakai skor simulasi terakhirmu. Garis hitam adalah ambang resmi.';
 renderTopics(document.querySelector('#topic-chips .chip.active')?.dataset.f||'ALL');
 paintFokusBesok();
}
function drawTrend(hover=-1){
 const cv=$('#trend');if(!cv)return;const ctx=cv.getContext('2d');
 const W=cv.width,H=cv.height,pad={l:44,r:16,t:18,b:30};
 ctx.clearRect(0,0,W,H);const min=260,max=560;
 const X=i=>trend.length===1?(pad.l+(W-pad.l-pad.r)/2):pad.l+i*(W-pad.l-pad.r)/Math.max(1,trend.length-1);
 const Y=v=>H-pad.b-(v-min)/(max-min)*(H-pad.t-pad.b);
 ctx.font='11px IBM Plex Mono';ctx.fillStyle='#6d6350';
 [300,400,500].forEach(v=>{ctx.strokeStyle='#ddd6c4';ctx.beginPath();ctx.moveTo(pad.l,Y(v));ctx.lineTo(W-pad.r,Y(v));ctx.stroke();ctx.fillText(v,10,Y(v)+4)});
 ctx.strokeStyle='#a61c14';ctx.setLineDash([5,5]);ctx.beginPath();ctx.moveTo(pad.l,Y(311));ctx.lineTo(W-pad.r,Y(311));ctx.stroke();ctx.setLineDash([]);
 ctx.fillStyle='#a61c14';ctx.fillText('ambang total 311',W-128,Y(311)-7);
 if(trend.length>1){
  const grad=ctx.createLinearGradient(0,pad.t,0,H-pad.b);
  grad.addColorStop(0,'rgba(166,28,20,.18)');grad.addColorStop(1,'rgba(166,28,20,0)');
  ctx.beginPath();trend.forEach((v,i)=>i?ctx.lineTo(X(i),Y(v)):ctx.moveTo(X(i),Y(v)));
  ctx.lineTo(X(trend.length-1),H-pad.b);ctx.lineTo(X(0),H-pad.b);ctx.closePath();ctx.fillStyle=grad;ctx.fill();
  ctx.beginPath();trend.forEach((v,i)=>i?ctx.lineTo(X(i),Y(v)):ctx.moveTo(X(i),Y(v)));
  ctx.strokeStyle='#17130c';ctx.lineWidth=3;ctx.lineJoin='round';ctx.stroke();
 }
 trend.forEach((v,i)=>{ctx.beginPath();ctx.arc(X(i),Y(v),i===hover?7:4.5,0,7);
  ctx.fillStyle=i===hover?'#a61c14':'#fff';ctx.fill();ctx.strokeStyle='#17130c';ctx.lineWidth=2.5;ctx.stroke();
  ctx.fillStyle='#6d6350';ctx.fillText('S'+(i+1),X(i)-7,H-10);
  if(i===hover||i===trend.length-1){ctx.fillStyle='#17130c';ctx.font='bold 13px IBM Plex Mono';ctx.fillText(v,X(i)-11,Y(v)-14);ctx.font='11px IBM Plex Mono'}});
}
drawTrend();
$('#trend')?.addEventListener('mousemove',e=>{const r=e.target.getBoundingClientRect();
 const x=(e.clientX-r.left)/r.width*760;let best=0,bd=1e9;
 trend.forEach((v,i)=>{const px=trend.length===1?380:44+i*(760-60)/Math.max(1,trend.length-1);const d=Math.abs(px-x);if(d<bd){bd=d;best=i}});
 drawTrend(best)});
$('#trend')?.addEventListener('mouseleave',()=>drawTrend());
/* topik: contoh sebelum ada paket selesai, sesudah itu dari jawaban asli */
const TOPIC_GROUPS=[
 ['TWK','Pancasila dan UUD 1945',82,'#17130c',t=>t==='Pancasila'||t==='UUD 1945'],
 ['TWK','NKRI dan Bela Negara',74,'#17130c',t=>t==='NKRI'||t==='Bela Negara'],
 ['TWK','Bhinneka, Sejarah, Bahasa',68,'#17130c',t=>['Bhinneka Tunggal Ika','Sejarah','Bahasa Indonesia'].includes(t)],
 ['TIU','Verbal: Analogi dan Sinonim',77,'#a61c14',t=>t.startsWith('Verbal')],
 ['TIU','Numerik: Deret dan Perbandingan',48,'#a61c14',t=>t==='Numerik'],
 ['TIU','Logika dan Figural',63,'#a61c14',t=>t.startsWith('Logika')||t.startsWith('Figural')],
 ['TKP','Pelayanan Publik',88,'#1e6b45',t=>t==='Pelayanan Publik'],
 ['TKP','Profesionalisme dan Jejaring',81,'#1e6b45',t=>t==='Profesionalisme'||t==='Jejaring Kerja'],
 ['TKP','Sosial, TIK, Anti Radikalisme',79,'#1e6b45',t=>['Sosial Budaya','TIK','Anti Radikalisme'].includes(t)]];
function topicStats(){
 if(!realPkgs.length)return TOPIC_GROUPS.map(g=>[g[0],g[1],g[2],g[3]]);
 return TOPIC_GROUPS.map(g=>{
  let got=0,max=0;
  realPkgs.forEach(pk=>(pk.topics||[]).forEach(t=>{
   if(t.sub!==g[0]||!g[4](t.topic))return;
   got+=t.got||0;max+=t.max||0;
  }));
  return[g[0],g[1],max?Math.round(got/max*100):0,g[3]];
 });
}
function renderTopics(f='ALL'){
 const rows=topicStats();
 $('#topics').innerHTML=rows.filter(t=>f==='ALL'||t[0]===f).map(t=>
 '<div class="topic"><div class="lab"><span>'+t[0]+' · '+t[1]+'</span><b style="color:'+t[3]+'">'+t[2]+'%</b></div>'+
 '<div class="mini-bar"><i style="width:'+t[2]+'%;background:'+t[3]+'"></i></div></div>').join('');
 const note=$('#topics-note');
 if(note)note.textContent=realPkgs.length
  ?'Dihitung dari '+realPkgs.length+' paket selesai di akun/perangkat ini. Persen terendah adalah prioritas latihan berikutnya.'
  :'Contoh awal. Selesaikan paket, penguasaan tiap topik dihitung dari jawabanmu.';
}
function paintFokusBesok(){
 const title=$('#fokus-besok-title'),note=$('#fokus-besok-note');
 if(!title||!note||!realPkgs.length)return;
 const weak=topicStats().slice().sort((a,b)=>a[2]-b[2])[0];
 title.textContent='⚠ Fokus besok: '+weak[0]+' '+weak[1];
 note.textContent='Penguasaan topik ini '+weak[2]+'% dari paket selesai. Latihan fokus 10 soal subtes '+weak[0]+' menutup celah terbesar.';
}
renderTopics();
$$('#topic-chips .chip').forEach(c=>c.onclick=()=>{$$('#topic-chips .chip').forEach(x=>x.classList.remove('active'));c.classList.add('active');renderTopics(c.dataset.f)});
if(realPkgs.length){
 const latest=realPkgs[realPkgs.length-1];
 paintAnalysis(latest);
 const note=$('#last-score-note');if(note)note.textContent='Skor paket selesai terakhirmu';
 const gain=$('#gain-big');
 if(gain&&trend.length>1){const d=trend[trend.length-1]-trend[trend.length-2];gain.textContent=(d>=0?'+':'')+d}
 const pill=$('#trend-pill');
 if(pill)pill.textContent=trend.length>1?('SKOR ASLI · '+(trend[trend.length-1]-trend[0]>=0?'+':'')+(trend[trend.length-1]-trend[0])+' DARI SIMULASI PERTAMA'):'SKOR ASLI · 1 SIMULASI';
 const tn=$('#trend-note');if(tn)tn.textContent='Grafik memakai skor paket selesai di akun/perangkat ini. Arahkan kursor ke titik grafik.';
 const cn=$('#analisis-contoh-note');if(cn)cn.textContent='Bar memakai skor paket selesai terakhirmu. Garis hitam adalah ambang resmi.';
 paintFokusBesok();
}
/* kalkulator */
let modeMul=1;
function calc(){const t=+$('#calc-target').value,n=+$('#calc-now').value,h=+$('#calc-hours').value;
 $('#calc-target-v').textContent=t;$('#calc-now-v').textContent=n;$('#calc-hours-v').textContent=h+' jam';
 const gap=Math.max(0,t-n),days=gap===0?0:Math.ceil(gap/(2.1*h*modeMul));
 $('#calc-days').textContent=gap===0?'Target tercapai':'±'+days+' hari';
 $('#calc-note').textContent=gap===0?'Skor terakhirmu sudah di atas target. Jaga ritme dengan 2 simulasi per minggu sampai hari H.'
  :gap+' poin lagi menuju '+t+'. Dengan '+h+' jam per hari dan simulasi rutin, target tercapai dalam ±'+days+' hari.'}
['calc-target','calc-now','calc-hours'].forEach(id=>$('#'+id)?.addEventListener('input',calc));
$$('#mode-chips .chip').forEach(c=>c.onclick=()=>{$$('#mode-chips .chip').forEach(x=>x.classList.remove('active'));c.classList.add('active');modeMul=+c.dataset.m;calc()});
calc();
/* rencana */
const plan=$('#plan-grid');
const planState=(()=>{try{return JSON.parse(localStorage.getItem('skd45-plan')||'{}')}catch(e){return{}}})();
const planDone=new Set(planState.doneDays||[]);
const planTotal=Math.max(1,Math.min(45,sisaHariSKD()));
let selDay=Math.max(1,Math.min(planTotal,planState.selDay||1));
function savePlan(){try{localStorage.setItem('skd45-plan',JSON.stringify({selDay,doneDays:[...planDone],tasks:taskDone,tasksByDay}))}catch(e){}scheduleSync()}
function missionFor(d){return ['TWK Pancasila','TIU Numerik','TKP Pelayanan','TIU Verbal','TWK Pilar Negara','TKP Profesionalisme','Simulasi CAT Penuh'][(d-1)%7]}
for(let d=1;d<=planTotal;d++){const b=document.createElement('button');b.className='day';b.textContent=d;b.dataset.day=d;
 if(planDone.has(d))b.classList.add('done');if(d===selDay)b.classList.add('today','sel');if(d%7===0)b.classList.add('cat');
 b.setAttribute('aria-label','Hari '+d+', '+missionFor(d)+(planDone.has(d)?', selesai':''));
 b.onclick=()=>{selDay=d;$$('.day').forEach(x=>x.classList.toggle('sel',+x.dataset.day===d));
  $('#mission-title').textContent='Misi Hari '+d+' · '+missionFor(d);
  taskDone=tasksForDay(d);renderTasks();
  savePlan();
  toast('Hari '+d+': '+missionFor(d)+(d%7===0?' · simulasi 110 soal 100 menit':' · materi, drill, dan review'))};
 plan.appendChild(b)}
$('#mission-title').textContent='Misi Hari '+selDay+' · '+missionFor(selDay);
const TASKS=[['Drill deret 20 soal','Target 16 benar, maksimal 18 menit',20],
 ['Review pembahasan simulasi terakhir','Catat 5 pola soal yang paling sering salah',20],
 ['Materi perbandingan dan persen','Baca ringkasan, lalu 10 soal latihan',20],
 ['Speed drill TIU 60 detik','Kejar skor di atas 80',20],
 ['Review antrean spaced repetition','12 kartu soal lama yang jatuh tempo hari ini',20]];
const tasksByDay=(planState.tasksByDay&&typeof planState.tasksByDay==='object')?planState.tasksByDay:{};
if(!tasksByDay[selDay]&&Array.isArray(planState.tasks))tasksByDay[selDay]=planState.tasks.slice(0,5);
function tasksForDay(d){
 const t=Array.isArray(tasksByDay[d])?tasksByDay[d].slice(0,5):[false,false,false,false,false];
 while(t.length<5)t.push(false);
 tasksByDay[d]=t;return t;
}
let taskDone=tasksForDay(selDay);
let missionDone=taskDone.filter(Boolean).length;
function paintMission(){$('#mission-bar').style.width=(missionDone/5*100)+'%';$('#mission-pill').textContent=missionDone+' dari 5 tugas tuntas'}
function renderTasks(){missionDone=taskDone.filter(Boolean).length;$('#tasks').innerHTML='';
 TASKS.forEach((t,i)=>{const d=document.createElement('div');d.className='task'+(taskDone[i]?' done':'');
  d.setAttribute('role','checkbox');d.setAttribute('aria-checked',!!taskDone[i]);d.tabIndex=0;
  d.innerHTML='<span class="box">'+(taskDone[i]?'✓':'')+'</span><div><div class="t">'+t[0]+'</div><div class="d">'+t[1]+'</div></div>';
  const toggle=()=>{taskDone[i]=!taskDone[i];d.classList.toggle('done',taskDone[i]);d.setAttribute('aria-checked',taskDone[i]);
   d.querySelector('.box').textContent=taskDone[i]?'✓':'';
   missionDone=taskDone.filter(Boolean).length;paintMission();tasksByDay[selDay]=taskDone;savePlan();
   if(missionDone>=5){planDone.add(selDay);$$('.day').forEach(x=>{if(+x.dataset.day===selDay)x.classList.add('done')});savePlan();toast('Misi hari '+selDay+' tuntas dan tersimpan.')}};
  d.onclick=toggle;d.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle()}};
  $('#tasks').appendChild(d)});paintMission()}
renderTasks();
/* drill */
let drillOn=false,drillScore=0,drillStreak=0,drillTime=60,drillInt=null,drillAns=0;
function drillQ(){const a=6+Math.floor(Math.random()*40),b=3+Math.floor(Math.random()*30);
 const ops=[['+',a+b,a],['−',a-b,a],['×',Math.floor(a/3)*b,Math.floor(a/3)]];
 const op=ops[Math.floor(Math.random()*3)];drillAns=op[1];
 $('#drill-q').textContent=op[2]+' '+op[0]+' '+b+' = ?';
 const opts=new Set([drillAns]);
 while(opts.size<4)opts.add(drillAns+[-12,-7,-3,3,6,11][Math.floor(Math.random()*6)]);
 $('#drill-opts').innerHTML=[...opts].sort(()=>Math.random()-.5).map(v=>'<button data-v="'+v+'">'+v+'</button>').join('');
 $$('#drill-opts button').forEach(btn=>btn.onclick=()=>{if(!drillOn)return;
  if(+btn.dataset.v===drillAns){drillScore+=10;drillStreak++;if(drillStreak%5===0){drillScore+=25;toast('Streak '+drillStreak+'! Bonus +25 poin.')}}
  else{drillScore=Math.max(0,drillScore-5);drillStreak=0}
  $('#drill-meta').textContent='Skor '+drillScore+' · streak '+drillStreak;drillQ()})}
$('#drill-start').onclick=()=>{if(drillOn)return;drillOn=true;drillScore=0;drillStreak=0;drillTime=60;
 $('#drill-meta').textContent='Skor 0 · streak 0';$('#drill-start').textContent='Drill Berjalan…';drillQ();
 drillInt=setInterval(()=>{drillTime--;$('#drill-timer').textContent=drillTime+'s';
  if(drillTime<=0){clearInterval(drillInt);drillOn=false;$('#drill-q').textContent='Skor '+drillScore;
   $('#drill-opts').innerHTML='';$('#drill-start').textContent='Mulai Drill Lagi';$('#drill-timer').textContent='60s';recordRoadmapActivity('drill',{score:drillScore})}},1000)};
/* ranking nyata dari backend */
async function loadRanking(){
 const box=$('#ranking');if(!box)return;
 try{const r=await fetch(API+'/leaderboard');const j=await r.json();const rows=j.rows||[];
  if(!rows.length){box.innerHTML='<p class="sub">Belum ada skor masuk. Selesaikan satu paket penuh, isi nama, dan jadi peringkat pertama.</p>';return}
  box.innerHTML=rows.slice(0,10).map((x,i)=>
   '<div class="rank-row"><span class="rank-no">'+(i+1)+'</span><span class="rank-name">'+x.name.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))+'</span>'+
   '<span class="sub">Paket '+x.package+'</span><b>'+x.score+'</b></div>').join('');
 }catch(e){box.innerHTML='<p class="sub">Ranking sedang tidak terhubung. Coba muat ulang halaman.</p>'}
}
loadRanking();
$('#rank-sim')?.addEventListener('click',loadRanking);
$$('[data-close]').forEach(b=>b.onclick=()=>document.getElementById(b.dataset.close)?.classList.remove('show'));
/* faq + reveal */
$$('.faq button').forEach(b=>b.onclick=()=>b.parentElement.classList.toggle('open'));
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.08,rootMargin:'0px 0px -6% 0px'});
$$('.reveal').forEach(el=>io.observe(el));
const tickEl=document.querySelector('.ticker-track');
if(tickEl)new IntersectionObserver(es=>es.forEach(e=>tickEl.classList.toggle('paused',!e.isIntersecting))).observe(tickEl);

/* v5: soal harian, kilat 10, fokus, huruf besar, bagikan, sticky CTA */
(function(){
 const day=Math.floor(Date.now()/864e5);
 let pool=[],qi=0,score=0,done=0,quick=false;
 async function loadPool(){
  try{const{ok,d}=await apiFetch('/questions/pool?sub=ALL&seed=harian-'+day);
   if(ok&&d&&d.questions&&d.questions.length){pool=d.questions;qi=day%pool.length;renderDaily();return}
  }catch(e){}
  const qEl=$('#daily-q');if(qEl)qEl.textContent='Soal harian belum bisa dimuat dari server. Periksa koneksi lalu muat ulang halaman.';
 }
 function renderDaily(){
  const q=pool[qi]; if(!q)return;
  $('#daily-topic').textContent=q.sub+' · '+q.topic;
  $('#daily-q').textContent=q.q; $('#daily-explain').textContent='';
  const box=$('#daily-opts');box.innerHTML='';
  q.options.forEach((o,i)=>{const b=document.createElement('button');b.textContent='ABCDE'[i]+'. '+o;
   b.onclick=()=>{[...box.children].forEach((c,j)=>{c.disabled=true;if(j===q.answer)c.classList.add('good')});
    if(i!==q.answer)b.classList.add('bad'); else score++;
        done++; $('#daily-explain').innerHTML='<b>Pembahasan:</b> '+q.explain+((!quick||done<10)?' <button id="daily-next" style="margin-left:8px;padding:8px 14px;font-weight:800">'+(quick?'Soal Berikutnya':'Soal Lain')+'</button>':' <button id="daily-full" style="margin-left:8px;padding:8px 14px;font-weight:800">Simulasi Penuh 110 Soal</button>');
    if(quick)$('#quick-status').textContent='Kilat: '+done+'/10 · benar '+score;
    if(quick&&done>=10){$('#quick-status').textContent='Selesai. Benar '+score+'/10. Lanjut simulasi penuh untuk skor CAT asli.';recordRoadmapActivity('kilat',{right:score})}
    const n=$('#daily-next'); if(n)n.onclick=()=>{qi=(qi+7)%pool.length;renderDaily()};
    const f=$('#daily-full'); if(f)f.onclick=()=>{document.getElementById('simulasi').scrollIntoView({behavior:'smooth'});setTimeout(()=>$('#start-btn')?.focus(),650)};
   };box.appendChild(b)});
 }
 loadPool();
 $('#quick10').onclick=async()=>{quick=true;done=0;score=0;if(!pool.length)await loadPool();qi=pool.length?(day*3)%pool.length:0;renderDaily();
  $('#quick-status').textContent='Kilat dimulai: 10 soal, pembahasan langsung.';
  document.getElementById('kilat').scrollIntoView({behavior:'smooth'})};
 $('#focus-exit')?.addEventListener('click',()=>{document.body.classList.remove('focus');$('#focus-btn')?.classList.remove('on');toast('Mode fokus mati.')});
 $('#focus-btn').onclick=e=>{document.body.classList.toggle('focus');e.target.classList.toggle('on');
  toast(document.body.classList.contains('focus')?'Mode fokus aktif. Hanya simulasi yang tampil.':'Mode fokus mati.');
  document.getElementById('simulasi').scrollIntoView({behavior:'smooth'})};
 $('#bigq-btn').onclick=e=>{document.body.classList.toggle('bigq');e.target.classList.toggle('on');toast('Ukuran huruf soal diubah.')};
 $('#share-btn').onclick=async()=>{const data={title:'Cendekia.art',text:'Simulasi CAT SKD CPNS 2026/2027 110 soal, timer 100 menit, skor dan pembahasan. Gratis mulai tanpa daftar.',url:'https://cendekia.art/'};
  try{if(navigator.share)await navigator.share(data);else{await navigator.clipboard.writeText(data.text+' '+data.url);toast('Link disalin. Tempel ke WhatsApp atau Telegram.')}}catch(e){}};
 const qs=$('#quick-start'); if(qs)qs.onclick=()=>{document.getElementById('simulasi').scrollIntoView({behavior:'smooth'});
  setTimeout(()=>{const b=$('#start-btn');if(b&&$('#start-panel').style.display!=='none')b.focus()},650)};
})();

/* v6 UI/UX: ritme, peringatan waktu, review sebelum kumpul, hasil, bottom nav */
(function(){
 const timerEl=$('#timer'),paceFill=$('#pace-fill'),paceMark=$('#pace-mark'),paceLabel=$('#pace-label'),savedAt=$('#saved-at');
 let warned={},lastAnswered=-1;
 function pace(){
  const answered=Object.keys(answers).length;
  const elapsed=6000-secs, expected=elapsed/(6000/110);
  if(paceFill)paceFill.style.width=Math.min(100,answered/110*100)+'%';
  if(paceMark)paceMark.style.left=Math.min(100,expected/110*100)+'%';
  if(paceLabel){
   if(!started||finished){paceLabel.textContent='54 detik / soal';paceLabel.className=''}
   else if(answered>=expected+2){paceLabel.textContent='Di depan ritme ✓';paceLabel.className='ahead'}
   else if(answered<=expected-4){paceLabel.textContent='Tertinggal '+Math.ceil(expected-answered)+' soal';paceLabel.className='behind'}
   else{paceLabel.textContent='Sesuai ritme';paceLabel.className=''}
  }
  if(timerEl){timerEl.classList.toggle('warn',started&&!finished&&secs<=900&&secs>300);
   timerEl.classList.toggle('danger',started&&!finished&&secs<=300)}
  if(started&&!finished){
   [[900,'Sisa 15 menit. Mulai periksa soal ragu.'],[300,'Sisa 5 menit. Jawab soal kosong dulu, jangan kosongkan.'],[60,'Sisa 1 menit. Bersiap kumpulkan.']]
   .forEach(([at,msg])=>{if(secs<=at&&!warned[at]){warned[at]=1;toast(msg)}});
  }
  if(answered!==lastAnswered){lastAnswered=answered;
   if(savedAt&&answered>0)savedAt.textContent='Tersimpan '+new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit',second:'2-digit'})}
 }
 setInterval(()=>{if(!document.hidden)pace()},1000);pace();

 /* review sebelum kumpul menggantikan konfirmasi toast lama */
 const reviewBg=$('#review-bg');
 function openReview(){
  const answered=Object.keys(answers).length;
  const flagged=[...flags].length,left=110-answered;
  $('#rv-done').textContent=answered;$('#rv-flag').textContent=flagged;$('#rv-left').textContent=left;
  $('#review-note').textContent='Sisa waktu '+fmtTime(secs)+'. '+(left>0
   ?left+' soal masih kosong, soal kosong bernilai 0. Kerjakan dulu atau kumpulkan sekarang.'
   :'Semua soal terjawab. '+(flagged>0?flagged+' soal ditandai ragu, sempatkan periksa.':'Tidak ada tanda ragu. Kerja rapi.'));
  $('#rv-empty').style.display=left>0?'':'none';
  $('#rv-flags').style.display=flagged>0?'':'none';
  reviewBg.classList.add('show');
 }
 $('#finish-btn').onclick=()=>{if(finished){$('#modal-bg').classList.add('show');return}openReview()};
 $('#rv-cancel').onclick=()=>reviewBg.classList.remove('show');
 reviewBg.onclick=e=>{if(e.target.id==='review-bg')reviewBg.classList.remove('show')};
 $('#rv-submit').onclick=()=>{reviewBg.classList.remove('show');finish(false)};
 $('#rv-empty').onclick=()=>{const i=QS.findIndex((q,n)=>answers[n]===undefined);
  if(i>=0){cur=i;save();renderQ()}reviewBg.classList.remove('show');
  $('#simulasi').scrollIntoView({behavior:'smooth',block:'start'})};
 $('#rv-flags').onclick=()=>{const i=[...flags].sort((a,b)=>a-b)[0];
  if(i!==undefined){cur=i;save();renderQ()}reviewBg.classList.remove('show');
  $('#simulasi').scrollIntoView({behavior:'smooth',block:'start'})};

 /* keyboard F ragu */
 document.addEventListener('keydown',e=>{
  if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
  if((e.key==='f'||e.key==='F')&&started&&!finished)$('#flag-btn').click();
  if(e.key==='Escape'){reviewBg.classList.remove('show');$('#modal-bg').classList.remove('show');void 0}
 });

 /* vonis hasil + bagikan + paket berikutnya */
 const verdict=$('#modal-verdict');
 new MutationObserver(()=>{
  if(!$('#modal-bg').classList.contains('show')||!lastScore||!verdict)return;
  const pass=lastScore.twk>=65&&lastScore.tiu>=80&&lastScore.tkp>=166;
  verdict.textContent=pass?'✓ LULUS AMBANG':'BELUM AMBANG';
  verdict.classList.toggle('fail',!pass);
 }).observe($('#modal-bg'),{attributes:true,attributeFilter:['class']});
 $('#share-result')?.addEventListener('click',async()=>{
  if(!lastScore)return;
  const text='Skor simulasi SKD saya di Cendekia.art: '+lastScore.total+'/550 (TWK '+lastScore.twk+', TIU '+lastScore.tiu+', TKP '+lastScore.tkp+'). Ambang resmi 65/80/166. Coba gratis tanpa daftar:';
  try{if(navigator.share)await navigator.share({title:'Hasil Simulasi SKD',text,url:'https://cendekia.art/'});
   else{await navigator.clipboard.writeText(text+' https://cendekia.art/');toast('Hasil disalin. Tempel ke WhatsApp atau Telegram.')}}catch(e){}
 });
 $('#next-pkg')?.addEventListener('click',()=>{
  const next=pkg>=10?1:pkg+1;
  if(lockedPkg(next)){location.href='/bayar?paket='+lockPlan(next);return}
  $('#modal-bg').classList.remove('show');
  const sel=$('#pkg-select');
  if(sel){sel.value=String(next);sel.dispatchEvent(new Event('change'))}
  $('#simulasi').scrollIntoView({behavior:'smooth',block:'start'});
 });

 /* bottom nav: logika v9 di akhir berkas */
})();

/* v8 ramah pengguna: pintu masuk, lanjutkan, latihan fokus, cek ambang, checklist hari H */
(function(){
 const go=(id,focusSel)=>{document.getElementById(id)?.scrollIntoView({behavior:'smooth',block:'start'});
  if(focusSel)setTimeout(()=>document.querySelector(focusSel)?.focus({preventScroll:true}),700)};
 $$('[data-path]').forEach(b=>b.onclick=()=>{
  const p=b.dataset.path;
  if(p==='baru')go('kilat','#daily-opts button');
  else if(p==='kilat')$('#quick10')?.click();
  else if(p==='penuh')startExam();
  else if(p==='skor')go('ambang-card','#amb-twk');
 });

 /* banner lanjutkan dari progres paket mana pun */
 let resumePkg=0,resumeInfo=null;
 for(let n=1;n<=10;n++){
  try{const s=JSON.parse(localStorage.getItem('skd45-progress-'+n)||'null');
   if(!lockedPkg(n)&&s&&!s.finished&&Object.keys(s.answers||{}).length>0){resumePkg=n;resumeInfo=s;break}}catch(e){}
 }
 if(resumePkg){
  const answered=Object.keys(resumeInfo.answers||{}).length;
  $('#continue-title').textContent='Lanjutkan Paket '+String(resumePkg).padStart(2,'0');
  $('#continue-note').textContent=answered+' dari 110 soal terjawab · sisa waktu '+fmtTime(resumeInfo.secs||6000)+'. Satu ketuk, langsung lanjut.';
  $('#continue-banner').classList.add('show');
  $('#continue-btn').onclick=()=>{
   if(resumePkg!==pkg){const sel=$('#pkg-select');sel.value=String(resumePkg);sel.dispatchEvent(new Event('change'))}
   startExam();
  };
 }

 /* latihan fokus 10 soal per subtes */
 let focusSub='TWK',focusQs=[],focusIdx=0,focusRight=0,focusAnswered=false;
 async function focusPool(sub){
  const seed='fokus-'+sub+'-'+Math.floor(Date.now()/864e5)+'-'+Math.floor(Math.random()*100000);
  try{const{ok,d}=await apiFetch('/questions/pool?sub='+sub+'&seed='+encodeURIComponent(seed));
   if(ok&&d&&d.questions)return d.questions;
  }catch(e){}
  return[];
 }
 function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
 function renderFocus(){
  const q=focusQs[focusIdx];if(!q)return;
  focusAnswered=false;
  $('#focus-pos').textContent=focusSub+' · SOAL '+(focusIdx+1)+' / 10 · '+q.topic;
  $('#focus-score').textContent='BENAR '+focusRight+' / '+focusIdx;
  $('#focus-bar').style.width=(focusIdx/10*100)+'%';
  $('#focus-q').textContent=q.q;
  $('#focus-explain').innerHTML='';
  const box=$('#focus-opts');box.innerHTML='';
  q.options.forEach((o,i)=>{
   const b=document.createElement('button');b.textContent='ABCDE'[i]+'. '+o;
   b.onclick=()=>{
    if(focusAnswered)return;focusAnswered=true;
    const right=i===q.answer;if(right)focusRight++;
    [...box.children].forEach((c,j)=>{c.disabled=true;if(j===q.answer)c.classList.add('good')});
    if(!right)b.classList.add('bad');
    $('#focus-score').textContent='BENAR '+focusRight+' / '+(focusIdx+1);
    $('#focus-bar').style.width=((focusIdx+1)/10*100)+'%';
    const last=focusIdx>=9;
    if(last)recordRoadmapActivity('focus',{sub:focusSub,right:focusRight});
    $('#focus-explain').innerHTML='<b>'+(right?'Benar.':'Belum tepat.')+' Pembahasan:</b> '+q.explain
     +(last?'<br><b>Selesai: benar '+focusRight+' dari 10.</b> '+(focusRight>=8?'Kuat di subtes ini, lanjut simulasi penuh.':focusRight>=5?'Cukup, ulangi 10 soal baru untuk mengunci pola.':'Fokus dulu di subtes ini, baca pembahasan lalu ulangi.')
       :' <button id="focus-next" style="margin-left:8px;padding:9px 16px;font-weight:800">Soal Berikutnya →</button>');
    const nx=$('#focus-next');if(nx)nx.onclick=()=>{focusIdx++;renderFocus()};
   };
   box.appendChild(b);
  });
 }
 async function startFocus(sub){
  focusSub=sub;focusIdx=0;focusRight=0;
  $('#focus-q').textContent='Memuat soal fokus dari server...';
  focusQs=shuffle(await focusPool(sub)).slice(0,10);
  if(!focusQs.length){$('#focus-q').textContent='Soal fokus belum bisa dimuat dari server. Periksa koneksi lalu coba lagi.';return}
  $$('[data-focus]').forEach(b=>b.classList.toggle('on',b.dataset.focus===sub));
  renderFocus();
 }
 $$('[data-focus]').forEach(b=>b.onclick=()=>startFocus(b.dataset.focus));
 $('#focus-restart').onclick=()=>{startFocus(focusSub);toast('10 soal '+focusSub+' baru siap.')};
 $('#focus-full').onclick=()=>startExam();
 startFocus('TWK');

 /* cek ambang instan */
 const amb={TWK:{max:150,pass:65},TIU:{max:175,pass:80},TKP:{max:225,pass:166}};
 let weakest='TIU';
 function cekAmbang(){
  const vals={};let filled=0;
  for(const sub of Object.keys(amb)){
   const el=$('#amb-'+sub.toLowerCase());let v=el.value===''?null:+el.value;
   if(v!==null){v=Math.max(0,Math.min(amb[sub].max,v));filled++}
   vals[sub]=v;
  }
  const out=$('#ambang-out');
  if(filled<3){out.innerHTML='<b class="big">Isi tiga skor di atas</b><span>Baru '+filled+' dari 3 skor terisi. Hasil lulus atau kurang berapa poin langsung tampil.</span>';return}
  const total=vals.TWK+vals.TIU+vals.TKP;
  const rows=Object.keys(amb).map(sub=>{
   const d=vals[sub]-amb[sub].pass;
   return {sub,d,rel:d/amb[sub].pass};
  });
  weakest=rows.slice().sort((a,b)=>a.rel-b.rel)[0].sub;
  const pass=rows.every(r=>r.d>=0);
  out.innerHTML='<b class="big" style="color:'+(pass?'var(--green)':'var(--red)')+'">'
   +(pass?'✓ Lulus semua ambang':'Belum lulus ambang')+' · total '+total+'/550</b>'
   +rows.map(r=>r.sub+' '+(r.d>=0?'lebih '+r.d+' poin dari ambang '+amb[r.sub].pass:'kurang '+Math.abs(r.d)+' poin dari ambang '+amb[r.sub].pass)).join(' · ')
   +'<br><span>Fokus berikutnya: <b>'+weakest+'</b>. Latihan fokus 10 soal tanpa timer sudah disiapkan di samping.</span>';
 }
 ['amb-twk','amb-tiu','amb-tkp'].forEach(id=>{
 const el=$('#'+id);if(!el)return;
 el.addEventListener('input',cekAmbang);
 el.addEventListener('change',()=>{
  const max=+el.max;if(el.value!==''&&+el.value>max){el.value=max;toast('Skor maksimum subtes ini '+max+'. Nilai disesuaikan.')}
  if(el.value!==''&&+el.value<0)el.value=0;
  cekAmbang();
 });
});
 $('#ambang-focus').onclick=()=>{startFocus(weakest);go('fokus-card');toast('Latihan fokus '+weakest+' dimulai, 10 soal tanpa timer.')};

 /* checklist hari H tersimpan + pengingat kalender */
 let savedHariH={};try{savedHariH=JSON.parse(localStorage.getItem('skd45-harih')||'{}')||{}}catch(e){savedHariH={}}
 function renderHariH(){
  let done=0;
  $$('[data-harih]').forEach(c=>{
   c.checked=!!savedHariH[c.dataset.harih];
   c.closest('label').classList.toggle('done',c.checked);
   if(c.checked)done++;
  });
  $('#harih-pill').textContent=done+' dari 6 siap';
  if(done===6)$('#harih-pill').textContent='✓ Semua siap';
 }
 $$('[data-harih]').forEach(c=>c.addEventListener('change',()=>{
  savedHariH[c.dataset.harih]=c.checked;
  localStorage.setItem('skd45-harih',JSON.stringify(savedHariH));scheduleSync();
  renderHariH();
  if(c.checked)toast('Siap. Tinggal '+(6-$$('[data-harih]').filter(x=>x.checked).length)+' persiapan lagi.');
 }));
 renderHariH();
 $('#ics-btn').onclick=()=>{
  const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Cendekia.art//ID','BEGIN:VEVENT',
   'UID:skd-20270202@cendekia.art','DTSTAMP:20261222T000000Z',
   'DTSTART:20270201T230000Z','DTEND:20270202T010000Z',
   'SUMMARY:SKD CPNS 2026/2027 dimulai hari ini',
   'DESCRIPTION:Bawa KTP asli dan kartu peserta. Cek lokasi dan jadwal sesi di kartu peserta. Latihan terakhir di https://cendekia.art/',
   'BEGIN:VALARM','TRIGGER:-P1D','ACTION:DISPLAY','DESCRIPTION:Besok SKD. Siapkan KTP dan kartu peserta.','END:VALARM',
   'END:VEVENT','END:VCALENDAR'].join('\r\n');
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([ics],{type:'text/calendar'}));
  a.download='pengingat-skd-cendekia.ics';a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),2000);
  toast('Pengingat kalender diunduh. Buka berkasnya untuk menyimpan.');
 };
 $('#harih-share').onclick=async()=>{
  const text='Checklist hari ujian SKD: KTP + kartu peserta, cek lokasi sesi, hitung rute, siapkan pakaian, tidur cukup, latih ritme 54 detik per soal. Simulasi gratis tanpa daftar:';
  try{if(navigator.share)await navigator.share({title:'Checklist SKD',text,url:'https://cendekia.art/'});
   else{await navigator.clipboard.writeText(text+' https://cendekia.art/');toast('Checklist disalin. Tempel ke WhatsApp atau Telegram.')}}catch(e){}
 };
})();


/* v9 menu terbang HP: urutan halaman, status akurat, sheet menu, badge progres */
(function(){
 const tabs=$$('.quickbar [data-nav]');
 const deskTabs=$$('.nav-primary [data-nav]');
 if(!tabs.length)return;
 const order=['simulasi','mulai','rencana','analisis','paket'];
 function setActive(id){
  tabs.forEach(a=>{
   const on=a.dataset.nav===id;
   a.classList.toggle('on',on);
   if(on)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');
  });
  deskTabs.forEach(a=>a.classList.toggle('on',a.dataset.nav===id));
 }
 let offsets=[],docH=0;
 function measure(){
  offsets=order.slice(1).map(id=>{const el=document.getElementById(id);return[id,el?el.offsetTop:Infinity]});
  docH=document.documentElement.scrollHeight;
 }
 function currentSection(){
  const line=window.scrollY+window.innerHeight*0.45;
  let cur='simulasi';
  offsets.forEach(([id,top])=>{if(top<=line)cur=id});
  if(window.innerHeight+window.scrollY>=docH-4)cur='paket';
  return cur;
 }
 measure();
 window.addEventListener('load',measure);
 setTimeout(measure,1200);
 let ticking=false;
 function onScroll(){
  if(ticking)return;ticking=true;
  requestAnimationFrame(()=>{setActive(currentSection());ticking=false});
 }
 window.addEventListener('scroll',onScroll,{passive:true});
 let rzT;window.addEventListener('resize',()=>{clearTimeout(rzT);rzT=setTimeout(()=>{measure();onScroll()},150)},{passive:true});
 tabs.forEach(a=>a.addEventListener('click',()=>setActive(a.dataset.nav)));
 setActive(currentSection());

 /* badge progres simulasi belum selesai */
 const badge=$('#qb-badge');
 function refreshBadge(){
  if(!badge)return;
  let best=0,bestPkg=0;
  for(let n=1;n<=10;n++){
   try{
    const st=JSON.parse(localStorage.getItem('skd45-progress-'+n)||'null');
    const done=st&&!st.finished?Object.keys(st.answers||{}).length:0;
    if(done>best){best=done;bestPkg=n}
   }catch(e){}
  }
  badge.textContent=best?best+'/110':'';
  badge.classList.toggle('show',best>0);
  badge.title=best?'Paket '+bestPkg+': '+best+' dari 110 terjawab':'';
 }
 refreshBadge();
 setInterval(()=>{if(!document.hidden)refreshBadge()},8000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshBadge()});

 /* sembunyi saat keyboard HP terbuka */
 document.addEventListener('focusin',e=>{
  if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))document.body.classList.add('kb-open');
 });
 document.addEventListener('focusout',e=>{
  if(!e.relatedTarget||!/INPUT|TEXTAREA|SELECT/.test(e.relatedTarget.tagName))
   document.body.classList.remove('kb-open');
 });

 /* sheet menu akun/ebook/bantuan dari nav atas HP */
 const btn=$('#menu-btn'),sheet=$('#menu-sheet'),backdrop=$('#menu-backdrop');
 if(btn&&sheet){
  const close=(refocus)=>{
   document.body.classList.remove('menu-open');
   btn.setAttribute('aria-expanded','false');
   btn.setAttribute('aria-label','Buka menu');
   if(refocus)btn.focus();
  };
  const open=()=>{
   const navEl=document.querySelector('.site-nav');
   if(navEl)sheet.style.top=(navEl.getBoundingClientRect().bottom+8)+'px';
   document.body.classList.add('menu-open');
   btn.setAttribute('aria-expanded','true');
   btn.setAttribute('aria-label','Tutup menu');
   
  };
  btn.addEventListener('click',()=>document.body.classList.contains('menu-open')?close(false):open());
  backdrop?.addEventListener('click',()=>close(true));
  $('#menu-close')?.addEventListener('click',()=>close(true));
  sheet.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>close(false)));
  document.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&document.body.classList.contains('menu-open'))close(true);
  });
  if(new URLSearchParams(location.search).get('menu')==='1')open();
 }
})();


/* v10 audit upgrade: filter review, PWA offline, tombol pasang */
(function(){
 const bar=$('#review-filter');
 function matches(n,f){
  const q=QS[n],a=answers[n];
  const rv=REVIEW&&REVIEW[n];if(!rv)return f==='kosong'?a===undefined:f==='ragu'?flags.has(n):true;
  if(f==='salah')return a!==undefined&&q.sub!=='TKP'&&a!==rv.answer;
  if(f==='kosong')return a===undefined;
  if(f==='ragu')return flags.has(n);
  if(f==='tkp-rendah')return q.sub==='TKP'&&a!==undefined&&rv.scores&&rv.scores[a]<=2;
  return true;
 }
 function paint(){
  if(!bar)return;
  bar.style.display=(finished&&REVIEW)?'flex':'none';
  if(!finished||!REVIEW)return;
  const counts={semua:110,salah:0,kosong:0,ragu:flags.size,'tkp-rendah':0};
  for(let n=0;n<110;n++){if(matches(n,'salah'))counts.salah++;if(matches(n,'kosong'))counts.kosong++;if(matches(n,'tkp-rendah'))counts['tkp-rendah']++}
  bar.querySelectorAll('[data-rf]').forEach(b=>{
   b.textContent=b.dataset.label+' '+counts[b.dataset.rf];
   b.disabled=counts[b.dataset.rf]===0;
  });
 }
 if(bar){
  bar.querySelectorAll('[data-rf]').forEach(b=>b.onclick=()=>{
   bar.querySelectorAll('[data-rf]').forEach(x=>x.classList.toggle('on',x===b));
   const list=[];for(let n=0;n<110;n++)if(matches(n,b.dataset.rf))list.push(n);
   if(!list.length){toast('Tidak ada soal pada filter ini.');return}
   const next=list.find(n=>n>cur);
   cur=next===undefined?list[0]:next;save();renderQ();paint();
   toast('Menampilkan soal '+(cur+1)+' dari '+list.length+' soal pada filter ini.');
  });
  setInterval(()=>{if(!document.hidden&&finished)paint()},700);paint();
 }
 if('serviceWorker' in navigator){
  window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));
 }
 let installPrompt=null;
 const installBtn=$('#install-btn');
 window.addEventListener('beforeinstallprompt',e=>{
  e.preventDefault();installPrompt=e;
  if(installBtn)installBtn.style.display='inline-flex';
 });
 if(installBtn)installBtn.onclick=async()=>{
  if(!installPrompt){toast('Buka menu browser, pilih Pasang aplikasi atau Tambahkan ke layar utama.');return}
  installPrompt.prompt();
  const choice=await installPrompt.userChoice;
  if(choice.outcome==='accepted')installBtn.style.display='none';
  installPrompt=null;
 };
})();


/* v16 peta belajar SKD: enam tahap dari progres nyata di perangkat */
(function(){
 const path=$('#rm-path');if(!path)return;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const readJSON=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v==null?d:v}catch(e){return d}};
 function pkgState(n){
  const s=readJSON('skd45-progress-'+n,null);
  let answered=0;const answers={};
  if(s&&s.answers&&typeof s.answers==='object'){
   Object.entries(s.answers).forEach(([k,v])=>{
    const i=+k;
    if(Number.isInteger(i)&&i>=0&&i<110&&Number.isInteger(v)&&v>=0&&v<5){answers[i]=v;answered++}
   });
  }
  return{answered,finished:!!(s&&s.finished&&answered>0),answers};
 }
 function pkgScore(n,st){
  const r=storedResult(n);
  if(r)return{twk:r.twk,tiu:r.tiu,tkp:r.tkp,total:r.total,pass:r.twk>=65&&r.tiu>=80&&r.tkp>=166};
  return{twk:0,tiu:0,tkp:0,total:0,pass:false};
 }
 function goTo(id){document.getElementById(id)?.scrollIntoView({behavior:'smooth',block:'start'})}
 function openPackage(n){
  if(lockedPkg(n)){location.href='/bayar?paket='+lockPlan(n);return}
  if(n!==pkg){const sel=$('#pkg-select');if(sel){sel.value=String(n);sel.dispatchEvent(new Event('change'))}}
  startExam();
 }
 let signature='';
 function render(){
  const states=[];for(let n=1;n<=10;n++)states.push(pkgState(n));
  const finishedList=states.map((s,i)=>s.finished?i+1:0).filter(Boolean);
  const finishedCount=finishedList.length;
  const answeredTotal=states.reduce((a,s)=>a+s.answered,0);
  const scores=finishedList.map(n=>pkgScore(n,states[n-1]));
  const best=scores.length?scores.reduce((a,s)=>s.total>a.total?s:a,scores[0]):null;
  const safe=scores.some(s=>s.pass&&s.total>=415);
  const plan=readJSON('skd45-plan',{});
  const doneDays=new Set((Array.isArray(plan.doneDays)?plan.doneDays:[]).filter(d=>Number.isInteger(d)&&d>=1&&d<=45));
  const sisa=sisaHariSKD();
  const sel=clamp(Math.round(plan.selDay||1)||1,1,Math.max(1,Math.min(45,sisa||1)));
  const tasks=((plan.tasksByDay&&Array.isArray(plan.tasksByDay[sel]))?plan.tasksByDay[sel]:(Array.isArray(plan.tasks)?plan.tasks:[])).slice(0,5);
  const tasksDone=tasks.filter(Boolean).length;
  const harih=readJSON('skd45-harih',{});
  const harihDone=['ktp','lokasi','rute','pakaian','tidur','strategi'].filter(k=>harih[k]).length;
  const act=readJSON('skd45-roadmap',{});
  const focusBest={TWK:0,TIU:0,TKP:0};
  ['TWK','TIU','TKP'].forEach(sub=>{focusBest[sub]=clamp(Math.round(act.focus?.[sub]?.best||0),0,10)});
  const focusSum=focusBest.TWK+focusBest.TIU+focusBest.TKP;
  const focusDone=['TWK','TIU','TKP'].every(sub=>focusBest[sub]>=7);
  const p1=states[0];
  const nextPkg=states.findIndex((s,i)=>!s.finished)+1||10;
  const planPill=$('#plan-pill');
  if(planPill)planPill.textContent=doneDays.size+' misi tuntas · lanjutkan misi hari ini';

  const stages=[
   {title:'Baseline CAT',desc:'Selesaikan Paket 01 gratis untuk tahu skor awal TWK, TIU, dan TKP.',
    pct:p1.finished?100:p1.answered/110*100,
    metric:p1.finished?('Paket 01 selesai'+(scores.length?' · skor '+pkgScore(1,p1).total+'/550':'')):('Paket 01 · '+p1.answered+'/110 terjawab'),
    act:p1.finished?'Lihat pembahasan →':(p1.answered?'Lanjutkan Paket 01 →':'Mulai Paket 01 gratis →'),
    run:()=>openPackage(1),
    note:p1.answered&&!p1.finished?('Paket 01 sudah '+p1.answered+' dari 110 terjawab. Selesaikan untuk membuka peta skor awalmu.')
      :'Satu simulasi penuh 110 soal memberi titik awal jujur sebelum belajar terarah.'},
   {title:'Konsistensi Belajar',desc:'Bangun konsistensi melalui misi harian yang terstruktur: penguatan materi, latihan terarah, telaah pembahasan, dan simulasi berkala.',
    pct:sisa===0?100:clamp((doneDays.size+(doneDays.has(sel)?0:tasksDone/5))/Math.max(1,doneDays.size+sisa)*100,0,100),
    metric:doneDays.size+' misi tuntas · tugas hari ini '+tasksDone+'/5',
    act:'Lihat misi hari ini →',run:()=>goTo('plan-grid'),
    note:'Selesaikan lima tugas misi hari ini. Peta memperbarui posisimu berdasarkan progres yang tercatat.'},
   {title:'Kuasai Subtes',desc:'Latihan fokus 10 soal per subtes sampai TWK, TIU, dan TKP masing-masing benar minimal 7.',
    pct:focusDone?100:focusSum/30*100,
    metric:'TWK '+focusBest.TWK+'/10 · TIU '+focusBest.TIU+'/10 · TKP '+focusBest.TKP+'/10',
    act:'Latihan fokus →',run:()=>goTo('fokus-card'),
    note:'Serang subtes terlemah dulu. Skor fokus terbaikmu per subtes tercatat otomatis di tahap ini.'},
   {title:'Simulasi Berulang',desc:'Selesaikan lima paket CAT penuh. Pengulangan menaikkan skor dan melatih ritme 54 detik.',
    pct:clamp(finishedCount/5*100,0,100),
    metric:finishedCount+'/5 paket selesai · '+answeredTotal+' soal terjawab',
    act:finishedCount>=5?'Lihat progres paket →':(lockedPkg(nextPkg)?('Buka Paket '+String(nextPkg).padStart(2,'0')+' · '+(nextPkg<=5?'Rp29rb':'Rp49rb')+' →'):('Lanjut Paket '+String(nextPkg).padStart(2,'0')+' →')),
    run:()=>finishedCount>=5?goTo('paket'):openPackage(nextPkg),
    note:lockedPkg(nextPkg)&&finishedCount<5
      ?'Paket gratis selesai. Paket berikutnya terbuka mulai Rp29rb sekali bayar untuk latihan berulang.'
      :'Selesaikan paket berikutnya, lalu review soal salah dan ragu sebelum paket selanjutnya.'},
   {title:'Ambang Aman 415',desc:'Lewati ambang resmi 65 · 80 · 166 dengan total aman 415 pada satu simulasi penuh.',
    pct:safe?100:(best?clamp(best.total/415*100,0,95):0),
    metric:best?('Skor terbaik '+best.total+'/550 · TWK '+best.twk+' TIU '+best.tiu+' TKP '+best.tkp):'Belum ada skor simulasi selesai',
    act:best?'Lihat analisis skor →':'Mulai simulasi →',run:()=>best?goTo('analisis'):openPackage(1),
    note:best?(safe?'Ambang aman tercapai. Jaga ritme simulasi sampai hari H.'
      :'Skor terbaikmu '+best.total+'. Kejar total 415 dan pastikan tiap subtes melewati ambang resmi.')
      :'Skor terbaik dari paket selesai akan tampil di sini sebagai bukti kesiapan.'},
   {title:'Siap Hari H',desc:'Tuntaskan checklist dokumen, lokasi, rute, pakaian, tidur, dan strategi ritme.',
    pct:harihDone/6*100,
    metric:harihDone+'/6 persiapan siap',
    act:'Buka checklist →',run:()=>goTo('harih-list'),
    note:'Persiapan terakhir: KTP, kartu peserta, rute, dan tidur cukup. Centang sampai enam dari enam.'}
  ];
  const overall=Math.round(stages.reduce((a,s)=>a+clamp(s.pct,0,100),0)/stages.length);
  const currentIdx=stages.findIndex(s=>s.pct<100);
  const sig=JSON.stringify([overall,currentIdx,stages.map(s=>[Math.round(s.pct),s.metric,s.act]),accessLevel]);
  if(sig===signature)return;
  signature=sig;

  $('#rm-pct').textContent=overall;
  const bar=$('#rm-bar');if(bar)bar.style.width=overall+'%';
  const wrap=$('#rm-bar-wrap');if(wrap)wrap.setAttribute('aria-valuenow',overall);
  $('#rm-st-paket').textContent=finishedCount+'/10';
  $('#rm-st-misi').textContent=doneDays.size;
  $('#rm-st-skor').textContent=best?best.total:'-';
  $('#rm-st-harih').textContent=harihDone+'/6';
  const cur=currentIdx===-1?null:stages[currentIdx];
  $('#rm-stage-k').textContent=cur?('TAHAP '+(currentIdx+1)+' DARI 6 · KAMU DI SINI'):'PETA BELAJAR SKD TUNTAS';
  $('#rm-stage-title').textContent=cur?cur.title:'Semua tahap selesai. Siap hari H.';
  $('#rm-stage-note').textContent=cur?cur.note:'Enam tahap tuntas dari progres aslimu. Jaga ritme simulasi ringan dan tidur cukup menjelang ujian.';
  const nextBtn=$('#rm-next-btn');
  nextBtn.textContent=cur?cur.act:'Lihat checklist hari H →';
  nextBtn.onclick=cur?cur.run:()=>goTo('harih-list');
  path.style.setProperty('--rm-fill',(currentIdx===-1?82:clamp(currentIdx/(stages.length-1)*82,0,82))+'%');
  path.innerHTML=stages.map((s,i)=>{
   const done=s.pct>=100,isCur=i===currentIdx;
   const cls=done?'done':(isCur?'current':'upcoming');
   const tag=done?'✓ SELESAI':(isCur?'● KAMU DI SINI':'TAHAP 0'+(i+1));
   return '<li class="rm-step '+cls+'"'+(isCur?' aria-current="step"':'')+'>'
    +'<div class="rm-node" aria-hidden="true">'+(done?'✓':(i+1))+'</div>'
    +'<div><div class="rm-tag">'+tag+'</div><h4>'+s.title+'</h4><p>'+s.desc+'</p>'
    +'<div class="rm-metric">'+s.metric+'</div>'
    +'<div class="rm-mini" role="progressbar" aria-label="Progres tahap '+s.title+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+Math.round(clamp(s.pct,0,100))+'"><i style="width:'+clamp(s.pct,0,100)+'%"></i></div>'
    +'<button class="rm-act" data-rm-act="'+i+'">'+s.act+'</button></div></li>';
  }).join('');
  path.querySelectorAll('[data-rm-act]').forEach(b=>b.onclick=()=>stages[+b.dataset.rmAct].run());

  const buyNote=$('#rm-buy-note'),buyBtn=$('#rm-buy-btn');
  if(accessLevel==='lengkap'){
   buyNote.innerHTML='<b>Semua Paket 01–10 terbuka.</b> Peta Belajar SKD bergerak dari progres aslimu, ebook lengkap khusus peserta Paket Lengkap.';
   buyBtn.textContent='Lihat Ebook Lengkap';buyBtn.href='/ebook';
  }else if(accessLevel==='dasar'){
   buyNote.innerHTML='<b>Paket Dasar aktif, Paket 01–05 terbuka.</b> Paket Lengkap Rp49rb membuka Paket 06–10 plus ebook 361 halaman.';
   buyBtn.textContent='Naik ke Lengkap Rp49rb';buyBtn.href='/bayar?paket=lengkap';
  }else{
   buyNote.innerHTML='<b>Paket 01 gratis untuk semua.</b> Tahap simulasi berulang terbuka mulai Paket Dasar Rp29rb sekali bayar, bukan langganan.';
   buyBtn.textContent='Lihat Paket Rp29rb';buyBtn.href='#paket';
  }
 }
 render();
 setInterval(()=>{if(!document.hidden)render()},5000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)render()});
 window.addEventListener('focus',render);
})();


/* init server: akses, akun, sinkron progres, lalu muat paket */
(async function initServer(){
 const earlyLoad=!lockedPkg(pkg)?loadPackage(pkg).then(()=>{showStart();renderQ()}):Promise.resolve(false);
 await applyAccessParam();
 if(sessionToken()){
  try{
   const{ok,status,d}=await apiFetch('/auth/me');
   if(ok&&d.user){
    accessLevel=d.user.level;maxPkg=accessLevel==='lengkap'?10:accessLevel==='dasar'?5:1;
    localStorage.setItem('skd45-access',accessLevel);
    if(d.user.expires)localStorage.setItem('skd45-access-expires',d.user.expires);
    localStorage.setItem('skd45-user',JSON.stringify(d.user));
    const code=accessCode();
    if(code){const claim=await apiFetch('/access/claim',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code})});
     if(claim.ok&&claim.d.user){accessLevel=claim.d.user.level;maxPkg=accessLevel==='lengkap'?10:accessLevel==='dasar'?5:1;localStorage.setItem('skd45-access',accessLevel);localStorage.setItem('skd45-user',JSON.stringify(claim.d.user))}}
   }else if(status===401){localStorage.removeItem('skd45-session')}
  }catch(e){}
  await pullProgress();
  realPkgs=finishedPkgs();
  if(realPkgs.length){trend=realPkgs.map(x=>x.total).slice(-8);drawTrend();paintAnalysis(realPkgs[realPkgs.length-1]);renderTopics();paintFokusBesok()}
 }
 if(pkgSel){[...pkgSel.options].forEach(o=>{const n=+o.value;o.textContent='Paket '+String(n).padStart(2,'0')+' · 110 soal'+(lockedPkg(n)?' · 🔒 '+(n<=5?'Dasar Rp29rb':'Lengkap Rp49rb'):' · terbuka')})}
 loadState(pkg);
 if(!lockedPkg(pkg)){await earlyLoad;if(!pkgLoaded)await loadPackage(pkg)}
 showStart();renderQ();
 if(location.search.includes('mulai=1'))startExam();
 if(finished&&!REVIEW&&Object.keys(answers).length)toast('Paket ini selesai tapi skor belum dihitung server. Klik Selesai untuk mengirim jawaban.');
})();

/* ===== fitur v49: mitra, mode gelap, cari panduan, mode acak, bank salah, notifikasi ===== */
(function(){
 /* kode mitra ?ref= tersimpan, klik tercatat sekali per sesi */
 try{
  const ref=new URLSearchParams(location.search).get('ref');
  if(ref&&/^[A-Za-z0-9_-]{3,40}$/.test(ref)){
   localStorage.setItem('skd45-ref',ref);
   localStorage.setItem('skd45-ref-at',new Date().toISOString());
   const k='skd45-ref-clicked-'+ref;
   if(!sessionStorage.getItem(k)){
    sessionStorage.setItem(k,'1');
    fetch(API+'/referral/click',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:ref}),keepalive:true}).catch(()=>{});
   }
  }
 }catch(e){}

 /* mode gelap persisten */
 function paintTheme(){
  const dark=document.documentElement.classList.contains('dark');
  $$('[data-dark-toggle]').forEach(b=>{b.textContent=dark?'Mode Terang':'Mode Gelap';b.setAttribute('aria-pressed',dark?'true':'false')});
 }
 $$('[data-dark-toggle]').forEach(b=>b.addEventListener('click',()=>{
  const dark=document.documentElement.classList.toggle('dark');
  try{localStorage.setItem('skd45-theme',dark?'gelap':'terang')}catch(e){}
  paintTheme();
  toast(dark?'Mode gelap aktif. Pilihan tersimpan di perangkat ini.':'Mode terang aktif. Pilihan tersimpan di perangkat ini.');
 }));
 paintTheme();

 /* pencarian materi dan panduan */
 const GUIDES=[
  ['Tryout SKD CPNS','/tryout-skd-cpns','tryout simulasi cat latihan ujian'],
  ['Bank Soal SKD','/bank-soal-skd','bank soal 680 twk tiu tkp'],
  ['Soal TWK CPNS','/soal-twk-cpns','twk pancasila uud nkri bhinneka bela negara bahasa'],
  ['Soal TIU CPNS','/soal-tiu-cpns','tiu numerik verbal deret silogisme figural logika'],
  ['Soal TKP CPNS','/soal-tkp-cpns','tkp pelayanan profesionalisme jejaring sosial budaya'],
  ['Passing Grade SKD','/passing-grade-skd','passing grade ambang 65 80 166 skor lulus'],
  ['Materi SKD CPNS','/materi-skd-cpns','materi lengkap kisi kisi twk tiu tkp'],
  ['Latihan Soal SKD','/latihan-soal-skd-cpns','latihan soal drill harian kilat'],
  ['Contoh Soal SKD','/contoh-soal-skd-cpns','contoh soal pembahasan pola'],
  ['Cara Belajar SKD','/cara-belajar-skd-cpns','cara belajar peta belajar rencana misi harian'],
  ['Simulasi CAT SKD','/simulasi-cat-skd','simulasi cat format 110 soal 100 menit ritme'],
  ['Materi TWK CPNS','/materi-twk-cpns','materi twk pancasila pilar negara sejarah'],
  ['Materi TIU CPNS','/materi-tiu-cpns','materi tiu numerik verbal analitis figural'],
  ['Materi TKP CPNS','/materi-tkp-cpns','materi tkp aspek jawaban nilai lima'],
  ['Cara Menghitung Skor SKD','/cara-menghitung-skor-skd','menghitung skor total 550 ambang'],
  ['Jadwal CPNS 2026/2027','/jadwal-cpns-2026-2027','jadwal pendaftaran sscasn bkn tanggal'],
  ['Ebook SKD Lengkap','/ebook','ebook 361 halaman pdf lengkap'],
  ['Link Resmi CPNS','/link-resmi','link resmi sscasn bkn formasi helpdesk'],
  ['Pusat Bantuan','/bantuan','bantuan akun pembayaran ebook mentor']
 ];
 const searchInput=$('#guide-search'),searchBox=$('#guide-results');
 function renderGuides(q){
  if(!searchBox)return;
  const words=q.toLowerCase().split(/\s+/).filter(Boolean);
  const hits=words.length?GUIDES.filter(g=>words.every(w=>(g[0]+' '+g[2]).toLowerCase().includes(w))):GUIDES.slice(0,6);
  searchBox.innerHTML=hits.length
   ?hits.map(g=>'<div class="fx-item"><a href="'+g[1]+'" style="font-weight:800;text-decoration:none;color:inherit">'+g[0]+' →</a><div class="fx-note">cendekia.art'+g[1]+'</div></div>').join('')
   :'<p class="fx-note">Tidak ada panduan cocok untuk kata kunci itu. Coba kata lebih umum, misalnya TWK, skor, atau jadwal.</p>';
 }
 if(searchInput){renderGuides('');searchInput.addEventListener('input',()=>renderGuides(searchInput.value.trim()))}

 /* mode acak: 10 soal campuran dari pool server */
 let rQs=[],rIdx=0,rRight=0,rAnswered=false;
 async function startRandom(){
  const status=$('#random-status'),qEl=$('#random-q'),opts=$('#random-opts'),ex=$('#random-explain');
  if(!status||!qEl)return;
  status.textContent='Memuat soal acak dari server...';qEl.textContent='';opts.innerHTML='';ex.textContent='';
  try{
   const seed='acak-'+Date.now()+'-'+Math.floor(Math.random()*1000000);
   const{ok,d}=await apiFetch('/questions/pool?sub=ALL&seed='+encodeURIComponent(seed));
   if(!ok||!d||!Array.isArray(d.questions)||!d.questions.length)throw new Error('pool');
   rQs=d.questions.slice().sort(()=>Math.random()-.5).slice(0,10);
   rIdx=0;rRight=0;
   document.getElementById('random-card')?.scrollIntoView({behavior:'smooth',block:'start'});
   renderRandom();
  }catch(e){
   status.textContent='Soal acak belum bisa dimuat dari server. Periksa koneksi lalu coba lagi.';
  }
 }
 function renderRandom(){
  const q=rQs[rIdx];if(!q)return;
  rAnswered=false;
  $('#random-status').textContent='Mode Acak · soal '+(rIdx+1)+' / '+rQs.length+' · benar '+rRight+' · '+q.sub+' · '+q.topic;
  $('#random-q').textContent=q.q;
  $('#random-explain').innerHTML='';
  const box=$('#random-opts');box.innerHTML='';
  q.options.forEach((o,i)=>{
   const b=document.createElement('button');b.type='button';b.textContent='ABCDE'[i]+'. '+o;
   b.onclick=()=>{
    if(rAnswered)return;rAnswered=true;
    const right=i===q.answer;if(right)rRight++;
    [...box.children].forEach((c,j)=>{c.disabled=true;if(j===q.answer)c.classList.add('good')});
    if(!right)b.classList.add('bad');
    const last=rIdx>=rQs.length-1;
    $('#random-status').textContent='Mode Acak · soal '+(rIdx+1)+' / '+rQs.length+' · benar '+rRight+' / '+(rIdx+1);
    $('#random-explain').innerHTML='<b>'+(right?'Benar.':'Belum tepat.')+' Pembahasan:</b> '+q.explain
     +(last?'<br><b>Selesai: benar '+rRight+' dari '+rQs.length+'.</b> Lanjut simulasi penuh untuk skor CAT asli.'
           :' <button id="random-next" class="fx-btn" type="button" style="margin-left:8px">Soal Berikutnya</button>');
    const n=$('#random-next');if(n)n.onclick=()=>{rIdx++;renderRandom()};
    if(last)recordRoadmapActivity('kilat',{right:rRight});
   };
   box.appendChild(b);
  });
 }
 $('#random-start')?.addEventListener('click',startRandom);
 $('#random-mode')?.addEventListener('click',startRandom);

 /* hitungan bank salah dan ragu dari review tersimpan */
 function bankCount(){
  let salah=0,ragu=0,tkp=0,due=0;let srs={};try{srs=JSON.parse(localStorage.getItem('skd45-srs')||'{}')}catch(e){}
  for(let n=1;n<=10;n++){
   try{
    const prog=JSON.parse(localStorage.getItem('skd45-progress-'+n)||'null');
    const rev=JSON.parse(localStorage.getItem('skd45-review-'+n)||'null');
    const qs=JSON.parse(localStorage.getItem('skd45-qs-'+n)||'null');
    const res=JSON.parse(localStorage.getItem('skd45-result-'+n)||'null');
    if(!prog||(!prog.finished&&!res)||!Array.isArray(rev))continue;
    const flags=new Set(prog.flags||[]);
    rev.forEach((rv,i)=>{
     const a=prog.answers?prog.answers[i]:undefined;
     const sub=qs&&qs[i]?qs[i].sub:'';
     let isBank=false;
     if(flags.has(i)){ragu++;isBank=true}
     else if(sub==='TKP'&&a!==undefined&&rv&&rv.scores&&rv.scores[a]<=2){tkp++;isBank=true}
     else if(a!==undefined&&sub!=='TKP'&&rv&&a!==rv.answer){salah++;isBank=true}
     if(isBank){const st=srs[n+'-'+i];const dueAt=st&&st.due?new Date(st.due).getTime():(res&&res.at?new Date(res.at).getTime()+864e5:0);if(dueAt<=Date.now())due++}
    });
   }catch(e){}
  }
  return{salah,ragu,tkp,due,total:salah+ragu+tkp};
 }
 function paintBank(){
  const note=$('#bank-salah-note'),btn=$('#bank-salah-btn');
  if(!note)return;
  const c=bankCount();
  if(c.total>0){
   const due=c.due||0;
   note.textContent='Terkumpul '+c.total+' soal untuk diulang: '+c.salah+' salah, '+c.ragu+' ragu, '+c.tkp+' TKP skor rendah.'+(due>0?' '+due+' soal jatuh tempo ulangan hari ini.':' Jadwal ulangan berjarak 1, 3, dan 7 hari ada di dashboard.');
   if(btn)btn.textContent=due>0?('Ulangan Hari Ini ('+due+')'):('Bank Salah dan Ragu ('+c.total+')');
  }
 }
 paintBank();
 setInterval(()=>{if(!document.hidden)paintBank()},8000);

 /* notifikasi selesai paket, hanya bila izin browser sudah diberikan */
 window.cendekiaNotifyDone=function(p,s){
  try{
   if(!('Notification' in window)||Notification.permission!=='granted')return;
   const body='Paket '+String(p).padStart(2,'0')+' selesai. Skor '+s.total+'/550 (TWK '+s.twk+', TIU '+s.tiu+', TKP '+s.tkp+'). Pembahasan terbuka di Cendekia.art.';
   if(navigator.serviceWorker&&navigator.serviceWorker.ready){
    navigator.serviceWorker.ready.then(reg=>reg.showNotification('Simulasi selesai',{body,icon:'/assets/icon-192.png?v=4',tag:'skd-selesai-'+p})).catch(()=>{try{new Notification('Simulasi selesai',{body})}catch(e){}});
   }else{new Notification('Simulasi selesai',{body})}
  }catch(e){}
 };
})();

/* Akun email saja: status pintu akun di hero */
(function(){try{var t=document.getElementById('hero-account-title'),n=document.getElementById('hero-account-note'),m=document.getElementById('hero-account-main'),l=document.getElementById('hero-account-login');if(!t||!localStorage.getItem('skd45-session'))return;var u={};try{u=JSON.parse(localStorage.getItem('skd45-user')||'{}')}catch(e){}t.textContent=u.name?('Halo, '+u.name):'Akunmu sudah masuk';n.textContent='Progres dan akses paket tersimpan di akun emailmu.';m.textContent='Buka Profil';m.href='/user';if(l)l.style.display='none'}catch(e){}})();

/* menu bawah Profil ramah tamu: label Akun sebelum masuk, Profil sesudah masuk */
(function(){try{var a=document.querySelector('[data-nav="profil"]');if(!a)return;var span=a.querySelector('span');if(localStorage.getItem('skd45-session')){if(span)span.textContent='Profil';a.setAttribute('aria-label','Profil peserta')}else{if(span)span.textContent='Akun';a.setAttribute('aria-label','Buat akun gratis atau masuk')}}catch(e){}})();

/* Jeda & Jawab: jeda berpikir 10 detik sebelum pilihan terbuka, 5 soal, tanpa poin */
(function(){
 const startBtn=$('#jeda-start'),skipBtn=$('#jeda-skip'),status=$('#jeda-status'),qEl=$('#jeda-q'),opts=$('#jeda-opts'),ex=$('#jeda-explain'),count=$('#jeda-count'),bar=$('#jeda-bar');
 if(!startBtn||!status)return;
 let qs=[],idx=0,right=0,timer=null,phase='idle';
 function clearTimer(){if(timer){clearInterval(timer);timer=null}}
 function setBar(p){if(bar)bar.style.width=p+'%'}
 async function start(){
  clearTimer();startBtn.disabled=true;status.textContent='Menyiapkan 5 soal dari pool server...';qEl.textContent='';opts.innerHTML='';ex.innerHTML='';
  try{
   const seed='jeda-'+Date.now()+'-'+Math.floor(Math.random()*1000000);
   const{ok,d}=await apiFetch('/questions/pool?sub=ALL&seed='+encodeURIComponent(seed));
   if(!ok||!d||!Array.isArray(d.questions)||!d.questions.length)throw new Error('pool');
   qs=d.questions.slice().sort(()=>Math.random()-.5).slice(0,5);idx=0;right=0;
   document.getElementById('jeda-card')?.scrollIntoView({behavior:'smooth',block:'start'});
   renderThink();
  }catch(e){status.textContent='Soal belum bisa dimuat dari server. Periksa koneksi lalu coba lagi.';startBtn.disabled=false;startBtn.textContent='Coba Lagi'}
 }
 function renderThink(){
  const q=qs[idx];if(!q)return finish();
  phase='think';ex.innerHTML='';opts.innerHTML='';
  status.textContent='Soal '+(idx+1)+' / '+qs.length+' · benar '+right+' · '+q.sub+' · '+q.topic+' · pikirkan dulu, pilihan belum terbuka.';
  qEl.textContent=q.q;
  skipBtn.hidden=false;startBtn.hidden=true;
  let left=10;count.textContent=left;setBar(0);
  clearTimer();
  timer=setInterval(()=>{left--;count.textContent=Math.max(0,left);setBar((10-left)/10*100);if(left<=0)openOpts()},1000);
 }
 function openOpts(){
  if(phase!=='think')return;
  clearTimer();phase='answer';count.textContent='?';setBar(100);skipBtn.hidden=true;
  const q=qs[idx];
  status.textContent='Soal '+(idx+1)+' / '+qs.length+' · benar '+right+' · sekarang jawab, satu pilihan saja.';
  opts.innerHTML='';
  q.options.forEach((o,i)=>{const b=document.createElement('button');b.type='button';b.textContent='ABCDE'[i]+'. '+o;
   b.onclick=()=>{
    if(phase!=='answer')return;phase='review';
    const isRight=i===q.answer;if(isRight)right++;
    [...opts.children].forEach((c,j)=>{c.disabled=true;if(j===q.answer)c.classList.add('good')});
    if(!isRight)b.classList.add('bad');
    count.textContent=isRight?'✓':'✕';
    status.textContent='Soal '+(idx+1)+' / '+qs.length+' · benar '+right+' / '+(idx+1);
    ex.innerHTML='<b>'+(isRight?'Benar.':'Belum tepat.')+' Pembahasan:</b> '+q.explain;
    const row=document.createElement('div');row.className='fx-row';
    const next=document.createElement('button');next.className='fx-btn';next.type='button';
    next.textContent=idx+1<qs.length?'Soal Berikutnya':'Lihat Hasil';
    next.onclick=()=>{idx++;idx<qs.length?renderThink():finish()};
    row.appendChild(next);ex.appendChild(row);
   };opts.appendChild(b)});
 }
 function finish(){
  clearTimer();phase='done';count.textContent=right+'/'+qs.length;setBar(100);skipBtn.hidden=true;
  status.textContent='Selesai. Benar '+right+' dari '+qs.length+' soal.';
  qEl.textContent=right>=4?'Ritme berpikirmu sudah tenang dan tepat. Naikkan ke simulasi penuh 110 soal.':right>=2?'Dasarnya ada. Soal yang salah paling cepat membaik lewat Bank Salah dan ulangan berjarak.':'Tidak apa-apa, ini diagnosis. Baca pembahasan, lalu ulangi dengan jeda yang sama.';
  opts.innerHTML='';ex.innerHTML='';
  const row=document.createElement('div');row.className='fx-row';
  const again=document.createElement('button');again.className='fx-btn red';again.type='button';again.textContent='Main Lagi 5 Soal';again.onclick=start;
  const bank=document.createElement('a');bank.className='fx-btn ghost';bank.href='/user#bank-salah';bank.textContent='Bank Salah dan Ragu';
  row.appendChild(again);row.appendChild(bank);ex.appendChild(row);
  startBtn.hidden=false;startBtn.disabled=false;startBtn.textContent='Mulai Jeda & Jawab';
  try{const prev=JSON.parse(localStorage.getItem('skd45-jeda')||'{}');localStorage.setItem('skd45-jeda',JSON.stringify({sessions:(prev.sessions||0)+1,best:Math.max(prev.best||0,right),last:right,at:Date.now()}))}catch(e){}
  if(typeof recordRoadmapActivity==='function')recordRoadmapActivity('jeda',{right});
 }
 startBtn.addEventListener('click',start);
 skipBtn.addEventListener('click',openOpts);
})();
