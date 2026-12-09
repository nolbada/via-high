/* 미니모고 기록 이어가기: 학생 로그인 계정(vmm/<학생ID>)에 미니모고 기록을 함께 보관한다.
   기기 안 기록(localStorage via_mm_h?_NNx_이름)은 그대로 쓰고, 열릴 때 서버 기록과 합치고, 저장될 때 서버에 올린다.
   선생님 미리보기(?t=1)와 학생이 아닌 로그인에서는 아무것도 하지 않는다. 기록은 어느 쪽도 지우지 않고 더 진행된 쪽을 남긴다. */
(function(){try{
  var W=window;if(W.__mms)return;W.__mms=1;
  var RE=/^via_mm_h[123]_\d\d[ab]_(.+)$/;
  function score(s){try{var o=JSON.parse(s),n=0,k;if(o.sub&&typeof o.sub.s==='number')n+=1000;if(o.locked)n+=Object.keys(o.locked).length*10;
    if(o.res)for(k in o.res)n+=Object.keys(o.res[k]||{}).length;if(o.checks)for(k in o.checks)n+=Object.keys(o.checks[k]||{}).length;
    if(o.q&&o.q.length)for(k=0;k<o.q.length;k++)if(o.q[k]>0)n++;return n}catch(e){return -1}}
  /* a=이 기기 기록, b=서버 기록. 더 진행된 쪽, 같으면 이 기기 것 */
  function pick(a,b){if(a==null)return b;if(b==null)return a;if(a===b)return a;return score(b)>score(a)?b:a}
  function mine(L,name){var a=[],i,k,m;for(i=0;i<L.length;i++){k=L.key(i);m=k&&RE.exec(k);if(m&&m[1]===name)a.push(k)}return a}
  /* 서버 m(문자열)을 이 기기와 합친다. {local:바뀐 키 목록, merged:서버에 올릴 객체} */
  function merge(L,name,sm,setL){
    var srv={},ch=[],mg={},k;try{srv=sm?JSON.parse(sm):{}}catch(e){srv={}}
    Object.keys(srv).forEach(function(k){var m=RE.exec(k);if(m&&m[1]===name&&typeof srv[k]==='string')mg[k]=srv[k]});
    mine(L,name).forEach(function(k){var v=L.getItem(k);if(v!=null)mg[k]=pick(v,mg[k]==null?null:mg[k])});
    Object.keys(mg).forEach(function(k){if(L.getItem(k)!==mg[k]){ch.push(k);setL(k,mg[k])}});
    return {local:ch,merged:mg,same:JSON.stringify(mg)===JSON.stringify(srv)};
  }
  W.__mmsCore={score:score,pick:pick,merge:merge,mine:mine,RE:RE};
  if(W.__mmsTest)return;
  if(/[?&]t=1(&|$)/.test(location.search))return;
  var L;try{L=W.localStorage;L.length}catch(e){return}
  var SP=Storage.prototype,osi=SP.setItem,name='',ready=false,timer=0,busy=false,last='',io=null;
  function rawSet(k,v){osi.call(L,k,v)}
  SP.setItem=function(k,v){osi.apply(this,arguments);try{if(this===L&&ready&&name&&RE.test(k)&&RE.exec(k)[1]===name)sched(1500)}catch(e){}};
  function sched(ms){clearTimeout(timer);timer=setTimeout(push,ms)}
  function who(email){var m=/^n([0-9a-f]+)@vita\.local$/.exec(String(email||''));if(!m||m[1].length%2)return '';
    try{var h=m[1],b=new Uint8Array(h.length/2),i;for(i=0;i<b.length;i++)b[i]=parseInt(h.substr(i*2,2),16);return new TextDecoder().decode(b).replace(/\s+/g,'')}catch(e){return ''}}
  function push(){
    if(!io||busy||!name)return;busy=true;
    io.get().then(function(sm){
      var r=merge(L,name,sm,rawSet),s=JSON.stringify(r.merged);
      if(s==='{}'||s.length>350000||r.same)return;
      return io.set(s).then(function(){last=s})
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
        var r=merge(L,name,sm,rawSet);ready=true;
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
