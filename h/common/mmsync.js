/* 학생 기록 보관(v2): 학생 로그인 계정(vmm/<학생ID>)에 앱 기록을 함께 보관한다.
   - 이어가기(two): 미니모고(via_mm_h?_NNx_이름). 열릴 때 서버 기록과 합치고, 저장될 때 서버에 올린다. 더 진행된 쪽을 남기고 지우지 않는다.
   - 단어 모음(tri): 천일문S(sj_looked2_이름, sj_missed_이름). 다른 기기에서도 이어지고, 지운 단어는 되살리지 않는다(2026-12-22).
   - 거울(mirror): 더블보카 Core·Pro(dvc_·dvp_done/rv/exam/star/wl_..._이름). 올리기만 한다. 서버 기록을 이 기기로 되돌리지 않는다(선생님 초기화와 충돌 방지).
   선생님 미리보기(?t=1)와 학생이 아닌 로그인에서는 아무것도 하지 않는다. */
(function(){try{
  var W=window;if(W.__mms)return;W.__mms=1;
  var FAM=[{re:/^via_mm_h[123]_\d\d[ab]_(.+)$/,two:1},{re:/^dv[cp]_done_(.+)$/},{re:/^dv[cp]_rv_(.+)$/},{re:/^dv[cp]_exam_\d+_(.+)$/},{re:/^dv[cp]_star_(.+)_\d+$/},{re:/^dv[cp]_wl_[^_]+_(.+)$/},{re:/^sj_looked2_(.+)$/,tri:1},{re:/^sj_missed_(.+)$/,tri:1},{re:/^eobeop_sent_(.+)$/,tri:1},{re:/^mg2v:([^:]+):[^:]+$/,two:1,u:1}];
  function famOf(k){var i,m;for(i=0;i<FAM.length;i++){m=FAM[i].re.exec(k);if(m)return {n:m[1],two:!!FAM[i].two,u:!!FAM[i].u,tri:!!FAM[i].tri}}return null}
  function eq(a,b){return String(a).toLowerCase()===String(b).toLowerCase()}
  function score(s){try{var o=JSON.parse(s),n=0,k;if(o.sub&&typeof o.sub.s==='number')n+=1000;if(o.locked)n+=Object.keys(o.locked).length*10;
    if(o.res)for(k in o.res)n+=Object.keys(o.res[k]||{}).length;if(o.checks)for(k in o.checks)n+=Object.keys(o.checks[k]||{}).length;
    if(o.q&&o.q.length)for(k=0;k<o.q.length;k++)if(o.q[k]>0)n++;if(o.wt)n+=0.5+Math.min(+o.wt.tries||0,40)*0.01;return n}catch(e){return -1}}
  /* a=이 기기 기록, b=서버 기록. 더 진행된 쪽, 같으면 이 기기 것 */
  function pick(a,b){if(a==null)return b;if(b==null)return a;if(a===b)return a;return score(b)>score(a)?b:a}
  function union(a,b){if(a==null)return b;if(b==null)return a;try{var x=JSON.parse(a),y=JSON.parse(b);if(!Array.isArray(x)||!Array.isArray(y))return a;var o=x.slice(),i;for(i=0;i<y.length;i++)if(o.indexOf(y[i])<0)o.push(y[i]);return JSON.stringify(o)}catch(e){return a}}
  /* 단어 모음(천일문S) 합치기. b=지난번에 서버와 맞춘 내용, l=이 기기, s=서버. 어느 쪽에서든 지운 단어는 지운 채로, 새로 생긴 단어는 양쪽 다 살린다 */
  function tri(b,l,s){if(l==null)return s;if(s==null||l===s)return l;var B={},X,Y,o={},ch=false,h=Object.prototype.hasOwnProperty;
    try{X=JSON.parse(l);Y=JSON.parse(s);if(!X||!Y||typeof X!=='object'||typeof Y!=='object'||Array.isArray(X)||Array.isArray(Y))return l}catch(e){return l}
    try{B=(b&&JSON.parse(b))||{}}catch(e){B={}}
    Object.keys(X).forEach(function(k){if(h.call(Y,k)){var p=X[k],q=Y[k],a=+((p&&p.c)||p)||0,c=+((q&&q.c)||q)||0;if(c>a){o[k]=q;ch=true}else o[k]=p}else if(h.call(B,k))ch=true;else o[k]=X[k]});
    Object.keys(Y).forEach(function(k){if(!h.call(X,k)&&!h.call(B,k)){o[k]=Y[k];ch=true}});
    return ch?JSON.stringify(o):l}
  function bk(k){return 'mms_b|'+k}
  function mine(L,name){var a=[],i,k,f;for(i=0;i<L.length;i++){k=L.key(i);f=k&&famOf(k);if(f&&eq(f.n,name))a.push(k)}return a}
  /* 서버 m(문자열)을 이 기기와 합친다. local: 이 기기에서 바뀐 키(이어가기만), merged: 서버에 올릴 객체, same: 서버와 같음 */
  function merge(L,name,sm,setL,open){
    var srv={},ch=[],mg={};try{srv=sm?JSON.parse(sm):{}}catch(e){srv={}}
    Object.keys(srv).forEach(function(k){var f=famOf(k);if(f&&eq(f.n,name)&&typeof srv[k]==='string')mg[k]=srv[k]});
    mine(L,name).forEach(function(k){var v=L.getItem(k),f=famOf(k);if(v==null)return;mg[k]=f.tri?tri(L.getItem(bk(k)),v,mg[k]==null?null:mg[k]):f.two?(f.u?union(v,mg[k]==null?null:mg[k]):pick(v,mg[k]==null?null:mg[k])):v});
    if(typeof srv.__rs==='string')mg.__rs=srv.__rs;
    Object.keys(mg).forEach(function(k){var f=famOf(k);if(f&&(f.two||(f.tri&&open))&&L.getItem(k)!==mg[k]){ch.push(k);setL(k,mg[k])}if(f&&f.tri&&open&&typeof srv[k]==='string')setL(bk(k),srv[k])});
    return {local:ch,merged:mg,same:JSON.stringify(mg)===JSON.stringify(srv)};
  }
  /* 선생님 기록 버리기(2026-12-17): 서버 기록(m)의 __rs 에 [{k:'기록 키',id:'표시'}]를 두면, 그 학생 기기에서 처음 열릴 때 해당 키를 이 기기와 서버에서 지운다. 표시별로 한 번만 적용. */
  function applyRs(L,name,sm,setL,rmL){var o={},list=[],done=[],n=0;try{o=sm?JSON.parse(sm):{}}catch(e){o={}}
    try{list=JSON.parse(typeof o.__rs==='string'?o.__rs:'[]')}catch(e){list=[]}if(!Array.isArray(list))list=[];
    try{done=JSON.parse(L.getItem('mms_rs')||'[]')}catch(e){done=[]}if(!Array.isArray(done))done=[];
    list.forEach(function(x){if(!x||typeof x.k!=='string')return;var id=x.k+'|'+x.id,f=famOf(x.k);if(done.indexOf(id)>=0||!f||!eq(f.n,name))return;
      rmL(x.k);rmL(bk(x.k));delete o[x.k];done.push(id);n++});
    if(n)setL('mms_rs',JSON.stringify(done));
    return {sm:n?JSON.stringify(o):sm,n:n}}
  W.__mmsCore={tri:tri,bk:bk,score:score,pick:pick,union:union,merge:merge,mine:mine,famOf:famOf,applyRs:applyRs};
  if(W.__mmsTest)return;
  if(/[?&]t=1(&|$)/.test(location.search))return;
  var L;try{L=W.localStorage;L.length}catch(e){return}
  var SP=Storage.prototype,osi=SP.setItem,name='',ready=false,timer=0,busy=false,last='',io=null;
  function rawSet(k,v){osi.call(L,k,v)}
  SP.setItem=function(k,v){osi.apply(this,arguments);try{if(this===L&&ready&&name){var f=famOf(k);if(f&&eq(f.n,name))sched(1500)}}catch(e){}};
  function sched(ms){clearTimeout(timer);timer=setTimeout(push,ms)}
  function who(email){var m=/^n([0-9a-f]+)@vita\.local$/.exec(String(email||''));if(!m||m[1].length%2)return '';
    try{var h=m[1],b=new Uint8Array(h.length/2),i;for(i=0;i<b.length;i++)b[i]=parseInt(h.substr(i*2,2),16);return new TextDecoder().decode(b).replace(/\s+/g,'')}catch(e){return ''}}
  function push(){
    if(!io||busy||!name)return;busy=true;
    io.get().then(function(sm){
      var r=merge(L,name,sm,rawSet),s=JSON.stringify(r.merged),tb=[];
      mine(L,name).forEach(function(k){if(famOf(k).tri)tb.push([k,L.getItem(k)])});
      function based(){tb.forEach(function(x){if(x[1]!=null)rawSet(bk(x[0]),x[1])})}
      if(r.same){based();return}
      if(s==='{}'||s.length>350000)return;
      return io.set(s).then(function(){last=s;based()})
    }).catch(function(){}).then(function(){busy=false});
  }
  var V='https://www.gstatic.com/firebasejs/10.14.1/',CFG={apiKey:"AIzaSyC88G-OjMJOqVqnIVqunzh7fvk91wtKKnA",projectId:"h-roadmap",appId:"1:575520405083:web:b9f40b64cb0ae3d1a9317e"};
  Promise.all([import(V+'firebase-app.js'),import(V+'firebase-auth.js'),import(V+'firebase-firestore.js')]).then(function(M){
    var A=M[0],U=M[1],F=M[2];
    function app1(){try{return A.getApp('vita')}catch(e){return A.initializeApp(Object.assign({authDomain:"h-roadmap.firebaseapp.com"},CFG),'vita')}}
    var a1=app1(),au1=U.getAuth(a1);
    return au1.authStateReady().then(function(){
      if(au1.currentUser)return [au1.currentUser,a1];
      var a2;try{a2=A.getApp()}catch(e){a2=A.initializeApp(Object.assign({authDomain:"nolbada.github.io"},CFG))}
      var au2=U.getAuth(a2);return au2.authStateReady().then(function(){return au2.currentUser?[au2.currentUser,a2]:null})
    }).then(function(z){
      if(!z)return;var u=z[0],n=who(u.email);if(!n)return;
      var ref=F.doc(F.getFirestore(z[1]),'vmm',u.uid);
      io={get:function(){return F.getDoc(ref).then(function(s){return s.exists()?(s.data().m||''):''})},
          set:function(s){return F.setDoc(ref,{m:s,t:Date.now()})}};
      name=n;
      return io.get().then(function(sm){
        var ra=applyRs(L,name,sm,rawSet,function(k){L.removeItem(k)});sm=ra.sm;
        var r=merge(L,name,sm,rawSet,true);ready=true;
        if(ra.n){var SR=W.sessionStorage,rc=0;try{rc=+SR.getItem('mms-rs-n')||0;SR.setItem('mms-rs-n',String(rc+1))}catch(e){}
          return io.set(JSON.stringify(r.merged)).then(function(){if(rc<3)location.reload()});}
        if(r.local.length){var SS=W.sessionStorage,c=0,t0=0;try{c=+SS.getItem('mms-rn')||0;t0=+SS.getItem('mms-rt')||0}catch(e){}
          if(Date.now()-t0>60000)c=0;
          if(c<2){try{SS.setItem('mms-rn',String(c+1));SS.setItem('mms-rt',String(Date.now()))}catch(e){}location.reload();return}}
        if(!r.same)sched(2500);
      })
    })
  }).catch(function(){});
  W.addEventListener('pagehide',function(){clearTimeout(timer);push()});
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden'){clearTimeout(timer);push()}});
}catch(e){}})();

