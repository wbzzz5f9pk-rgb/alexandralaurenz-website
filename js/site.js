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
  function start(){stop(); timer=setInterval(function(){show(cur+1)},5000)}
  function stop(){if(timer) clearInterval(timer); timer=null}
  Array.prototype.forEach.call(items,function(_,i){var d=document.createElement('button');d.type='button';d.setAttribute('aria-label',(document.documentElement.lang==='en'?'Statement ':'Aussage ')+(i+1));d.addEventListener('click',function(){show(i);start()});dots.appendChild(d)});
  var box=document.getElementById('claims');
  if(window.matchMedia&&window.matchMedia('(hover: hover) and (pointer: fine)').matches){box.addEventListener('mouseenter',stop); box.addEventListener('mouseleave',start)}
  var x0=null; box.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});
  box.addEventListener('touchend',function(e){if(x0===null) return; var dx=e.changedTouches[0].clientX-x0; x0=null; if(Math.abs(dx)>40){show(cur+(dx<0?1:-1)); start()}},{passive:true});
  document.addEventListener('visibilitychange',function(){if(document.hidden) stop(); else start()});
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
// Sanftes Einblenden beim Laden und Scrollen
(function(){
  var still=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(still||!('IntersectionObserver' in window)) return;
  var plan=[
    ['.hero2 h1','down',0],['.hero2 .tag','up',300],['.hero2 .script','fade',600],['.hero2 .down','fade',900],
    ['.page-hero > .eyebrow','down',0],['.page-hero h1','down',100],['.page-hero .script','fade',400],
    ['.wash .statement','fade',0],['.about .ttl','up',0],['.about .peek','up',150],
    ['.cards > .kick, .cards > .ttl','up',0],['.card','up','s'],
    ['.split-l','left',0],['.feat','up','s'],
    ['.aboutx-t','left',0],['.aboutx-p','right',150],
    ['.steps h2','up',0],['.steps li','up','s'],
    ['.voices h2','fade',0],['.voices .slider','fade',200],
    ['.cta2 > *','up','s'],['.cta','up',0],
    ['.why > *','up','s'],['.faq > *','up','s'],['.me','up',0],['.terms','up',0],['.bio-photo','left',0],['.bio-text','right',150],
    ['.facts','up',0],['.probe','up',0],['.contact > *','up','s'],['.next','up',0]
  ];
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){
      if(!e.isIntersecting) return;
      var el=e.target; io.unobserve(el); el.classList.add('in');
      var wait=(parseInt(el.dataset.rvDelay,10)||0)+1100;
      setTimeout(function(){el.classList.remove('rv','rv-up','rv-down','rv-left','rv-right','rv-fade','in'); el.style.transitionDelay=''},wait);
    });
  },{threshold:.12,rootMargin:'0px 0px -6% 0px'});
  plan.forEach(function(p){
    var list=document.querySelectorAll(p[0]);
    Array.prototype.forEach.call(list,function(el,i){
      if(el.classList.contains('rv')||getComputedStyle(el).display==='none') return;
      var d=p[2]==='s'?Math.min(i,5)*130:p[2];
      el.dataset.rvDelay=d; el.style.transitionDelay=d+'ms';
      el.classList.add('rv','rv-'+p[1]); io.observe(el);
    });
  });
})();

// Anlesen und aufklappen: "Was ist ein Ghostwriter?"
(function(){
  var box=document.getElementById('gwText'); if(!box) return;
  var btn=document.querySelector('.peek-btn'); if(!btn) return;
  box.classList.add('peek-on'); btn.hidden=false;
  btn.addEventListener('click',function(){
    var open=box.classList.toggle('open');
    btn.setAttribute('aria-expanded',open);
    box.style.maxHeight=open?box.scrollHeight+'px':'';
    if(!open){var r=box.parentNode.getBoundingClientRect(); if(r.top<0) window.scrollBy({top:r.top-20,behavior:'smooth'})}
  });
  window.addEventListener('resize',function(){if(box.classList.contains('open')) box.style.maxHeight=box.scrollHeight+'px'});
})();
