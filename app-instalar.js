/* ISO-ENVAS Pipeline · botón «Instalar la app» (30/11/2026).
   Android/Chrome/Edge: usa la instalación real (WebAPK) para que el icono sea el logo ISO-ENVAS y no una «G» con la insignia de Chrome.
   iPhone/iPad (Safari): explica el paso Compartir → «Añadir a pantalla de inicio». No aparece si la app ya está instalada. */
(function(){
  "use strict";
  var standalone = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone === true;
  if(standalone) return;
  var ua = navigator.userAgent || "";
  var isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var isMobile = isIOS || /Android/i.test(ua);
  var KEY = "iso_instalar_oculto";
  function oculto(){ try{ var t = +localStorage.getItem(KEY) || 0; return Date.now() - t < 3*86400000; }catch(e){ return false; } }
  function ocultar(){ try{ localStorage.setItem(KEY, String(Date.now())); }catch(e){} }
  var deferred = null, bar = null;
  var css = '#isoInstall{position:fixed;left:12px;right:12px;bottom:calc(154px + env(safe-area-inset-bottom,0px));z-index:9400;background:#fff;color:#101A2B;border-radius:16px;box-shadow:0 12px 32px rgba(23,46,88,.28);border:1px solid #DBE1EA;padding:12px 12px 12px 12px;display:flex;align-items:center;gap:12px;font-family:"IBM Plex Sans",system-ui,sans-serif;max-width:520px;margin:0 auto;}'+
    '#isoInstall img{width:52px;height:52px;border-radius:12px;border:1px solid #E3E8F0;flex:none;}'+
    '#isoInstall .t{flex:1;min-width:0;font-size:13.5px;line-height:1.35;}#isoInstall .t b{display:block;font-size:14.5px;color:#172E58;}'+
    '#isoInstall button{all:unset;cursor:pointer;font-weight:700;font-size:14px;border-radius:11px;padding:10px 14px;}'+
    '#isoInstall .ok{background:#FE6320;color:#fff;}#isoInstall .no{color:#48566A;padding:10px 8px;}'+
    '@media (min-width:901px){#isoInstall{bottom:24px;right:96px;left:auto;}}';
  function show(html, withInstall){
    if(bar || oculto()) return;
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    bar = document.createElement("div"); bar.id = "isoInstall"; bar.setAttribute("role","dialog"); bar.setAttribute("aria-label","Instalar la app ISO-ENVAS");
    bar.innerHTML = '<img alt="" src="icons/app-icon-192.png?v=5"><div class="t">'+html+'</div>'+
      (withInstall ? '<button type="button" class="ok" id="isoInstOk">Instalar</button>' : '')+'<button type="button" class="no" id="isoInstNo" aria-label="Ahora no">✕</button>';
    document.body.appendChild(bar);
    document.getElementById("isoInstNo").addEventListener("click", function(){ ocultar(); bar.remove(); bar = null; });
    var ok = document.getElementById("isoInstOk");
    if(ok) ok.addEventListener("click", async function(){
      if(!deferred) return; deferred.prompt();
      try{ var r = await deferred.userChoice; if(r && r.outcome === "accepted"){ bar.remove(); bar = null; } }catch(e){}
      deferred = null;
    });
  }
  window.addEventListener("beforeinstallprompt", function(e){
    e.preventDefault(); deferred = e;
    show('<b>Instala ISO-ENVAS en este dispositivo</b>Se abre como app, con el logo de ISO-ENVAS en la pantalla de inicio.', true);
  });
  window.addEventListener("appinstalled", function(){ if(bar){ bar.remove(); bar = null; } });
  // iPhone/iPad: Safari no tiene botón de instalar; se explica el paso
  if(isIOS) setTimeout(function(){
    show('<b>Instala ISO-ENVAS en tu iPhone/iPad</b>En Safari pulsa <b style="display:inline">Compartir</b> (□↑) → «Añadir a pantalla de inicio».', false);
  }, 2500);
  // Android sin aviso del navegador (p. ej. ya existe un acceso directo antiguo): indicar el menú
  else if(isMobile) setTimeout(function(){
    if(!deferred) show('<b>Instala la app ISO-ENVAS</b>Menú ⋮ de Chrome → «Instalar aplicación». Si tienes un icono antiguo con una «G», bórralo antes.', false);
  }, 6000);
})();