/* 별표 단어 저장·별표만 보기(2026-12-10): 단어 칸의 별표를 다시 누르면 빠지고, 별표 상태는 학생 계정(mst)에 저장된다. 나만의 단어장 기록은 건드리지 않는다. 단어 칸은 지문을 열 때 만들어지므로 화면 변화를 지켜보며 적용한다. */
(function(){try{
  var W=window;if(W.__mst)return;W.__mst=1;
  var G='https://www.gstatic.com/firebasejs/10.14.1/',CFG={apiKey:"AIzaSyC88G-OjMJOqVqnIVqunzh7fvk91wtKKnA",authDomain:"h-roadmap.firebaseapp.com",projectId:"h-roadmap",appId:"1:575520405083:web:b9f40b64cb0ae3d1a9317e"};
  var FF=null,REF=null,MST=null,only=false,btn=null,started=false,tm=null;
  function kk(b){return String(b.dataset.w||'')+'||'+String(b.dataset.m||'')}
  function cnt(){return document.querySelectorAll('.wdb.on').length}
  function paint(){var L=document.querySelectorAll('.wdb');for(var i=0;i<L.length;i++){if(MST&&MST[kk(L[i])]===1&&!L[i].__sd){L[i].__sd=1;L[i].classList.add('on')}L[i].style.display=(only&&!L[i].classList.contains('on'))?'none':''}if(btn)btn.textContent=only?'전체 보기':'별표만 보기 '+cnt()}
  function mk(){if(btn||!document.body)return;btn=document.createElement('button');btn.type='button';btn.style.cssText='position:fixed;right:10px;top:10px;z-index:9998;border:1px solid #c2392b;background:#fff;color:#c2392b;font-weight:700;font-size:13px;padding:7px 12px;border-radius:18px';btn.onclick=function(){only=!only;paint()};document.body.appendChild(btn)}
  function save(b){if(!REF||!FF)return;var on=b.classList.contains('on');if(MST)MST[kk(b)]=on?1:0;try{FF.updateDoc(REF,new FF.FieldPath('mst',kk(b)),on?1:0).catch(function(){})}catch(e){}}
  document.addEventListener('click',function(e){var b=e.target&&e.target.closest&&e.target.closest('.wdb');if(!b)return;b.__sd=1;setTimeout(function(){save(b);paint()},0)});
  function start(){if(started)return;started=true;
    Promise.all([import(G+'firebase-app.js'),import(G+'firebase-auth.js'),import(G+'firebase-firestore.js')]).then(function(M){var A=M[0],U=M[1],F=M[2],app;try{app=A.getApp('vita')}catch(e){app=A.initializeApp(CFG,'vita')}
      var au=U.getAuth(app);return au.authStateReady().then(function(){var u=au.currentUser;if(!u)return;FF=F;REF=F.doc(F.getFirestore(app),'vday',u.uid,'days','reg');return F.getDoc(REF).then(function(s){MST=(s.exists()&&s.data().mst)||{};paint()})})}).catch(function(){})}
  function tick(){tm=null;if(!document.querySelector('.wdb'))return;mk();start();paint()}
  function watch(){try{new MutationObserver(function(){if(tm)return;tm=setTimeout(tick,200)}).observe(document.documentElement,{childList:true,subtree:true})}catch(e){}tick()}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watch);else watch();
}catch(e){}})();

