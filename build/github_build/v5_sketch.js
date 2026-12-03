/* ================= ISO-ENVAS Pipeline v5.1 · Cuaderno de dibujo con páginas ilimitadas =================
   Sustituye al lienzo de una sola pantalla de «Dibujar» (Apuntes) y «A mano» (Inicio).
   - Hojas verticales continuas: al desplazar hacia arriba van apareciendo páginas nuevas, sin límite.
   - El dedo dibuja; para desplazar: deslizar por la franja derecha (⇕), usar dos dedos, o activar «Desplazar».
   - Si se detecta un lápiz, la mano deja de pintar y el dedo desplaza la hoja (como en las notas manuscritas).
   - Solo se dibujan en memoria las páginas visibles (las demás se liberan) para no agotar la memoria del móvil.
   - Al pulsar «Añadir» se genera un PNG por cada página con contenido (las vacías se descartan).
   API: window.__v5sketch(onSave, {toast, svg}) → onSave(blob, indice, total) por cada página. */
(function(){
  "use strict";
  var CSS=''+
  '.v5sk .v5skBody{flex:1; position:relative; min-height:0;}'+
  '.v5sk .v5skScroll{position:absolute; inset:0; overflow-y:auto; overflow-x:hidden; -webkit-overflow-scrolling:touch; background:#0E1A30; touch-action:pan-y; overscroll-behavior:contain;}'+
  '.v5sk .v5skPages{padding:12px 44px 40px 12px; box-sizing:border-box;}'+
  '.v5sk .v5skPg{position:relative; margin:0 auto 14px; background:#fff; border-radius:3px; box-shadow:0 2px 14px rgba(0,0,0,.35);}'+
  '.v5sk .v5skPg canvas{position:absolute; inset:0; width:100%; height:100%; display:block; touch-action:none; border-radius:3px;}'+
  '.v5sk .v5skScroll.finger .v5skPg canvas{touch-action:pan-y;}'+
  '.v5sk .v5skPg .n{position:absolute; right:8px; bottom:6px; font:600 11px system-ui,sans-serif; color:#9AA8BF; pointer-events:none;}'+
  '.v5sk .v5skRail{position:absolute; top:0; bottom:0; right:0; width:40px; pointer-events:none;}'+
  '.v5sk .v5skRailIn{height:100%; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:6px; color:#8FA3C7; font:700 11px system-ui,sans-serif;}'+
  '.v5sk .v5skRailIn i{display:block; width:4px; flex:0 0 38%; border-radius:4px; background:repeating-linear-gradient(#3A5C95 0 6px, transparent 6px 11px);}'+
  '.v5sk .v5skMore{display:block; margin:0 auto 20px; color:#C9D6EA; text-align:center; font:600 12.5px system-ui,sans-serif; opacity:.85;}'+
  '.v5sk .v5skBar .pg{color:#fff; font:600 12.5px system-ui,sans-serif; padding:0 4px; white-space:nowrap;}'+
  '.v5sk .v5skHint{position:absolute; left:50%; bottom:calc(14px + env(safe-area-inset-bottom,0px)); transform:translateX(-50%); background:rgba(16,26,43,.92); color:#fff; padding:9px 14px; border-radius:10px; font:500 12.5px system-ui,sans-serif; max-width:88%; text-align:center; z-index:2; pointer-events:none; transition:opacity .4s;}';

  function injectCss(){ if(document.getElementById("v5skCss")) return; var s=document.createElement("style"); s.id="v5skCss"; s.textContent=CSS; document.head.appendChild(s); }
  function lsGet(k,d){ try{ var v=localStorage.getItem(k); return v==null?d:v; }catch(e){ return d; } }
  function lsSet(k,v){ try{ localStorage.setItem(k,v); }catch(e){} }

  window.__v5sketch=function(onSave, helpers){
    helpers=helpers||{}; var svg=helpers.svg||function(){return "";}; var toast=helpers.toast||function(){};
    injectCss();
    var ov=document.createElement("div"); ov.className="v5sk"; ov.setAttribute("role","dialog"); ov.setAttribute("aria-label","Dibujar a mano");
    var COLORS=[["#172E58","Azul marino"],["#FE6320","Naranja"],["#C23B2E","Rojo"],["#1E8E5A","Verde"],["#101A2B","Negro"]];
    ov.innerHTML='<div class="v5skBar">'+
      COLORS.map(function(c,i){ return '<button type="button" data-col="'+c[0]+'" class="'+(i===0?"on":"")+'" title="'+c[1]+'"><span class="sw" style="background:'+c[0]+'"></span></button>'; }).join("")+
      '<button type="button" data-w="2" title="Fino">S</button><button type="button" data-w="4" class="on" title="Medio">M</button><button type="button" data-w="8" title="Grueso">L</button>'+
      '<button type="button" id="v5skEr" title="Borrador">'+svg("eraser")+'</button>'+
      '<button type="button" id="v5skPen" title="Solo lápiz: la mano y el dedo no pintan (el dedo desplaza)">✎ Solo lápiz</button>'+
      '<button type="button" id="v5skMove" title="Desplazar: el dedo mueve las páginas en vez de dibujar">✋ Desplazar</button>'+
      '<button type="button" id="v5skUndo" title="Deshacer">'+svg("undo")+'</button>'+
      '<button type="button" id="v5skClr" title="Borrar todo">'+svg("trash")+'</button>'+
      '<button type="button" id="v5skAdd" title="Añadir página al final">+ Pág.</button><span class="pg" id="v5skPg">Pág. 1/1</span>'+
      '<span class="sp"></span>'+
      '<button type="button" id="v5skCancel">Cancelar</button><button type="button" id="v5skOk" class="on">Añadir</button>'+
      '</div><div class="v5skBody"><div class="v5skScroll" id="v5skScroll"><div class="v5skPages" id="v5skPages"></div><div class="v5skMore">Desliza hacia arriba para seguir: aparecen páginas nuevas</div></div>'+
      '<div class="v5skRail" title="Desliza aquí para pasar páginas"><div class="v5skRailIn"><span>▲</span><i></i><span>⇕</span><i></i><span>▼</span></div></div></div>';
    document.body.appendChild(ov);
    var $q=function(s){ return ov.querySelector(s); };
    var scroll=$q("#v5skScroll"), wrap=$q("#v5skPages");
    var S={col:"#172E58", w:4, er:false, penOnly:lsGet("v5sk_penonly","0")==="1", move:false, penSeen:lsGet("v5sk_penonly","0")==="1",
           pages:[], undo:[], cur:null, W:0, H:0, dpr:Math.min(window.devicePixelRatio||1,2), touches:{}, pan:null};

    /* ---------- páginas ---------- */
    function addPage(){
      var pg={strokes:[], el:document.createElement("div"), cv:null, ctx:null, live:false, i:S.pages.length};
      pg.el.className="v5skPg"; pg.el.style.width=S.W+"px"; pg.el.style.height=S.H+"px";
      pg.el.innerHTML='<span class="n">'+(pg.i+1)+'</span>'; pg.el.__pg=pg;
      wrap.appendChild(pg.el); S.pages.push(pg); if(io) io.observe(pg.el); updPg(); return pg;
    }
    function live(pg){ // crea el lienzo cuando la página entra en pantalla
      if(!pg.cv){ pg.cv=document.createElement("canvas"); pg.el.insertBefore(pg.cv, pg.el.firstChild); pg.ctx=pg.cv.getContext("2d"); pg.cv.__pg=pg; }
      pg.cv.width=Math.round(S.W*S.dpr); pg.cv.height=Math.round(S.H*S.dpr); pg.live=true; paint(pg);
    }
    function sleep(pg){ if(pg.cv && !(S.cur && S.cur.pg===pg)){ pg.cv.width=1; pg.cv.height=1; pg.live=false; } }
    function bg(c,w,h){ c.fillStyle="#fff"; c.fillRect(0,0,w,h); c.strokeStyle="#E3EAF5"; c.lineWidth=Math.max(1,w/700); var g=w/26; for(var y=g;y<h;y+=g){ c.beginPath(); c.moveTo(0,y); c.lineTo(w,y); c.stroke(); } }
    function seg(c,s,a,b,k){ c.lineCap="round"; c.lineJoin="round"; c.strokeStyle=s.er?"#fff":s.c; c.lineWidth=(s.er?s.wn*5:s.wn*(0.45+b[2]*1.2))*k; c.beginPath(); c.moveTo(a[0]*k,a[1]*k); c.lineTo(b[0]*k,b[1]*k); c.stroke(); }
    function drawStroke(c,s,k){ var p=s.p; if(!p.length) return; for(var i=1;i<p.length;i++) seg(c,s,p[i-1],p[i],k);
      if(p.length===1 && !s.er){ c.fillStyle=s.c; c.beginPath(); c.arc(p[0][0]*k,p[0][1]*k,s.wn*k*0.6,0,7); c.fill(); } }
    function paint(pg){ if(!pg.live) return; var k=S.W*S.dpr; bg(pg.ctx,pg.cv.width,pg.cv.height); pg.strokes.forEach(function(s){ drawStroke(pg.ctx,s,k); }); }
    var io=("IntersectionObserver" in window)? new IntersectionObserver(function(ents){ ents.forEach(function(en){ var pg=en.target.__pg; if(en.isIntersecting){ if(!pg.live) live(pg); } else sleep(pg); }); }, {root:scroll, rootMargin:"120% 0px"}) : null;
    function layout(){
      var avail=scroll.clientWidth-12-44; S.W=Math.max(240, Math.min(avail, 1000)); S.H=Math.round(S.W*1.414);
      S.pages.forEach(function(pg){ pg.el.style.width=S.W+"px"; pg.el.style.height=S.H+"px"; if(pg.live || !io) live(pg); });
    }
    function used(){ var n=0; S.pages.forEach(function(p,i){ if(p.strokes.length) n=i+1; }); return n; }
    function cur(){ return Math.min(S.pages.length, Math.max(1, Math.floor((scroll.scrollTop+scroll.clientHeight*0.4)/(S.H+14))+1)); }
    function updPg(){ var e=$q("#v5skPg"); if(e) e.textContent="Pág. "+cur()+"/"+S.pages.length; }
    function ensureMore(){ // siempre hay una página por debajo de lo visible: al subir el dedo aparecen más, sin límite
      var guard=0; while(scroll.scrollTop+scroll.clientHeight >= scroll.scrollHeight - S.H*0.6 && guard++<3) addPage();
    }
    scroll.addEventListener("scroll", function(){ ensureMore(); updPg(); }, {passive:true});

    /* ---------- modo dedo ---------- */
    function fingerScrolls(){ return S.penOnly || S.move; }
    function syncModes(){ scroll.classList.toggle("finger", fingerScrolls()); $q("#v5skPen").classList.toggle("on",S.penOnly); $q("#v5skMove").classList.toggle("on",S.move); }
    var hintT; function hint(t){ var h=$q(".v5skHint"); if(!h){ h=document.createElement("div"); h.className="v5skHint"; ov.appendChild(h); } h.textContent=t; h.style.opacity="1"; clearTimeout(hintT); hintT=setTimeout(function(){ h.style.opacity="0"; }, 3800); }

    /* ---------- dibujo (eventos en el contenedor: el trazo se queda en su página) ---------- */
    function ptOn(pg,e){ var r=pg.el.getBoundingClientRect(); var pr=e.pressure; if(!pr || e.pointerType==="mouse") pr=0.5;
      return [Math.min(Math.max(e.clientX-r.left,0),S.W)/S.W, Math.min(Math.max(e.clientY-r.top,0),S.H)/S.W, pr]; }
    function nTouch(){ return Object.keys(S.touches).length; }
    function avgY(){ var ks=Object.keys(S.touches), t=0; ks.forEach(function(k){ t+=S.touches[k]; }); return t/ks.length; }
    wrap.addEventListener("pointerdown", function(e){
      if(e.pointerType==="pen" && !S.penSeen){ S.penSeen=true; S.penOnly=true; lsSet("v5sk_penonly","1"); syncModes(); hint("Lápiz detectado: la mano ya no pinta y el dedo desplaza las páginas. Desactívalo en «Solo lápiz»."); }
      if(e.pointerType==="touch"){
        S.touches[e.pointerId]=e.clientY;
        if(fingerScrolls()) return;                                   // desplazamiento nativo
        if(nTouch()>=2){                                              // dos dedos: desplazar
          if(S.cur){ var c=S.cur; S.cur=null; if(c.s.p.length<8){ var a=c.pg.strokes; a.splice(a.indexOf(c.s),1); S.undo.pop(); paint(c.pg); } }
          S.pan={y:avgY(), top:scroll.scrollTop}; e.preventDefault(); return;
        }
      }
      if(e.pointerType==="mouse" && e.button!==0) return;
      var el=e.target.closest(".v5skPg"); if(!el) return; var pg=el.__pg; if(!pg.live) live(pg);
      e.preventDefault(); try{ wrap.setPointerCapture(e.pointerId); }catch(_){}
      var s={c:S.col, wn:S.w/S.W, er:S.er, p:[ptOn(pg,e)]};
      pg.strokes.push(s); S.undo.push(pg); S.cur={pg:pg, s:s, id:e.pointerId}; drawStroke(pg.ctx,s,S.W*S.dpr);
    });
    wrap.addEventListener("pointermove", function(e){
      if(e.pointerType==="touch" && S.touches[e.pointerId]!=null){ S.touches[e.pointerId]=e.clientY;
        if(S.pan){ e.preventDefault(); scroll.scrollTop=S.pan.top-(avgY()-S.pan.y); return; } }
      if(!S.cur || e.pointerId!==S.cur.id) return; e.preventDefault();
      var pg=S.cur.pg, s=S.cur.s, k=S.W*S.dpr, evs=e.getCoalescedEvents?e.getCoalescedEvents():[e]; if(!evs.length) evs=[e];
      evs.forEach(function(ev){ var q=ptOn(pg,ev), a=s.p[s.p.length-1]; s.p.push(q); seg(pg.ctx,s,a,q,k); });
    });
    function end(e){
      if(S.touches[e.pointerId]!=null){ delete S.touches[e.pointerId]; if(nTouch()<2) S.pan=null; }
      if(S.cur && e.pointerId===S.cur.id){ S.cur=null; ensureMore(); }
    }
    wrap.addEventListener("pointerup", end); wrap.addEventListener("pointercancel", end);
    wrap.addEventListener("contextmenu", function(e){ e.preventDefault(); });

    /* ---------- barra ---------- */
    $q(".v5skBar").addEventListener("click", function(e){
      var b=e.target.closest("button"); if(!b) return;
      if(b.hasAttribute("data-col")){ S.col=b.getAttribute("data-col"); S.er=false; $q("#v5skEr").classList.remove("on"); ov.querySelectorAll("[data-col]").forEach(function(x){x.classList.toggle("on",x===b);}); }
      else if(b.hasAttribute("data-w")){ S.w=+b.getAttribute("data-w"); ov.querySelectorAll("[data-w]").forEach(function(x){x.classList.toggle("on",x===b);}); }
      else if(b.id==="v5skEr"){ S.er=!S.er; b.classList.toggle("on",S.er); }
      else if(b.id==="v5skPen"){ S.penOnly=!S.penOnly; S.penSeen=true; lsSet("v5sk_penonly",S.penOnly?"1":"0"); syncModes(); hint(S.penOnly?"Solo lápiz: el dedo desplaza las páginas.":"El dedo vuelve a dibujar. Para desplazar: franja derecha ⇕ o dos dedos."); }
      else if(b.id==="v5skMove"){ S.move=!S.move; syncModes(); hint(S.move?"Desplazar: el dedo mueve las páginas. Vuelve a pulsar para dibujar.":"El dedo dibuja. Para desplazar: franja derecha ⇕ o dos dedos."); }
      else if(b.id==="v5skUndo"){ var pg=S.undo.pop(); if(pg){ pg.strokes.pop(); paint(pg); } }
      else if(b.id==="v5skAdd"){ var np=addPage(); if(!np.live) live(np); scroll.scrollTo({top:np.el.offsetTop-12, behavior:"smooth"}); }
      else if(b.id==="v5skClr"){ if(used() && confirm("¿Borrar todas las páginas del dibujo?")){ S.pages.forEach(function(p){ if(io) io.unobserve(p.el); p.el.remove(); }); S.pages=[]; S.undo=[]; addPage(); addPage(); scroll.scrollTop=0; layout(); } }
      else if(b.id==="v5skCancel"){ if(!used() || confirm("¿Descartar el dibujo?")) close(); }
      else if(b.id==="v5skOk"){ save(b); }
    });

    /* ---------- guardar: un PNG por página con contenido ---------- */
    function save(btn){
      var pgs=S.pages.filter(function(p){ return p.strokes.length; });
      if(!pgs.length){ close(); return; }
      btn.disabled=true; btn.textContent="Preparando…";
      var EW=1240, EH=Math.round(EW*S.H/S.W), out=[], i=0;
      (function next(){
        if(i>=pgs.length){ close(); out.forEach(function(bl,j){ onSave(bl, j, out.length); }); if(out.length>1) toast(out.length+" páginas añadidas al apunte."); return; }
        var oc=document.createElement("canvas"); oc.width=EW; oc.height=EH; var c=oc.getContext("2d");
        bg(c,EW,EH); pgs[i].strokes.forEach(function(s){ drawStroke(c,s,EW); });
        oc.toBlob(function(bl){ if(bl) out.push(bl); i++; next(); }, "image/png");
      })();
    }
    function onResize(){ var top=scroll.scrollTop/(S.H+14); layout(); scroll.scrollTop=top*(S.H+14); updPg(); }
    function close(){ window.removeEventListener("resize", onResize); if(io) io.disconnect(); ov.remove(); }
    window.addEventListener("resize", onResize);
    requestAnimationFrame(function(){
      layout(); addPage(); addPage(); ensureMore(); syncModes();
      hint(fingerScrolls()?"Desliza hacia arriba con el dedo: van apareciendo páginas nuevas, sin límite.":"Dibuja con el dedo. Para pasar de página desliza por la franja derecha ⇕ o con dos dedos.");
    });
  };
})();
