#!/usr/bin/env python3
"""Genera v5.html (y, con --produccion, index.html) a partir de la v4 sin tocar la lógica existente.
v5 = v4 + Inicio tipo app + órdenes de voz + Apuntes multimedia + «Hoy» ampliado + logo en el móvil.
Cada sustitución se comprueba: si un ancla no aparece las veces esperadas, el build falla."""
import re, sys, subprocess, pathlib, shutil

ROOT = pathlib.Path(__file__).resolve().parent.parent
B = ROOT / "build"
subprocess.run([sys.executable, str(B / "build_v4.py")], check=True)   # v3 + Hoy móvil + v4
out = (ROOT / "v4.html").read_text(encoding="utf8")
css = (B / "v5_skin.css").read_text(encoding="utf8")
addon = (B / "v5_addon.js").read_text(encoding="utf8")
sketch = (B / "v5_sketch.js").read_text(encoding="utf8")   # v5.1: cuaderno de dibujo con páginas ilimitadas
VER = "5"

def rep(old, new, count=1):
    global out
    n = out.count(old)
    if n != count:
        sys.exit(f"ANCLA no encontrada {n} veces (esperado {count}): {old[:90]!r}")
    out = out.replace(old, new)

I = {
 'inicio':'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
 'apuntes':'<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5z"/><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M9 7h7M9 11h5"/>',
}
def tab(key, label, count=''):
    return (f'<button class="tab" data-tab="{key}" type="button">'
            f'<svg viewBox="0 0 24 24" aria-hidden="true">{I[key]}</svg><span>{label}</span>{count}</button>')

# ---------- 1) Cabecera: iconos con versión (el móvil no reutiliza un icono antiguo) ----------
# iconos nuevos con el logo completo ISO-ENVAS (círculo «iso» + «envas s.a.»); nombres nuevos para que el móvil no use los antiguos
ICONOS = {"icons/favicon-32.png":"icons/app-icon-32.png", "icons/favicon-64.png":"icons/app-icon-64.png",
          "icons/apple-touch-icon.png":"icons/app-icon-apple-180.png", "icons/icon-192.png":"icons/app-icon-192.png"}
for f, g in ICONOS.items():
    out = out.replace(f'href="{f}"', f'href="{g}?v={VER}"')
rep('<link rel="manifest" href="manifest.webmanifest">', f'<link rel="manifest" href="manifest.webmanifest?v={VER}">')
rep('<meta name="apple-mobile-web-app-title" content="Pipeline">', '<meta name="apple-mobile-web-app-title" content="ISO-ENVAS">')
rep('<link rel="apple-touch-icon" href="icons/app-icon-apple-180.png?v=5">',
    '<link rel="apple-touch-icon" sizes="180x180" href="icons/app-icon-apple-180.png?v=5">')

# ---------- 2) Menú lateral, barra inferior y vistas nuevas ----------
rep('<div class="v4grp">Comercial</div>', '<div class="v4grp">Comercial</div>\n    ' + tab('inicio','Inicio'))
rep('<div class="v4grp">Sistema</div>', tab('apuntes','Apuntes de clientes','<span class="v4count" id="v5cAp" title="Apuntes abiertos"></span>') + '\n    <div class="v4grp">Sistema</div>')
rep('<section id="viewAjustes" hidden></section>',
    '<section id="viewAjustes" hidden></section>\n  <section id="viewInicio" hidden></section>\n  <section id="viewApuntes" hidden></section>')
rep('icons/apple-touch-icon.png" style="', f'icons/app-mark-160.png?v={VER}" style="')

# ---------- 3) Conector Supabase: colección «apuntes» ----------
rep('var COLS = ["clients","activities","tasks","files","presupuestos","resumen","notas"];',
    'var COLS = ["clients","activities","tasks","files","presupuestos","resumen","notas","apuntes"];')

# ---------- 4) Textos del resumen diario: ahora a las 07:00, todos los días ----------
rep("' · el de hoy llega a las 08:00'", "' · el de hoy llega a las 07:00'")
rep('El resumen automático se genera de lunes a viernes antes de las 08:00.', 'El resumen automático se genera cada día a las 07:00.')

# ---------- 5) Capa v4: vistas nuevas, vista de arranque e interfaz para la v5 ----------
rep('var V4 = {panel:"viewPanel", presupuestos:"viewPresu", tareas:"viewTareas", ajustes:"viewAjustes"};',
    'var V4 = {panel:"viewPanel", presupuestos:"viewPresu", tareas:"viewTareas", ajustes:"viewAjustes", inicio:"viewInicio", apuntes:"viewApuntes"};')
rep('    ajustes:["Ajustes","Cuenta, objetivos, aspecto y aplicación"]\n  };',
    '    ajustes:["Ajustes","Cuenta, objetivos, aspecto y aplicación"],\n'
    '    inicio:["Inicio","Tu día comercial de un vistazo"],\n'
    '    apuntes:["Apuntes de clientes","Novedades por voz, escritas, a mano, fotos y planos"]\n  };')
rep('      else if(current==="ajustes") renderAjustes();\n',
    '      else if(current==="ajustes") renderAjustes();\n'
    '      if(window.__v5) window.__v5.render(current);\n')
