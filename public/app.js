import {firebaseConfig, CUPO_REGISTRO, CIUDAD} from './config.js';
import {leerCatalogo} from './catalogo.js';

const $ = (s, r = document) => r.querySelector(s);
const main = $('#main'), panelFicha = $('#ficha'), velo = $('#velo');
const WA = 'https://wa.me/5492613431216';
const wsp = (t) => `${WA}?text=${encodeURIComponent(t)}`;
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const GONDOLAS = [
  {k: 'apps', t: 'Apps', s: 'para vos y tu familia'},
  {k: 'herramientas', t: 'Herramientas', s: 'útiles para el día a día'},
  {k: 'centros', t: 'Centros de gestión', s: 'a medida de tu negocio'},
];
const S = {apps: [], fb: null, user: null, cupo: null, admin: false, vista: null};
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
// El catálogo se arma en catalogo.js, que también usa la ciudad de la web: un cambio se ve en las dos.
async function cargarApps() { S.apps = await leerCatalogo(); }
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
const imgApp = (a) => a.icono ? `<img src="${esc(a.icono)}" alt="" loading="lazy">` : `<span class="mono" aria-hidden="true">${esc(a.monograma || (a.nombre || '?')[0])}</span>`;
const precioCorto = (a) => a.modelo === 'gratis' ? 'Gratis' : a.modelo === 'mixto' ? 'Gratis + Pro' : a.modelo === 'pronto' ? 'Próximamente' : a.modelo === 'centro' ? 'A medida' : `${a.prueba || 30} días gratis`;
// Cada app es una ficha de dominó: ícono en una mitad, nombre y precio en la otra.
const fichaApp = (a, {chica = false, bajada = false} = {}) => `<a class="ficha${chica ? ' chica' : ''}${a.modelo === 'pronto' ? ' pronto' : ''}" href="#/app/${esc(a.id)}"><span class="cara">${imgApp(a)}</span><span class="eje"></span><span class="txt"><b>${esc(a.nombre)}</b><span class="pre">${esc(precioCorto(a))}</span>${bajada ? `<span class="baj">${esc(a.bajada)}</span>` : ''}</span></a>`;
const cadena = (n) => `<div class="cadena" aria-hidden="true">${Array.from({length: n}, (_, i) => `<i style="animation-delay:${(i * 0.09).toFixed(2)}s"></i>`).join('')}</div>`;
const pips = (p) => { const r = Math.round(p); return `<span class="pips" aria-label="${p.toFixed(1).replace('.', ',')} de 5">${[1, 2, 3, 4, 5].map((n) => `<i class="${n <= r ? 'on' : ''}"></i>`).join('')}</span>`; };
const firma = () => `<div class="firma">Hecho en Mendoza<br>Desarrollado por <a href="https://thedomstudioweb.github.io/" target="_blank" rel="noopener">The DOM Studio Web</a> · <a href="${WA}" target="_blank" rel="noopener">WhatsApp 261-3431216</a> · <a href="mailto:thedomstudioweb@gmail.com">thedomstudioweb@gmail.com</a></div>`;
// Suma una visita o descarga. Las reglas aceptan de a una y hasta 500 por día en cada contador.
const contar = (id, campo) => {
  if (!S.fb) return;
  const {F, db} = S.fb, ref = F.doc(db, 'estadisticas', id), dia = Math.floor(Date.now() / 864e5);
  F.runTransaction(db, async (t) => {
    const d = (await t.get(ref)).data() || {}, hoy = d.dia === dia ? d.hoy : 0;
    if (hoy < 500) t.set(ref, {[campo]: (d[campo] || 0) + 1, dia, hoy: hoy + 1}, {merge: true});
  }).catch(() => {});
};
// El dueño tiene un documento con su mail en `duenos`, que se crea desde la consola de Firebase.
async function esDueno(u) {
  if (!u?.emailVerified || !u.email) return false;
  const {F, db} = S.fb;
  try { return (await F.getDoc(F.doc(db, 'duenos', u.email))).exists(); } catch { return false; }
}
const unaVez = (k) => { try { if (sessionStorage.getItem(k)) return false; sessionStorage.setItem(k, '1'); } catch {} return true; };
const quedan = () => S.cupo == null ? null : Math.max(0, CUPO_REGISTRO - S.cupo);

