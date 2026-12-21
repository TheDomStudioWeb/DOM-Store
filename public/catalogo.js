// Catálogo único de The DOM: lo usan la DOM Store y la ciudad de la web oficial.
// Desde otra página: import {leerCatalogo} from 'https://domstore.web.app/catalogo.js'
import {firebaseConfig} from './config.js';

const BASE = new URL('./', import.meta.url);
const completa = (r) => !r || /^(https?:|data:)/.test(r) ? r : new URL(String(r).replace(/^\//, ''), BASE).href;
// Firestore devuelve cada dato con su tipo; esto lo pasa a un objeto común.
const valor = (v) => 'arrayValue' in v ? (v.arrayValue.values || []).map(valor)
  : 'mapValue' in v ? objeto(v.mapValue.fields)
  : 'integerValue' in v ? Number(v.integerValue)
  : 'nullValue' in v ? null : Object.values(v)[0];
const objeto = (f = {}) => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, valor(v)]));

async function deLaNube() {
  if (!firebaseConfig.apiKey) return [];
  const url = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/(default)/documents/apps?pageSize=300&key=${firebaseConfig.apiKey}`;
  const r = await fetch(url);
  if (!r.ok) throw new Error(`Firestore ${r.status}`);
  return ((await r.json()).documents || []).map((d) => ({...objeto(d.fields), id: d.name.split('/').pop()}));
}

export async function leerCatalogo() {
  const [nube, base] = await Promise.all([
    deLaNube().catch((e) => { console.warn('catálogo en la nube no disponible', e); return []; }),
    fetch(new URL('apps.json', BASE), {cache: 'no-cache'}).then((r) => r.json()).catch(() => []),
  ]);
  // Lo editado en el Panel manda; lo demás (campos o apps nuevas) sale del archivo apps.json.
  const porId = Object.fromEntries(base.map((a) => [a.id, a]));
  const lista = [...nube.map((a) => a.editado ? {...porId[a.id], ...a} : {...a, ...porId[a.id]}), ...base.filter((b) => !nube.some((a) => a.id === b.id))];
  return lista.filter((a) => a.visible !== false).sort((a, b) => (a.orden ?? 99) - (b.orden ?? 99))
    .map((a) => ({...a, icono: completa(a.icono), video: completa(a.video), fotos: (a.fotos || []).map(completa)}));
}
