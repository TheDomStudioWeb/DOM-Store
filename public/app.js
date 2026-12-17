import {firebaseConfig, ADMINS, CUPO_REGISTRO} from './config.js';
import {vidriera} from './vidriera.js';

const $ = (s, r = document) => r.querySelector(s);
const main = $('#main');
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const GONDOLAS = [
  {k: 'apps', t: 'Apps', s: 'para vos y tu familia'},
  {k: 'herramientas', t: 'Herramientas', s: 'útiles para el día a día'},
  {k: 'centros', t: 'Centros de gestión', s: 'a medida de tu negocio'},
];
const S = {apps: [], fb: null, user: null, cupo: null, admin: false};
let avisoT;
const aviso = (t) => { const a = $('#aviso'); a.textContent = t; a.classList.add('ver'); clearTimeout(avisoT); avisoT = setTimeout(() => a.classList.remove("ver"), t.length > 40 ? 7000 : 2600); };

/* ---------- Firebase (opcional: sin configuración la tienda igual muestra el catálogo) ---------- */
async function iniciarFirebase() {
  if (!firebaseConfig.apiKey) return null;
  const V = '10.12.2', B = `https://www.gstatic.com/firebasejs/${V}`;
  const [app, auth, fs] = await Promise.all([import(`${B}/firebase-app.js`), import(`${B}/firebase-auth.js`), import(`${B}/firebase-firestore.js`)]);
  const a = app.initializeApp(firebaseConfig);
  return {auth: auth.getAuth(a), A: auth, db: fs.getFirestore(a), F: fs};
}
async function cargarApps() {
  let lista = [];
  if (S.fb) {
    try {
      const {F, db} = S.fb;
      const snap = await F.getDocs(F.collection(db, 'apps'));
      lista = snap.docs.map((d) => ({id: d.id, ...d.data()}));
    } catch (e) { console.warn('catálogo en la nube no disponible', e); }
  }
  if (!lista.length) lista = await (await fetch('/apps.json', {cache: 'no-cache'})).json();
  S.apps = lista.filter((a) => a.visible !== false).sort((a, b) => (a.orden ?? 99) - (b.orden ?? 99));
}
async function leerCupo() {
  if (!S.fb) return;
  try { const {F, db} = S.fb; const d = await F.getDoc(F.doc(db, 'meta', 'registros')); S.cupo = d.exists() ? d.data().total : 0; } catch { S.cupo = null; }
}

/* ---------- piezas ---------- */
const etiqueta = (a) => a.modelo === 'gratis' ? '<span class="etiq">GRATIS</span>'
  : a.modelo === 'mixto' ? '<span class="etiq">GRATIS·PRO</span>'
  : a.modelo === 'pronto' ? '<span class="etiq gris">PRONTO</span>'
  : a.modelo === 'centro' ? '<span class="etiq">A MEDIDA</span>'
  : `<span class="etiq oro">${a.prueba || 30} DÍAS</span>`;
const icono = (a, cls = 'ic') => a.icono
  ? `<span class="${cls}"><img src="${esc(a.icono)}" alt="" loading="lazy"></span>`
  : `<span class="${cls}" style="background:${esc(a.color || '#16181C')}" aria-hidden="true"><span class="mono">${esc(a.monograma || (a.nombre || '?')[0])}</span></span>`;
