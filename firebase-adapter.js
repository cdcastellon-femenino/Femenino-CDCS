/* Castellón Femenino · conexión con Firebase
 * Cuando la web se abre fuera de Claude (GitHub Pages), este archivo ofrece a index.html
 * las mismas funciones que Claude: base de datos (db), archivos (assets) y lectura de
 * Google Sheets (mcp). Los datos viven en Firestore; solo entran los correos autorizados
 * en las reglas de seguridad de Firebase.
 */
(function () {
  if (window.claude || !window.FIREBASE_CONFIG) return;
  var CFG = window.FIREBASE_CONFIG;
  var B = 'https://www.gstatic.com/firebasejs/10.12.2/';
  var SCOPE = 'https://www.googleapis.com/auth/spreadsheets.readonly';
  var TOKKEY = 'cf_gtoken';
  var DOM_USU = '@' + (CFG.projectId || 'castellon') + '.firebaseapp.com'; // los usuarios sin @ se convierten en usuario@<proyecto>.firebaseapp.com
  function aCorreo(u) { u = String(u || '').trim().toLowerCase(); return u.indexOf('@') >= 0 ? u : u + DOM_USU; }
  function nombreUsu(e) { e = String(e || ''); return e.slice(-DOM_USU.length) === DOM_USU ? e.slice(0, -DOM_USU.length) : e; }
  function esPass() { return ctx && ctx.user && ctx.user.providerData.some(function (p) { return p.providerId === 'password'; }) && !ctx.user.providerData.some(function (p) { return p.providerId === 'google.com'; }); }
  var nativeOpen = window.open; // index.html define su propia función open(): guardamos la del navegador
  function conVentana(fn) { window.open = nativeOpen; return fn(); }
  var M = null, ctx = null, resolveReady, readyP = new Promise(function (r) { resolveReady = r; });

  /* ---------- interfaz: pantalla de acceso y botones ---------- */
  var css = document.createElement('style');
  css.textContent =
    '#fbGate{position:fixed;inset:0;z-index:9999;background:#fff;color:#111;display:flex;align-items:center;justify-content:center;font:16px/1.45 system-ui,-apple-system,Segoe UI,sans-serif;padding:24px}' +
    '#fbGate .bx{max-width:420px;width:100%;text-align:center}#fbGate img{width:84px;height:auto;margin-bottom:12px}' +
    '#fbGate h1{font-size:22px;margin:0 0 4px;letter-spacing:.02em}#fbGate p{color:#555;margin:6px 0 18px}' +
    '#fbGate button,#fbBar button{font:600 15px system-ui,sans-serif;border:1px solid #111;background:#111;color:#fff;padding:12px 18px;min-height:44px;cursor:pointer;border-radius:4px}' +
    '#fbGate button.sec{background:#fff;color:#111;margin-top:10px}#fbGate .err{color:#b00020;font-weight:600}' +
    '#fbBar{position:fixed;right:12px;bottom:12px;z-index:9998;display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}' +
    '#fbBar button{font-size:13px;padding:8px 12px;min-height:36px}#fbBar button.sec{background:#fff;color:#111}' +
    '#fbImp{margin-top:14px;text-align:left}#fbImp progress{width:100%}#fbGate[hidden],#fbBar[hidden]{display:none!important}' +
    '#fbForm{display:grid;gap:10px;text-align:left;margin:0 auto 14px;max-width:320px}#fbForm label{font-size:14px;font-weight:600;color:#333}' +
    '#fbForm input{font:16px system-ui,sans-serif;padding:11px 12px;border:1px solid #999;border-radius:4px;width:100%;box-sizing:border-box}' +
    '#fbForm button{width:100%}#fbGate .sep{color:#777;font-size:13px;margin:6px 0 10px}#fbGate .lnk{background:none;border:0;color:#111;text-decoration:underline;font-weight:500;padding:6px;min-height:0;cursor:pointer}';
  document.head.appendChild(css);

  function el(h) { var d = document.createElement('div'); d.innerHTML = h; return d.firstElementChild; }
  var gate = el('<div id="fbGate"><div class="bx"><img src="escudo.png" alt="Escudo del CD Castellón"><h1>CASTELLÓN FEMENINO</h1><p id="fbMsg">Cargando…</p><div id="fbBtns"></div><div id="fbImp"></div></div></div>');
  var bar = el('<div id="fbBar" hidden></div>');
  function mount() { document.body.appendChild(gate); document.body.appendChild(bar); }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
  function msg(t, err) { var m = document.getElementById('fbMsg') || gate.querySelector('#fbMsg'); m.textContent = t; m.className = err ? 'err' : ''; }
  function btns(list) {
    var b = gate.querySelector('#fbBtns'); b.innerHTML = '';
    list.forEach(function (x) { var k = document.createElement('button'); k.textContent = x[0]; if (x[2]) k.className = 'sec'; k.onclick = x[1]; b.appendChild(k); b.appendChild(document.createElement('br')); });
  }

  /* ---------- token de Google Sheets ---------- */
  function getTok() { try { var t = JSON.parse(localStorage.getItem(TOKKEY) || 'null'); return t && t.exp > Date.now() ? t.v : null; } catch (e) { return null; } }
  function setTok(v) { try { if (v) localStorage.setItem(TOKKEY, JSON.stringify({ v: v, exp: Date.now() + 55 * 60e3 })); else localStorage.removeItem(TOKKEY); } catch (e) {} pintaBar(); }
  function provider() { var p = new M.auth.GoogleAuthProvider(); p.addScope(SCOPE); p.setCustomParameters({ prompt: 'select_account' }); return p; }
  function guardaCred(res) { var c = M.auth.GoogleAuthProvider.credentialFromResult(res); if (c && c.accessToken) setTok(c.accessToken); }

  function pintaBar() {
    if (!ctx) { bar.hidden = true; return; }
    bar.hidden = false; bar.innerHTML = '';
    if (esPass()) {
      var cp = document.createElement('button'); cp.className = 'sec'; cp.textContent = 'Cambiar contraseña'; cp.onclick = cambiarPass; bar.appendChild(cp);
    } else if (!getTok()) {
      var r = document.createElement('button'); r.textContent = 'Renovar acceso a Google Sheets';
      r.title = 'El permiso para leer los formularios dura una hora';
      r.onclick = function () { conVentana(function () { return M.auth.reauthenticateWithPopup(ctx.user, provider()); }).then(guardaCred).catch(function (e) { alertMsg(e); }); };
      bar.appendChild(r);
    }
    var s = document.createElement('button'); s.className = 'sec'; s.textContent = 'Cerrar sesión (' + nombreUsu(ctx.user.email || '') + ')';
    s.onclick = function () { setTok(null); M.auth.signOut(ctx.auth).then(function () { location.reload(); }); };
    bar.appendChild(s);
  }
  function alertMsg(e) { var t = (e && (e.code || e.message)) || String(e); if (/popup-blocked/.test(t)) t = 'El navegador ha bloqueado la ventana de Google: permite las ventanas emergentes para esta web.'; if (!/popup-closed|cancelled/.test(t)) window.alert(t); }

  /* ---------- arranque ---------- */
  var etapa = 'Descargando Firebase…';
  setTimeout(function(){ if(!gate.hidden && /…$/.test(etapa)) { msg('Se ha quedado en: ' + etapa + ' Revisa la conexión y vuelve a intentarlo.', true); btns([['Reintentar', function(){ location.reload(); }],['Cerrar sesión', function(){ setTok(null); if(M&&ctx) M.auth.signOut(ctx.auth).then(function(){location.reload();}); else location.reload(); }, 1]]); } }, 25000);
  function etapaMsg(t){ etapa = t; msg(t); }
  etapaMsg(etapa);
  Promise.all([import(B + 'firebase-app.js'), import(B + 'firebase-auth.js'), import(B + 'firebase-firestore.js')]).then(function (m) {
    M = { app: m[0], auth: m[1], fs: m[2] };
    etapaMsg('Comprobando la sesión…');
    var app = M.app.initializeApp(CFG);
    var auth = M.auth.getAuth(app);
    var fdb = M.fs.initializeFirestore(app, { experimentalForceLongPolling: true });
    M.auth.onAuthStateChanged(auth, function (user) {
      if (!user) {
        etapa = ''; ctx = null; pintaBar(); gate.hidden = false;
        pantallaLogin(auth);
        return;
      }
      ctx = { auth: auth, fdb: fdb, user: user };
      etapaMsg('Conectando con la base de datos (' + nombreUsu(user.email) + ')…');
      // comprobar permiso leyendo un documento
      M.fs.getDoc(M.fs.doc(fdb, 'cfg', 'main')).then(function () {
        etapa = '';
        if (/[?&]importar\b/.test(location.search)) { msg('Importar la copia de seguridad a Firebase'); btns([]); importador(); return; }
        gate.hidden = true; pintaBar(); resolveReady();
      }).catch(function (e) {
        etapa = ''; gate.hidden = false;
        msg('La cuenta ' + nombreUsu(user.email) + ' no tiene permiso para entrar. Pide que la añadan a la lista de correos autorizados.', true);
        btns([['Entrar con otra cuenta', function () { setTok(null); M.auth.signOut(auth); }, 1]]);
      });
    });
  }).catch(function (e) { msg('No se pudo cargar Firebase: ' + ((e && e.message) || e), true); });

  /* ---------- acceso con usuario y contraseña ---------- */
  function errTxt(e) {
    var c = (e && e.code) || '';
    if (/invalid-credential|wrong-password|user-not-found|invalid-email|invalid-login/.test(c)) return 'Usuario o contraseña incorrectos.';
    if (/too-many-requests/.test(c)) return 'Demasiados intentos seguidos. Espera unos minutos y vuelve a probar.';
    if (/user-disabled/.test(c)) return 'Este usuario está desactivado.';
    if (/operation-not-allowed/.test(c)) return 'El acceso con usuario y contraseña no está activado en Firebase.';
    if (/network/.test(c)) return 'Sin conexión a internet.';
    if (/weak-password/.test(c)) return 'La contraseña debe tener al menos 6 caracteres.';
    if (/requires-recent-login/.test(c)) return 'Por seguridad, cierra sesión, vuelve a entrar y cambia la contraseña enseguida.';
    return (e && (e.message || c)) || String(e);
  }
  function pantallaLogin(auth) {
    msg('Plataforma interna del cuerpo técnico.');
    var b = gate.querySelector('#fbBtns'); b.innerHTML = '';
    var f = el('<form id="fbForm" autocomplete="on"><label for="fbU">Usuario</label><input id="fbU" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" required>' +
      '<label for="fbP">Contraseña</label><input id="fbP" name="password" type="password" autocomplete="current-password" required>' +
      '<button type="submit">Entrar</button><p class="err" id="fbE" role="alert" style="margin:0"></p></form>');
    f.onsubmit = function (ev) {
      ev.preventDefault(); var e = f.querySelector('#fbE'), k = f.querySelector('button'); e.textContent = ''; k.disabled = true; k.textContent = 'Entrando…';
      M.auth.signInWithEmailAndPassword(auth, aCorreo(f.fbU.value), f.fbP.value).catch(function (x) { e.textContent = errTxt(x); k.disabled = false; k.textContent = 'Entrar'; });
    };
    b.appendChild(f);
    var sep = el('<p class="sep">o bien</p>'); b.appendChild(sep);
    var g = document.createElement('button'); g.className = 'sec'; g.textContent = 'Entrar con Google';
    g.onclick = function () { conVentana(function () { return M.auth.signInWithPopup(auth, provider()); }).then(guardaCred).catch(alertMsg); };
    b.appendChild(g);
    setTimeout(function () { try { f.fbU.focus(); } catch (x) {} }, 50);
  }
  function cambiarPass() {
    gate.hidden = false; msg('Cambiar la contraseña de ' + nombreUsu(ctx.user.email)); var imp = gate.querySelector('#fbImp'); imp.innerHTML = '';
    var b = gate.querySelector('#fbBtns'); b.innerHTML = '';
    var f = el('<form id="fbForm"><label for="fbA">Contraseña actual</label><input id="fbA" type="password" autocomplete="current-password" required>' +
      '<label for="fbN">Nueva contraseña (mínimo 8 caracteres)</label><input id="fbN" type="password" autocomplete="new-password" minlength="8" required>' +
      '<label for="fbN2">Repite la nueva contraseña</label><input id="fbN2" type="password" autocomplete="new-password" minlength="8" required>' +
      '<button type="submit">Guardar</button><button type="button" class="sec" id="fbC">Cancelar</button><p class="err" id="fbE" role="alert" style="margin:0"></p></form>');
    f.querySelector('#fbC').onclick = function () { gate.hidden = true; };
    f.onsubmit = async function (ev) {
      ev.preventDefault(); var e = f.querySelector('#fbE'); e.textContent = '';
      if (f.fbN.value !== f.fbN2.value) { e.textContent = 'Las dos contraseñas nuevas no coinciden.'; return; }
      try {
        await M.auth.reauthenticateWithCredential(ctx.user, M.auth.EmailAuthProvider.credential(ctx.user.email, f.fbA.value));
        await M.auth.updatePassword(ctx.user, f.fbN.value);
        msg('Contraseña cambiada.'); b.innerHTML = ''; setTimeout(function () { gate.hidden = true; }, 1500);
      } catch (x) { e.textContent = errTxt(x); }
    };
    b.appendChild(f);
  }

  /* ---------- base de datos ---------- */
  function enc(o) { return { j: JSON.stringify(o), mod: new Date().toISOString() }; }
  function dec(d) { if (d && typeof d.j === 'string') { try { return JSON.parse(d.j); } catch (e) {} } return d; }
  function ref(p) { return M.fs.doc.apply(null, [ctx.fdb].concat(String(p).split('/'))); }
  var dbApi = {
    collection: function (c) {
      return {
        onSnapshot: function (cb, err) {
          return M.fs.onSnapshot(M.fs.collection(ctx.fdb, c), function (s) {
            cb({ docs: s.docs.map(function (d) { return { id: d.id, data: function () { return dec(d.data()); } }; }), metadata: { fromCache: s.metadata.fromCache } });
          }, err);
        }
      };
    },
    doc: function (p) {
      return {
        set: function (o) { return M.fs.setDoc(ref(p), enc(o)); },
        delete: function () { return M.fs.deleteDoc(ref(p)); },
        get: function () { return M.fs.getDoc(ref(p)).then(function (d) { return { exists: d.exists(), data: function () { return dec(d.data()); } }; }); }
      };
    }
  };

  /* ---------- archivos (fotos y PDF) en trozos dentro de Firestore ---------- */
  var CH = 700000;
  function hex() { var a = new Uint8Array(16); crypto.getRandomValues(a); return Array.from(a, function (x) { return x.toString(16).padStart(2, '0'); }).join(''); }
  function b64(buf) { var s = '', u = new Uint8Array(buf); for (var i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); }
  async function guardaBlob(id, b64s, nombre, tipo, size) {
    var n = Math.ceil(b64s.length / CH) || 1;
    for (var i = 0; i < n; i++) await M.fs.setDoc(M.fs.doc(ctx.fdb, 'blobs', id, 'c', String(i)), { d: b64s.slice(i * CH, (i + 1) * CH) });
    await M.fs.setDoc(M.fs.doc(ctx.fdb, 'blobs', id), { n: n, nombre: nombre || '', tipo: tipo || '', size: size || 0 });
  }
  var cache = {};
  function leeBlob(id) {
    if (cache[id]) return cache[id];
    cache[id] = readyP.then(async function () {
      var meta = await M.fs.getDoc(M.fs.doc(ctx.fdb, 'blobs', id));
      if (!meta.exists()) throw new Error('El archivo no está disponible');
      var m = meta.data(), parts = [];
      for (var i = 0; i < m.n; i++) { var c = await M.fs.getDoc(M.fs.doc(ctx.fdb, 'blobs', id, 'c', String(i))); parts.push(c.data().d); }
      var bin = atob(parts.join('')), u = new Uint8Array(bin.length);
      for (var k = 0; k < bin.length; k++) u[k] = bin.charCodeAt(k);
      return new Blob([u], { type: m.tipo || 'application/octet-stream' });
    });
    cache[id].catch(function () { delete cache[id]; });
    return cache[id];
  }
  var assetsApi = {
    upload: async function (file) {
      if (file.size > 8 * 1024 * 1024) throw new Error(file.name + ' pesa más de 8 MB');
      var id = hex(), s = b64(await file.arrayBuffer());
      await guardaBlob(id, s, file.name, file.type, file.size);
      return { id: id, contentType: file.type, sizeBytes: file.size };
    }
  };
  // las rutas /_blob/<id> que usa index.html se sirven desde Firestore
  var oFetch = window.fetch.bind(window);
  window.fetch = function (u, o) {
    var s = typeof u === 'string' ? u : (u && u.url) || '', m = s.match(/\/_blob\/([^/?#]+)/);
    if (m) return leeBlob(decodeURIComponent(m[1])).then(function (b) { return new Response(b, { status: 200, headers: { 'Content-Type': b.type } }); }, function () { return new Response('', { status: 404 }); });
    return oFetch(u, o);
  };
  function arreglaEl(e) {
    ['src', 'href'].forEach(function (a) {
      var v = e.getAttribute && e.getAttribute(a), m = v && v.match(/\/_blob\/([^/?#]+)/);
      if (m) { e.setAttribute(a, '#'); leeBlob(decodeURIComponent(m[1])).then(function (b) { e.setAttribute(a, URL.createObjectURL(b)); }).catch(function () {}); }
    });
  }
  new MutationObserver(function (ms) {
    ms.forEach(function (m) {
      if (m.type === 'attributes') arreglaEl(m.target);
      m.addedNodes && m.addedNodes.forEach(function (n) { if (n.nodeType === 1) { arreglaEl(n); n.querySelectorAll('[src*="/_blob/"],[href*="/_blob/"]').forEach(arreglaEl); } });
    });
  }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['src', 'href'] });

  /* ---------- Google Sheets ---------- */
  var mcpApi = {
    callTool: async function (server, tool, input) {
      if (tool !== 'get_values') throw new Error('Herramienta no disponible: ' + tool);
      var t = getTok();
      if (!t && esPass()) throw { code: 'no_token', message: 'La sincronización con Google Forms la hace una cuenta de Google con acceso a la hoja. Los datos sincronizados se ven igualmente.' };
      if (!t) { pintaBar(); throw { code: 'no_token', message: 'Falta permiso de Google: pulsa «Renovar acceso a Google Sheets» (abajo a la derecha) y vuelve a sincronizar.' }; }
      var r = await oFetch('https://sheets.googleapis.com/v4/spreadsheets/' + encodeURIComponent(input.spreadsheetId) + '/values/' + encodeURIComponent(input.range), { headers: { Authorization: 'Bearer ' + t } });
      if (r.status === 401) { setTok(null); throw { code: 'no_token', message: 'El permiso de Google ha caducado: pulsa «Renovar acceso a Google Sheets» (abajo a la derecha).' }; }
      var j = await r.json();
      if (!r.ok) throw { code: 'sheets', message: (j.error && j.error.message) || ('Google Sheets respondió ' + r.status) };
      return j;
    }
  };

  window.claude = {
    use: function (n) {
      return readyP.then(function () {
        if (n === 'db') return dbApi;
        if (n === 'assets') return assetsApi;
        if (n === 'mcp') return mcpApi;
        return null;
      });
    }
  };

  /* ---------- importar copia de seguridad (abrir la web con ?importar) ---------- */
  function importador() {
    var box = gate.querySelector('#fbImp');
    box.innerHTML = '<p>Elige el archivo <b>importar-firebase.json</b> de la carpeta <b>datos</b>.</p><input type="file" accept=".json,application/json"><p id="fbSt"></p><progress value="0" max="1" hidden></progress>';
    var inp = box.querySelector('input'), st = box.querySelector('#fbSt'), pg = box.querySelector('progress');
    inp.onchange = async function () {
      try {
        var f = inp.files[0]; if (!f) return;
        st.textContent = 'Leyendo…'; var d = JSON.parse(await f.text());
        var tareas = [];
        Object.keys(d.colecciones || {}).forEach(function (c) { d.colecciones[c].forEach(function (o) { tareas.push(function () { return M.fs.setDoc(M.fs.doc(ctx.fdb, c, String(o.id)), enc(o)); }); }); });
        Object.keys(d.archivos || {}).forEach(function (id) { var a = d.archivos[id]; tareas.push(function () { return guardaBlob(id, a.b64, a.nombre, a.tipo, a.size); }); });
        pg.hidden = false; pg.max = tareas.length; inp.disabled = true;
        for (var i = 0; i < tareas.length; i++) { await tareas[i](); pg.value = i + 1; st.textContent = 'Importando… ' + (i + 1) + ' de ' + tareas.length; }
        st.textContent = 'Importación completada (' + tareas.length + ' elementos).';
        btns([['Abrir la plataforma', function () { location.href = location.pathname; }]]);
      } catch (e) { st.textContent = 'Error: ' + ((e && e.message) || e); st.className = 'err'; inp.disabled = false; }
    };
  }
})();
