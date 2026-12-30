# DOM Store

Almacén de apps hechas en Mendoza por The DOM Studio Web. PWA estática (HTML, CSS y JS sin compilar) publicada en Firebase Hosting, con Firestore para catálogo, opiniones y registro de los primeros 50.

- Proyecto Firebase: `dom-store-45b4d`
- Sitio de Hosting: `domstore` → https://domstore.web.app
- Se publica sola con cada cambio en `main` (GitHub Actions, `.github/workflows/publicar.yml`).

## Estructura
- `public/index.html`, `styles.css`, `app.js`: la tienda (rutas `#/`, `#/app/<id>`, `#/buscar`, `#/mis-apps`, `#/cuenta`, `#/panel`).
- `public/catalogo.js`: catálogo único (nube + `apps.json`), compartido con la ciudad de la web oficial.
- `public/img/capturas/`: pantallas reales de las apps, con datos de ejemplo.
- `public/config.js`: datos de la app web de Firebase.
- `public/apps.json`: catálogo inicial. Si la nube está vacía (o sin configurar) se muestra este archivo.
- `firestore.rules`: permisos (catálogo público, opiniones una por persona, contador de 50 que solo sube de a 1, visitas con tope diario). Una app nueva que esté solo en `apps.json` se suma a la lista `appConocida`; las creadas desde el Panel se reconocen solas.
- Dueños del panel: colección `duenos` de Firestore, un documento con el mail como ID. Se carga a mano en la consola.
- `docs/manual-claudio.md`: manual interno.

## Puesta en marcha (una sola vez)
1. **Sitio domstore**: Consola de Firebase → Hosting → *Agregar otro sitio* → `domstore`.
2. **App web**: Configuración del proyecto → Tus apps → Web (`</>`), sin Hosting. Copiar `apiKey` y `appId` a `public/config.js`.
3. **Ingreso con Google**: Authentication → Método de acceso → Google → Habilitar. En *Dominios autorizados* sumar `domstore.web.app`.
4. **Firestore**: crear la base (modo producción, región `southamerica-east1`) y pegar `firestore.rules` en la pestaña Reglas → Publicar.
5. **Publicación automática**: secreto `FIREBASE_SERVICE_ACCOUNT` en GitHub (Settings → Secrets → Actions) con la clave JSON de una cuenta de servicio del proyecto, igual que en Vital.
6. En Firestore, crear la colección `duenos` con un documento cuyo ID sea el mail del dueño. Entrar a la tienda con esa cuenta → Cuenta → Panel → *Pasar catálogo a la nube*.

## Pendiente (etapa de cobros)
Cobro con Mercado Pago, prueba de 30 días con bloqueo automático y activación de los 3 meses de los primeros 50. Requiere inscripción para facturar.

---
Desarrollado por The DOM Studio Web · WhatsApp 261-3431216 · thedomstudioweb@gmail.com
