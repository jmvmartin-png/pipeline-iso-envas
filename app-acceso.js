/* ISO-ENVAS Pipeline · «¿Has olvidado la contraseña?» (30/11/2026).
   Recuperación con CÓDIGO de 6 dígitos (no depende de que el enlace del correo funcione: Outlook a veces lo «gasta» al analizarlo)
   y también con el enlace del correo si llega bien. Cada persona escribe su propia contraseña nueva. */
(function(){
  "use strict";
  var CFG = window.ISO_SB || {};
  if(!window.supabase || !CFG.url || !CFG.key) return;
  var sb = window.supabase.createClient(CFG.url, CFG.key, {auth:{persistSession:true, autoRefreshToken:false, detectSessionInUrl:false}});
  var APP = location.origin + location.pathname;
  var BTN = "border:0;background:#FE6320;color:#fff;font-weight:700;border-radius:10px;padding:11px 16px;font-size:14px;cursor:pointer;font-family:inherit;";
  var BTN2 = "border:1px solid #DBE1EA;background:#fff;color:#101A2B;font-weight:600;border-radius:10px;padding:11px 16px;font-size:14px;cursor:pointer;font-family:inherit;";
  var INP = "display:block;width:100%;box-sizing:border-box;padding:12px;border:1px solid #DBE1EA;border-radius:10px;font-size:16px;margin:0 0 10px;font-family:inherit;";
  function esc(s){ return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];}); }
  function err(e){ var m = (e && (e.message || e.msg)) || String(e||""); 
    if(/rate|seconds|security purposes/i.test(m)) return "Espera un minuto antes de pedir otro código.";
    if(/expired|invalid|not found/i.test(m)) return "El código no es válido o ha caducado. Pide uno nuevo.";
    if(/weak|short|characters/i.test(m)) return "La contraseña es demasiado débil: usa al menos 8 caracteres con letras y números.";
    if(/same/i.test(m)) return "La contraseña nueva debe ser distinta de la anterior.";
    return m; }
  var box = null;
  function card(html, wire){
    if(!box){ box = document.createElement("div"); box.id = "isoAcceso";
      box.style.cssText = "position:fixed;inset:0;z-index:100000;background:rgba(16,26,43,.55);display:flex;align-items:center;justify-content:center;padding:16px;font-family:'IBM Plex Sans',system-ui,sans-serif;";
      document.body.appendChild(box); }
    box.innerHTML = '<div style="background:#fff;color:#101A2B;border-radius:16px;max-width:420px;width:100%;padding:22px;box-shadow:0 20px 50px rgba(0,0,0,.3);">'+
      '<img alt="ISO-ENVAS" src="icons/app-icon-192.png?v=5" style="width:56px;height:56px;border-radius:12px;display:block;margin:0 0 10px;">'+html+'</div>';
    box.style.display = "flex"; if(wire) wire(box);
  }
  function close(){ if(box){ box.remove(); box = null; } }
  function pasoCorreo(email){
    card('<h2 style="font-size:19px;margin:0 0 6px;">Recuperar la contraseña</h2>'+
      '<p style="font-size:13.5px;color:#48566A;margin:0 0 12px;">Te enviamos al correo un <b>código de 6 dígitos</b> para poner una contraseña nueva.</p>'+
      '<input id="raE" type="email" autocomplete="username" placeholder="Correo electrónico" value="'+esc(email||"")+'" style="'+INP+'">'+
      '<div id="raM" style="color:#C23B2E;font-size:13px;min-height:18px;margin-bottom:8px;"></div>'+
      '<div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;"><button id="raC" style="'+BTN2+'">Cancelar</button><button id="raT" style="'+BTN2+'">Ya tengo un código</button><button id="raOk" style="'+BTN+'">Enviar código</button></div>',
    function(o){
      o.querySelector("#raC").onclick = close;
      o.querySelector("#raT").onclick = function(){ pasoCodigo(o.querySelector("#raE").value.trim()); };
      o.querySelector("#raOk").onclick = async function(){
        var em = o.querySelector("#raE").value.trim().toLowerCase(), m = o.querySelector("#raM"), b = this;
        if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){ m.textContent = "Escribe un correo válido."; return; }
        b.disabled = true; m.textContent = "";
        var r = await sb.auth.resetPasswordForEmail(em, {redirectTo: APP});
        b.disabled = false;
        if(r.error){ m.textContent = err(r.error); return; }
        pasoCodigo(em, true);
      };
    });
  }
  function pasoCodigo(email, enviado){
    card('<h2 style="font-size:19px;margin:0 0 6px;">Contraseña nueva</h2>'+
      '<p style="font-size:13.5px;color:#48566A;margin:0 0 12px;">'+(enviado?'Revisa el correo de <b>'+esc(email)+'</b> (también «Correo no deseado»). ':'')+'Escribe el código de 6 dígitos y tu contraseña nueva.</p>'+
      '<input id="rcE" type="email" autocomplete="username" placeholder="Correo electrónico" value="'+esc(email||"")+'" style="'+INP+'">'+
      '<input id="rcT" inputmode="numeric" autocomplete="one-time-code" maxlength="10" placeholder="Código de 6 dígitos" style="'+INP+'letter-spacing:4px;font-size:20px;">'+
      '<input id="rcP1" type="password" autocomplete="new-password" placeholder="Contraseña nueva (mínimo 8 caracteres)" style="'+INP+'">'+
      '<input id="rcP2" type="password" autocomplete="new-password" placeholder="Repite la contraseña nueva" style="'+INP+'">'+
      '<div id="rcM" style="color:#C23B2E;font-size:13px;min-height:18px;margin-bottom:8px;"></div>'+
      '<div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;"><button id="rcB" style="'+BTN2+'">Pedir otro código</button><button id="rcOk" style="'+BTN+'">Guardar y entrar</button></div>',
    function(o){
      o.querySelector("#rcB").onclick = function(){ pasoCorreo(o.querySelector("#rcE").value.trim()); };
      o.querySelector("#rcOk").onclick = async function(){
        var em = o.querySelector("#rcE").value.trim().toLowerCase(), t = o.querySelector("#rcT").value.replace(/\D/g,""),
            a = o.querySelector("#rcP1").value, c = o.querySelector("#rcP2").value, m = o.querySelector("#rcM"), b = this;
        if(!em){ m.textContent = "Escribe tu correo."; return; }
        if(t.length < 6){ m.textContent = "Escribe el código de 6 dígitos del correo."; return; }
        if(a.length < 8){ m.textContent = "La contraseña debe tener al menos 8 caracteres."; return; }
        if(a !== c){ m.textContent = "Las contraseñas no coinciden."; return; }
        b.disabled = true; m.textContent = "";
        var v = await sb.auth.verifyOtp({email: em, token: t, type: "recovery"});
        if(v.error){ b.disabled = false; m.textContent = err(v.error); return; }
        var u = await sb.auth.updateUser({password: a});
        if(u.error){ b.disabled = false; m.textContent = err(u.error); return; }
        hecho();
      };
    });
  }
  function pasoEnlace(){
    card('<h2 style="font-size:19px;margin:0 0 6px;">Contraseña nueva</h2>'+
      '<p style="font-size:13.5px;color:#48566A;margin:0 0 12px;">Escribe tu contraseña nueva.</p>'+
      '<input id="rlP1" type="password" autocomplete="new-password" placeholder="Contraseña nueva (mínimo 8 caracteres)" style="'+INP+'">'+
      '<input id="rlP2" type="password" autocomplete="new-password" placeholder="Repite la contraseña nueva" style="'+INP+'">'+
      '<div id="rlM" style="color:#C23B2E;font-size:13px;min-height:18px;margin-bottom:8px;"></div>'+
      '<div style="display:flex;gap:8px;justify-content:flex-end;"><button id="rlOk" style="'+BTN+'">Guardar y entrar</button></div>',
    function(o){
      o.querySelector("#rlOk").onclick = async function(){
        var a = o.querySelector("#rlP1").value, c = o.querySelector("#rlP2").value, m = o.querySelector("#rlM"), b = this;
        if(a.length < 8){ m.textContent = "La contraseña debe tener al menos 8 caracteres."; return; }
        if(a !== c){ m.textContent = "Las contraseñas no coinciden."; return; }
        b.disabled = true;
        var u = await sb.auth.updateUser({password: a});
        if(u.error){ b.disabled = false; m.textContent = err(u.error); return; }
        hecho();
      };
    });
  }
  function hecho(){
    card('<h2 style="font-size:19px;margin:0 0 6px;">Contraseña cambiada</h2><p style="font-size:14px;margin:0 0 14px;">Ya puedes usar el Pipeline con tu contraseña nueva.</p><div style="text-align:right"><button id="rhOk" style="'+BTN+'">Entrar</button></div>',
      function(o){ o.querySelector("#rhOk").onclick = function(){ location.replace(APP); }; });
  }
  // Enlace del correo: …#access_token=…&refresh_token=…&type=recovery  (o ?error=… si el enlace ya no vale)
  (async function(){
    var h = new URLSearchParams((location.hash||"").replace(/^#/,"")), q = new URLSearchParams(location.search||"");
    if(h.get("type")==="recovery" && h.get("access_token")){
      var r = await sb.auth.setSession({access_token:h.get("access_token"), refresh_token:h.get("refresh_token")||""});
      history.replaceState(null, "", APP);
      if(r.error) pasoCorreo(""); else pasoEnlace();
    } else if(h.get("error_code") || q.get("error_code")){
      history.replaceState(null, "", APP);
      pasoCodigo("", false);
    }
  })();
  // Enlace «¿Has olvidado la contraseña?» bajo el formulario de acceso
  function addLink(){
    var f = document.getElementById("lf"); if(!f || document.getElementById("isoOlvido")) return;
    var a = document.createElement("button"); a.type = "button"; a.id = "isoOlvido"; a.textContent = "¿Has olvidado la contraseña?";
    a.style.cssText = "all:unset;cursor:pointer;display:block;margin:12px auto 0;color:#172E58;font-weight:600;font-size:13.5px;text-decoration:underline;";
    a.onclick = function(){ var e = document.getElementById("lE"); pasoCorreo(e ? e.value.trim() : ""); };
    f.appendChild(a);
  }
  new MutationObserver(addLink).observe(document.documentElement, {childList:true, subtree:true});
  addLink();
  window.__isoRecuperar = pasoCorreo;
})();
