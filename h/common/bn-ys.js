(function(){var O=window.BN1205R,CI='①②③④⑤⑥',P={};
function e(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function bl(s){return e(s).replace('(A) ______','<b>(A) ______</b>').replace('(B) ______','<b>(B) ______</b>')}
function ps(L){if(!P[L])P[L]=fetch('../'+L+'/sx-data.js').then(function(r){return r.text()}).then(function(t){return JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1)).passages});return P[L]}
window.BN1205R=function(p,school){var m=/^ys([34])$/.exec(p),Y=window.BNYS&&window.BNYS[school];if(!m||!Y||!Y['L'+m[1]])return O(p,school);
var L='L'+m[1],Q=Y[L],nm=m[1]+'과 최종점검 요약문 완성',T='비밀노트 12/5(토) · '+school+' '+nm+' 정답·해설',secs='',cards='',n=0;
for(var s=0;s<5;s++){var ch='';for(var k=0;k<4;k++){var q=Q[s*4+k],o=q[2],a=q[3],lab=(s+1)+'-'+(k+1);n++;var w=o[a-1].split('|');
ch+='<a class="chip" id="c'+n+'" href="#q'+n+'"><i>'+lab+'</i><b>'+CI[a-1]+'</b></a>';
var ops=o.map(function(x,i){var y=x.split('|'),t=CI[i]+' (A) '+e(y[0])+' – (B) '+e(y[1]);return i+1===a?'<p style="margin:3px 0;font-weight:700"><span class="ok">'+t+'</span></p>':'<p style="margin:3px 0">'+t+'</p>'}).join('');
var ev=q[4].map(function(x){return '<p style="margin:6px 0"><span lang="en">‘'+e(x[0])+'’</span><br>('+e(x[1])+')</p>'}).join('');
cards+='<div class="sc" id="q'+n+'"><div class="sh"><span class="sno">'+lab+'</span><span class="qtype">세트 '+(s+1)+' · 지문 '+CI[q[0]]+'</span></div><p class="choice" lang="en">'+bl(q[1])+'</p>'+ops+'<div class="ans">정답: '+CI[a-1]+' (A) '+e(w[0])+' – (B) '+e(w[1])+'</div><h4>본문 근거</h4>'+ev+'<h4>해설</h4><p>'+e(q[5])+'</p><h4>다른 보기는 왜 안 될까요?</h4><p>'+e(q[6])+'</p><details class="bd" data-pi="'+q[0]+'"><summary>지문 전체 보기 (문장 번호 · 해석)</summary><div class="bt"></div></details><p class="top"><a href="#c'+n+'">▲ 빠른정답 '+lab+'으로</a></p></div>'}
secs+='<div class="qsec"><h3>세트 '+(s+1)+'</h3><div class="qrow"><div class="chips">'+ch+'</div></div></div>'}
document.title=T;
document.body.innerHTML='<div class="wrap" translate="no"><a class="back" href="../index.html">← '+school+' 정답 목록</a><h1 id="top">'+e(T)+'</h1><p class="lede">20문항</p><h2 class="sec" id="quick">빠른정답</h2>'+secs+cards+'<p style="text-align:center;margin:28px 0 8px"><a href="../index.html" style="display:inline-block;padding:12px 22px;border:1.5px solid var(--line);border-radius:22px;color:var(--sub);font-weight:700">목록으로</a></p></div><div style="height:72px"></div><a class="fab qfab" href="#quick" onclick="return qback()" style="position:fixed;right:12px;bottom:12px;z-index:9999;background:#0f766e;color:#fff;font:700 14px/1 sans-serif;padding:12px 16px;border-radius:22px">▲ 빠른정답</a>';
window.qback=function(){try{var cs=document.querySelectorAll('.sc'),y=window.innerHeight*0.35,c=0;for(var i=0;i<cs.length;i++){if(cs[i].getBoundingClientRect().top<=y)c=i+1;else break}var t=c?document.getElementById('c'+c):document.getElementById('quick');if(t){t.scrollIntoView({block:'center'});if(c)history.replaceState(null,'','#c'+c)}return false}catch(x){return true}};
Array.prototype.forEach.call(document.querySelectorAll('details.bd'),function(d){d.addEventListener('toggle',function(){if(!d.open||d.dataset.f)return;d.dataset.f=1;ps(L).then(function(a){var x=a[+d.dataset.pi];d.querySelector('.bt').innerHTML=x.en.map(function(s,i){return '<p style="margin:6px 0"><b>'+(i+1)+'.</b> <span lang="en">'+e(s)+'</span> ('+e(x.ko[i])+')</p>'}).join('')}).catch(function(){d.dataset.f=''})})});
var s=document.createElement('script');s.src='../../common/prog.js?v=261019';s.onload=function(){try{PG.bar('key:bn1205:'+p,'확인했어요')}catch(x){}};document.body.appendChild(s);
if(location.hash){var t=document.getElementById(location.hash.slice(1));if(t)t.scrollIntoView({block:'center'})}
}})();