const enObra = (a) => a.modelo === 'pronto';

/* ---------- pantallas ---------- */
function nombreCorto() {
  const n = (S.user?.displayName || '').trim(); const p = n.split(' ')[0];
  return !n ? 'adelante' : (p.length < 4 ? n : p); // «The DOM Studio Web» queda entero, «Daniel Arancibia» queda Daniel
}
function luces(on) { document.body.classList.toggle('luces', on); }
const FILTROS = [['todas', 'Todas'], ['apps', 'Apps'], ['herramientas', 'Herramientas'], ['centros', 'Centros de gestión']];
function grilla(filtro = 'todas') {
  return S.apps.filter((a) => !enObra(a)).filter((a) => filtro === 'todas' || (a.gondola || 'apps') === filtro).map((a) => fichaApp(a)).join('');
}
function conChips(contenedor) {
  const chips = main.querySelectorAll('.chips button');
  chips.forEach((b) => b.onclick = () => { chips.forEach((x) => x.setAttribute('aria-pressed', x === b)); $(contenedor).innerHTML = grilla(b.dataset.f); });
}
const chipsHtml = () => `<div class="chips" role="group" aria-label="Filtrar">${FILTROS.map(([k, t], i) => `<button type="button" data-f="${k}" aria-pressed="${i === 0}">${t}</button>`).join('')}</div>`;
// Lo que todavía no abrió va aparte, para no mezclarlo con lo que ya se puede usar.
function obra() {
  const l = S.apps.filter(enObra);
  return l.length ? `<section class="obra" id="obra"><h2>En obra</h2><p>${l.length === 1 ? 'Una app que se está construyendo' : `${l.length} apps que se están construyendo`}. Tocá una y pedí que te avisemos cuando abra.</p><div class="fichas">${l.map((a) => fichaApp(a)).join('')}</div></section>` : '';
}
function inicio() {
  const q = quedan();
  const hoy = S.apps.find((a) => a.hoy) || S.apps[0];
  const semana = S.apps.filter((a) => a.semana && a.id !== hoy?.id);
  const gratis = S.apps.filter((a) => a.gondola === 'herramientas' && a.modelo === 'gratis').slice(0, 5);
  const fecha = new Date().toLocaleDateString('es-AR', {weekday: 'long', day: 'numeric', month: 'long'});
  const visual = hoy && (hoy.fotos || []).length ? `<img class="pantalla" src="${esc(hoy.fotos[0])}" alt="Pantalla de ${esc(hoy.nombre)}">` : (hoy?.icono ? `<img class="gigante" src="${esc(hoy.icono)}" alt="">` : '');
  const pizarra = q === 0 ? '' : `<div class="pizarra"><div class="n">${q ?? CUPO_REGISTRO}</div><div><b>${q == null ? 'Los primeros 50' : 'Lugares para los primeros 50'}</b><span>Registrate y tenés las apps con abono 3 meses gratis.</span></div><a class="btn chico" href="#/cuenta">Anotarme</a></div>`;
  main.innerHTML = `<p class="fecha">${esc(fecha)}</p><h1 class="titulo">Hoy</h1>
    ${S.user ? '' : `<button class="prender" id="prender" type="button"><svg aria-hidden="true" viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#E8C766" stroke-width="1.8" stroke-linecap="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/></svg><span><b>Prendé la luz:</b> entrá con tu cuenta de Google para descargar, calificar y anotarte.</span></button>`}
    <div class="hoy">
      ${hoy ? `<article class="destacada"><span class="lampara" aria-hidden="true"></span><span class="haz" aria-hidden="true"></span>${visual}
        <div class="contenido"><p class="eti">${esc(hoy.hoyEtiqueta || 'La app del día')}</p><h2>${esc(hoy.hoyTitulo || hoy.nombre)}</h2><p class="texto">${esc(hoy.hoyTexto || hoy.bajada)}</p>${fichaApp(hoy)}</div></article>` : ''}
      <div class="lado">
        ${semana.map((a) => `<article class="tarjeta"><p class="eti">${esc(a.semanaEtiqueta || 'Ficha de la semana')}</p><h3>${esc(a.semanaTitulo || a.bajada)}</h3>${fichaApp(a, {chica: true})}</article>`).join('')}
        ${gratis.length ? `<article class="tarjeta"><p class="eti">Colección</p><h3>Herramientas gratis para tu negocio</h3><div class="iconos">${gratis.map((a) => `<a href="#/app/${esc(a.id)}" aria-label="${esc(a.nombre)}">${imgApp(a)}</a>`).join('')}</div></article>` : ''}
      </div>
    </div>
    ${pizarra}
    <div class="seccion"><h2>Todas las fichas</h2>${cadena(24)}</div>
    ${chipsHtml()}<div class="fichas" id="todas">${grilla()}</div>${obra()}${firma()}`;
  conChips('#todas');
  $('#prender')?.addEventListener('click', entrar);
}
function todas() {
  main.innerHTML = `<div class="seccion" style="margin-top:26px"><h1 class="titulo" style="margin:0">Fichas</h1>${cadena(16)}</div>${chipsHtml()}<div class="fichas" id="todas">${grilla()}</div>${obra()}${firma()}`;
  conChips('#todas');
}
function buscar() {
  main.innerHTML = `<form class="busca entra" role="search" onsubmit="return false"><label class="vh" for="q">Buscar apps</label><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/></svg><input id="q" type="search" placeholder="¿Qué estás buscando?" autocomplete="off"></form><div id="res"></div>`;
  const pinta = () => {
    const t = $('#q').value.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const r = S.apps.filter((a) => !t || [a.nombre, a.bajada, a.descripcion].join(' ').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').includes(t));
    $('#res').innerHTML = r.length ? `<div class="fichas">${r.map((a) => fichaApp(a, {bajada: true})).join('')}</div>` : '<p class="vacio">No encontramos esa app. Escribinos y te contamos si la podemos hacer.</p>';
  };
  $('#q').addEventListener('input', pinta); pinta(); $('#q').focus();
}
function bolsa() { try { return JSON.parse(localStorage.getItem('bolsa') || '[]'); } catch { return []; } }
function guardarBolsa(id) { try { const b = bolsa().filter((x) => x !== id); b.unshift(id); localStorage.setItem('bolsa', JSON.stringify(b.slice(0, 30))); } catch {} }
function misApps() {
  const b = bolsa().map((id) => S.apps.find((a) => a.id === id)).filter(Boolean);
  main.innerHTML = `<h1 class="titulo" style="margin-top:26px">Mi bolsa</h1><p style="color:var(--gris);margin:-8px 0 22px">Las apps que abriste o bajaste desde este teléfono.</p>` +
    (b.length ? `<div class="fichas">${b.map((a) => fichaApp(a, {bajada: true})).join('')}</div>` : '<p class="vacio">Todavía no llevaste ninguna. Mirá las fichas de hoy.</p>') + firma();
}

/* ---------- ficha: al costado en la compu, desde abajo en el celular. La lista queda siempre detrás ---------- */
function conListaQuieta(cambio, id) {
  // Al achicarse la lista las fichas se acomodan: la que tocaste se queda en el mismo lugar de la pantalla.
  const el = id && [...main.querySelectorAll('a.ficha')].filter((x) => x.getAttribute('href') === `#/app/${id}`)
    .sort((a, b) => Math.abs(a.getBoundingClientRect().top - innerHeight / 2) - Math.abs(b.getBoundingClientRect().top - innerHeight / 2))[0];
  const antes = el?.getBoundingClientRect().top; cambio();
  if (el && antes > -80 && antes < innerHeight) window.scrollBy(0, el.getBoundingClientRect().top - antes);
}
function marcar(id) { main.querySelectorAll('a.ficha').forEach((x) => x.classList.toggle('sel', !!id && x.getAttribute('href') === `#/app/${id}`)); }
const volver = () => location.replace('#/' + (S.vista || ''));
function cerrarFicha() {
  if (panelFicha.hidden) return;
  const id = panelFicha.dataset.id;
  conListaQuieta(() => { panelFicha.hidden = velo.hidden = true; document.body.classList.remove('con-ficha'); }, id);
  marcar(null);
  main.querySelector(`a.ficha[href="#/app/${CSS.escape(id)}"]`)?.focus({preventScroll: true});
}
async function ficha(id) {
  const a = S.apps.find((x) => x.id === id);
  if (!a) { aviso('No encontramos esa app'); volver(); return; }
  document.title = `${a.nombre} · DOM Store`;
  const accion = a.tipo === 'apk' ? 'Descargar para Android' : 'Abrir e instalar';
  // Para descargar o abrir hay que entrar con la cuenta: así queda registro de quién se lleva cada app.
  const irBtn = (txt) => S.user ? `<a class="btn" id="ir" href="${esc(a.url)}" target="_blank" rel="noopener">${txt}</a>`
    : `<button class="btn" id="ir-login" type="button">Entrá con Google para ${a.tipo === 'apk' ? 'descargar' : a.modelo === 'centro' ? 'ver la demo' : 'abrirla'}</button>`;
  const prueba = a.modelo === 'pago' ? `<div class="prueba"><b>${a.prueba || 30} días de prueba sin cargo.</b> ${/pago único/.test(a.precio) ? 'Después, si te sirve, la pagás una sola vez.' : 'Después, si te sirve, seguís con el abono.'}</div>`
    : a.modelo === 'mixto' ? '<div class="prueba"><b>Gratis para usar.</b> Las funciones Pro se pagan aparte.</div>'
    : a.modelo === 'centro' ? `<div class="prueba"><b>Se arma a medida de tu negocio.</b> ${a.url ? 'Mirá la demo y escribinos' : 'Escribinos'} para contarte cómo quedaría con tus datos.</div>` : '';
  const consulta = wsp(`Hola Daniel, vi ${a.nombre} en DOM Store y quiero consultar.`);
  const botones = enObra(a) ? `<a class="btn" href="${esc(wsp(`Hola Daniel, avisame cuando abra ${a.nombre} en DOM Store.`))}" target="_blank" rel="noopener">Avisame cuando abra</a>`
    : a.modelo === 'centro' ? `${a.url ? irBtn('Ver la demo') : ''}<a class="btn${a.url ? ' sec' : ''}" href="${esc(consulta)}" target="_blank" rel="noopener">Consultar por WhatsApp</a>` : irBtn(accion);
  const pideCuenta = !S.user && a.url && !enObra(a) ? '<p class="una-vez">Entrás una sola vez y te sirve para todas las apps.</p>' : '';
  const fotos = (a.fotos || []).map((f, i) => `<button type="button" class="foto" aria-label="Ampliar la pantalla ${i + 1} de ${esc(a.nombre)}"><img src="${esc(f)}" alt="" loading="lazy"></button>`).join('');
  const edificio = CIUDAD ? `<a class="btn sec" href="${esc(CIUDAD)}#${esc(a.id)}" target="_blank" rel="noopener">Ver su edificio</a>` : '';
  const html = `<div class="escenario"><span class="lampara" aria-hidden="true"></span><span class="haz" aria-hidden="true"></span>
    <button class="cerrar" type="button" aria-label="Cerrar la ficha"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg></button>
    <div class="domino">${imgApp(a)}<span class="eje"></span><div><h2>${esc(a.nombre)}</h2><p>${esc(a.bajada)}</p></div></div></div>
  <div class="ficha-cuerpo"><div class="prom" id="prom"></div>
  <div class="precio"><div class="p">${enObra(a) ? 'En obra' : esc(a.precio)}</div>${prueba}
    <div class="acciones">${botones}</div>${pideCuenta}
    ${a.aviso ? `<div class="aviso-ficha">${esc(a.aviso)}</div>` : ''}</div>
  ${fotos ? `<h3 class="sec-t">Cómo se ve</h3><div class="fotos">${fotos}</div>` : ''}
  ${a.video ? `<video src="${esc(a.video)}" controls playsinline preload="metadata" style="margin-top:12px"></video>` : ''}
  <h3 class="sec-t">De qué se trata</h3><p class="desc">${esc(a.descripcion)}</p>
  ${(a.incluye || []).length ? `<ul class="incl">${a.incluye.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>` : ''}
  <div class="acciones mas">${edificio}<button class="btn sec" id="comp" type="button">Compartir</button></div>
  ${enObra(a) ? '' : '<h3 class="sec-t">Opiniones</h3><div id="ops"></div>'}</div>`;
  const misma = !panelFicha.hidden && panelFicha.dataset.id === id;
  conListaQuieta(() => {
    panelFicha.innerHTML = html; panelFicha.dataset.id = id; panelFicha.setAttribute('aria-label', a.nombre);
    panelFicha.hidden = velo.hidden = false; document.body.classList.add('con-ficha');
  }, id);
  marcar(id);
  if (!misma) { panelFicha.scrollTop = 0; panelFicha.focus({preventScroll: true}); }
  $('.cerrar', panelFicha).onclick = volver;
  panelFicha.querySelectorAll('.foto').forEach((b) => b.onclick = () => { $('#grande img').src = $('img', b).src; $('#grande').showModal(); });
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
  if (!enObra(a)) opiniones(a);
}
velo.onclick = volver;
$('#grande').onclick = () => $('#grande').close();
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panelFicha.hidden && !$('#grande').open) volver(); });
async function opiniones(a) {
  const box = $('#ops');
  if (!S.fb) { box.innerHTML = '<p class="desc">Muy pronto vas a poder calificar y comentar cada app.</p>'; return; }
  const {F, db} = S.fb;
  let ops = [];
  try { ops = (await F.getDocs(F.query(F.collection(db, 'apps', a.id, 'opiniones'), F.orderBy('ts', 'desc'), F.limit(100)))).docs.map((d) => ({uid: d.id, ...d.data()})); } catch (e) { console.warn(e); }
  const prom = ops.length ? ops.reduce((s, o) => s + o.puntos, 0) / ops.length : 0;
  if (panelFicha.dataset.id !== a.id) return; // mientras cargaba, tocaron otra
  $('#prom').innerHTML = ops.length ? `${pips(prom)} ${prom.toFixed(1).replace('.', ',')} · ${ops.length} ${ops.length === 1 ? 'opinión' : 'opiniones'}` : 'Todavía sin opiniones';
  const mia = S.user && ops.find((o) => o.uid === S.user.uid);
  let form;
  if (a.modelo === 'pronto' || a.modelo === 'centro') form = '';
  else if (!S.user) form = `<div class="caja"><p>¿La usaste? Entrá con tu cuenta de Google para calificarla.</p><button class="btn" id="login" style="margin-top:12px">Entrar con Google</button></div>`;
  else form = `<div class="caja"><h2>${mia ? 'Tu opinión' : 'Calificá esta app'}</h2>
    <div class="califica" role="radiogroup" aria-label="Puntaje">${[1, 2, 3, 4, 5].map((n) => `<button type="button" role="radio" aria-label="${n} de 5" data-n="${n}"></button>`).join('')}</div>
    <label for="txt">Contanos en pocas palabras (opcional)</label><textarea id="txt" maxlength="500">${esc(mia?.texto || '')}</textarea>
    <button class="btn" id="enviar" style="margin-top:12px">${mia ? 'Actualizar' : 'Publicar opinión'}</button></div>`;
  box.innerHTML = form + (ops.length ? ops.map((o) => `<div class="opinion"><b>${esc(o.nombre || 'Usuario')}</b> ${pips(o.puntos)}<p>${esc(o.texto || '')}</p><small>${o.ts?.toDate ? o.ts.toDate().toLocaleDateString('es-AR') : ''}</small></div>`).join('') : '<p class="desc" style="margin-top:12px">Sé el primero en opinar.</p>');
  $('#login')?.addEventListener('click', entrar);
  let pts = mia?.puntos || 0;
  const marca = () => box.querySelectorAll('.califica button').forEach((b) => { const on = +b.dataset.n <= pts; b.classList.toggle('on', on); b.setAttribute('aria-checked', +b.dataset.n === pts); });
  box.querySelectorAll('.califica button').forEach((b) => b.onclick = () => { pts = +b.dataset.n; marca(); });
  marca();
  $('#enviar')?.addEventListener('click', async () => {
    if (!pts) return aviso('Elegí de 1 a 5 fichas');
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
    main.innerHTML = `<div class="caja entra"><h2>Entrá al almacén</h2><p>Con tu cuenta de Google podés calificar las apps y anotarte entre los primeros 50: las apps con abono te quedan 3 meses gratis.</p><button class="btn" id="login" style="margin-top:14px">Entrar con Google</button></div>${firma()}`;
    $('#login').onclick = entrar; return;
  }
  const {F, db, A, auth} = S.fb;
  let reg = null;
  try { const d = await F.getDoc(F.doc(db, 'registros', S.user.uid)); reg = d.exists() ? d.data() : null; } catch {}
  await leerCupo();
  const q = quedan();
  let bloque;
  if (reg) bloque = `<div class="ticket50"><div class="n">N.º ${reg.numero}</div><div><b>Estás entre los primeros 50.</b><br>Tus apps con abono quedan 3 meses gratis. Te escribimos por WhatsApp para activarlas.</div></div>`;
  else if (q === 0) bloque = '<div class="caja"><h2>Cupo completo</h2><p>Ya se anotaron los primeros 50. Igual tenés 30 días de prueba gratis en cada app paga.</p></div>';
  else bloque = `<div class="caja"><h2>Los primeros 50</h2><p>Quedan <b>${q ?? '—'}</b> lugares. Dejanos tus datos y las apps con abono te quedan 3 meses gratis.</p>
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
const CAMPOS = [['nombre', 'Nombre'], ['bajada', 'Bajada (una línea)'], ['emoji', 'Emoji del ícono'], ['icono', 'Ícono (ruta de imagen, opcional)'], ['color', 'Color de fondo del ícono'], ['url', 'Dirección para abrir o descargar'], ['precio', 'Precio como se muestra'], ['prueba', 'Días de prueba'], ['orden', 'Orden en la góndola'], ['video', 'Video (ruta o enlace .mp4)'], ['aviso', 'Aviso corto (opcional)'], ['hoyEtiqueta', 'Hoy: etiqueta (ej. LA APP DEL DÍA)'], ['hoyTitulo', 'Hoy: título'], ['hoyTexto', 'Hoy: texto'], ['semanaEtiqueta', 'Semana: etiqueta'], ['semanaTitulo', 'Semana: título']];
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
    <div class="tabla"><table><tr><th>App</th><th>Vistas</th><th>Descargas</th></tr>${filas.map((f) => `<tr><td>${esc(f[0])}</td><td>${f[1]}</td><td>${f[2]}</td></tr>`).join('')}</table></div></div>
    <div class="caja"><h2>Últimas descargas</h2>${ult.length ? `<table><tr><th>Quién</th><th>App</th><th>Cuándo</th></tr>${ult.map((d) => `<tr><td>${esc(d.nombre || d.email)}<br><small>${esc(d.email)}</small></td><td>${esc(nom(d.app))}</td><td>${d.ts?.toDate ? d.ts.toDate().toLocaleString('es-AR', {day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'}) : ''}</td></tr>`).join('')}</table>` : '<p>Todavía nadie.</p>'}</div>`;
  const sel = (id, v, ops) => `<select id="${id}">${ops.map(([k, t]) => `<option value="${k}"${k === v ? ' selected' : ''}>${t}</option>`).join('')}</select>`;
  const form = (a) => `<details class="panel-app"${a.id ? '' : ' open'}><summary>${a.icono ? `<img src="${esc(a.icono)}" alt="">` : ''}<span>${esc(a.nombre || 'App nueva')}</span></summary><form data-id="${esc(a.id || '')}">
    ${a.id ? '' : '<label>Identificador (sin espacios, ej. mi-app)</label><input class="campo" name="id" required pattern="[a-z0-9-]+">'}
    ${CAMPOS.map(([k, t]) => `<label>${t}</label><input class="campo" name="${k}" value="${esc(a[k] ?? '')}">`).join('')}
    <div class="grid2"><div><label>Góndola</label>${sel('', a.gondola, GONDOLAS.map((g) => [g.k, g.t])).replace('<select id=""', '<select name="gondola"')}</div>
    <div><label>Modelo</label>${sel('', a.modelo, [['gratis', 'Gratis'], ['pago', 'Paga con prueba'], ['mixto', 'Gratis + Pro'], ['centro', 'Centro a medida'], ['pronto', 'Próximamente']]).replace('<select id=""', '<select name="modelo"')}</div>
    <div><label>Tipo</label>${sel('', a.tipo, [['web', 'Web / PWA'], ['apk', 'APK Android']]).replace('<select id=""', '<select name="tipo"')}</div>
    <div><label>Visible</label>${sel('', String(a.visible !== false), [['true', 'Sí'], ['false', 'No']]).replace('<select id=""', '<select name="visible"')}</div>
    <div><label>App del día</label>${sel('', String(!!a.hoy), [['false', 'No'], ['true', 'Sí']]).replace('<select id=""', '<select name="hoy"')}</div>
    <div><label>Ficha de la semana</label>${sel('', String(!!a.semana), [['false', 'No'], ['true', 'Sí']]).replace('<select id=""', '<select name="semana"')}</div></div>
    <label>Descripción</label><textarea name="descripcion">${esc(a.descripcion || '')}</textarea>
    <label>Qué incluye (una por línea)</label><textarea name="incluye">${esc((a.incluye || []).join('\n'))}</textarea>
    <label>Fotos (una ruta o enlace por línea)</label><textarea name="fotos">${esc((a.fotos || []).join('\n'))}</textarea>
    <button class="btn" style="margin-top:14px">Guardar</button></form></details>`;
  main.innerHTML = `<a class="volver" href="#/cuenta">← Cuenta</a><h1 class="titulo">Trastienda</h1>
    ${nube ? '' : '<div class="caja"><h2>Catálogo inicial</h2><p>La nube está vacía: la tienda muestra el catálogo del archivo apps.json. Pasalo a la nube para editarlo desde acá.</p><button class="btn" id="importar" style="margin-top:12px">Pasar catálogo a la nube</button></div>'}
    ${estad}<div class="caja"><h2>Primeros 50 · ${regs.length} anotados</h2>${regs.length ? `<table><tr><th>N.º</th><th>Nombre</th><th>WhatsApp</th></tr>${regs.map((r) => `<tr><td>${r.numero}</td><td>${esc(r.nombre)}</td><td><a href="https://wa.me/${esc(r.whatsapp.replace(/\D/g, '').replace(/^0?/, '549'))}" target="_blank" rel="noopener">${esc(r.whatsapp)}</a></td></tr>`).join('')}</table>` : '<p>Todavía nadie.</p>'}</div>
    <h2 class="sec-t">Apps</h2>${S.apps.map(form).join('')}${form({})}`;
  $('#importar')?.addEventListener('click', async () => {
    const lista = await (await fetch('apps.json', {cache: 'no-cache'})).json();
    for (const a of lista) { const {id, ...d} = a; await F.setDoc(F.doc(db, 'apps', id), d); }
    aviso('Catálogo en la nube'); await cargarApps(); panel();
  });
  main.querySelectorAll('form[data-id]').forEach((f) => f.onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(f), d = {};
    for (const [k, v] of fd) d[k] = v.trim();
    const id = f.dataset.id || d.id; delete d.id;
    if (!id) return aviso('Falta el identificador');
    d.prueba = +d.prueba || 0; d.orden = +d.orden || 99; d.editado = true; d.visible = d.visible === 'true'; d.hoy = d.hoy === 'true'; d.semana = d.semana === 'true';
    if (d.hoy) for (const x of S.apps.filter((x) => x.hoy && x.id !== id)) await F.setDoc(F.doc(db, 'apps', x.id), {hoy: false}, {merge: true});
    ['incluye', 'fotos'].forEach((k) => d[k] = d[k] ? d[k].split('\n').map((x) => x.trim()).filter(Boolean) : []);
    try { await F.setDoc(F.doc(db, 'apps', id), d, {merge: true}); aviso('Guardado'); await cargarApps(); }
    catch (err) { console.warn(err); aviso('No se pudo guardar (¿permisos?)'); }
  });
}

