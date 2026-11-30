/* ISO-ENVAS Pipeline v5 · Inicio, órdenes de voz, apuntes multimedia y «Hoy» ampliado (30/11/2026).
   Se apoya en window.__pipe (datos y API de la app), window.__v4 (navegación y cuaderno a mano) y
   claude.use("db"/"assets") del conector Supabase. Colección nueva: «apuntes». */
(function(){
  "use strict";
  function P(){ return window.__pipe || null; }
  function V(){ return window.__v4 || null; }
  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];}); }
  function pad(n){ return ("0"+n).slice(-2); }
  function isoLocal(d){ return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate()); }
  function todayISO(){ return isoLocal(new Date()); }
  function nowIso(){ return new Date().toISOString(); }
  function addDays(n){ var d=new Date(); d.setDate(d.getDate()+n); return isoLocal(d); }
  function daysSince(iso){ if(!iso) return null; var d=new Date(String(iso).slice(0,10)+"T00:00:00"); if(isNaN(d)) return null; var t=new Date(); t.setHours(0,0,0,0); return Math.round((t-d)/86400000); }
  function fmtDate(iso){ if(!iso) return "—"; var d=new Date(String(iso).slice(0,10)+"T00:00:00"); return isNaN(d)?String(iso):d.toLocaleDateString("es-ES",{day:"numeric",month:"short"}); }
  function fmtLargo(iso){ var d=new Date(iso+"T00:00:00"); return isNaN(d)?iso:d.toLocaleDateString("es-ES",{weekday:"long", day:"numeric", month:"long"}); }
  function fmtHora(iso){ var d=new Date(iso); return isNaN(d)?"":d.toLocaleTimeString("es-ES",{hour:"2-digit",minute:"2-digit"}); }
  function num(v){ if(v==null||v==="") return 0; if(typeof v==="number") return v; var n=parseFloat(String(v).replace(/[^\d,.-]/g,"").replace(/\./g,"").replace(",",".")); return isNaN(n)?0:n; }
  function eur(n){ return (n||0).toLocaleString("es-ES",{maximumFractionDigits:0, useGrouping:"always"})+" €"; }
  function keur(n){ return n>=10000 ? (n/1000).toLocaleString("es-ES",{maximumFractionDigits:1})+" k€" : eur(n); }
  function fold(s){ return String(s==null?"":s).normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase(); }
  function quien(){ var u=window.__pipelineUser||{}; return u.nombre||u.email||"Usuario"; }
  function toast(m){ var p=P(); if(p&&p.toast) p.toast(m); }
  function cli(id){ var p=P(); return p ? (p.clients.find(function(c){return c.id===id;})||null) : null; }
  function cliName(id){ var c=cli(id); return c ? (c.empresa||"(sin nombre)") : "(sin cliente)"; }
  function telOf(c){ if(!c) return ""; var t=c.telefono||""; if(!t && Array.isArray(c.contactos)){ var k=c.contactos.find(function(x){return x&&(x.movil||x.telefono);}); if(k) t=k.movil||k.telefono; } return String(t||"").replace(/[^\d+]/g,""); }
  var PRIO={Alta:0, Media:1, Baja:2};
  var LIMITE={"Prospecto":15,"Negociación":7,"Cierre":5,"Cliente Activo":45};

  var I = {
    mic:'<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3"/>',
    book:'<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5z"/><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M9 7h7M9 11h5"/>',
    pen:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    cam:'<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
    userplus:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>',
    doc:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M9 13h6M9 17h4"/>',
    phone:'<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
    clip:'<path d="M21.4 11.1 12.2 20.3a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5"/>',
    home:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    more:'<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
    mail:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/>',
    check:'<path d="M20 6 9 17l-5-5"/>',
    flame:'<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1.1-2.1-.2-4 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3.3.3 1.6 1.4 2.8 2.5 2.8z"/>',
    list:'<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
    x:'<path d="M6 6l12 12M18 6 6 18"/>',
    wave:'<path d="M2 12h2M6 8v8M10 5v14M14 8v8M18 10v4M22 12h0"/>',
    img:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
    file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',
    undo:'<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-15-6.7L3 13"/>',
    trash:'<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>',
    eraser:'<path d="m7 21-4.3-4.3a1 1 0 0 1 0-1.4l10-10a1 1 0 0 1 1.4 0l5.6 5.6a1 1 0 0 1 0 1.4L13 21"/><path d="M22 21H7M5 11l9 9"/>',
    stop:'<rect x="6" y="6" width="12" height="12" rx="2"/>',
    search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'
  };
  function svg(k){ return '<svg viewBox="0 0 24 24" aria-hidden="true">'+(I[k]||"")+'</svg>'; }

  /* ======================= Datos: apuntes ======================= */
  var apuntes=[], apSub=false;
  function ensureApuntes(){
    var p=P(); if(apSub || !p || !p.db) return; apSub=true;
    p.db.collection("apuntes").onSnapshot(function(snap){
      apuntes = snap.docs.map(function(d){ return Object.assign({id:d.id}, d.data()); });
      renderAll();
    }, function(e){ console.error("apuntes", e); });
  }
  function apAbiertos(){ return apuntes.filter(function(a){ return a.estado!=="Hecho"; }); }
  async function assets(){ return await window.claude.use("assets"); }

  /* ======================= Coincidencia de clientes por voz o texto ======================= */
  var STOP={"sl":1,"s":1,"l":1,"sa":1,"slu":1,"sau":1,"slp":1,"de":1,"del":1,"la":1,"las":1,"el":1,"los":1,"y":1,"e":1,"grupo":0,"cia":1,"compania":1,"sociedad":1,"limitada":1,"anonima":1};
  function toks(s){ return fold(s).replace(/[^a-z0-9ñ ]+/g," ").split(/\s+/).filter(Boolean); }
  function nameToks(n){ return toks(n).filter(function(w){ return !STOP[w] && w.length>1; }); }
  // Busca el cliente cuyo nombre aparece al principio del texto. Devuelve {client, rest} o null.
  function clientAtStart(text){
    var p=P(); if(!p) return null; var t=toks(text); if(!t.length) return null;
    var best=null;
    p.clients.forEach(function(c){
      var nt=nameToks(c.empresa); if(!nt.length) return;
      // recorre el texto desde el inicio emparejando palabras del nombre (en orden, saltando artículos)
      var i=0, j=0, matched=0, lastI=-1;
      while(i<t.length && j<nt.length && i<nt.length+6){
        if(t[i]===nt[j] || (nt[j].length>4 && t[i].length>3 && (nt[j].indexOf(t[i])===0 || t[i].indexOf(nt[j])===0))){ matched++; j++; lastI=i; i++; }
        else if(STOP[t[i]]){ i++; }
        else if(matched>0){ j++; } // palabra del nombre omitida
        else break;
      }
      if(!matched) return;
      var score = matched/nt.length + matched*0.05;
      if(matched===1 && nt.length>1 && nt[0].length<5) score-=0.3;
      if(!best || score>best.score) best={client:c, score:score, lastI:lastI};
    });
    if(!best || best.score<0.45) return null;
    // resto = texto original a partir de la palabra lastI+1
    var words=String(text).trim().split(/\s+/), k=0, count=-1;
    for(k=0;k<words.length;k++){ if(toks(words[k]).length){ count+=toks(words[k]).length; } if(count>=best.lastI) break; }
    var rw=words.slice(k+1); while(rw.length && toks(rw[0]).length && toks(rw[0]).every(function(w){ return STOP[w]===1; })) rw.shift();
    var rest=rw.join(" ").replace(/^[:,.;\-\s]+/,"").replace(/^(que|para|de)\s+/i,"");
    return {client:best.client, rest:rest};
  }
  function clientAnywhere(text){
    var p=P(); if(!p) return null; var ft=" "+toks(text).join(" ")+" ", best=null;
    p.clients.forEach(function(c){
      var nt=nameToks(c.empresa); if(!nt.length) return;
      var hits=nt.filter(function(w){ return w.length>2 && ft.indexOf(" "+w+" ")>=0; }).length;
      var sc=hits/nt.length; if(hits && (!best||sc>best.sc)) best={client:c, sc:sc};
    });
    return best && best.sc>=0.5 ? best.client : null;
  }
  function findClientByName(v){ var p=P(); v=fold(String(v||"").trim()); if(!p||!v) return null;
    return p.clients.find(function(c){ return fold(c.empresa)===v; }) || p.clients.find(function(c){ return fold(c.empresa).indexOf(v)===0; }) || null; }

  /* ======================= Fechas y prioridad habladas ======================= */
  var DIAS=["domingo","lunes","martes","miercoles","jueves","viernes","sabado"];
  function parseWhen(text){
    var f=fold(text), date=null, m, cut=f;
    function rm(re){ cut=cut.replace(re," "); }
    if(/pasado manana/.test(f)){ date=addDays(2); rm(/pasado manana/); }
    else if(/\bmanana\b/.test(f)){ date=addDays(1); rm(/\bmanana\b/); }
    else if(/\bhoy\b/.test(f)){ date=todayISO(); rm(/\bhoy\b/); }
    else if((m=/\b(?:el |este |el proximo |proximo )?(lunes|martes|miercoles|jueves|viernes|sabado|domingo)\b/.exec(f))){
      var target=DIAS.indexOf(m[1]), d=new Date(), diff=(target-d.getDay()+7)%7||7; d.setDate(d.getDate()+diff); date=isoLocal(d); rm(m[0]); }
    else if((m=/\ben (\d+|un|una|dos|tres|cuatro|cinco|diez|quince) (dias?|semanas?)\b/.exec(f))){
      var W={un:1,una:1,dos:2,tres:3,cuatro:4,cinco:5,diez:10,quince:15}; var n=W[m[1]]||parseInt(m[1],10)||1; date=addDays(/semana/.test(m[2])?n*7:n); rm(m[0]); }
    else if(/la semana que viene|la proxima semana/.test(f)){ date=addDays(7); rm(/la semana que viene|la proxima semana/); }
    else if((m=/\b(?:el (?:dia )?)(\d{1,2})(?: de (enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre))?\b/.exec(f))){
      var MES=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
      var dd=parseInt(m[1],10), now=new Date(), mo=m[2]?MES.indexOf(m[2]):now.getMonth(), y=now.getFullYear();
      var cand=new Date(y,mo,dd); if(cand<new Date(now.getFullYear(),now.getMonth(),now.getDate())) cand = m[2] ? new Date(y+1,mo,dd) : new Date(y,mo+1,dd);
      if(dd>=1&&dd<=31){ date=isoLocal(cand); rm(m[0]); }
    }
    var prio=null;
    if(/\burgente\b|prioridad alta|muy importante/.test(f)) prio="Alta";
    else if(/prioridad baja|sin prisa/.test(f)) prio="Baja";
    else if(/prioridad media/.test(f)) prio="Media";
    return {date:date, prio:prio};
  }
  function cleanBody(t){
    return String(t||"").replace(/\b(pasado mañana|mañana|hoy|urgente|prioridad (alta|media|baja)|sin prisa|la semana que viene|la próxima semana)\b/gi," ")
      .replace(/\b(el |este |el próximo |próximo )?(lunes|martes|miércoles|miercoles|jueves|viernes|sábado|sabado|domingo)\b/gi," ")
      .replace(/\ben (\d+|un|una|dos|tres|cuatro|cinco|diez|quince) (días?|dias?|semanas?)\b/gi," ")
      .replace(/\bel (día )?\d{1,2}( de (enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre))?\b/gi," ")
      .replace(/\s{2,}/g," ").replace(/^[\s:,.;\-]+|[\s,;\-]+$/g,"").replace(/^(que|para)\s+/i,"");
  }
  function cap(s){ s=String(s||"").trim(); return s ? s.charAt(0).toUpperCase()+s.slice(1) : s; }

  /* ======================= Interpretar una orden ======================= */
  var VISTAS={inicio:"inicio",portada:"inicio",hoy:"hoy",agenda:"hoy",pipeline:"board",tablero:"board",clientes:"list",cliente:"list",presupuestos:"presupuestos",ofertas:"presupuestos",tareas:"tareas",apuntes:"apuntes",notas:"apuntes",novedades:"apuntes",libreta:"apuntes",panel:"panel",dashboard:"panel",embudo:"embudo",ajustes:"ajustes"};
  var ESTADOS={"prospecto":"Prospecto","negociacion":"Negociación","cierre":"Cierre","cliente activo":"Cliente Activo","activo":"Cliente Activo","inactivo":"Inactivo"};
  function interpret(raw){
    var text=String(raw||"").trim().replace(/[.。]+$/,""); var f=fold(text).replace(/[¿?¡!.,;:]+/g," ").replace(/\s+/g," ").trim();
    var m, r;
    function after(re){ var mm=re.exec(text); return mm ? text.slice(mm.index+mm[0].length).trim() : text; }
    // navegación
    if((m=/^(?:ir a|ve a|vete a|abre|abrir|abreme|ensename|muestrame|mostrar|pon|ver|llevame a)\s+(?:la |el |los |las |mi |mis )?(?:vista |pestana |pantalla |seccion )?(?:de )?([a-z]+)$/.exec(f)) && VISTAS[m[1]]) return {kind:"nav", view:VISTAS[m[1]], label:"Ir a "+m[1]};
    if(VISTAS[f]) return {kind:"nav", view:VISTAS[f], label:"Ir a "+f};
    // nuevo cliente
    if((m=/^(?:nuevo cliente|crea(?:r)? (?:un )?(?:nuevo )?cliente|alta de(?: un)? cliente|dar de alta(?: a)?(?: un)? cliente)(?: llamado| que se llama)?\s*(.*)$/.exec(f))) return {kind:"newclient", name:cap(after(/^(nuevo cliente|crea(r)? (un )?(nuevo )?cliente|alta de( un)? cliente|dar de alta( a)?( un)? cliente)( llamado| que se llama)?/i))};
    // nuevo presupuesto
    if(/^(?:nuevo presupuesto|haz(?:me)? (?:un )?presupuesto|hacer (?:un )?presupuesto|crea(?:r)? (?:un )?presupuesto|presupuesto nuevo)/.test(f)){
      var rp=after(/^(nuevo presupuesto|haz(me)? (un )?presupuesto|hacer (un )?presupuesto|crea(r)? (un )?presupuesto|presupuesto nuevo)\s*(para|a|de)?/i);
      var cp=rp?(clientAtStart(rp)||{}).client||clientAnywhere(rp):null; return {kind:"presupuesto", client:cp};
    }
    // cambio de estado
    if((m=/^(?:pasa|pasar|mueve|mover|cambia|cambiar|pon|poner)(?: el estado de| el estado del| a| al)?\s+(.+?)\s+(?:a|al|en|como)\s+(prospecto|negociacion|cierre|cliente activo|activo|inactivo)$/.exec(f))){
      var cs=clientAtStart(m[1])||{client:clientAnywhere(m[1])}; return {kind:"estado", client:cs.client, estado:ESTADOS[m[2]], heard:m[1]};
    }
    // marcar hecha
    if(/^(?:marca|marcar|pon|da por)(?: como)? (?:hecha|hecho|terminada|completada)/.test(f)){
      var rh=after(/^(marca|marcar|pon|da por)( como)? (hecha|hecho|terminada|completada)( la tarea| las tareas| tarea)?( de| del| para| con)?/i);
      var ch=(clientAtStart(rh)||{}).client||clientAnywhere(rh); return {kind:"hecha", client:ch, heard:rh};
    }
    // apunte
    if(/^(?:apunte|apunta|apuntar|anota|anotar|nota|novedad|toma nota)\b/.test(f)){
      var ra=after(/^(apunte|apunta|apuntar|anota|anotar|nota|novedad|toma nota)( de que)?( para| de| en| a| sobre| del| al)?(\s+(el|la) cliente)?/i);
      r=clientAtStart(ra); var wa=parseWhen(ra);
      return {kind:"apunte", client:r?r.client:clientAnywhere(ra), body:cap(r?r.rest:ra), prio:wa.prio};
    }
    // tarea / recordatorio
    if(/^(?:tarea|nueva tarea|crea(?:r)? (?:una )?tarea|recordatorio|recuerdame|recordarme|recordar)\b/.test(f)){
      var rt=after(/^(nueva tarea|crea(r)? (una )?tarea|tarea|recordatorio|recu[eé]rdame|recordarme|recordar)( de que| que)?( para| de| a| con| sobre| del| al)?(\s+(el|la) cliente)?/i);
      r=clientAtStart(rt); var w=parseWhen(rt); var body=cleanBody(r?r.rest:rt);
      return {kind:"tarea", client:r?r.client:clientAnywhere(rt), body:cap(body), date:w.date||todayISO(), prio:w.prio||"Media"};
    }
    // actividad
    if((m=/^(llamada|he llamado|llame|reunion|he tenido reunion|visita|he visitado|visite|correo|email|e-mail|whatsapp|wasap)\b/.exec(f))){
      var TIPO={llamada:"Llamada","he llamado":"Llamada",llame:"Llamada",reunion:"Reunión / Visita","he tenido reunion":"Reunión / Visita",visita:"Reunión / Visita","he visitado":"Reunión / Visita",visite:"Reunión / Visita",correo:"Email",email:"Email","e-mail":"Email",whatsapp:"WhatsApp",wasap:"WhatsApp"};
      var rr=after(/^(llamada|he llamado|llam[eé]|reuni[oó]n|he tenido reuni[oó]n|visita|he visitado|visit[eé]|correo|email|e-mail|whatsapp|wasap)( con| a| de| para| al| del)?(\s+(el|la) cliente)?/i);
      r=clientAtStart(rr);
      return {kind:"actividad", tipo:TIPO[m[1]]||"Llamada", client:r?r.client:clientAnywhere(rr), body:cap(r?r.rest:rr)};
    }
    // abrir ficha
    if((m=/^(?:abre|abrir|abreme|ver|muestra|muestrame|ensename|busca la ficha de|ficha de|ficha del)(?: la)?(?: ficha)?(?: de| del)?\s+(.+)$/.exec(f))){
      var co=(clientAtStart(m[1])||{}).client||clientAnywhere(m[1]); if(co) return {kind:"open", client:co};
    }
    // buscar
    if((m=/^(?:busca|buscar|buscame|encuentra|encuentrame)\s+(.+)$/.exec(f))) return {kind:"search", q:after(/^(busca|buscar|b[uú]scame|encuentra|encu[eé]ntrame)/i)};
    // ¿es solo el nombre de un cliente?
    var only=clientAtStart(text); if(only && !only.rest) return {kind:"open", client:only.client};
    return {kind:"search", q:text};
  }
  function planHtml(it){
    var c=it.client; var cn=c?'<b>'+esc(c.empresa)+'</b>':'<b style="color:#C23B2E">cliente sin reconocer</b>';
    switch(it.kind){
      case "nav": return "Abrir la vista <b>"+esc(it.label.replace(/^Ir a /,""))+"</b>.";
      case "open": return "Abrir la ficha de "+cn+".";
      case "newclient": return "Dar de alta el cliente <b>"+esc(it.name||"(sin nombre)")+"</b>.";
      case "presupuesto": return "Abrir el Presupuestador"+(c?" para "+cn:"")+".";
      case "estado": return "Cambiar "+cn+" a <b>"+esc(it.estado)+"</b>.";
      case "hecha": return "Marcar como hecha la tarea pendiente más prioritaria de "+cn+".";
      case "apunte": return "Guardar un apunte en "+cn+": «"+esc(it.body)+"»"+(it.prio?" · prioridad "+esc(it.prio):"")+".";
      case "tarea": return "Crear tarea para "+cn+" el <b>"+esc(fmtLargo(it.date))+"</b> (prioridad "+esc(it.prio)+"): «"+esc(it.body)+"».";
      case "actividad": return "Registrar <b>"+esc(it.tipo)+"</b> en el historial de "+cn+": «"+esc(it.body)+"».";
      default: return "Buscar en todo el Pipeline: «"+esc(it.q)+"».";
    }
  }
  function needsClient(it){ return ["open","estado","hecha","apunte","tarea","actividad"].indexOf(it.kind)>=0; }

  async function execute(it){
    var p=P(); if(!p) return;
    var c=it.client;
    if(needsClient(it) && !c){ toast("Elige el cliente para continuar."); return false; }
    try{
      switch(it.kind){
        case "nav": V().go(it.view); break;
        case "open": V().openClient(c.id); break;
        case "newclient": $("btnNewClient").click(); setTimeout(function(){ $("nEmpresa").value=it.name||""; $("nEmpresa").dispatchEvent(new Event("input",{bubbles:true})); $("nEmpresa").focus(); }, 80); break;
        case "presupuesto": {
          var u=(window.ISO_SB&&window.ISO_SB.presupuestosUrl)||"presupuestador.html";
          window.open(u+(c?(u.indexOf("?")>=0?"&":"?")+"cliente="+encodeURIComponent(c.id):""), "_blank"); break; }
        case "estado": await p.db.collection("clients").doc(c.id).update({estado:it.estado}); toast(c.empresa+" → "+it.estado); break;
        case "hecha": {
          var ts=p.tasks.filter(function(t){ return t.clientId===c.id && t.estado!=="Hecha"; }).sort(taskSort);
          if(!ts.length){ toast(c.empresa+" no tiene tareas pendientes."); break; }
          await cerrarTarea(ts[0].id, "Marcada por voz"); break; }
        case "apunte": await saveApunte({clientId:c.id, texto:it.body, prioridad:it.prio||"Media", origen:"Voz", atts:[]}); break;
        case "tarea":
          await p.db.collection("tasks").add({clientId:c.id, fecha:it.date, prioridad:it.prio, descripcion:it.body, estado:"Pendiente", origen:"Voz", createdAt:nowIso()});
          toast("Tarea creada para "+c.empresa+"."); break;
        case "actividad":
          await p.addActivity(c.id, {fecha:todayISO(), tipo:it.tipo, descripcion:it.body, resultado:"", origen:"Voz"});
          toast(it.tipo+" registrada en "+c.empresa+"."); break;
        default: {
          $("btnSearch").click();
          setTimeout(function(){ var q=$("sqInput"); if(q){ q.value=it.q; q.dispatchEvent(new Event("input",{bubbles:true})); var g=$("sqGo"); if(g) g.click(); } }, 120);
        }
      }
      return true;
    }catch(e){ console.error(e); toast("No se pudo completar la orden."); return false; }
  }

  /* ======================= Reconocimiento de voz ======================= */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  function newRec(continuous){
    if(!SR) return null; var r=new SR(); r.lang="es-ES"; r.interimResults=true; r.continuous=!!continuous; r.maxAlternatives=1; return r;
  }
  var voice=null; // {rec, final, sheet}
  function openVoice(){
    if(voice) return;
    var scrim=document.createElement("div"); scrim.className="v5sheetScrim"; scrim.id="v5Voice";
    scrim.innerHTML='<div class="v5sheet" role="dialog" aria-modal="true" aria-labelledby="v5vT">'+
      '<h2 id="v5vT">'+svg("mic").replace('<svg','<svg style="width:22px;height:22px;stroke:#FE6320;fill:none;stroke-width:2"')+'Orden por voz<button class="x" type="button" data-x aria-label="Cerrar">'+svg("x")+'</button></h2>'+
      '<p class="sub" id="v5vSub">'+(SR?'Habla ahora… (español)':'Este navegador no reconoce voz: escribe la orden o usa el dictado del teclado (icono 🎤 del teclado del móvil).')+'</p>'+
      '<div class="v5wave" id="v5vWave"'+(SR?'':' hidden')+'><span></span><span></span><span></span><span></span><span></span></div>'+
      '<div class="v5f"><label for="v5vTxt">Lo que he entendido (puedes corregirlo)</label><textarea id="v5vTxt" rows="2" style="min-height:64px;font-size:17px" placeholder="Ej.: Tarea para Farmalider mañana: enviar oferta kits 2-8"></textarea></div>'+
      '<div id="v5vPlan"></div>'+
      '<div class="v5sheetBtns"><button class="v5btn" type="button" id="v5vAgain">'+svg("mic")+' Repetir</button><button class="v5btn" type="button" data-x>Cancelar</button><button class="v5btn pri" type="button" id="v5vGo">Confirmar</button></div>'+
      '<div class="v5help"><b>Ejemplos:</b> <code>Ir a hoy</code> · <code>Abre Farmalider</code> · <code>Apunte para Biomip quieren cajas de 30 litros</code> · <code>Tarea para Pescados del Norte el viernes urgente enviar ficha técnica</code> · <code>Llamada con Logística Fría revisamos precios</code> · <code>Nuevo cliente Frutas Martínez</code> · <code>Pasa Farmalider a cierre</code> · <code>Marca hecha la tarea de Biomip</code> · <code>Nuevo presupuesto para Biomip</code> · <code>Busca kits 48 horas farma</code></div>'+
      '</div>';
    document.body.appendChild(scrim); document.body.style.overflow="hidden";
    voice={sheet:scrim, it:null};
    var ta=$("v5vTxt");
    function refreshPlan(){
      var it=interpret(ta.value); voice.it=it;
      if(!ta.value.trim()){ $("v5vPlan").innerHTML=""; return; }
      var html='<div class="v5plan">'+planHtml(it);
      if(needsClient(it)){
        html+='<div class="v5f" style="margin:10px 0 0"><label for="v5vCli">Cliente</label><input id="v5vCli" list="v5CliList" value="'+esc(it.client?it.client.empresa:"")+'" placeholder="Escribe o elige el cliente"></div>';
      }
      html+='</div>'; $("v5vPlan").innerHTML=html;
      var ci=$("v5vCli"); if(ci) ci.addEventListener("change", function(){ var c=findClientByName(ci.value); if(c){ voice.it.client=c; voice.forced=c; } });
      if(voice.forced && needsClient(it) && !it.client){ it.client=voice.forced; if(ci) ci.value=voice.forced.empresa; }
    }
    ta.addEventListener("input", refreshPlan);
    function close(){ stopRec(); scrim.remove(); document.body.style.overflow=""; voice=null; fab.classList.remove("on"); }
    scrim.addEventListener("click", function(e){ if(e.target===scrim || e.target.closest("[data-x]")) close(); });
    $("v5vAgain").addEventListener("click", function(){ ta.value=""; refreshPlan(); startRec(); });
    $("v5vGo").addEventListener("click", async function(){
      if(!voice.it || !ta.value.trim()){ ta.focus(); return; }
      var ci=$("v5vCli"); if(ci && ci.value){ var c=findClientByName(ci.value); if(c) voice.it.client=c; }
      if(voice.it.kind==="estado" && voice.it.client && !confirm("¿Cambiar "+voice.it.client.empresa+" a "+voice.it.estado+"?")) return;
      var b=$("v5vGo"); b.disabled=true;
      var ok=await execute(voice.it); b.disabled=false; if(ok!==false) close();
    });
    function stopRec(){ if(voice && voice.rec){ try{ voice.rec.onend=null; voice.rec.abort(); }catch(e){} voice.rec=null; } var w=$("v5vWave"); if(w) w.hidden=true; }
    function startRec(){
      stopRec(); if(!SR){ ta.focus(); return; }
      var rec=newRec(false); voice.rec=rec; var base=ta.value? ta.value+" " : "";
      $("v5vWave").hidden=false; $("v5vSub").textContent="Escuchando… habla con naturalidad"; fab.classList.add("on");
      rec.onresult=function(ev){ var s=""; for(var i=0;i<ev.results.length;i++) s+=ev.results[i][0].transcript; ta.value=(base+s).trim(); refreshPlan(); };
      rec.onerror=function(ev){ $("v5vSub").textContent = ev.error==="not-allowed"||ev.error==="service-not-allowed" ? "Permite el micrófono en el navegador (candado de la barra de direcciones) y vuelve a intentarlo." : (ev.error==="no-speech"?"No te he oído. Pulsa Repetir.":"Error de voz: "+ev.error); };
      rec.onend=function(){ var w=$("v5vWave"); if(w) w.hidden=true; fab.classList.remove("on"); if($("v5vSub")) $("v5vSub").textContent= ta.value ? "Revisa y pulsa Confirmar." : "Pulsa Repetir para hablar."; };
      try{ rec.start(); }catch(e){ console.error(e); }
    }
    voice.start=startRec;
    if(SR) startRec(); else ta.focus();
  }
  var fab=null;
  function setupFab(){
    fab=document.createElement("button"); fab.type="button"; fab.className="v5fab"; fab.id="v5Fab"; fab.title="Dar una orden por voz"; fab.setAttribute("aria-label","Dar una orden por voz");
    fab.innerHTML=svg("mic"); document.body.appendChild(fab);
    fab.addEventListener("click", function(){ if(voice){ if(voice.start) voice.start(); } else openVoice(); });
    document.addEventListener("keydown", function(e){ if((e.ctrlKey||e.metaKey) && e.shiftKey && (e.key==="M"||e.key==="m")){ e.preventDefault(); openVoice(); } });
  }

  /* ======================= Tareas ======================= */
  function taskSort(a,b){
    var h=todayISO(), la=(a.fecha||"9")<h?0:((a.fecha||"9")===h?1:2), lb=(b.fecha||"9")<h?0:((b.fecha||"9")===h?1:2);
    return la-lb || ((PRIO[a.prioridad]==null?1:PRIO[a.prioridad])-(PRIO[b.prioridad]==null?1:PRIO[b.prioridad])) || (a.fecha||"9").localeCompare(b.fecha||"9");
  }
  async function cerrarTarea(id, motivo){
    var p=P(); try{
      await p.db.collection("tasks").doc(id).update({estado:"Hecha", cerradaEn:nowIso(), cerradaPor:quien(), motivoCierre:motivo||"Marcada como hecha"});
      // si la tarea viene de un apunte, el apunte también se archiva
      var t=p.tasks.find(function(x){return x.id===id;}); var k=t&&t.clave||"";
      if(/^apunte:/.test(k)){ var aid=k.slice(7); var a=apuntes.find(function(x){return x.id===aid;}); if(a && a.estado!=="Hecho") await p.db.collection("apuntes").doc(aid).update({estado:"Hecho", cerradoEn:nowIso(), cerradoPor:quien()}); }
      toast("Hecha. Queda archivada.");
    }catch(e){ console.error(e); toast("No se pudo actualizar."); }
  }

  /* ======================= Guardar apunte ======================= */
  var KIND_LABEL={foto:"Foto", audio:"Voz", dibujo:"Dibujo", plano:"Plano"};
  async function saveApunte(d){
    var p=P(); var up=[], A=null;
    try{
      if(d.atts && d.atts.length){ A=await assets(); }
      for(var i=0;i<(d.atts||[]).length;i++){
        var a=d.atts[i]; var r=await A.upload(a.blob, {type:a.type||a.blob.type||"application/octet-stream"});
        up.push({assetId:r.id, tipo:a.kind, name:a.name, contentType:a.type||a.blob.type||"", sizeBytes:a.blob.size||0});
      }
      var row={clientId:d.clientId||"", fecha:todayISO(), texto:d.texto||"", prioridad:d.prioridad||"Media", estado:"Pendiente",
        adjuntos:up, origen:d.origen||"Manual", autor:quien(), createdAt:nowIso()};
      if(d.accion){ row.accion=d.accion; row.accionFecha=d.accionFecha||todayISO(); }
      var res=await p.db.collection("apuntes").add(row);
      var resumen=(row.texto||"").replace(/\s+/g," ").slice(0,220);
      var tipos=up.map(function(x){return KIND_LABEL[x.tipo]||x.tipo;});
      if(row.clientId){
        try{ await p.addActivity(row.clientId, {fecha:row.fecha, tipo:"Apunte", descripcion:(resumen||"Apunte sin texto")+(tipos.length?" ["+tipos.join(", ")+"]":""), resultado:row.accion||"", origen:"Apunte", apunteId:res.id}); }catch(e){ console.error(e); }
        // fotos y planos también quedan en la Documentación del cliente
        for(var j=0;j<up.length;j++){ if(up[j].tipo==="foto"||up[j].tipo==="plano"){ try{ await p.db.collection("files").add({clientId:row.clientId, name:up[j].name, assetId:up[j].assetId, categoria:"Documentación complementaria", contentType:up[j].contentType, sizeBytes:up[j].sizeBytes, origen:"Apunte", apunteId:res.id, createdAt:nowIso(), subidoPor:quien()}); }catch(e){} } }
        if(row.accion){
          var tr=await p.db.collection("tasks").add({clientId:row.clientId, fecha:row.accionFecha, prioridad:row.prioridad, descripcion:row.accion, estado:"Pendiente", clave:"apunte:"+res.id, origen:"Apunte", createdAt:nowIso()});
          try{ await p.db.collection("apuntes").doc(res.id).update({tareaId:tr.id}); }catch(e){}
        }
      }
      toast("Apunte guardado"+(row.clientId?" en "+cliName(row.clientId):"")+".");
      return res.id;
    }catch(e){
      console.error(e); if(A) for(var k=0;k<up.length;k++){ try{ await A.delete(up[k].assetId); }catch(_){} }
      toast("No se pudo guardar el apunte. Revisa la conexión e inténtalo de nuevo."); throw e;
    }
  }

  /* ======================= Editor de apuntes ======================= */
  var AP=null; // estado del editor abierto
  function openComposer(opts){
    opts=opts||{}; if(AP) closeComposer(true);
    var p=P(); var c0=opts.clientId?cli(opts.clientId):(p&&p.activeClientId&&$("panel")&&$("panel").classList.contains("show")?cli(p.activeClientId):null);
    var scrim=document.createElement("div"); scrim.className="v5sheetScrim"; scrim.id="v5Comp";
    scrim.innerHTML='<div class="v5sheet" role="dialog" aria-modal="true" aria-labelledby="v5cT">'+
      '<h2 id="v5cT">Nuevo apunte<button class="x" type="button" data-x aria-label="Cerrar">'+svg("x")+'</button></h2>'+
      '<p class="sub">Novedades del cliente: escribe, dicta, graba una nota de voz, dibuja a mano o adjunta fotos y planos.</p>'+
      '<div class="v5f"><label for="v5cCli">Cliente</label><input id="v5cCli" list="v5CliList" autocomplete="off" placeholder="Escribe o elige el cliente" value="'+esc(c0?c0.empresa:"")+'"></div>'+
      '<div class="v5tools">'+
        '<button class="v5tool" type="button" id="v5tDict">'+svg("mic")+'Dictar</button>'+
        '<button class="v5tool" type="button" id="v5tRec">'+svg("wave")+'<span>Nota de voz</span></button>'+
        '<button class="v5tool" type="button" id="v5tDraw">'+svg("pen")+'Dibujar</button>'+
        '<button class="v5tool" type="button" id="v5tFoto">'+svg("cam")+'Foto</button>'+
        '<button class="v5tool" type="button" id="v5tFile">'+svg("clip")+'Plano / archivo</button>'+
      '</div>'+
      '<input type="file" id="v5iFoto" accept="image/*" capture="environment" hidden>'+
      '<input type="file" id="v5iGal" accept="image/*" multiple hidden>'+
      '<input type="file" id="v5iFile" multiple hidden>'+
      '<div class="v5f"><label for="v5cTxt">Apunte</label><textarea id="v5cTxt" placeholder="Qué ha pasado, qué quiere el cliente, medidas, cantidades, plazos…"></textarea></div>'+
      '<div class="v5atts" id="v5cAtts"></div>'+
      '<div class="v5f2"><div class="v5f"><label for="v5cPrio">Prioridad</label><select id="v5cPrio"><option>Alta</option><option selected>Media</option><option>Baja</option></select></div>'+
      '<div class="v5f"><label for="v5cFecha">Fecha de la acción</label><input type="date" id="v5cFecha" value="'+todayISO()+'"></div></div>'+
      '<label class="v5check"><input type="checkbox" id="v5cAcc"> Requiere acción (crea una tarea en «Hoy»)</label>'+
      '<div class="v5f" id="v5cAccW" hidden><label for="v5cAccTxt">Acción</label><input id="v5cAccTxt" placeholder="Ej.: Enviar plano acotado y precio"></div>'+
      '<div class="v5sheetBtns"><button class="v5btn" type="button" id="v5cGal">'+svg("img")+' Galería</button><span style="flex:1"></span><button class="v5btn" type="button" data-x>Cancelar</button><button class="v5btn pri" type="button" id="v5cSave">Guardar apunte</button></div>'+
    '</div>';
    document.body.appendChild(scrim); document.body.style.overflow="hidden";
    AP={el:scrim, atts:[], rec:null, dict:null, dirty:false};
    var ta=$("v5cTxt");
    ta.addEventListener("input", function(){ AP.dirty=true; });
    $("v5cAcc").addEventListener("change", function(){ $("v5cAccW").hidden=!this.checked; if(this.checked && !$("v5cAccTxt").value){ $("v5cAccTxt").value=(ta.value.split(/\n|\.\s/)[0]||"").slice(0,120); } });
    scrim.addEventListener("click", function(e){ if(e.target.closest("[data-x]")) closeComposer(false); });
    $("v5tDict").addEventListener("click", toggleDictation);
    $("v5tRec").addEventListener("click", toggleRecording);
    $("v5tDraw").addEventListener("click", function(){ openSketch(function(blob){ addAtt("dibujo", blob, "dibujo_"+stamp()+".png", "image/png"); }); });
    $("v5tFoto").addEventListener("click", function(){ $("v5iFoto").click(); });
    $("v5cGal").addEventListener("click", function(){ $("v5iGal").click(); });
    $("v5tFile").addEventListener("click", function(){ $("v5iFile").click(); });
    function onFiles(kind){ return function(){ Array.prototype.forEach.call(this.files||[], function(f){ var k=kind; if(kind==="plano" && /^image\//.test(f.type) && !/plano|plan|dwg|cota/i.test(f.name)) k="foto"; addAtt(k, f, f.name, f.type); }); this.value=""; }; }
    $("v5iFoto").addEventListener("change", onFiles("foto"));
    $("v5iGal").addEventListener("change", onFiles("foto"));
    $("v5iFile").addEventListener("change", onFiles("plano"));
    $("v5cAtts").addEventListener("click", function(e){ var b=e.target.closest("[data-rm]"); if(b){ var i=+b.getAttribute("data-rm"); var a=AP.atts.splice(i,1)[0]; if(a&&a.url) URL.revokeObjectURL(a.url); renderAtts(); } });
    $("v5cSave").addEventListener("click", async function(){
      var cn=$("v5cCli").value.trim(); var c=findClientByName(cn);
      if(!c){ toast(cn?"No encuentro ese cliente. Elígelo de la lista.":"Elige el cliente del apunte."); $("v5cCli").focus(); return; }
      if(AP.rec){ await stopRecording(); }
      stopDictation();
      if(!ta.value.trim() && !AP.atts.length){ toast("El apunte está vacío."); ta.focus(); return; }
      var acc=$("v5cAcc").checked ? ($("v5cAccTxt").value.trim()||ta.value.trim().slice(0,120)||"Revisar apunte") : "";
      var b=this; b.disabled=true; b.textContent="Guardando…";
      try{ await saveApunte({clientId:c.id, texto:ta.value.trim(), prioridad:$("v5cPrio").value, accion:acc, accionFecha:$("v5cFecha").value, origen:AP.atts.some(function(a){return a.kind==="audio";})?"Voz":"Manual", atts:AP.atts}); closeComposer(true); }
      catch(e){ b.disabled=false; b.textContent="Guardar apunte"; }
    });
    if(opts.start==="dict") setTimeout(toggleDictation, 150);
    else if(opts.start==="draw") setTimeout(function(){ $("v5tDraw").click(); }, 60);
    else if(opts.start==="foto") setTimeout(function(){ $("v5tFoto").click(); }, 60);
    else setTimeout(function(){ ($("v5cCli").value?ta:$("v5cCli")).focus(); }, 60);
  }
  function stamp(){ var d=new Date(); return isoLocal(d)+"_"+pad(d.getHours())+pad(d.getMinutes())+pad(d.getSeconds()); }
  function addAtt(kind, blob, name, type){ if(!AP) return; AP.atts.push({kind:kind, blob:blob, name:name||(kind+"_"+stamp()), type:type||blob.type, url:URL.createObjectURL(blob)}); AP.dirty=true; renderAtts(); }
  function renderAtts(){
    if(!AP) return;
    $("v5cAtts").innerHTML = AP.atts.map(function(a,i){
      var inner = /^image\//.test(a.type||"") ? '<img alt="" src="'+a.url+'">' : (a.kind==="audio" ? '<audio controls src="'+a.url+'" style="width:76px"></audio>' : esc(a.name));
      return '<div class="v5att">'+inner+'<button class="rm" type="button" data-rm="'+i+'" aria-label="Quitar">×</button><span class="k">'+esc(KIND_LABEL[a.kind]||a.kind)+'</span></div>';
    }).join("");
  }
  function closeComposer(force){
    if(!AP) return;
    if(!force && (AP.dirty || AP.atts.length) && !confirm("¿Descartar el apunte sin guardar?")) return;
    stopDictation(); if(AP.rec){ try{ AP.rec.mr.stop(); AP.rec.stream.getTracks().forEach(function(t){t.stop();}); }catch(e){} }
    AP.atts.forEach(function(a){ if(a.url) URL.revokeObjectURL(a.url); });
    AP.el.remove(); document.body.style.overflow=""; AP=null;
  }
  // dictado continuo dentro del apunte
  function toggleDictation(){
    if(!AP) return; if(AP.dict){ stopDictation(); return; }
    if(!SR){ toast("Este navegador no reconoce voz: usa el micrófono del teclado del móvil."); $("v5cTxt").focus(); return; }
    var ta=$("v5cTxt"), rec=newRec(true), base=ta.value?ta.value.replace(/\s*$/," "):"";
    AP.dict=rec; $("v5tDict").classList.add("live"); $("v5tDict").lastChild.textContent="Parar";
    rec.onresult=function(ev){ var fin="", tmp=""; for(var i=0;i<ev.results.length;i++){ if(ev.results[i].isFinal) fin+=ev.results[i][0].transcript; else tmp+=ev.results[i][0].transcript; } ta.value=(base+cap(fin)+(tmp?" "+tmp:"")).replace(/\s{2,}/g," "); AP.dirty=true; };
    rec.onerror=function(ev){ if(ev.error!=="no-speech" && ev.error!=="aborted") toast("Dictado: "+ev.error); };
    rec.onend=function(){ if(AP && AP.dict===rec){ try{ rec.start(); }catch(e){ stopDictation(); } } };
    try{ rec.start(); }catch(e){ stopDictation(); }
  }
  function stopDictation(){ if(!AP||!AP.dict) return; var r=AP.dict; AP.dict=null; try{ r.onend=null; r.stop(); }catch(e){} var b=$("v5tDict"); if(b){ b.classList.remove("live"); b.lastChild.textContent="Dictar"; } }
  // nota de voz (grabación)
  async function toggleRecording(){
    if(!AP) return; if(AP.rec){ await stopRecording(); return; }
    if(!navigator.mediaDevices || !window.MediaRecorder){ toast("Este dispositivo no permite grabar audio desde el navegador."); return; }
    try{
      var stream=await navigator.mediaDevices.getUserMedia({audio:true});
      var mt=["audio/webm;codecs=opus","audio/webm","audio/mp4","audio/aac","audio/ogg"].find(function(t){ return MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t); })||"";
      var mr=new MediaRecorder(stream, mt?{mimeType:mt}:undefined), chunks=[], t0=Date.now();
      mr.ondataavailable=function(e){ if(e.data&&e.data.size) chunks.push(e.data); };
      AP.rec={mr:mr, stream:stream, chunks:chunks, t0:t0, done:null};
      AP.rec.done=new Promise(function(res){ mr.onstop=function(){ stream.getTracks().forEach(function(t){t.stop();}); var type=(mr.mimeType||mt||"audio/webm").split(";")[0]; var ext=/mp4|aac/.test(type)?"m4a":(/ogg/.test(type)?"ogg":"webm"); if(chunks.length && AP) addAtt("audio", new Blob(chunks,{type:type}), "nota_voz_"+stamp()+"."+ext, type); res(); }; });
      mr.start(1000);
      var b=$("v5tRec"); b.classList.add("rec"); b.innerHTML=svg("stop")+'<span id="v5tRecT">0:00</span>';
      AP.rec.tick=setInterval(function(){ var s=Math.round((Date.now()-t0)/1000); var el=$("v5tRecT"); if(el) el.textContent=Math.floor(s/60)+":"+pad(s%60); if(s>=600) stopRecording(); }, 500);
    }catch(e){ console.error(e); toast("No hay permiso para el micrófono. Actívalo en el navegador."); }
  }
  async function stopRecording(){
    if(!AP||!AP.rec) return; var r=AP.rec; clearInterval(r.tick); try{ r.mr.stop(); }catch(e){} await r.done; if(AP){ AP.rec=null; var b=$("v5tRec"); if(b){ b.classList.remove("rec"); b.innerHTML=svg("wave")+'<span>Nota de voz</span>'; } }
  }

  /* ======================= Lienzo de dibujo (dedo o lápiz) ======================= */
  function openSketch(onSave){
    var ov=document.createElement("div"); ov.className="v5sk"; ov.setAttribute("role","dialog"); ov.setAttribute("aria-label","Dibujar a mano");
    var COLORS=[["#172E58","Azul marino"],["#FE6320","Naranja"],["#C23B2E","Rojo"],["#1E8E5A","Verde"],["#101A2B","Negro"]];
    ov.innerHTML='<div class="v5skBar">'+
      COLORS.map(function(c,i){ return '<button type="button" data-col="'+c[0]+'" class="'+(i===0?"on":"")+'" title="'+c[1]+'"><span class="sw" style="background:'+c[0]+'"></span></button>'; }).join("")+
      '<button type="button" data-w="2" title="Fino">S</button><button type="button" data-w="4" class="on" title="Medio">M</button><button type="button" data-w="8" title="Grueso">L</button>'+
      '<button type="button" id="v5skEr" title="Borrador">'+svg("eraser")+'</button>'+
      '<button type="button" id="v5skPen" title="Solo lápiz: la mano y el dedo no pintan">✎ Solo lápiz</button>'+
      '<button type="button" id="v5skUndo" title="Deshacer">'+svg("undo")+'</button>'+
      '<button type="button" id="v5skClr" title="Borrar todo">'+svg("trash")+'</button>'+
      '<span class="sp"></span>'+
      '<button type="button" id="v5skCancel">Cancelar</button><button type="button" id="v5skOk" class="on">Añadir</button>'+
      '</div><div class="v5skArea"><canvas></canvas></div>';
    document.body.appendChild(ov);
    var cv=ov.querySelector("canvas"), ctx=cv.getContext("2d"), area=ov.querySelector(".v5skArea");
    var S={col:"#172E58", w:4, er:false, penOnly:false, strokes:[], cur:null, dpr:Math.min(window.devicePixelRatio||1,2.5)};
    function size(){ var r=area.getBoundingClientRect(); cv.width=Math.round(r.width*S.dpr); cv.height=Math.round(r.height*S.dpr); redraw(); }
    function bg(){ ctx.fillStyle="#fff"; ctx.fillRect(0,0,cv.width,cv.height); ctx.strokeStyle="#E3EAF5"; ctx.lineWidth=1; var g=28*S.dpr; for(var y=g;y<cv.height;y+=g){ ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(cv.width,y); ctx.stroke(); } }
    function draw(s){ var pts=s.p; if(!pts.length) return; ctx.lineCap="round"; ctx.lineJoin="round"; ctx.strokeStyle=s.er?"#fff":s.c;
      for(var i=1;i<pts.length;i++){ var a=pts[i-1], b=pts[i]; ctx.lineWidth=(s.er?s.w*5:s.w*(0.45+b[2]*1.2))*S.dpr; ctx.beginPath(); ctx.moveTo(a[0]*S.dpr,a[1]*S.dpr); ctx.lineTo(b[0]*S.dpr,b[1]*S.dpr); ctx.stroke(); }
      if(pts.length===1){ ctx.fillStyle=s.c; ctx.beginPath(); ctx.arc(pts[0][0]*S.dpr, pts[0][1]*S.dpr, s.w*S.dpr*0.6, 0, 7); ctx.fill(); } }
    function redraw(){ bg(); S.strokes.forEach(draw); }
    function pt(e){ var r=cv.getBoundingClientRect(); var pr=e.pressure; if(!pr || e.pointerType==="mouse") pr=0.5; return [e.clientX-r.left, e.clientY-r.top, pr]; }
    cv.addEventListener("pointerdown", function(e){ if(S.penOnly && e.pointerType!=="pen") return; e.preventDefault(); cv.setPointerCapture(e.pointerId); S.cur={c:S.col, w:S.w, er:S.er, p:[pt(e)], id:e.pointerId}; S.strokes.push(S.cur); draw(S.cur); });
    cv.addEventListener("pointermove", function(e){ if(!S.cur||e.pointerId!==S.cur.id) return; e.preventDefault(); var evs=e.getCoalescedEvents?e.getCoalescedEvents():[e]; var s=S.cur; evs.forEach(function(ev){ var q=pt(ev); var a=s.p[s.p.length-1]; s.p.push(q); ctx.lineCap="round"; ctx.strokeStyle=s.er?"#fff":s.c; ctx.lineWidth=(s.er?s.w*5:s.w*(0.45+q[2]*1.2))*S.dpr; ctx.beginPath(); ctx.moveTo(a[0]*S.dpr,a[1]*S.dpr); ctx.lineTo(q[0]*S.dpr,q[1]*S.dpr); ctx.stroke(); }); });
    function end(e){ if(S.cur && e.pointerId===S.cur.id) S.cur=null; }
    cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
    ov.querySelector(".v5skBar").addEventListener("click", function(e){
      var b=e.target.closest("button"); if(!b) return;
      if(b.hasAttribute("data-col")){ S.col=b.getAttribute("data-col"); S.er=false; $("v5skEr").classList.remove("on"); ov.querySelectorAll("[data-col]").forEach(function(x){x.classList.toggle("on",x===b);}); }
      else if(b.hasAttribute("data-w")){ S.w=+b.getAttribute("data-w"); ov.querySelectorAll("[data-w]").forEach(function(x){x.classList.toggle("on",x===b);}); }
      else if(b.id==="v5skEr"){ S.er=!S.er; b.classList.toggle("on",S.er); }
      else if(b.id==="v5skPen"){ S.penOnly=!S.penOnly; b.classList.toggle("on",S.penOnly); }
      else if(b.id==="v5skUndo"){ S.strokes.pop(); redraw(); }
      else if(b.id==="v5skClr"){ if(S.strokes.length && confirm("¿Borrar todo el dibujo?")){ S.strokes=[]; redraw(); } }
      else if(b.id==="v5skCancel"){ if(!S.strokes.length || confirm("¿Descartar el dibujo?")) close(); }
      else if(b.id==="v5skOk"){ if(!S.strokes.length){ close(); return; } cv.toBlob(function(bl){ close(); if(bl) onSave(bl); }, "image/png"); }
    });
    function close(){ window.removeEventListener("resize", size); ov.remove(); }
    window.addEventListener("resize", size); requestAnimationFrame(size);
  }

  /* ======================= Vistas: tarjetas comunes ======================= */
  function taskRow(t){
    var h=todayISO(), late=(t.fecha||"")<h;
    return '<div class="v5row"><span class="dot '+esc(t.prioridad||"Media")+'" title="Prioridad '+esc(t.prioridad||"Media")+'"></span><div class="bd"><b>'+esc(t.descripcion||"")+'</b>'+
      '<span class="s"><button class="emp" type="button" data-open="'+esc(t.clientId)+'">'+esc(cliName(t.clientId))+'</button> · <span class="'+(late?"late":"")+'">'+(t.fecha===h?"hoy":(late?"vencida "+fmtDate(t.fecha):fmtDate(t.fecha)))+'</span></span></div>'+
      '<button class="v5btn ok sm" type="button" data-done="'+esc(t.id)+'">'+svg("check")+'Hecha</button></div>';
  }
  function newsHtml(dayIso){
    var p=P(); var acts=p.activities.filter(function(a){ return a.fecha===dayIso || String(a.createdAt||"").slice(0,10)===dayIso; });
    var aps=apuntes.filter(function(a){ return a.fecha===dayIso; });
    var by={};
    acts.forEach(function(a){ if(a.origen==="Apunte") return; (by[a.clientId]=by[a.clientId]||{a:[],n:[]}).a.push(a); });
    aps.forEach(function(a){ (by[a.clientId||"_"]=by[a.clientId||"_"]||{a:[],n:[]}).n.push(a); });
    var ids=Object.keys(by); if(!ids.length) return '<div class="v5empty">Sin novedades registradas hoy todavía. Los correos de tecnico@iso-envas.es entran solos al Pipeline.</div>';
    ids.sort(function(x,y){ return (by[y].a.length+by[y].n.length)-(by[x].a.length+by[x].n.length); });
    return '<div class="v5news">'+ids.slice(0,12).map(function(cid){
      var g=by[cid], c=cli(cid)||{};
      return '<div class="v5newsCli"><div class="h"><button class="emp" type="button" data-open="'+esc(cid)+'">'+esc(c.empresa||"Sin cliente")+'</button>'+(c.estado?'<span class="v5tag">'+esc(c.estado)+'</span>':'')+(c.sector==="Farma"||c.sector==="Laboratorio"?'<span class="v5tag o">'+esc(c.sector)+'</span>':'')+'</div>'+
        g.a.slice(0,4).map(function(a){ var ic=a.tipo==="Email"?"mail":(a.tipo==="Llamada"?"phone":(a.tipo==="Documento"?"file":"list")); return '<div class="v5newsItem">'+svg(ic)+'<span><span class="in">'+(a.origen==="Outlook auto"?(a.sentido==="enviado"?"Correo enviado":"Correo recibido"):esc(a.tipo||"Actividad"))+':</span> '+esc(String(a.descripcion||"").slice(0,160))+'</span></div>'; }).join("")+
        g.n.slice(0,3).map(function(a){ return '<div class="v5newsItem ap">'+svg(a.adjuntos&&a.adjuntos.some(function(x){return x.tipo==="audio";})?"mic":"book")+'<span><span class="in">Apunte'+(a.autor?" de "+esc(a.autor):"")+':</span> '+esc(String(a.texto||"(adjuntos)").slice(0,160))+'</span></div>'; }).join("")+
        '</div>';
    }).join("")+'</div>';
  }
  function hotHtml(){
    var p=P(); var last={};
    p.activities.forEach(function(a){ var f=a.fecha||""; if(!last[a.clientId]||f>last[a.clientId]) last[a.clientId]=f; });
    var hot=p.clients.filter(function(c){ return c.estado==="Negociación"||c.estado==="Cierre"; }).map(function(c){ var d=daysSince(last[c.id]||c.fechaAlta); return {c:c, d:d==null?999:d, lim:LIMITE[c.estado]||7}; })
      .sort(function(a,b){ return (b.d/b.lim)-(a.d/a.lim); }).slice(0,6);
    if(!hot.length) return '<div class="v5empty">No hay clientes en negociación o cierre.</div>';
    return hot.map(function(h){ var cls=h.d>h.lim?"crit":(h.d>h.lim*0.7?"warn":"ok"); var tel=telOf(h.c);
      return '<div class="v5row"><div class="bd"><button class="emp" type="button" data-open="'+esc(h.c.id)+'" style="font-size:14px;color:var(--ink)">'+esc(h.c.empresa)+'</button><span class="s">'+esc(h.c.estado)+(h.c.resumenProximoPaso?' · '+esc(h.c.resumenProximoPaso):'')+'</span></div>'+
        '<span class="v5sema '+cls+'" title="Días sin contacto (máximo '+h.lim+')">'+(h.d>=999?"sin contacto":h.d+" d")+'</span>'+(tel?'<a class="v5tel" href="tel:'+esc(tel)+'" title="Llamar">'+svg("phone")+'</a>':'')+'</div>'; }).join("");
  }

  /* ======================= INICIO ======================= */
  var LOGO_SRC="";
  function renderInicio(){
    var box=$("viewInicio"), p=P(); if(!box||!p) return;
    var h=todayISO(), y=String(new Date().getFullYear()), hr=new Date().getHours();
    var saludo= hr<14?"Buenos días":(hr<21?"Buenas tardes":"Buenas noches");
    var presY=p.presupuestos.filter(function(x){ return String(x.fecha||"").slice(0,4)===y; });
    var presupuestado=presY.reduce(function(s,x){return s+num(x.importe);},0);
    var aceptado=presY.filter(function(x){return x.estado==="Aceptado";}).reduce(function(s,x){return s+num(x.importe);},0);
    var negoc=p.presupuestos.filter(function(x){return x.estado==="Enviado"||x.estado==="Borrador";}).reduce(function(s,x){return s+num(x.importe);},0);
    var activos=p.clients.filter(function(c){return c.estado==="Cliente Activo";}).length;
    var pend=p.tasks.filter(function(t){return t.estado!=="Hecha" && t.clientId;}).sort(taskSort);
    var nHoy=pend.filter(function(t){return (t.fecha||"")<=h;}).length, nVenc=pend.filter(function(t){return (t.fecha||"")<h;}).length;
    var nAp=apAbiertos().length;
    var R=(p.resumenes||[]).filter(function(r){return /^\d{4}-\d{2}-\d{2}$/.test(r.id);}).sort(function(a,b){return b.id.localeCompare(a.id);})[0];
    var u=window.__pipelineUser||{};
    var html='<div class="v5wrap">'+
      '<div class="v5hero"><div class="v5heroTop">'+(LOGO_SRC?'<span class="v5heroLogo"><img alt="ISO-ENVAS S.A." src="'+LOGO_SRC+'"></span>':'')+'</div>'+
        '<div class="v5greet">'+saludo+' · '+esc(fmtLargo(h))+'</div><div class="v5name">'+esc(u.nombre||"Equipo ISO-ENVAS")+'</div>'+
        '<div class="v5nums">'+
          '<button type="button" data-go5="presupuestos"><span class="l">Presupuestado '+y+'</span><span class="v">'+keur(presupuestado)+'</span></button>'+
          '<button type="button" data-go5="presupuestos"><span class="l">Aceptado '+y+'</span><span class="v">'+keur(aceptado)+'</span></button>'+
          '<button type="button" data-go5="board"><span class="l">En negociación</span><span class="v">'+keur(negoc)+'</span></button>'+
          '<button type="button" data-go5="list"><span class="l">Clientes activos</span><span class="v">'+activos+'</span></button>'+
        '</div>'+
        '<div class="v5chips"><button type="button" class="v5chip'+(nHoy?"":" zero")+'" data-go5="hoy"><b>'+nHoy+'</b> para hoy</button><button type="button" class="v5chip'+(nVenc?"":" zero")+'" data-go5="hoy"><b>'+nVenc+'</b> vencidas</button><button type="button" class="v5chip'+(nAp?"":" zero")+'" data-go5="apuntes"><b>'+nAp+'</b> apuntes</button></div>'+
      '</div>'+
      '<div class="v5actions">'+
        act("voz","o","mic","Dictar orden","Habla y el Pipeline lo hace")+
        act("apunte","n","book","Apunte","Texto, voz, fotos y planos")+
        act("mano","b","pen","A mano","Dibuja con dedo o lápiz")+
        act("foto","o","cam","Foto o plano","Directo a la ficha")+
        act("cliente","n","userplus","Nuevo cliente","Alta rápida")+
        act("presu","b","doc","Presupuesto","Abre el Presupuestador")+
        act("llamada","o","phone","Llamada","Registrar en el historial")+
        act("adjuntar","n","clip","Adjuntar docs.","Correos, PDF, planos")+
      '</div>'+
      '<div class="v5grid"><div class="v5col">'+
        '<div class="v5card"><h3><span class="ic">'+svg("sun")+'</span>Para hoy<span class="cnt">'+pend.length+' pendientes</span><button class="more" type="button" data-go5="hoy">Ver todo</button></h3>'+
          (R&&R.titular?'<div class="v5titular">'+esc(R.titular)+'<small>'+(R.id===h?"Resumen de las 07:00":"Último resumen: "+esc(fmtLargo(R.id)))+'</small></div>':'')+
          (pend.length?pend.slice(0,6).map(taskRow).join(""):'<div class="v5empty">Todo al día. No hay acciones pendientes.</div>')+
        '</div>'+
        '<div class="v5card"><h3><span class="ic n">'+svg("mail")+'</span>Novedades de hoy<button class="more" type="button" data-go5="hoy">En Hoy</button></h3>'+newsHtml(h)+'</div>'+
      '</div><div class="v5col">'+
        '<div class="v5card"><h3><span class="ic">'+svg("flame")+'</span>Clientes calientes<button class="more" type="button" data-go5="board">Pipeline</button></h3>'+hotHtml()+'</div>'+
        '<div class="v5card"><h3><span class="ic n">'+svg("book")+'</span>Últimos apuntes<button class="more" type="button" data-go5="apuntes">Ver todos</button></h3>'+
          (apuntes.length?apuntes.slice().sort(apSort).slice(0,4).map(function(a){ return '<div class="v5row"><span class="dot '+esc(a.prioridad||"Media")+'"></span><div class="bd"><b>'+esc(String(a.texto||"(solo adjuntos)").slice(0,110))+'</b><span class="s"><button class="emp" type="button" data-open="'+esc(a.clientId)+'">'+esc(cliName(a.clientId))+'</button> · '+esc(fmtDate(a.fecha))+(a.adjuntos&&a.adjuntos.length?' · '+a.adjuntos.length+' adj.':'')+(a.estado==="Hecho"?' · hecho':'')+'</span></div></div>'; }).join(""):'<div class="v5empty">Aún no hay apuntes. Pulsa «Nuevo apunte» o el micrófono.</div>')+
        '</div>'+
      '</div></div></div>';
    box.innerHTML=html;
  }
  function act(k,cls,ic,t,s){ return '<button type="button" class="v5act" data-act="'+k+'"><span class="ic '+cls+'">'+svg(ic)+'</span><span class="tx"><b>'+t+'</b><span>'+s+'</span></span></button>'; }
  function apSort(a,b){ return (b.createdAt||b.fecha||"").localeCompare(a.createdAt||a.fecha||""); }
  async function quickCall(){
    var name=prompt("¿Con qué cliente has hablado?"); if(!name) return; var c=findClientByName(name)||clientAnywhere(name);
    if(!c){ toast("No encuentro ese cliente."); return; }
    var txt=prompt("Resumen de la llamada con "+c.empresa+":"); if(txt==null) return;
    try{ await P().addActivity(c.id, {fecha:todayISO(), tipo:"Llamada", descripcion:txt, resultado:"", origen:"Manual"}); toast("Llamada registrada en "+c.empresa+"."); }catch(e){ toast("No se pudo guardar."); }
  }
  function doAct(k){
    if(k==="voz") openVoice();
    else if(k==="apunte") openComposer({});
    else if(k==="mano") openComposer({start:"draw"});
    else if(k==="foto") openComposer({start:"foto"});
    else if(k==="cliente") $("btnNewClient").click();
    else if(k==="presu") window.open((window.ISO_SB&&window.ISO_SB.presupuestosUrl)||"presupuestador.html","_blank");
    else if(k==="llamada") quickCall();
    else if(k==="adjuntar") $("btnPasteEmail").click();
  }

  /* ======================= APUNTES (vista) ======================= */
  var apFilter={estado:"abiertos", q:"", tipo:""};
  function apCard(a){
    var done=a.estado==="Hecho";
    var thumbs=(a.adjuntos||[]).map(function(x){
      if(x.tipo==="audio") return '<div style="flex-basis:100%"><audio class="v5audio" controls preload="none" data-audio="'+esc(x.assetId)+'" data-ct="'+esc(x.contentType||"")+'"></audio></div>';
      var isImg=/^image\//.test(x.contentType||"");
      return '<button type="button" class="v5th" data-asset="'+esc(x.assetId)+'" data-ct="'+esc(x.contentType||"")+'" data-name="'+esc(x.name||"")+'" '+(isImg?'data-thumb5="'+esc(x.assetId)+'"':'')+' title="'+esc(x.name||"")+'">'+(isImg?'':svg("file")+'<br>'+esc(String(x.name||"").slice(0,14)))+'<span class="k">'+esc(KIND_LABEL[x.tipo]||x.tipo)+'</span></button>';
    }).join("");
    return '<div class="v5ap '+esc(a.prioridad||"Media")+(done?' done':'')+'"><div class="top"><button class="emp" type="button" data-open="'+esc(a.clientId)+'">'+esc(cliName(a.clientId))+'</button><span class="v5tag'+(a.prioridad==="Alta"?" o":"")+'">'+esc(a.prioridad||"Media")+'</span>'+(done?'<span class="v5sema ok">Hecho</span>':'')+'<span class="when">'+esc(fmtDate(a.fecha))+' '+esc(fmtHora(a.createdAt))+'</span></div>'+
      (a.texto?'<div class="txt">'+esc(a.texto)+'</div>':'')+(thumbs?'<div class="v5thumbs">'+thumbs+'</div>':'')+
      (a.accion?'<div class="acc">Acción: <b>'+esc(a.accion)+'</b> · '+esc(fmtDate(a.accionFecha))+'</div>':'')+
      '<div class="acc">'+esc(a.autor||"")+(a.origen?' · '+esc(a.origen):'')+'</div>'+
      '<div class="bar">'+(done?'<button class="v5btn sm" type="button" data-apreopen="'+esc(a.id)+'">Reabrir</button>':'<button class="v5btn ok sm" type="button" data-apdone="'+esc(a.id)+'">'+svg("check")+'Hecho</button>')+
      (!a.tareaId && !done?'<button class="v5btn sm" type="button" data-aptask="'+esc(a.id)+'">+ Tarea</button>':'')+'</div></div>';
  }
  function filteredAp(clientId){
    var q=fold(apFilter.q);
    return apuntes.filter(function(a){
      if(clientId) return a.clientId===clientId;
      if(apFilter.estado==="abiertos" && a.estado==="Hecho") return false;
      if(apFilter.estado==="hechos" && a.estado!=="Hecho") return false;
      if(apFilter.tipo){ if(apFilter.tipo==="texto"){ if(!a.texto) return false; } else if(!(a.adjuntos||[]).some(function(x){return x.tipo===apFilter.tipo;})) return false; }
      if(q && fold(cliName(a.clientId)+" "+a.texto+" "+(a.accion||"")).indexOf(q)<0) return false;
      return true;
    }).sort(function(a,b){ if(apFilter.estado==="abiertos"){ var d=(PRIO[a.prioridad]||1)-(PRIO[b.prioridad]||1); if(d) return d; } return apSort(a,b); });
  }
  function renderApuntes(){
    var box=$("viewApuntes"); if(!box||!P()) return;
    if(!$("v5apList")){
      box.innerHTML='<div class="v5wrap"><div class="v5apHead">'+
        '<div class="v5seg" id="v5apSeg"><button type="button" data-e="abiertos">Abiertos</button><button type="button" data-e="hechos">Hechos (archivo)</button><button type="button" data-e="todos">Todos</button></div>'+
        '<div class="v5seg" id="v5apTipo"><button type="button" data-t="">Todo</button><button type="button" data-t="texto">Texto</button><button type="button" data-t="audio">Voz</button><button type="button" data-t="dibujo">Dibujo</button><button type="button" data-t="foto">Fotos</button><button type="button" data-t="plano">Planos</button></div>'+
        '<input class="v5search" id="v5apQ" type="search" placeholder="Buscar cliente o texto…">'+
        '<span class="grow"></span><button class="v5btn" type="button" id="v5apVoz">'+svg("mic")+' Dictar</button><button class="v5btn pri" type="button" id="v5apNew">+ Nuevo apunte</button></div>'+
        '<div class="v5apList" id="v5apList"></div></div>';
      $("v5apSeg").addEventListener("click", function(e){ var b=e.target.closest("[data-e]"); if(b){ apFilter.estado=b.getAttribute("data-e"); renderApuntes(); } });
      $("v5apTipo").addEventListener("click", function(e){ var b=e.target.closest("[data-t]"); if(b){ apFilter.tipo=b.getAttribute("data-t"); renderApuntes(); } });
      $("v5apQ").addEventListener("input", function(){ apFilter.q=this.value; renderApuntes(); });
      $("v5apNew").addEventListener("click", function(){ openComposer({}); });
      $("v5apVoz").addEventListener("click", function(){ openComposer({start:"dict"}); });
    }
    box.querySelectorAll("#v5apSeg [data-e]").forEach(function(b){ b.classList.toggle("on", b.getAttribute("data-e")===apFilter.estado); });
    box.querySelectorAll("#v5apTipo [data-t]").forEach(function(b){ b.classList.toggle("on", b.getAttribute("data-t")===apFilter.tipo); });
    var list=filteredAp();
    $("v5apList").innerHTML = list.length ? list.map(apCard).join("") : '<div class="v5empty">'+(apFilter.estado==="abiertos"?"No hay apuntes abiertos.":"No hay apuntes con este filtro.")+'</div>';
    loadMedia($("v5apList"));
  }
  var mediaCache={};
  function blobUrl(id){ if(!mediaCache[id]) mediaCache[id]=window.__blobFetch(id).then(function(r){ return r.ok?r.blob().then(function(b){return URL.createObjectURL(b);}):""; }).catch(function(){ delete mediaCache[id]; return ""; }); return mediaCache[id]; }
  function loadMedia(root){
    if(!root) return;
    root.querySelectorAll("[data-thumb5]").forEach(function(el){ var id=el.getAttribute("data-thumb5"); el.removeAttribute("data-thumb5"); blobUrl(id).then(function(u){ if(u) el.insertAdjacentHTML("afterbegin",'<img alt="" src="'+u+'">'); }); });
    root.querySelectorAll("audio[data-audio]").forEach(function(el){ var id=el.getAttribute("data-audio"); el.removeAttribute("data-audio"); el.addEventListener("play", function once(){}, {once:true}); blobUrl(id).then(function(u){ if(u) el.src=u; }); });
  }
  async function apSetEstado(id, estado){
    var p=P(); try{
      var patch= estado==="Hecho" ? {estado:"Hecho", cerradoEn:nowIso(), cerradoPor:quien()} : {estado:"Pendiente"};
      await p.db.collection("apuntes").doc(id).update(patch);
      var a=apuntes.find(function(x){return x.id===id;});
      if(estado==="Hecho" && a && a.tareaId){ var t=p.tasks.find(function(x){return x.id===a.tareaId;}); if(t && t.estado!=="Hecha") await p.db.collection("tasks").doc(t.id).update({estado:"Hecha", cerradaEn:nowIso(), cerradaPor:quien(), motivoCierre:"Apunte marcado como hecho"}); }
      toast(estado==="Hecho"?"Apunte archivado.":"Apunte reabierto.");
    }catch(e){ console.error(e); toast("No se pudo actualizar."); }
  }
  async function apTask(id){
    var p=P(), a=apuntes.find(function(x){return x.id===id;}); if(!a) return;
    var d=prompt("Acción a realizar para "+cliName(a.clientId)+":", (a.texto||"").split(/\n|\.\s/)[0].slice(0,120)); if(!d) return;
    try{ var tr=await p.db.collection("tasks").add({clientId:a.clientId, fecha:todayISO(), prioridad:a.prioridad||"Media", descripcion:d, estado:"Pendiente", clave:"apunte:"+a.id, origen:"Apunte", createdAt:nowIso()});
      await p.db.collection("apuntes").doc(a.id).update({tareaId:tr.id, accion:d, accionFecha:todayISO()}); toast("Tarea creada en Hoy."); }catch(e){ toast("No se pudo crear la tarea."); }
  }

  /* ======================= HOY: bloque ampliado ======================= */
  function renderHoyExtra(){
    var host=$("viewHoy"), p=P(); if(!host||!p) return;
    var box=$("v5HoyExtra"); if(!box){ box=document.createElement("div"); box.id="v5HoyExtra"; host.insertBefore(box, host.firstChild); }
    var h=todayISO(); var ab=apAbiertos().sort(function(a,b){ return (PRIO[a.prioridad]||1)-(PRIO[b.prioridad]||1) || apSort(a,b); });
    var hechasHoy=p.tasks.filter(function(t){ return t.estado==="Hecha" && String(t.cerradaEn||"").slice(0,10)===h; });
    box.innerHTML=
      '<div class="v5card"><h3><span class="ic n">'+svg("mail")+'</span>Novedades del día · correo y apuntes<span class="cnt">'+esc(fmtDate(h))+'</span></h3>'+newsHtml(h)+'</div>'+
      '<div class="v5card"><h3><span class="ic">'+svg("book")+'</span>Apuntes abiertos<span class="cnt">'+ab.length+'</span><button class="more" type="button" data-go5="apuntes">Archivo</button></h3>'+
        (ab.length?ab.slice(0,8).map(function(a){ return '<div class="v5row"><span class="dot '+esc(a.prioridad||"Media")+'"></span><div class="bd"><b>'+esc(String(a.texto||"(solo adjuntos)").slice(0,140))+'</b><span class="s"><button class="emp" type="button" data-open="'+esc(a.clientId)+'">'+esc(cliName(a.clientId))+'</button> · '+esc(fmtDate(a.fecha))+(a.adjuntos&&a.adjuntos.length?' · '+a.adjuntos.length+' adj.':'')+'</span></div><button class="v5btn ok sm" type="button" data-apdone="'+esc(a.id)+'">'+svg("check")+'Hecho</button></div>'; }).join(""):'<div class="v5empty">Sin apuntes abiertos.</div>')+
        (hechasHoy.length?'<div class="acc" style="margin-top:8px;font-size:12.5px;color:var(--ink-soft)">Hoy se han archivado '+hechasHoy.length+' acciones. <button class="more" type="button" data-go5="tareas" style="all:unset;cursor:pointer;color:var(--v5-orange);font-weight:600">Ver archivo</button></div>':'')+
      '</div>';
  }

  /* ======================= Ficha del cliente: pestaña Apuntes ======================= */
  function setupClientTab(){
    var bar=$("v4ptabs"); if(!bar || $("v5ClientAp")) return;
    var b=document.createElement("button"); b.type="button"; b.setAttribute("role","tab"); b.setAttribute("data-p","apuntes"); b.innerHTML='Apuntes <span class="n" id="v4pn_apuntes"></span>';
    bar.appendChild(b);
    var sec=document.createElement("div"); sec.className="section"; sec.id="v5ClientAp"; sec.setAttribute("data-ptab","apuntes"); sec.setAttribute("data-off","");
    sec.innerHTML='<h3>Apuntes del cliente</h3><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px"><button class="v5btn pri" type="button" data-capnew>+ Nuevo apunte</button><button class="v5btn" type="button" data-capdict>'+svg("mic")+' Dictar</button><button class="v5btn" type="button" data-capdraw>'+svg("pen")+' Dibujar</button><button class="v5btn" type="button" data-capfoto>'+svg("cam")+' Foto</button></div><div class="v5apList" id="v5ClientApList"></div>';
    document.querySelector("#panel .panelBody").appendChild(sec);
    sec.addEventListener("click", function(e){ var id=P()&&P().activeClientId; if(!id) return;
      if(e.target.closest("[data-capnew]")) openComposer({clientId:id});
      else if(e.target.closest("[data-capdict]")) openComposer({clientId:id, start:"dict"});
      else if(e.target.closest("[data-capdraw]")) openComposer({clientId:id, start:"draw"});
      else if(e.target.closest("[data-capfoto]")) openComposer({clientId:id, start:"foto"}); });
  }
  function renderClientTab(){
    var p=P(); if(!p||!p.activeClientId||!$("v5ClientApList")) return;
    var mine=filteredAp(p.activeClientId).sort(apSort);
    $("v4pn_apuntes").textContent=mine.filter(function(a){return a.estado!=="Hecho";}).length||"";
    $("v5ClientApList").innerHTML= mine.length?mine.map(apCard).join(""):'<div class="v5empty">Sin apuntes para este cliente.</div>';
    loadMedia($("v5ClientApList"));
  }

  /* ======================= Navegación y barra inferior ======================= */
  function setupNav(){
    // barra inferior: Inicio · Hoy · Apuntes · Clientes · Más
    var bn=document.querySelector(".v4bottom");
    if(bn){
      bn.innerHTML=
        '<button class="tab" data-tab="inicio" type="button">'+svg("home")+'<span>Inicio</span></button>'+
        '<button class="tab" data-tab="hoy" type="button">'+svg("sun")+'<span>Hoy</span><span class="v5badge" id="v5bHoy"></span></button>'+
        '<button class="tab" data-tab="apuntes" type="button">'+svg("book")+'<span>Apuntes</span><span class="v5badge" id="v5bAp"></span></button>'+
        '<button class="tab" data-tab="list" type="button">'+svg("users")+'<span>Clientes</span></button>'+
        '<button class="v5more" type="button" id="v5More" aria-label="Más opciones">'+svg("more")+'<span>Más</span></button>';
      bn.addEventListener("click", function(e){ if(e.target.closest("#v5More")){ $("v4menuBtn").click(); return; } var t=e.target.closest(".tab[data-tab]"); if(!t) return; V().go(t.getAttribute("data-tab")); });
    }
    // el nombre de la vista se marca también en la barra inferior
    var v=V(); if(v && v.current) document.querySelectorAll('.v4bottom .tab[data-tab]').forEach(function(x){ x.classList.toggle("active", x.getAttribute("data-tab")===v.current); });
    var top=document.querySelector(".v4topbar img"); if(top){ top.alt="ISO-ENVAS"; }
  }
  function renderBadges(){
    var p=P(); if(!p) return; var h=todayISO();
    var nh=p.tasks.filter(function(t){return t.estado!=="Hecha" && t.clientId && (t.fecha||"")<=h;}).length, na=apAbiertos().length;
    if($("v5bHoy")) $("v5bHoy").textContent=nh||""; if($("v5bAp")) $("v5bAp").textContent=na||"";
    if($("v5cAp")) $("v5cAp").textContent=na||"";
  }
  function fillCliList(){ var p=P(); if(!p) return; var dl=$("v5CliList"); if(!dl){ dl=document.createElement("datalist"); dl.id="v5CliList"; document.body.appendChild(dl); }
    var key=p.clients.length+":"+(p.clients[0]&&p.clients[0].empresa); if(dl.dataset.k===key) return; dl.dataset.k=key;
    dl.innerHTML=p.clients.map(function(c){return c.empresa;}).filter(Boolean).sort(function(a,b){return a.localeCompare(b,"es");}).map(function(n){return '<option value="'+esc(n)+'">';}).join(""); }

  var rT=null;
  function renderAll(){ if(rT) return; rT=setTimeout(function(){ rT=null; try{
    ensureApuntes(); fillCliList(); renderBadges();
    var cur=V()&&V().current;
    if(cur==="inicio") renderInicio(); else if(cur==="apuntes") renderApuntes();
    renderHoyExtra(); renderClientTab();
  }catch(e){ console.error("v5 render", e); } }, 50); }

  window.__v5 = {
    render: function(view){ ensureApuntes(); if(view==="inicio") renderInicio(); else if(view==="apuntes") renderApuntes(); renderBadges();
      document.querySelectorAll('.v4bottom .tab[data-tab]').forEach(function(x){ x.classList.toggle("active", x.getAttribute("data-tab")===view); }); },
    panelExtras: function(){ renderClientTab(); },
    interpret: interpret, openVoice: openVoice, openComposer: openComposer, saveApunte: saveApunte,
    get apuntes(){ return apuntes; }
  };

  function init(){
    var lg=document.querySelector(".v4logo"); LOGO_SRC=lg?lg.getAttribute("src"):"icons/icon-192.png";
    setupNav(); setupFab(); setupClientTab();
    document.addEventListener("click", function(e){
      var g=e.target.closest("[data-go5]"); if(g){ V().go(g.getAttribute("data-go5")); return; }
      var a=e.target.closest("[data-act]"); if(a && a.closest("#viewInicio")){ doAct(a.getAttribute("data-act")); return; }
      var inV5=e.target.closest("#viewInicio,#viewApuntes,#v5HoyExtra,#v5ClientAp");
      if(!inV5) return;
      var o=e.target.closest("[data-open]"); if(o){ var id=o.getAttribute("data-open"); if(id && cli(id)) V().openClient(id); return; }
      var d=e.target.closest("[data-done]"); if(d){ d.disabled=true; cerrarTarea(d.getAttribute("data-done")); return; }
      var ad=e.target.closest("[data-apdone]"); if(ad){ ad.disabled=true; apSetEstado(ad.getAttribute("data-apdone"),"Hecho"); return; }
      var ar=e.target.closest("[data-apreopen]"); if(ar){ apSetEstado(ar.getAttribute("data-apreopen"),"Pendiente"); return; }
      var at=e.target.closest("[data-aptask]"); if(at){ apTask(at.getAttribute("data-aptask")); return; }
      var as=e.target.closest("[data-asset]"); if(as && window.__openAsset){ window.__openAsset(as.getAttribute("data-asset"), as.getAttribute("data-ct")||undefined).catch(function(){ toast("No se pudo abrir el archivo."); }); return; }
    });
    window.addEventListener("pipeline:render", renderAll);
    window.addEventListener("pipeline:open", function(){ setTimeout(renderClientTab, 30); });
    renderAll();
    // accesos directos del icono de la app (Android: mantener pulsado el icono)
    try{ var q=new URLSearchParams(location.search), vista=q.get("vista"), accion=q.get("accion");
      if(vista||accion) setTimeout(function(){ if(vista) V().go(vista); if(accion==="apunte") openComposer({}); else if(accion==="voz") openVoice(); }, 1200); }catch(e){}
  }
  init();
})();
