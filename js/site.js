// Sprache umschalten (DE/EN); Auswahl wird im Browser gemerkt.
(function(){
  var root=document.documentElement, btns=document.querySelectorAll('.lang button');
  function set(l){
    root.dataset.lang=l; root.lang=l;
    btns.forEach(function(b){b.setAttribute('aria-pressed', b.dataset.set===l)});
    try{localStorage.setItem('al-lang',l)}catch(e){}
  }
  var saved=null; try{saved=localStorage.getItem('al-lang')}catch(e){}
  if(saved==='en'||saved==='de') set(saved);
  btns.forEach(function(b){b.addEventListener('click',function(){set(b.dataset.set)})});
})();
// Wechselnde Aussage unter dem Kopfbereich
(function(){
  if(!document.getElementById('claims')) return;
  var items=document.querySelectorAll('#claims h2'), dots=document.getElementById('claimDots'), cur=0, timer=null;
  var still=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function show(i){
    var n=(i+items.length)%items.length; if(n===cur) return;
    var old=items[cur]; old.classList.remove('on'); old.classList.add('out');
    setTimeout(function(){old.classList.remove('out')},750);
    items[n].classList.add('on'); cur=n; mark();
  }
  function mark(){Array.prototype.forEach.call(dots.children,function(d,i){d.setAttribute('aria-current',i===cur)})}
  function start(){if(still) return; stop(); timer=setInterval(function(){show(cur+1)},5000)}
  function stop(){if(timer) clearInterval(timer); timer=null}
  Array.prototype.forEach.call(items,function(_,i){var d=document.createElement('button');d.type='button';d.setAttribute('aria-label','Aussage '+(i+1));d.addEventListener('click',function(){show(i);start()});dots.appendChild(d)});
  var box=document.getElementById('claims');
  box.addEventListener('mouseenter',stop); box.addEventListener('mouseleave',start);
  mark(); start();
})();
// Klientenstimmen: Pfeile, Punkte, Pfeiltasten
(function(){
  if(!document.getElementById('track')) return;
  var t=document.getElementById('track'), items=t.children, dots=document.getElementById('dots'), cur=0;
  function go(i){cur=(i+items.length)%items.length; t.scrollTo({left:cur*t.clientWidth,behavior:'smooth'}); mark()}
  function mark(){Array.prototype.forEach.call(dots.children,function(d,i){d.setAttribute('aria-current',i===cur)})}
  Array.prototype.forEach.call(items,function(_,i){var d=document.createElement('button');d.type='button';d.setAttribute('aria-label','Feedback '+(i+1));d.addEventListener('click',function(){go(i)});dots.appendChild(d)});
  document.getElementById('prev').addEventListener('click',function(){go(cur-1)});
  document.getElementById('next').addEventListener('click',function(){go(cur+1)});
  t.addEventListener('keydown',function(e){if(e.key==='ArrowLeft'){e.preventDefault();go(cur-1)}if(e.key==='ArrowRight'){e.preventDefault();go(cur+1)}});
  t.addEventListener('scroll',function(){var i=Math.round(t.scrollLeft/t.clientWidth);if(i!==cur){cur=i;mark()}},{passive:true});
  mark();
})();
