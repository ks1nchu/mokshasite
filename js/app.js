var T=[],PH=[],MP=[],ALL=[];
var $=function(i){return document.getElementById(i)};
var dlg=$("dlg");
function openWord(w){
  dlg.innerHTML='<div class="pic">'+w.e+'</div><h3>'+w.m+'</h3><div>'+w.r+'</div>'+(w.x?'<p class="ex">'+w.x+'</p>':'')+'<button class="close">Закрыть</button>';
  dlg.querySelector(".close").onclick=function(){dlg.close()};
  dlg.showModal();
}
function card(w){
  var c=document.createElement("div");c.className="card";
  c.innerHTML='<b>'+w.m+'</b><span>'+w.r+'</span><div class="pic">'+w.e+'</div><button class="more">Подробнее</button>';
  c.querySelector(".more").onclick=function(){openWord(w)};return c;
}
function renderTopic(t){
  var s=$("topic");
  s.innerHTML='<h2>'+t.n+'</h2><p class="sub">'+t.d+' <a href="#dict">Словарь всех слов находится здесь.</a></p><div class="cards"></div><a href="#lexicon">К списку тем</a>';
  t.w.forEach(function(w){s.querySelector(".cards").appendChild(card(w))});
}
function renderPh(x,href,label){
  $("topic").innerHTML="<h2>"+x.n+"</h2><p class=\"sub\">"+x.d+"</p>"+x.h+"<p><a href=\"#"+href+"\">"+label+"</a></p>";
}
function renderPart(x){
  var t="<h2>"+x.n+"</h2><p class=\"sub\">"+x.d+"</p>";
  if(x.h){$("topic").innerHTML=t+x.h+"<p><a href=\"#morphology\">К списку частей речи</a></p>";return}
  $("topic").innerHTML=t+"<div class=\"tiles\">"+x.s.map(function(y){return "<a class=\"tile\" href=\"#"+y.id+"\"><h3>"+y.n+"</h3><p>"+y.d+"</p></a>"}).join("")+"</div><p style=\"margin-top:20px\"><a href=\"#morphology\">К списку частей речи</a></p>";
}
var views=["home","grammar","phonetics","morphology","lexicon","topic","dict","library","account"];
function route(){
  if(!T.length)return;
  var h=location.hash.slice(1),t=T.filter(function(x){return x.id===h})[0];
  var ph=PH.filter(function(x){return x.id===h})[0];
  if(t){renderTopic(t);h="topic"}
  var mo=null,mp=null;
  MP.forEach(function(q){if(q.id===h)mp=q;(q.s||[]).forEach(function(y){if(y.id===h){mo=y;mo.part=q}})});
  if(ph){renderPh(ph,"phonetics","К списку тем фонетики");h="topic"}
  if(mo){renderPh(mo,mo.part.id,"К теме «"+mo.part.n+"»");h="topic"}
  if(mp){renderPart(mp);h="topic"}
  $("topic").className=(ph||mo||(mp&&mp.h))?"ph":"";
  if(views.indexOf(h)<0)h="home";
  views.forEach(function(v){$(v).hidden=v!==h});
  $("menu").hidden=true;$("mb").setAttribute("aria-expanded","false");
  window.scrollTo(0,0);
}
window.addEventListener("hashchange",route);
$("mb").onclick=function(){var o=$("menu").hidden;$("menu").hidden=!o;this.setAttribute("aria-expanded",String(o));$("res").hidden=true};
document.addEventListener("keydown",function(e){if(e.key==="Escape"){$("menu").hidden=true;$("res").hidden=true}});
$("q").oninput=function(){
  var v=this.value.trim().toLowerCase(),r=$("res");
  if(!v){r.hidden=true;return}
  var m=ALL.filter(function(w){return w.m.toLowerCase().indexOf(v)>=0||w.r.toLowerCase().indexOf(v)>=0}).slice(0,6);
  r.innerHTML="";
  if(!m.length)r.innerHTML='<div style="padding:10px 12px;color:var(--muted)">Ничего не найдено</div>';
  m.forEach(function(w){var b=document.createElement("button");b.textContent=w.m+" — "+w.r;b.onclick=function(){r.hidden=true;openWord(w)};r.appendChild(b)});
  r.hidden=false;$("menu").hidden=true;
};

function init(){
  ALL=[];T.forEach(function(t){t.w.forEach(function(w){ALL.push(w)})});
  $("topics").innerHTML=T.map(function(t){return '<a class="tile" href="#'+t.id+'"><h3>'+t.n+'</h3><p>Слов: '+t.w.length+'</p></a>'}).join("");
  $("dl").innerHTML=ALL.map(function(w){return '<li><b>'+w.m+'</b><span>'+w.r+'</span></li>'}).join("");
  $("pl").innerHTML=PH.map(function(x){return "<a class=\"tile\" href=\"#"+x.id+"\"><h3>"+x.n+"</h3><p>"+x.d+"</p></a>"}).join("");
  $("ml").innerHTML=MP.map(function(x){return "<a class=\"tile\" href=\"#"+x.id+"\"><h3>"+x.n+"</h3><p>"+x.d+"</p></a>"}).join("");
  route();
}
Promise.all(["lexicon","phonetics","morphology"].map(function(n){
  return fetch("data/"+n+".json").then(function(r){if(!r.ok)throw new Error(n);return r.json()});
})).then(function(d){T=d[0];PH=d[1];MP=d[2];init()}).catch(function(){
  document.querySelector("main").innerHTML="<p>Не удалось загрузить данные. Сайт нужно открывать через интернет-адрес (хостинг) или локальный сервер, а не как файл с компьютера.</p>";
});