const estrellas = (p) => { const r = Math.round(p); return `<span class="estrellas" aria-label="${p.toFixed(1)} de 5">${'★'.repeat(r)}<span style="color:#555">${'★'.repeat(5 - r)}</span></span>`; };
const firma = () => `<div class="firma">Hecho en Mendoza<br>Desarrollado por <a href="https://thedomstudioweb.github.io/" target="_blank" rel="noopener">The DOM Studio Web</a> · <a href="https://wa.me/542613431216" target="_blank" rel="noopener">WhatsApp 261-3431216</a> · <a href="mailto:thedomstudioweb@gmail.com">thedomstudioweb@gmail.com</a></div>`;
const contar = (id, campo) => { if (!S.fb) return; const {F, db} = S.fb; F.setDoc(F.doc(db, 'estadisticas', id), {[campo]: F.increment(1)}, {merge: true}).catch(() => {}); };
const unaVez = (k) => { try { if (sessionStorage.getItem(k)) return false; sessionStorage.setItem(k, '1'); } catch {} return true; };
const quedan = () => S.cupo == null ? null : Math.max(0, CUPO_REGISTRO - S.cupo);

/* ---------- pantallas ---------- */
function nombreCorto() {
  const n = (S.user?.displayName || '').trim(); const p = n.split(' ')[0];
  return !n ? 'adelante' : (p.length < 4 ? n : p); // «The DOM Studio Web» queda entero, «Daniel Arancibia» queda Daniel
}
function luces(on, animar = true) {
  document.body.classList.toggle('luces', on);
  if (!animar) document.querySelectorAll('.fachada .adentro,.fachada .luz').forEach((e) => e.style.animation = 'none');
}
function tecla() {
  const on = document.body.classList.contains('luces');
  const t = $('.tecla'); if (!t) return;
  t.querySelector('b').textContent = on ? (S.user ? `¡Pasá, ${nombreCorto()}!` : 'Luces prendidas') : 'Prendé las luces';
  t.querySelector('span').textContent = on ? 'El almacén está abierto para vos.' : (S.fb ? 'Entrá con tu cuenta de Google y se prende la tienda.' : 'Tocá la llave para prender la tienda.');
  t.querySelector('.llave').setAttribute('aria-pressed', on);
}
function inicio() {
  const q = quedan();
  const pizarra = q === 0 ? '' : `<div class="pizarra"><div class="n">${q ?? CUPO_REGISTRO}</div><div><b>${q == null ? 'Los primeros 50' : 'Lugares para los primeros 50'}</b><span>Registrate y tenés las apps pagas 3 meses gratis.</span></div><a class="btn chico" href="#/cuenta">Anotarme</a></div>`;
  const gond = GONDOLAS.map((g) => {
    const apps = S.apps.filter((a) => (a.gondola || 'apps') === g.k);
    if (!apps.length) return '';
    return `<section class="gondola" aria-labelledby="g-${g.k}"><h2 id="g-${g.k}">${g.t} <small>${g.s}</small></h2><div class="estante">${apps.map((a) =>
      `<a class="prod${a.modelo === 'pronto' ? ' pronto' : ''}" href="#/app/${esc(a.id)}">${icono(a)}${etiqueta(a)}<b>${esc(a.nombre)}</b></a>`).join('')}</div></section>`;
  }).join('');
  main.innerHTML = `<h1 class="vh">DOM Store, almacén de apps hechas en Mendoza</h1><div class="escena">${vidriera(S.apps)}</div>
    <div class="tecla"><button class="llave" aria-label="Prender las luces" aria-pressed="false"><i></i></button><div><b></b><span></span></div></div>
    ${pizarra}${gond}${firma()}`;
  tecla();
  $('.llave').onclick = () => {
    if (S.user) return;
    if (S.fb) return entrar();
    const on = !document.body.classList.contains('luces');
    try { localStorage.setItem('luces', on ? '1' : ''); } catch {}
    luces(on); tecla();
  };
}
function buscar() {
  main.innerHTML = `<form class="busca entra" role="search" onsubmit="return false"><label class="vh" for="q">Buscar apps</label><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/></svg><input id="q" type="search" placeholder="¿Qué estás buscando?" autocomplete="off"></form><div id="res"></div>`;
  const pinta = () => {
    const t = $('#q').value.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const r = S.apps.filter((a) => !t || [a.nombre, a.bajada, a.descripcion].join(' ').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').includes(t));
    $('#res').innerHTML = r.length ? r.map((a) => `<a class="fila" href="#/app/${esc(a.id)}">${icono(a)}<div><b>${esc(a.nombre)}</b><span>${esc(a.bajada)}</span></div><i>${a.modelo === 'gratis' ? 'GRATIS' : a.modelo === 'mixto' ? 'GRATIS + PRO' : a.modelo === 'pronto' ? 'PRONTO' : a.modelo === 'centro' ? 'A MEDIDA' : (a.prueba || 30) + ' DÍAS'}</i></a>`).join('') : '<p class="vacio">No encontramos esa app. Escribinos y te contamos si la podemos hacer.</p>';
  };
  $('#q').addEventListener('input', pinta); pinta(); $('#q').focus();
}
function bolsa() { try { return JSON.parse(localStorage.getItem('bolsa') || '[]'); } catch { return []; } }
function guardarBolsa(id) { try { const b = bolsa().filter((x) => x !== id); b.unshift(id); localStorage.setItem('bolsa', JSON.stringify(b.slice(0, 30))); } catch {} }
function misApps() {
  const b = bolsa().map((id) => S.apps.find((a) => a.id === id)).filter(Boolean);
  main.innerHTML = `<div class="cartel entra"><small>MI BOLSA</small><h1 style="font-size:36px">Lo que llevaste</h1><p>Las apps que abriste o bajaste desde este teléfono.</p></div>` +
    (b.length ? b.map((a) => `<a class="fila" href="#/app/${esc(a.id)}">${icono(a)}<div><b>${esc(a.nombre)}</b><span>${esc(a.bajada)}</span></div></a>`).join('') : '<p class="vacio">Todavía no llevaste ninguna. Pasá por las góndolas.</p>') + firma();
}

async function ficha(id) {
  const a = S.apps.find((x) => x.id === id);
  if (!a) { main.innerHTML = '<p class="vacio">No encontramos esa app.</p>'; return; }
  document.title = `${a.nombre} · DOM Store`;
  const pronto = a.modelo === 'pronto';
  const accion = a.tipo === 'apk' ? 'Descargar para Android' : 'Abrir e instalar';
  // Para descargar o abrir hay que entrar con la cuenta: así queda registro de quién se lleva cada app.
  const irBtn = (txt) => S.user ? `<a class="btn" id="ir" href="${esc(a.url)}" target="_blank" rel="noopener">${txt}</a>`
    : `<button class="btn" id="ir-login" type="button">Entrá con Google para ${a.tipo === 'apk' ? 'descargar' : a.modelo === 'centro' ? 'ver la demo' : 'abrirla'}</button>`;
  const prueba = a.modelo === 'pago' ? `<div class="prueba"><b>${a.prueba || 30} días de prueba sin cargo.</b> Después, si te sirve, seguís con el abono.</div>`
    : a.modelo === 'mixto' ? '<div class="prueba"><b>Gratis para usar.</b> Las funciones Pro se pagan aparte.</div>'
    : a.modelo === 'centro' ? '<div class="prueba"><b>Se arma a medida de tu negocio.</b> Mirá la demo y escribinos para contarte cómo quedaría con tus datos.</div>' : '';
  const wsp = `https://wa.me/542613431216?text=${encodeURIComponent(`Hola Daniel, vi ${a.nombre} en DOM Store y quiero consultar.`)}`;
  const fotos = (a.fotos || []).length ? a.fotos.map((f, i) => `<img src="${esc(f)}" alt="Pantalla ${i + 1} de ${esc(a.nombre)}" loading="lazy">`).join('') : '<div class="hueco">Las capturas de pantalla llegan pronto</div>';
  main.innerHTML = `<a class="volver" href="#/">← Volver a las góndolas</a>
  <div class="cabeza entra">${icono(a)}<div><h1>${esc(a.nombre)}</h1><p>${esc(a.bajada)}</p><div class="prom" id="prom"></div></div></div>
  <div class="precio entra"><div class="p">${esc(a.precio)}</div>${prueba}
    <div class="acciones">${a.modelo === 'centro' ? `${a.url ? `${irBtn('Ver la demo')}` : ''}<a class="btn${a.url ? ' sec' : ''}" href="${wsp}" target="_blank" rel="noopener">Consultar por WhatsApp</a>`
      : pronto ? '<button class="btn" disabled>Disponible pronto</button>' : irBtn(accion)}<button class="btn sec" id="comp">Compartir</button></div>
    ${a.aviso ? `<div class="aviso-ficha">${esc(a.aviso)}</div>` : ''}</div>
  <h2 class="sec-t">Cómo se ve</h2><div class="fotos">${fotos}</div>
  ${a.video ? `<video src="${esc(a.video)}" controls playsinline preload="metadata" style="margin-top:12px"></video>` : ''}
  <h2 class="sec-t">De qué se trata</h2><p class="desc">${esc(a.descripcion)}</p>
  ${(a.incluye || []).length ? `<ul class="incl">${a.incluye.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>` : ''}
  <h2 class="sec-t">Opiniones</h2><div id="ops"></div>${firma()}`;
  $('#ir-login')?.addEventListener('click', entrar);
  $('#ir')?.addEventListener('click', () => {
    guardarBolsa(a.id); contar(a.id, 'descargas');
    const {F, db} = S.fb || {};
    if (F && S.user) F.addDoc(F.collection(db, 'descargas'), {app: a.id, uid: S.user.uid, email: S.user.email || '', nombre: S.user.displayName || '', ts: F.serverTimestamp()}).catch(() => {});
  });
  if (unaVez('v-' + a.id)) contar(a.id, 'vistas');
  $('#comp').onclick = async () => {
    const d = {title: `${a.nombre} en DOM Store`, text: `${a.nombre}: ${a.bajada}`, url: location.href};
    try { if (navigator.share) await navigator.share(d); else { await navigator.clipboard.writeText(d.url); aviso('Enlace copiado'); } } catch {}
  };
  opiniones(a);
}
async function opiniones(a) {
  const box = $('#ops');
  if (!S.fb) { box.innerHTML = '<p class="desc">Muy pronto vas a poder calificar y comentar cada app.</p>'; return; }
  const {F, db} = S.fb;
  let ops = [];
  try { ops = (await F.getDocs(F.query(F.collection(db, 'apps', a.id, 'opiniones'), F.orderBy('ts', 'desc'), F.limit(100)))).docs.map((d) => ({uid: d.id, ...d.data()})); } catch (e) { console.warn(e); }
  const prom = ops.length ? ops.reduce((s, o) => s + o.puntos, 0) / ops.length : 0;
  $('#prom').innerHTML = ops.length ? `${estrellas(prom)} ${prom.toFixed(1)} · ${ops.length} ${ops.length === 1 ? 'opinión' : 'opiniones'}` : 'Todavía sin opiniones';
  const mia = S.user && ops.find((o) => o.uid === S.user.uid);
  let form;
  if (a.modelo === 'pronto' || a.modelo === 'centro') form = '';
  else if (!S.user) form = `<div class="caja"><p>¿La usaste? Entrá con tu cuenta de Google para calificarla.</p><button class="btn" id="login" style="margin-top:12px">Entrar con Google</button></div>`;
  else form = `<div class="caja"><h2>${mia ? 'Tu opinión' : 'Calificá esta app'}</h2>
    <div class="califica" role="radiogroup" aria-label="Puntaje">${[1, 2, 3, 4, 5].map((n) => `<button type="button" role="radio" aria-label="${n} de 5" data-n="${n}">★</button>`).join('')}</div>
    <label for="txt">Contanos en pocas palabras (opcional)</label><textarea id="txt" maxlength="500">${esc(mia?.texto || '')}</textarea>
    <button class="btn" id="enviar" style="margin-top:12px">${mia ? 'Actualizar' : 'Publicar opinión'}</button></div>`;
  box.innerHTML = form + (ops.length ? ops.map((o) => `<div class="opinion"><b>${esc(o.nombre || 'Usuario')}</b> ${estrellas(o.puntos)}<p>${esc(o.texto || '')}</p><small>${o.ts?.toDate ? o.ts.toDate().toLocaleDateString('es-AR') : ''}</small></div>`).join('') : '<p class="desc" style="margin-top:12px">Sé el primero en opinar.</p>');
  $('#login')?.addEventListener('click', entrar);
  let pts = mia?.puntos || 0;
  const marca = () => box.querySelectorAll('.califica button').forEach((b) => { const on = +b.dataset.n <= pts; b.classList.toggle('on', on); b.setAttribute('aria-checked', +b.dataset.n === pts); });
  box.querySelectorAll('.califica button').forEach((b) => b.onclick = () => { pts = +b.dataset.n; marca(); });
  marca();
  $('#enviar')?.addEventListener('click', async () => {
    if (!pts) return aviso('Elegí de 1 a 5 estrellas');
    try {
      await F.setDoc(F.doc(db, 'apps', a.id, 'opiniones', S.user.uid), {puntos: pts, texto: $('#txt').value.trim().slice(0, 500), nombre: (S.user.displayName || 'Usuario').split(' ')[0], ts: F.serverTimestamp()});
      aviso('¡Gracias por tu opinión!'); opiniones(a);
    } catch (e) { console.warn(e); aviso('No se pudo guardar. Probá de nuevo.'); }
  });
}

async function entrar() {
  if (!S.fb) return aviso('Las cuentas se habilitan muy pronto');
  const {A, auth} = S.fb;
  try { await A.signInWithPopup(auth, new A.GoogleAuthProvider()); } catch (e) {
    if (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment') await A.signInWithRedirect(auth, new A.GoogleAuthProvider());
    else if (e.code !== 'auth/popup-closed-by-user' && e.code !== 'auth/cancelled-popup-request') {
      const M = {'auth/operation-not-allowed': 'El ingreso con Google no está habilitado', 'auth/unauthorized-domain': 'Falta autorizar este dominio', 'auth/network-request-failed': 'Sin conexión', 'auth/internal-error': 'Error interno de Google'};
      aviso(`No se pudo entrar: ${M[e.code] || ''} (${e.code || e.message})`); console.warn(e);
    }
  }
}
async function cuenta() {
  if (!S.fb) { main.innerHTML = `<div class="caja entra"><h2>Cuenta</h2><p>Muy pronto vas a poder entrar con tu cuenta de Google, calificar apps y anotarte entre los primeros 50.</p></div>${firma()}`; return; }
  if (!S.user) {
    main.innerHTML = `<div class="caja entra"><h2>Entrá al almacén</h2><p>Con tu cuenta de Google podés calificar las apps y anotarte entre los primeros 50: las apps pagas te quedan 3 meses gratis.</p><button class="btn" id="login" style="margin-top:14px">Entrar con Google</button></div>${firma()}`;
    $('#login').onclick = entrar; return;
  }
  const {F, db, A, auth} = S.fb;
  let reg = null;
  try { const d = await F.getDoc(F.doc(db, 'registros', S.user.uid)); reg = d.exists() ? d.data() : null; } catch {}
  await leerCupo();
  const q = quedan();
  let bloque;
  if (reg) bloque = `<div class="ticket50"><div class="n">N.º ${reg.numero}</div><div><b>Estás entre los primeros 50.</b><br>Tus apps pagas quedan 3 meses gratis. Te escribimos por WhatsApp para activarlas.</div></div>`;
  else if (q === 0) bloque = '<div class="caja"><h2>Cupo completo</h2><p>Ya se anotaron los primeros 50. Igual tenés 30 días de prueba gratis en cada app paga.</p></div>';
  else bloque = `<div class="caja"><h2>Los primeros 50</h2><p>Quedan <b>${q ?? '—'}</b> lugares. Dejanos tus datos y las apps pagas te quedan 3 meses gratis.</p>
    <label for="nom">Nombre y apellido</label><input class="campo" id="nom" autocomplete="name" value="${esc(S.user.displayName || '')}">
    <label for="wsp">WhatsApp</label><input class="campo" id="wsp" type="tel" inputmode="tel" autocomplete="tel" placeholder="261 555 1234">
    <button class="btn" id="anotar" style="margin-top:14px;width:100%">Anotarme</button></div>`;
  main.innerHTML = `<div class="caja entra"><h2>Hola, ${esc(nombreCorto())}</h2><p>${esc(S.user.email)}</p>
    <div style="display:flex;gap:10px;margin-top:14px;flex-wrap:wrap">${S.admin ? '<a class="btn chico" href="#/panel">Panel de la tienda</a>' : ''}<button class="btn sec chico" id="salir">Salir</button></div></div>${bloque}${firma()}`;
  $('#salir').onclick = () => A.signOut(auth);
  $('#anotar')?.addEventListener('click', async () => {
    const nombre = $('#nom').value.trim(), wsp = $('#wsp').value.replace(/[^\d+]/g, '');
    if (nombre.length < 3) return aviso('Escribí tu nombre');
    if (wsp.replace(/\D/g, '').length < 8) return aviso('Revisá el número de WhatsApp');
    $('#anotar').disabled = true;
    try {
      await F.runTransaction(db, async (t) => {
        const mref = F.doc(db, 'meta', 'registros'), rref = F.doc(db, 'registros', S.user.uid);
        const m = await t.get(mref), r = await t.get(rref);
        if (r.exists()) return;
        const total = (m.exists() ? m.data().total : 0) + 1;
        if (total > CUPO_REGISTRO) throw new Error('lleno');
        t.set(mref, {total});
        t.set(rref, {numero: total, nombre: nombre.slice(0, 80), whatsapp: wsp.slice(0, 20), email: S.user.email, ts: F.serverTimestamp()});
      });
      aviso('¡Listo! Ya estás anotado'); cuenta();
    } catch (e) { console.warn(e); aviso(e.message === 'lleno' ? 'Se completó el cupo' : 'No se pudo anotar. Probá de nuevo.'); $('#anotar').disabled = false; }
  });
}

/* ---------- panel del dueño ---------- */
const CAMPOS = [['nombre', 'Nombre'], ['bajada', 'Bajada (una línea)'], ['emoji', 'Emoji del ícono'], ['icono', 'Ícono (ruta de imagen, opcional)'], ['color', 'Color de fondo del ícono'], ['url', 'Dirección para abrir o descargar'], ['precio', 'Precio como se muestra'], ['prueba', 'Días de prueba'], ['orden', 'Orden en la góndola'], ['video', 'Video (ruta o enlace .mp4)'], ['aviso', 'Aviso corto (opcional)']];
async function panel() {
  if (!S.admin) { main.innerHTML = '<p class="vacio">Esta parte es solo para el dueño de la tienda.</p>'; return; }
  const {F, db} = S.fb;
  let regs = [];
  try { regs = (await F.getDocs(F.query(F.collection(db, 'registros'), F.orderBy('numero')))).docs.map((d) => d.data()); } catch (e) { console.warn(e); }
  const nube = (await F.getDocs(F.collection(db, 'apps'))).size;
  const est = {}; try { (await F.getDocs(F.collection(db, 'estadisticas'))).forEach((d) => est[d.id] = d.data()); } catch (e) { console.warn(e); }
  let ult = []; try { ult = (await F.getDocs(F.query(F.collection(db, 'descargas'), F.orderBy('ts', 'desc'), F.limit(30)))).docs.map((d) => d.data()); } catch (e) { console.warn(e); }
  const nom = (id) => S.apps.find((x) => x.id === id)?.nombre || id;
  const filas = S.apps.map((x) => [x.nombre, est[x.id]?.vistas || 0, est[x.id]?.descargas || 0]).sort((a, b) => b[1] - a[1]);
  const estad = `<div class="caja"><h2>Visitas · ${est.tienda?.vistas || 0} a la tienda</h2><p>Se cuenta una visita por persona cada vez que abre la tienda o una ficha.</p>
    <table><tr><th>App</th><th>Vistas</th><th>Descargas</th></tr>${filas.map((f) => `<tr><td>${esc(f[0])}</td><td>${f[1]}</td><td>${f[2]}</td></tr>`).join('')}</table></div>
    <div class="caja"><h2>Últimas descargas</h2>${ult.length ? `<table><tr><th>Quién</th><th>App</th><th>Cuándo</th></tr>${ult.map((d) => `<tr><td>${esc(d.nombre || d.email)}<br><small>${esc(d.email)}</small></td><td>${esc(nom(d.app))}</td><td>${d.ts?.toDate ? d.ts.toDate().toLocaleString('es-AR', {day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'}) : ''}</td></tr>`).join('')}</table>` : '<p>Todavía nadie.</p>'}</div>`;
  const sel = (id, v, ops) => `<select id="${id}">${ops.map(([k, t]) => `<option value="${k}"${k === v ? ' selected' : ''}>${t}</option>`).join('')}</select>`;
  const form = (a) => `<details class="panel-app"${a.id ? '' : ' open'}><summary>${icono(a)}<span>${esc(a.nombre || 'App nueva')}</span></summary><form data-id="${esc(a.id || '')}">
    ${a.id ? '' : '<label>Identificador (sin espacios, ej. mi-app)</label><input class="campo" name="id" required pattern="[a-z0-9-]+">'}
    ${CAMPOS.map(([k, t]) => `<label>${t}</label><input class="campo" name="${k}" value="${esc(a[k] ?? '')}">`).join('')}
    <div class="grid2"><div><label>Góndola</label>${sel('', a.gondola, GONDOLAS.map((g) => [g.k, g.t])).replace('<select id=""', '<select name="gondola"')}</div>
    <div><label>Modelo</label>${sel('', a.modelo, [['gratis', 'Gratis'], ['pago', 'Paga con prueba'], ['mixto', 'Gratis + Pro'], ['centro', 'Centro a medida'], ['pronto', 'Próximamente']]).replace('<select id=""', '<select name="modelo"')}</div>
    <div><label>Tipo</label>${sel('', a.tipo, [['web', 'Web / PWA'], ['apk', 'APK Android']]).replace('<select id=""', '<select name="tipo"')}</div>
    <div><label>Visible</label>${sel('', String(a.visible !== false), [['true', 'Sí'], ['false', 'No']]).replace('<select id=""', '<select name="visible"')}</div></div>
    <label>Descripción</label><textarea name="descripcion">${esc(a.descripcion || '')}</textarea>
    <label>Qué incluye (una por línea)</label><textarea name="incluye">${esc((a.incluye || []).join('\n'))}</textarea>
    <label>Fotos (una ruta o enlace por línea)</label><textarea name="fotos">${esc((a.fotos || []).join('\n'))}</textarea>
    <button class="btn" style="margin-top:14px">Guardar</button></form></details>`;
  main.innerHTML = `<a class="volver" href="#/cuenta">← Cuenta</a><div class="cartel"><small>PANEL DEL DUEÑO</small><h1 style="font-size:34px">Trastienda</h1></div>
    ${nube ? '' : '<div class="caja"><h2>Catálogo inicial</h2><p>La nube está vacía: la tienda muestra el catálogo del archivo apps.json. Pasalo a la nube para editarlo desde acá.</p><button class="btn" id="importar" style="margin-top:12px">Pasar catálogo a la nube</button></div>'}
    ${estad}<div class="caja"><h2>Primeros 50 · ${regs.length} anotados</h2>${regs.length ? `<table><tr><th>N.º</th><th>Nombre</th><th>WhatsApp</th></tr>${regs.map((r) => `<tr><td>${r.numero}</td><td>${esc(r.nombre)}</td><td><a href="https://wa.me/${esc(r.whatsapp.replace(/\D/g, '').replace(/^0?/, '549'))}" target="_blank" rel="noopener">${esc(r.whatsapp)}</a></td></tr>`).join('')}</table>` : '<p>Todavía nadie.</p>'}</div>
    <h2 class="sec-t">Apps</h2>${S.apps.map(form).join('')}${form({})}`;
  $('#importar')?.addEventListener('click', async () => {
    const lista = await (await fetch('/apps.json', {cache: 'no-cache'})).json();
    for (const a of lista) { const {id, ...d} = a; await F.setDoc(F.doc(db, 'apps', id), d); }
    aviso('Catálogo en la nube'); await cargarApps(); panel();
  });
  main.querySelectorAll('form[data-id]').forEach((f) => f.onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(f), d = {};
    for (const [k, v] of fd) d[k] = v.trim();
    const id = f.dataset.id || d.id; delete d.id;
    if (!id) return aviso('Falta el identificador');
    d.prueba = +d.prueba || 0; d.orden = +d.orden || 99; d.visible = d.visible === 'true';
    ['incluye', 'fotos'].forEach((k) => d[k] = d[k] ? d[k].split('\n').map((x) => x.trim()).filter(Boolean) : []);
    try { await F.setDoc(F.doc(db, 'apps', id), d, {merge: true}); aviso('Guardado'); await cargarApps(); }
    catch (err) { console.warn(err); aviso('No se pudo guardar (¿permisos?)'); }
  });
}

/* ---------- rutas ---------- */
async function ruta() {
  const h = location.hash.replace(/^#\/?/, '');
  const [p, id] = h.split('/');
  document.title = 'DOM Store · Almacén de apps hechas en Mendoza';
  document.querySelectorAll('.nav a').forEach((a) => a.classList.toggle('on', a.dataset.n === ({'': 'inicio', app: 'inicio', buscar: 'buscar', 'mis-apps': 'mis', cuenta: 'cuenta', panel: 'cuenta'}[p] || 'inicio')));
  window.scrollTo(0, 0);
  if (p === 'app') await ficha(decodeURIComponent(id || ''));
  else if (p === 'buscar') buscar();
  else if (p === 'mis-apps') misApps();
  else if (p === 'cuenta') await cuenta();
  else if (p === 'panel') await panel();
  else inicio();
  if (p) main.focus({preventScroll: true});
  window.scrollTo(0, 0); requestAnimationFrame(() => window.scrollTo(0, 0));
}
window.addEventListener('hashchange', ruta);
try { history.scrollRestoration = 'manual'; } catch {}

(async () => {
  try { S.fb = await iniciarFirebase(); } catch (e) { console.warn('Firebase no disponible', e); S.fb = null; }
  await cargarApps();
  await leerCupo();
  if (unaVez('v-tienda')) contar('tienda', 'vistas');
  ruta();
  if (!S.fb) { try { luces(!!localStorage.getItem('luces'), false); tecla(); } catch {} }
  if (S.fb) S.fb.A.onAuthStateChanged(S.fb.auth, (u) => {
    const antes = !!S.user;
    S.user = u; S.admin = !!(u && u.emailVerified && ADMINS.includes(u.email));
    luces(!!u, !antes); tecla();
    const p = location.hash.replace(/^#\/?/, '').split('/')[0];
    if (['cuenta', 'panel', 'app'].includes(p)) ruta();
  });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
})();