/* ---------- rutas ---------- */
async function pintarVista(p) {
  if (p === 'buscar') buscar();
  else if (p === 'fichas') todas();
  else if (p === 'mis-apps') misApps();
  else if (p === 'cuenta') await cuenta();
  else if (p === 'panel') await panel();
  else inicio();
}
async function ruta(rehacer = false) {
  const [p, id] = location.hash.replace(/^#\/?/, '').split('/');
  document.title = 'DOM Store · Almacén de apps hechas en Mendoza';
  const esFicha = p === 'app', vista = esFicha ? (S.vista ?? '') : p;
  const sec = {'': 'inicio', fichas: 'fichas', buscar: 'buscar', 'mis-apps': 'mis', cuenta: 'cuenta', panel: 'cuenta'}[vista] || 'inicio';
  document.querySelectorAll('.nav a, .nav-pc a').forEach((a) => { const on = a.dataset.n === sec; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  // Abrir o cerrar una ficha no rehace la lista: queda donde estaba.
  const habiaFicha = !panelFicha.hidden, cambia = S.vista !== vista;
  if (cambia || rehacer === true || (!esFicha && !habiaFicha)) {
    const y = window.scrollY; S.vista = vista; await pintarVista(vista);
    const alto = cambia ? 0 : y;
    if (cambia && vista && !esFicha) main.focus({preventScroll: true});
    window.scrollTo(0, alto); requestAnimationFrame(() => window.scrollTo(0, alto));
  }
  if (esFicha) await ficha(decodeURIComponent(id || '')); else cerrarFicha();
}
window.addEventListener('hashchange', () => ruta());
try { history.scrollRestoration = 'manual'; } catch {}

(async () => {
  try { S.fb = await iniciarFirebase(); } catch (e) { console.warn('Firebase no disponible', e); S.fb = null; }
  await cargarApps();
  await leerCupo();
  if (unaVez('v-tienda')) contar('tienda', 'vistas');
  ruta();
  if (S.fb) S.fb.A.onAuthStateChanged(S.fb.auth, async (u) => {
    const antes = !!S.user;
    S.user = u; S.admin = false; luces(!!u);
    const dueno = await esDueno(u);
    if (S.user !== u) return; // mientras preguntaba, salió o cambió de cuenta
    S.admin = dueno;
    const p = location.hash.replace(/^#\/?/, '').split('/')[0];
    if (['', 'cuenta', 'panel', 'app'].includes(p) && antes !== !!u) ruta(true);
  });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
