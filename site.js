(function(){
  /* Kolejka: -1 = bieżący miesiąc wolny, 0 = bieżący zajęty, 1 = bieżący i następny zajęte. */
  var FREE_TAKEN_UNTIL = -1;
  /* Adres, na który przychodzą zgłoszenia z formularza (FormSubmit). */
  var FORM_EMAIL = 'eyeamadrian@gmail.com';

  var d = document, root = d.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  root.classList.add('js');

  /* miesiące */
  var M = ['styczeń','luty','marzec','kwiecień','maj','czerwiec','lipiec','sierpień','wrzesień','październik','listopad','grudzień'];
  var now = new Date(), m = now.getMonth();
  var cap = function(s){return s.charAt(0).toUpperCase()+s.slice(1)};
  var openIdx = (m + FREE_TAKEN_UNTIL + 1) % 12;
  if (FREE_TAKEN_UNTIL < 0) d.querySelectorAll('[data-past]').forEach(function(e){e.hidden = true});
  d.querySelectorAll('[data-slot-now]').forEach(function(e){e.textContent = cap(M[(m+Math.max(0,FREE_TAKEN_UNTIL))%12])});
  d.querySelectorAll('[data-slot-next]').forEach(function(e){e.textContent = M[openIdx]});
  var q = d.getElementById('queue'), html = '';
  if (q){
  for (var i=0;i<3;i++){
    var idx=(m+i)%12, taken = i<=FREE_TAKEN_UNTIL;
    html += '<div class="row"><span>'+cap(M[idx])+(idx<m?' '+(now.getFullYear()+1):'')+'</span><span class="pill '+(taken?'taken':'open')+'">'+(taken?'zajęte':'wolne')+'</span></div>';
  }
  q.innerHTML = html;
  }
  d.getElementById('yr').textContent = now.getFullYear();

  /* nagłówek: słowa wjeżdżają */
  var h1 = d.getElementById('h1');
  if (!reduce && h1 && h1.id === 'h1'){
    var n = 0;
    Array.prototype.slice.call(h1.childNodes).forEach(function(node){
      if (node.nodeType===3){
        var frag = d.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach(function(w){
          if (!w) return;
          if (/^\s+$/.test(w)){frag.appendChild(d.createTextNode(w));return}
          var o=d.createElement('span');o.className='w';var inner=d.createElement('span');inner.textContent=w;inner.style.setProperty('--i',n++);o.appendChild(inner);frag.appendChild(o);
        });
        node.parentNode.replaceChild(frag,node);
      } else if (node.classList && node.classList.contains('free')){
        var o=d.createElement('span');o.className='w';o.style.overflow='visible';var inner=d.createElement('span');inner.style.setProperty('--i',n++);
        node.parentNode.insertBefore(o,node);inner.appendChild(node);o.appendChild(inner);
      }
    });
  }

  /* nav: przyklejanie, postęp, aktywna sekcja */
  function setNavH(){ var ni=d.querySelector('.nav-in'); if(ni) root.style.setProperty('--navh', Math.round(ni.getBoundingClientRect().bottom)+'px'); }
  setNavH(); addEventListener('resize', setNavH);
  /* kotwice: treść sekcji zaczyna się tuż pod navbarem */
  d.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a[href^="#"]'); if(!a || a.hasAttribute('data-case')) return;
    var id = a.getAttribute('href').slice(1); if(!id) return;
    var sec = d.getElementById(id); if(!sec || sec.tagName === 'SYMBOL') return;
    var t = sec.querySelector('.shead, .faq-head, .contact-grid, .case-top') || sec;
    var nb = d.querySelector('.nav-in').getBoundingClientRect().bottom;
    var tr = getComputedStyle(t).transform, ty = 0;
    if (tr && tr !== 'none') ty = new DOMMatrix(tr).m42 * (parseFloat(getComputedStyle(d.querySelector('main')).zoom) || 1);
    var y = t.getBoundingClientRect().top - ty + scrollY - nb - 28;
    if (id === 'top') y = 0;
    e.preventDefault();
    scrollTo({top: Math.max(0, y), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
    history.replaceState(null, '', '#' + id);
  });
  var nav = d.getElementById('nav'), prog = d.querySelector('.progress'), mbar = d.getElementById('mbar');
  var hero = d.getElementById('hero'), contact = d.getElementById('kontakt');
  function Z(){ return parseFloat(getComputedStyle(d.querySelector('main')).zoom) || 1 }
  var ticking = false;
  function onScroll(){
    var y = scrollY, h = root.scrollHeight - innerHeight;
    nav.classList.toggle('is-stuck', y > 40);
    prog.style.setProperty('--p', h>0 ? (y/h).toFixed(4) : 0);
    var heroEnd = hero ? y + hero.getBoundingClientRect().bottom - 200 : 300;
    var cTop = contact ? contact.getBoundingClientRect().top : innerHeight;
    mbar.classList.toggle('show', y > heroEnd && cTop > innerHeight*.6);
    stepsProgress(); parallax();
    ticking = false;
  }
  addEventListener('scroll', function(){ if(!ticking){requestAnimationFrame(onScroll);ticking=true} }, {passive:true});

  var links = d.querySelectorAll('#links a'), hl = d.querySelector('.hl');
  links.forEach(function(a){
    a.addEventListener('mouseenter', function(){ hl.style.width=a.offsetWidth+'px'; hl.style.transform='translateX('+a.offsetLeft+'px)'; });
  });
  var secs = ['realizacje','dlaczego','jak','o-mnie','faq'].map(function(id){return d.getElementById(id)}).filter(Boolean);
  var so = new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ links.forEach(function(a){a.classList.toggle('is-active', a.getAttribute('href')==='#'+e.target.id)}) } });
  }, {rootMargin:'-45% 0px -50% 0px'});
  secs.forEach(function(s){so.observe(s)});

  /* menu mobilne */
  var burger = d.getElementById('burger'), mm = d.getElementById('mmenu');
  function setMenu(o){ root.classList.toggle('menu-open',o); burger.setAttribute('aria-expanded',o); burger.setAttribute('aria-label',o?'Zamknij menu':'Otwórz menu'); d.body.style.overflow=o?'hidden':''; }
  burger.addEventListener('click', function(){ setMenu(!root.classList.contains('menu-open')) });
  mm.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){setMenu(false)})});
  addEventListener('keydown', function(e){ if(e.key==='Escape') setMenu(false) });

  /* pojawianie się przy przewijaniu */
  /* elementy odsłaniane przez clip-path obserwujemy przez rodzica (sam element jest wtedy „niewidoczny” dla obserwatora) */
  var ro = new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ (e.target._rv || e.target).classList.add('in'); ro.unobserve(e.target) } }) }, {rootMargin:'0px 0px -8% 0px', threshold:0});
  d.querySelectorAll('.rv,.rv-l,.rv-r,.rv-clip').forEach(function(el){
    var r = el.getBoundingClientRect();
    if (r.top < innerHeight) { el.classList.add('in'); return; }
    var t = el;
    if (!el.classList.contains('rv')) { t = el.parentElement; t._rv = el; }
    ro.observe(t);
  });

  /* kroki: linia rośnie */
  var steps = d.getElementById('steps'), line = steps && steps.querySelector('.steps-line'), stepEls = steps ? steps.querySelectorAll('.step') : [];
  function stepsProgress(){
    if (!steps) return;
    var r = steps.getBoundingClientRect();
    var p = Math.min(1, Math.max(0, (innerHeight*.75 - r.top) / (r.height + innerHeight*.15)));
    line.style.setProperty('--sp', p.toFixed(3));
    stepEls.forEach(function(s,i){ s.classList.toggle('on', p > i/ (stepEls.length) + .02) });
  }
  /* paralaksa: zdjęcie w hero i okładki case'ów */
  var hp = d.getElementById('heroPhoto'), covers = d.querySelectorAll('.case-cover');
  function parallax(){
    if (reduce) return;
    if (hp) hp.style.setProperty('--hs', Math.min(.12, scrollY/innerHeight*.12).toFixed(4));
    covers.forEach(function(c){
      var r = c.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
      c.style.setProperty('--cs', (Math.max(0, Math.min(1, 1 - (r.top + r.height) / (innerHeight + r.height))) * .08).toFixed(4));
    });
  }
  onScroll();

  /* zdjęcie w "O mnie": ostre dopiero w środku ekranu */
  var ap = d.getElementById('aboutPhoto'), apImg = ap && ap.querySelector('img');
  function focusPhoto(){
    if (reduce || !ap) return;
    var r = ap.getBoundingClientRect();
    var dist = Math.abs((r.top + r.height/2) - innerHeight/2) / (innerHeight/2);
    var t = Math.min(1, Math.max(0, (dist - .12) / .8));
    apImg.style.setProperty('--blur', (t*14).toFixed(2)+'px');
    apImg.style.setProperty('--bz', (t*.08).toFixed(3));
    ap.style.setProperty('--vig', (t*.7).toFixed(2));
  }
  addEventListener('scroll', function(){ requestAnimationFrame(focusPhoto) }, {passive:true});
  addEventListener('resize', focusPhoto); focusPhoto();

  /* rój nanobotów na całej stronie: dryfuje z lekką paralaksą, krąży wokół kursora, nie podchodzi bliżej niż ~40 px */
  (function(){
    var cv = d.getElementById('swarm'); if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d'), W = 0, H = 0, P = [];
    var mouse = {x:0, y:0, on:false}, running = false, raf = 0, t0 = performance.now(), sy = scrollY;
    function count(){ return Math.round(Math.min(fine ? 300 : 110, W*H / (fine ? 4200 : 4600))); }
    function mk(){
      return {hx:Math.random(), hy:Math.random(), x:0, y:0, vx:0, vy:0, depth:.06 + Math.random()*.22,
        s: Math.random()<.12 ? 2.4 : 1.2 + Math.random()*1.1, a: .06 + Math.random()*.22, blue: Math.random()<.2,
        ph: Math.random()*6.283, r0: 46 + Math.random()*110, dir: Math.random()<.5?-1:1, sp: .35 + Math.random()*.7};
    }
    function home(p, t){
      var y = p.hy*H - sy*p.depth; y = ((y % H) + H) % H;
      return [p.hx*W + Math.sin(t*.00035*p.sp + p.ph)*16, y + Math.cos(t*.00042*p.sp + p.ph*1.3)*16];
    }
    function resize(){
      var dpr = Math.min(window.devicePixelRatio||1, 2);
      W = innerWidth; H = innerHeight; cv.width = Math.round(W*dpr); cv.height = Math.round(H*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
      var n = count();
      while (P.length < n){ var p = mk(), hm = home(p, 0); p.x = hm[0]; p.y = hm[1]; P.push(p); }
      P.length = n;
      if (reduce) draw(performance.now());
    }
    function draw(now){
      var t = now - t0, R = 260; ctx.clearRect(0,0,W,H); sy = scrollY;
      for (var i=0;i<P.length;i++){
        var p = P[i], hm = home(p, t), tx = hm[0], ty = hm[1], w = 0;
        if (Math.abs(ty - p.y) > H*.6){ p.y = ty; p.vy = 0; }
        if (mouse.on){
          var dx = p.x - mouse.x, dy = p.y - mouse.y, dist = Math.sqrt(dx*dx + dy*dy);
          if (dist < R){
            w = 1 - dist/R; w = w*w*(3-2*w);
            var th = p.ph + t*.00055*p.dir*p.sp, rr = p.r0 + Math.sin(t*.0011 + p.ph)*10;
            tx += (mouse.x + Math.cos(th)*rr - tx) * w * .92;
            ty += (mouse.y + Math.sin(th)*rr - ty) * w * .92;
            if (dist < 40){ var f = (40-dist)/40*1.4; p.vx += dx/(dist||1)*f; p.vy += dy/(dist||1)*f; }
          }
        }
        if (reduce){ p.x = tx; p.y = ty; }
        else { p.vx += (tx - p.x) * .011; p.vy += (ty - p.y) * .011; p.vx *= .9; p.vy *= .9; p.x += p.vx; p.y += p.vy; }
        ctx.globalAlpha = Math.min(1, p.a + w*.55);
        ctx.fillStyle = p.blue || w > .55 ? '#5b8cff' : '#c3cde6';
        ctx.fillRect(p.x, p.y, p.s, p.s);
      }
      ctx.globalAlpha = 1;
    }
    function loop(now){ draw(now); raf = requestAnimationFrame(loop); }
    function start(){ if (!running && !reduce && !d.hidden){ running = true; raf = requestAnimationFrame(loop); } }
    function stop(){ running = false; cancelAnimationFrame(raf); }
    resize(); start();
    addEventListener('resize', resize);
    if (reduce) addEventListener('scroll', function(){ requestAnimationFrame(function(){ draw(performance.now()) }) }, {passive:true});
    d.addEventListener('visibilitychange', function(){ d.hidden ? stop() : start(); });
    addEventListener('pointermove', function(e){ if (e.pointerType === 'mouse'){ mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = true; } }, {passive:true});
    d.documentElement.addEventListener('pointerleave', function(){ mouse.on = false; });
    addEventListener('pointerdown', function(e){
      var mx = e.clientX, my = e.clientY;
      for (var i=0;i<P.length;i++){ var p = P[i], dx = p.x-mx, dy = p.y-my, dd = Math.sqrt(dx*dx+dy*dy); if (dd < 220){ var f = (220-dd)/220*9; p.vx += dx/(dd||1)*f; p.vy += dy/(dd||1)*f; } }
    }, {passive:true});
  })();

  /* FAQ */
  d.querySelectorAll('.qa button').forEach(function(b){
    b.addEventListener('click', function(){
      var qa = b.parentNode, open = !qa.classList.contains('open');
      qa.classList.toggle('open', open); b.setAttribute('aria-expanded', open);
    });
  });

  if (fine && !reduce){
    /* magnetyczne przyciski */
    d.querySelectorAll('.mag').forEach(function(b){
      b.addEventListener('pointermove', function(e){
        var r = b.getBoundingClientRect(), z = Z(), x = (e.clientX - r.left)/z, y = (e.clientY - r.top)/z;
        b.style.setProperty('--mx', ((x - r.width/z/2)*.18)+'px');
        b.style.setProperty('--my', ((y - r.height/z/2)*.28)+'px');
        b.style.setProperty('--bx', x+'px'); b.style.setProperty('--by', y+'px');
      });
      b.addEventListener('pointerleave', function(){ b.style.setProperty('--mx','0px'); b.style.setProperty('--my','0px'); });
    });
    /* reflektor na kartach */
    d.querySelectorAll('.spot').forEach(function(c){
      c.addEventListener('pointermove', function(e){
        var r = c.getBoundingClientRect(), z = Z();
        c.style.setProperty('--x', ((e.clientX-r.left)/z)+'px'); c.style.setProperty('--y', ((e.clientY-r.top)/z)+'px');
      });
    });
    /* pochylenie kart realizacji i portretu */
    function tilt(el, target, max){
      el.addEventListener('pointermove', function(e){
        var r = el.getBoundingClientRect(), px = (e.clientX-r.left)/r.width - .5, py = (e.clientY-r.top)/r.height - .5;
        target.style.setProperty('--ry', (px*max)+'deg'); target.style.setProperty('--rx', (-py*max)+'deg');
      });
      el.addEventListener('pointerleave', function(){ target.style.setProperty('--ry','0deg'); target.style.setProperty('--rx','0deg'); });
    }
    d.querySelectorAll('.tilt').forEach(function(c){ tilt(c, c, 4) });
  }

  /* tekst na żądanie: karty i „więcej” */
  d.querySelectorAll('.rev').forEach(function(c){
    var b = c.querySelector('.rev-h');
    c.addEventListener('click', function(e){
      if (e.target.closest('a')) return;
      var o = !c.classList.contains('open'); c.classList.toggle('open', o); b.setAttribute('aria-expanded', o);
    });
  });
  d.querySelectorAll('.more-btn').forEach(function(b){
    var lbl = b.firstChild, orig = lbl && lbl.nodeType === 3 ? lbl.textContent : null;
    b.addEventListener('click', function(){
      var t = d.getElementById(b.getAttribute('aria-controls')), o = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', o); t.classList.toggle('open', o);
      if (orig) lbl.textContent = o ? 'Zwiń' : orig;
    });
  });

  /* pas realizacji: przeciąganie myszą, przyciski, pasek postępu */
  var rail = d.getElementById('rail');
  if (rail){
    var bar = d.getElementById('railBar'), rp = d.getElementById('railPrev'), rn = d.getElementById('railNext');
    var upd = function(){
      var max = rail.scrollWidth - rail.clientWidth, x = max > 0 ? rail.scrollLeft / max : 0, w = Math.min(1, rail.clientWidth / rail.scrollWidth);
      bar.style.width = (w*100) + '%'; bar.style.marginLeft = (x*(1-w)*100) + '%';
      rp.disabled = rail.scrollLeft < 4; rn.disabled = rail.scrollLeft > max - 4;
    };
    var step = function(dir){ var li = rail.querySelector('li'); rail.scrollBy({left: dir * (li.getBoundingClientRect().width + 20) / Z() * Z(), behavior: reduce ? 'auto' : 'smooth'}) };
    rp.addEventListener('click', function(){ step(-1) }); rn.addEventListener('click', function(){ step(1) });
    rail.addEventListener('scroll', function(){ requestAnimationFrame(upd) }, {passive:true});
    addEventListener('resize', upd); upd();
    var down = false, sx = 0, sl = 0, moved = 0;
    rail.addEventListener('pointerdown', function(e){ if (e.pointerType !== 'mouse') return; down = true; moved = 0; sx = e.clientX; sl = rail.scrollLeft; });
    addEventListener('pointermove', function(e){ if (!down) return; var dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx)); if (moved > 6) { rail.classList.add('drag'); rail.scrollLeft = sl - dx / Z(); } });
    addEventListener('pointerup', function(){ if (!down) return; down = false; setTimeout(function(){ rail.classList.remove('drag') }, 0); });
    rail.addEventListener('click', function(e){ if (moved > 6) { e.preventDefault(); moved = 0; } }, true);
  }

  /* podstrona: case w warstwie na cały ekran */
  var cs = d.getElementById('cs');
  if (cs){
    var items = Array.prototype.slice.call(cs.querySelectorAll('.cs-item')), cur = -1, last = null;
    var show = function(i, push){
      if (i < 0 || i >= items.length) return;
      items.forEach(function(it, k){ it.hidden = k !== i });
      cur = i; var it = items[i]; it.scrollTop = 0;
      d.getElementById('csN').textContent = String(i+1).padStart(2,'0') + ' / ' + String(items.length).padStart(2,'0');
      d.getElementById('csMeta').textContent = it.getAttribute('data-meta');
      var bgs = cs.querySelectorAll('.cs-bg img'), on = cs.querySelector('.cs-bg img.on'), nx = bgs[0] === on ? bgs[1] : bgs[0];
      var src = it.getAttribute('data-bg');
      if (!on || on.getAttribute('src') !== src){ nx.src = src; nx.classList.add('on'); if (on) on.classList.remove('on'); }
      d.getElementById('csPrev').disabled = i === 0; d.getElementById('csNext').disabled = i === items.length - 1;
      if (!cs.open){ if (cs.showModal) cs.showModal(); else cs.setAttribute('open',''); root.classList.add('cs-open'); }
      var h = '#' + it.dataset.slug;
      if (location.hash !== h) history[push ? 'pushState' : 'replaceState'](null, '', h);
      try { if (window.umami) umami.track('case-' + it.dataset.slug); } catch(e){}
    };
    var idx = function(slug){ for (var k=0;k<items.length;k++) if (items[k].dataset.slug === slug) return k; return -1; };
    var close = function(){ if (cs.open) cs.close(); };
    cs.addEventListener('close', function(){ root.classList.remove('cs-open'); cur = -1; if (location.hash) history.replaceState(null, '', location.pathname); if (last) last.focus(); });
    d.querySelectorAll('.tile[data-case]').forEach(function(a){
      a.addEventListener('click', function(e){ var k = idx(a.dataset.case); if (k < 0) return; e.preventDefault(); last = a; show(k, true); });
    });
    d.getElementById('csX').addEventListener('click', close);
    d.getElementById('csPrev').addEventListener('click', function(){ show(cur-1, false) });
    d.getElementById('csNext').addEventListener('click', function(){ show(cur+1, false) });
    cs.addEventListener('keydown', function(e){
      if (e.target.closest('input,textarea')) return;
      if (e.key === 'ArrowRight' && !e.target.closest('.win-view')) show(cur+1, false);
      if (e.key === 'ArrowLeft' && !e.target.closest('.win-view')) show(cur-1, false);
    });
    var fromHash = function(){ var k = idx(location.hash.slice(1)); if (k >= 0) show(k, false); else close(); };
    addEventListener('popstate', fromHash);
    if (location.hash) fromHash();
    /* znaczek „Przewiń” znika po pierwszym przewinięciu okienka */
    cs.querySelectorAll('.win-view').forEach(function(v){
      v.addEventListener('scroll', function(){ if (v.scrollTop > 40) v.closest('.win').classList.add('scrolled') }, {passive:true});
    });
    /* zakładki AM Flowers / Małgorzata: każde okienko ma swój scroll */
    cs.querySelectorAll('.tabs').forEach(function(t){
      var bs = t.querySelectorAll('button');
      bs.forEach(function(b){ b.addEventListener('click', function(){
        bs.forEach(function(x){ var on = x === b; x.setAttribute('aria-selected', on); d.getElementById(x.getAttribute('aria-controls')).hidden = !on; });
      }) });
    });
  }

  /* formularz */
  var form = d.getElementById('form'); if (!form) return;
  var msg = d.getElementById('msg'), contactIn = d.getElementById('kontakt-dane');
  var err = d.getElementById('err'), send = d.getElementById('send'), done = d.getElementById('done');
  d.querySelectorAll('#quick button').forEach(function(b){
    b.addEventListener('click', function(){
      d.querySelectorAll('#quick button').forEach(function(x){x.classList.remove('on')});
      b.classList.add('on');
      var t = b.getAttribute('data-t'), cur = msg.value;
      d.querySelectorAll('#quick button').forEach(function(x){ var s=x.getAttribute('data-t'); if(cur.indexOf(s)===0) cur=cur.slice(s.length) });
      msg.value = t + cur; msg.focus(); msg.setSelectionRange(msg.value.length, msg.value.length);
    });
  });
  form.addEventListener('submit', function(e){
    e.preventDefault(); err.textContent='';
    if (msg.value.trim().length < 5){ err.textContent='Napisz choć jedno zdanie o tym, czego potrzebujesz.'; msg.focus(); return; }
    var c = contactIn.value.trim();
    if (!/@/.test(c) && c.replace(/\D/g,'').length < 9){ err.textContent='Podaj numer telefonu (9 cyfr) albo adres e-mail, żebym mógł odpowiedzieć.'; contactIn.focus(); return; }
    send.classList.add('loading'); send.disabled = true;
    if (location.protocol === 'file:'){ setTimeout(function(){ send.classList.remove('loading'); send.disabled = false; err.textContent = 'Strona jest otwarta z pliku na dysku. Formularz wysyła wiadomości dopiero ze strony w internecie.'; }, 400); return; }
    if (/claude\.ai|claudeusercontent/.test(location.hostname)){ setTimeout(function(){ d.getElementById('done-txt').textContent='To podgląd strony. Na prawdziwej stronie wiadomość trafi na Twój e-mail.'; finish(true) }, 900); return; }
    var onNetlify = /netlify\.app$|mogetopomoge\.pl$/.test(location.hostname);
    if (onNetlify){
      fetch('/', {method:'POST', headers:{'Content-Type':'application/x-www-form-urlencoded'}, body: new URLSearchParams(new FormData(form)).toString()})
        .then(function(r){ if(!r.ok) throw new Error(r.status); finish(true) })
        .catch(function(){ finish(false) });
      return;
    }
    var payload = {
      wiadomosc: msg.value.trim(), kontakt: c,
      _subject: 'Nowe zgłoszenie z mogetopomoge.pl', _template: 'table', _captcha: 'false',
      _honey: d.getElementById('hp').value
    };
    fetch('https://formsubmit.co/ajax/' + FORM_EMAIL, {method:'POST', headers:{'Content-Type':'application/json', 'Accept':'application/json'}, body: JSON.stringify(payload)})
      .then(function(r){ return r.json().catch(function(){ return {} }).then(function(j){ if(!r.ok || String(j.success)!=='true') throw new Error(j.message || r.status); finish(true) }) })
      .catch(function(){ finish(false) });
  });
  function finish(ok){
    send.classList.remove('loading'); send.disabled = false;
    if (ok){ try{ if(window.umami) umami.track('formularz-wyslany'); }catch(e){} form.style.display='none'; done.classList.add('show'); }
    else { err.textContent='Nie udało się wysłać. Napisz na WhatsApp albo zadzwoń: 791 632 675.'; }
  }
})();