/* 단어 공부 단계: 0 단어 테스트 앞에 붙는 공부 화면. 별표는 mst(별표 지도)와 같은 곳에 저장하고 별표만 모아 볼 수 있다. 시험 기록·나만의 단어장은 건드리지 않는다. */
(function(){try{
  var W=window;if(W.__mss)return;W.__mss=1;
  var G='https://www.gstatic.com/firebasejs/10.14.1/',CFG={apiKey:"AIzaSyC88G-OjMJOqVqnIVqunzh7fvk91wtKKnA",authDomain:"h-roadmap.firebaseapp.com",projectId:"h-roadmap",appId:"1:575520405083:web:b9f40b64cb0ae3d1a9317e"};
  var FF=null,REF=null,MS={},only=false,loaded=false,tm=null,HIDE=/\/minimock\/h[123]\//.test(location.pathname);
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function load(){if(loaded)return;loaded=true;
    Promise.all([import(G+'firebase-app.js'),import(G+'firebase-auth.js'),import(G+'firebase-firestore.js')]).then(function(M){var A=M[0],U=M[1],F=M[2],app;try{app=A.getApp('vita')}catch(e){app=A.initializeApp(CFG,'vita')}
      var au=U.getAuth(app);return au.authStateReady().then(function(){var u=au.currentUser;if(!u)return;FF=F;REF=F.doc(F.getFirestore(app),'vday',u.uid,'days','reg');return F.getDoc(REF).then(function(s){var m=(s.exists()&&s.data().mst)||{};for(var k in m)if(!(k in MS))MS[k]=m[k];paint()})})}).catch(function(){})}
  function words(){var o=[],seen={},idx={};try{WORDS.sets.forEach(function(S){S.words.forEach(function(x){idx[x.w]=x})})}catch(e){}try{wtBuild().forEach(function(q){var h=String(q.h||q.q||'');if(!h||seen[h]||idx[h])return;seen[h]=1;var x={};o.push({w:h,m:x.m||q.m||'',s:x.s||null,a:x.a||null})})}catch(e){}o.sort(function(a,b){return String(a.w).toLowerCase()<String(b.w).toLowerCase()?-1:1});return o}
  function K(x){return String(x.w||'')+'||'+String(x.m||'')}
  function box(){return document.querySelector('#app > .wrap')}
  function cnt(){var n=0;words().forEach(function(x){if(MS[K(x)]===1)n++});return n}
  function paint(){var b=box();if(!b||!b.querySelector('.mss'))return;
    var L=b.querySelectorAll('.mss-r');for(var i=0;i<L.length;i++){var on=MS[L[i].dataset.k]===1;L[i].querySelector('.mss-s').textContent=on?'★':'☆';L[i].querySelector('.mss-s').style.color=on?'#c2392b':'#9aa5ba';L[i].style.display=(only&&!on)?'none':''}
    var t=b.querySelector('.mss-f');if(t)t.textContent=only?'전체 보기':'별표만 보기 '+cnt()}
  function show(){load();var b=box();if(!b)return;var ws=words();
    var h='<div class="band"><span class="bn">0</span><div><b>단어 공부</b><small>'+ws.length+'개</small></div></div>';
    h+='<div class="mss" translate="no" lang="en" style="padding-bottom:30px"><div style="display:flex;gap:8px;margin:10px 0;position:sticky;top:0;background:#fff;padding:8px 0;z-index:5"><button type="button" class="mss-f" style="flex:1;border:1px solid #c2392b;background:#fff;color:#c2392b;font-weight:700;font-size:14px;padding:10px 0;border-radius:12px"></button><button type="button" class="mss-g" style="flex:1;border:0;background:#2F5BD3;color:#fff;font-weight:700;font-size:14px;padding:10px 0;border-radius:12px">시험 보러 가기</button></div>'+(HIDE?'<style>.mss .mss-m{display:none}.mss .mss-r.op .mss-m,.mss.all .mss-m{display:block}.mss .mss-r{cursor:pointer}</style><button type="button" class="mss-v" style="display:block;width:100%;border:1px solid #c5ccdb;background:#fff;color:#3a4558;font-weight:700;font-size:14px;padding:10px 0;border-radius:12px;margin:0 0 10px">뜻 모두 보기</button>':'');
    ws.forEach(function(x){
      h+='<div class="mss-r" data-k="'+esc(K(x))+'" style="display:flex;align-items:flex-start;gap:10px;border:1px solid #dde3ee;border-radius:12px;padding:10px 12px;margin-bottom:8px;background:#fff"><div style="flex:1;min-width:0"><div style="font-size:16px;font-weight:700">'+esc(x.w)+'</div><div lang="ko" class="mss-m" style="font-size:14px;color:#1b2433;margin-top:2px">'+esc(x.m)+'</div>';
      if(x.s)h+='<div class="mss-m" style="font-size:13px;color:#5a6b7a;margin-top:4px">= '+esc(x.s[0])+' <span lang="ko">'+esc(x.s[1])+'</span></div>';
      if(x.a)h+='<div class="mss-m" style="font-size:13px;color:#5a6b7a;margin-top:2px">↔ '+esc(x.a[0])+' <span lang="ko">'+esc(x.a[1])+'</span></div>';
      h+='</div><button type="button" class="mss-s" style="flex:none;border:0;background:none;font-size:26px;line-height:1;padding:2px 4px">☆</button></div>'});
    h+='</div>';b.innerHTML=h;paint();window.scrollTo(0,0)}
  document.addEventListener('click',function(e){var t=e.target;if(!t||!t.closest)return;
    var o=t.closest('.mss-open');if(o){e.stopPropagation();only=false;show();return}
    var b=box();if(!b||!b.querySelector('.mss'))return;
    if(t.closest('.mss-g')){try{renderWt()}catch(x){location.reload()}return}
    if(t.closest('.mss-f')){only=!only;paint();return}
    var v=t.closest('.mss-v');if(v){var m0=b.querySelector('.mss');m0.classList.toggle('all');v.textContent=m0.classList.contains('all')?'뜻 가리기':'뜻 모두 보기';return}
    var s=t.closest('.mss-s');if(!s&&HIDE){var r2=t.closest('.mss-r');if(r2){r2.classList.toggle('op');return}}
    if(s){var r=s.closest('.mss-r'),k=r.dataset.k,on=MS[k]===1?0:1;MS[k]=on;paint();if(REF&&FF){try{FF.updateDoc(REF,new FF.FieldPath('mst',k),on).catch(function(){})}catch(x){}}}
  },true);
  function tick(){tm=null;var bt=document.querySelector('#app .wt-bt');if(!bt||bt.querySelector('.mss-open'))return;var bn=document.querySelector('#app .band .bn');if(!bn||bn.textContent.trim()!=='0')return;
    var x=document.createElement('button');x.type='button';x.className='wt-b mss-open';x.textContent='단어 공부';bt.insertBefore(x,bt.firstChild)}
  function watch(){try{new MutationObserver(function(){if(tm)return;tm=setTimeout(tick,150)}).observe(document.documentElement,{childList:true,subtree:true})}catch(e){}tick()}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watch);else watch();
}catch(e){}})();

/* 단어 출처 번호(흐린 회색) */
;(function(){try{var SRC=null,busy=false;
function map(){if(SRC)return SRC;SRC={};try{Object.keys(DW).sort().forEach(function(k){DW[k].forEach(function(e){[e[0],e[2]].forEach(function(t){if(t&&!(t in SRC))SRC[t]=k})})})}catch(x){}return SRC}
function lab(t){var k=map()[String(t).trim()];return k?(parseInt(k,10)+'번'):''}
function deco(){if(busy)return;busy=true;try{var a=document.getElementById('app');if(a){var L=a.querySelectorAll('.wt-q:not([data-sl]),.wt-r > b:not([data-sl]),.mss-r > div > div:first-child:not([data-sl])');for(var i=0;i<L.length;i++){var e=L[i];e.setAttribute('data-sl','1');var l=lab(e.textContent);if(l){var s=document.createElement('span');s.className='mss-sl';s.textContent=l;s.style.cssText='font-size:11px;font-weight:400;color:#b3bbc8;margin-left:6px;white-space:nowrap';e.appendChild(s)}}}}finally{busy=false}}
function go(){try{new MutationObserver(deco).observe(document.body,{childList:true,subtree:true})}catch(e){}deco()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
}catch(e){}})();