rep('lsGet("v4_start","panel")', 'lsGet("v4_start","inicio")', 2)
rep('[["panel","Panel"],["hoy","Hoy"]', '[["inicio","Inicio"],["panel","Panel"],["hoy","Hoy"]')
rep('    if(!TITLES[v]) v="panel";', '    if(!TITLES[v]) v="inicio";')
rep('    loadThumbs($("v4ClientNotes"));\n  }',
    '    loadThumbs($("v4ClientNotes"));\n    if(window.__v5) window.__v5.panelExtras(id);\n  }')
rep('  init(); // el script va al final del <body>: el DOM ya está disponible',
    '  window.__v4 = {go:go, setView:setView, openEditor:openEditor, openViewer:openViewer, openClient:openClient, renderCounts:renderCounts, get current(){ return current; }};\n'
    '  init(); // el script va al final del <body>: el DOM ya está disponible')

# ---------- 6) Hoja v5 y script v5 ----------
rep('<style id="v4skin">', '<style id="v5skin">\n' + css + '\n</style>\n<style id="v4skin">')
# la hoja v5 debe ir DESPUÉS de la v4 para mandar: se mueve tras el cierre de v4skin
v5block = out[out.index('<style id="v5skin">'):out.index('<style id="v4skin">')]
out = out.replace(v5block, '', 1)
end_v4 = out.index('</style>', out.index('<style id="v4skin">')) + len('</style>')
out = out[:end_v4] + '\n' + v5block.strip() + out[end_v4:]
rep('</script>\n<script id="v4addon">', '</script>\n<script id="v4addon">')  # comprobación
last = out.rindex('</script>', 0, out.rindex('</body>') if '</body>' in out else len(out))
out = out[:last+9] + '\n<script id="v5sketch">\n' + sketch + '\n</script>\n<script id="v5addon">\n' + addon + '\n</script>' + out[last+9:]

# ---------- 6a) v5.1 · Dibujar / A mano: páginas ilimitadas (build/v5_sketch.js) ----------
rep('  function openSketch(onSave){\n',
    '  function openSketch(onSave){\n    if(window.__v5sketch) return window.__v5sketch(onSave, {toast:toast, svg:svg});\n')
rep('openSketch(function(blob){ addAtt("dibujo", blob, "dibujo_"+stamp()+".png", "image/png"); });',
    'openSketch(function(blob,i,n){ addAtt("dibujo", blob, "dibujo_"+stamp()+(n>1?"_p"+(i+1):"")+".png", "image/png"); });')
# Notas manuscritas (lápiz): sin límite de 20 páginas y paso de página al deslizar al final / principio
rep('$("v4eAdd").onclick=function(){ if(ED.pages.length>=20){ toast("Máximo 20 páginas por nota."); return; } ED.pages.splice(',
    '$("v4eAdd").onclick=function(){ ED.pages.splice(')
rep('  function wireEditor(){\n    var c=$("v4eCanvas"), sc=$("v4eScroll");\n',
    '  function wireEditor(){\n    var c=$("v4eCanvas"), sc=$("v4eScroll");\n'
    '    var over=0, overT=0, overLock=0;\n'
    '    function v4Over(dy){ /* dy<0: el dedo sube. Al final de la página pasa a la siguiente o crea una nueva; al principio vuelve a la anterior */\n'
    '      if(!ED || Date.now()<overLock) return; var bottom=sc.scrollTop+sc.clientHeight>=sc.scrollHeight-2, top=sc.scrollTop<=0;\n'
    '      if(dy<0 && bottom) over+=-dy; else if(dy>0 && top) over-=dy; else { over=0; return; }\n'
    '      if(over>110){ over=0; overLock=Date.now()+600; var nueva=ED.pi>=ED.pages.length-1; if(nueva) $("v4eAdd").click(); else $("v4eNext").click(); toast((nueva?"Página nueva · ":"Página ")+(ED.pi+1)+" de "+ED.pages.length); }\n'
    '      else if(over<-110){ over=0; overLock=Date.now()+600; if(ED.pi>0){ $("v4ePrev").click(); setTimeout(function(){ sc.scrollTop=sc.scrollHeight; },0); } }\n'
    '    }\n'
    '    sc.addEventListener("wheel", function(e){ var t=Date.now(); if(t-overT>600) over=0; overT=t; v4Over(-e.deltaY); }, {passive:true});\n')
rep('if(ED.scrollDrag && e.pointerId===ED.scrollDrag.id){ sc.scrollTop-= (e.clientY-ED.scrollDrag.y);',
    'if(ED.scrollDrag && e.pointerId===ED.scrollDrag.id){ v4Over(e.clientY-ED.scrollDrag.y); sc.scrollTop-= (e.clientY-ED.scrollDrag.y);')

# ---------- 6b) El manifiesto y los iconos deben estar DENTRO de <head>: Chrome/Android ignora los que están en <body>
#     (por eso el móvil creaba un acceso directo con una «G» gris). Se cierra <head> justo antes del contenido. ----------
rep('</head><body>\n<title>', '<title>')
rep('<div class="v4app">', '</head><body>\n<div class="v4app">')

# ---------- 6c) Sesión (14/12/2026): «Cambiar contraseña» y «Cerrar sesión» a la vista ----------
#     Antes solo estaban dentro del menú del punto de estado (Más › Ajustes › Registro de cambios…).
#     Cerrar sesión pasa a ser SOLO en este dispositivo (scope local): el signOut por defecto de Supabase es global
#     y cerraba también la sesión de la macro de Outlook y la de los demás dispositivos de la misma cuenta.
rep('o.querySelector("#mOut").onclick = async function(){ await sb.auth.signOut(); location.reload(); };',
    'o.querySelector("#mOut").onclick = function(){ window.__pipelineAuth.cerrarSesion(); };')
rep('  function importDialog(){',
    '  window.__pipelineAuth = {\n'
    '    cambiarPassword: function(){ if(!sb || !me.email){ alert("Inicia sesión primero."); return; } pwDialog(); },\n'
    '    cerrarSesion: async function(){\n'
    '      if(!confirm("¿Cerrar la sesión en este dispositivo?\\n\\nLos demás dispositivos y la macro de Outlook siguen conectados.")) return;\n'
    '      try{ if(sb) await sb.auth.signOut({scope:"local"}); }catch(e){}\n'
    '      try{ Object.keys(localStorage).forEach(function(k){ if(/^sb-.*-auth-token$/.test(k)) localStorage.removeItem(k); }); }catch(e){}\n'
    '      location.reload();\n'
    '    }\n'
    '  };\n'
    '  (function(){ var a=document.getElementById("v4sidePw"), b=document.getElementById("v4sideOut");\n'
    '    if(a) a.onclick=function(){ window.__pipelineAuth.cambiarPassword(); };\n'
    '    if(b) b.onclick=function(){ window.__pipelineAuth.cerrarSesion(); }; })();\n'
    '  function importDialog(){')
rep('<h2 style="font-size:18px;margin:0 0 8px;">Cambiar contraseña</h2>\'+',
    '<h2 style="font-size:18px;margin:0 0 8px;">Cambiar contraseña</h2>\'+\n'
    '      \'<p style="font-size:13px;color:#48566A;margin:0 0 12px;">Cuenta: <b>\'+escH(me.email)+\'</b>. Al cambiarla puede cerrarse la sesión en tus otros dispositivos y, si es tecnico@iso-envas.es, en la macro de Outlook: vuelve a entrar en ellos con la contraseña nueva.</p>\'+')
rep('<button class="btn" type="button" id="v4aData">Registro de cambios, importar, contraseña y salir…</button>',
    '<button class="btn" type="button" id="v4aPw">Cambiar contraseña</button><button class="btn" type="button" id="v4aOut">Cerrar sesión</button><button class="btn" type="button" id="v4aData">Registro de cambios e importar…</button>')
rep('$("v4aReload").onclick=function(){ location.reload(); };',
    '$("v4aReload").onclick=function(){ location.reload(); };\n'
    '    $("v4aPw").onclick=function(){ if(window.__pipelineAuth) window.__pipelineAuth.cambiarPassword(); };\n'
    '    $("v4aOut").onclick=function(){ if(window.__pipelineAuth) window.__pipelineAuth.cerrarSesion(); };')
rep('<div class="v4me"><div class="v4avatar" id="v4avatar">·</div><div style="min-width:0"><b id="v4user">Sin sesión</b><span id="v4userMail"></span></div></div>',
    '<div class="v4me"><div class="v4avatar" id="v4avatar">·</div><div style="min-width:0"><b id="v4user">Sin sesión</b><span id="v4userMail"></span></div>'
    '<div class="v4meBtns"><button type="button" id="v4sidePw">Cambiar contraseña</button><button type="button" id="v4sideOut">Cerrar sesión</button></div></div>')
rep('.v4me span{font-size:11.5px; color:var(--side-ink);}',
    '.v4me span{font-size:11.5px; color:var(--side-ink);}\n'
    '.v4me{flex-wrap:wrap;}\n'
    '.v4meBtns{flex-basis:100%; display:flex; gap:6px;}\n'
    '.v4meBtns button{flex:1; border:1px solid var(--side-line); background:transparent; color:var(--side-ink-strong); border-radius:8px; padding:7px 6px; font:600 12px/1.2 inherit; cursor:pointer;}\n'
    '.v4meBtns button:hover{background:var(--side-hover);}\n'
    '.v4meBtns #v4sideOut{color:#FE6320; border-color:#FE6320;}')

# ---------- 7) Botón «Instalar la app» y «¿Has olvidado la contraseña?» ----------
b = out.rindex('</body>')
out = out[:b] + '<script src="app-instalar.js?v=5"></script>\n<script src="app-acceso.js?v=5"></script>\n' + out[b:]

(ROOT / "v5.html").write_text(out, encoding="utf8")
print("v5.html generado:", len(out), "bytes")
if "--produccion" in sys.argv:
    shutil.copyfile(ROOT / "v5.html", ROOT / "index.html")
    print("index.html = v5.html")
