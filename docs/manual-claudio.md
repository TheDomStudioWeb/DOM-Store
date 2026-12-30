# DOM Store — manual interno para Claudio

## Qué es
DOM Store es la tienda de apps de The DOM Studio Web, en https://domstore.web.app. Ahí la gente encuentra las apps que hace Daniel, gratis y pagas, las abre o las descarga, las califica y se anota entre los primeros 50. Se instala en el teléfono como una app (PWA).

## Para quién
Para cualquier persona que llega desde las redes o el video de lanzamiento: familias, gente que busca herramientas útiles y dueños de negocios de Mendoza.

## Cómo está organizada
El diseño combina una revista de apps con fichas de dominó y detalles de almacén de barrio: arriba de todo el borde de un toldo dorado y negro, y un cartel de ABIERTO que se hamaca.
- **Hoy** (inicio): la fecha, «Hoy» y una tarjeta grande con **la app del día** (etiqueta, título y texto que Daniel elige desde el Panel). Una lamparita cuelga sobre la tarjeta: cuando la persona entra con su cuenta de Google, la luz titila y se prende («Prendé la luz»). Al lado (o debajo, en el celular) van las **fichas de la semana** y la colección **Herramientas gratis para tu negocio**. Después, la pizarra de los primeros 50 (3 meses gratis en las apps con abono; no incluye las de pago único, como Ciudad de Aplicaciones) y **Todas las fichas**, con una fila de fichas que caen en cadena y filtros: Todas, Apps, Herramientas y Centros de gestión.
- **Cada app es una ficha de dominó** color marfil: el ícono en una mitad y el nombre con el precio en la otra, unidas por un punto dorado.
- **Ficha de cada app**: se abre al costado en la PC y desde abajo en el celular, sin perder la lista. Se cierra con la cruz, con «atrás» o con Escape. La lámpara alumbra la ficha con el ícono y el nombre; debajo, la calificación con fichas de dominó (de 1 a 5, en lugar de estrellas), precio, botón para abrir o descargar (pide entrar con Google), capturas, descripción, qué incluye y opiniones.
- **En obra**: las apps con modelo «Próximamente» van juntas al final, bajo una franja de obra. Su botón «Avisame cuando abra» abre WhatsApp con el mensaje escrito.
- **Ver su edificio**: cada ficha enlaza con su edificio en la ciudad de la web oficial. Aparece cuando la dirección de la ciudad está cargada en `public/config.js` (CIUDAD).
- **Menú**: en el celular, abajo (Hoy, Fichas, Buscar, Mi bolsa, Cuenta). En la PC, arriba al lado del nombre de la tienda.
- **Apps**: Vital: Salud y Movimiento (se le puede decir «Vital»), DOMino Vida (web; 30 días de prueba, incluida con el plan pago de Vital), Tablón, DOMino Galería (gratis), Cinta Digital, Arriba, DOM Calendario (Android; gratis, y Pro a $4.900 por única vez y por teléfono, que suma el widget a pantalla completa), Launcher Noir (Android, gratis); Ciudad de Aplicaciones (pantalla de inicio en 3D para Android de gama alta; 30 días de prueba y después $24.900 por única vez y por teléfono; no es Launcher Noir); en obra, DOMino Planos 3D.
- **Herramientas**: DOMino Ganancias, DOMino Ganancias por Servicio, DOMino Vector, DOMino Escáner, DOMino Ruta, Ensayo de Voces (solo Android, separa dentro del teléfono en unos minutos por canción) y Bicisendas Mendoza.
- **Centros de gestión**: DOMino Profesional, Veterinaria, Bienestar, Inmobiliaria, Hub Comercial (demo neutra: hub-comercial-neutro.web.app, se entra sin clave con «Entrar a la demo»), DOMino Redes (demo con datos inventados; se instala en las cuentas del cliente), Simulador de Inversión y, próximamente, Claudio. Tienen «Ver la demo» y «Consultar por WhatsApp».
- **Buscar** y **Mi bolsa** muestran los resultados también como fichas.

## Cómo cambiar la app del día y las de la semana
En el Panel, en cada app: «App del día: Sí» (queda una sola; las demás se apagan solas) con su etiqueta, título y texto; «Ficha de la semana: Sí» con su etiqueta y título. Si la app tiene fotos cargadas, la primera aparece como pantalla en la tarjeta del día; si no, se ve el ícono grande.

## Catálogo único
`public/catalogo.js` arma la lista con lo editado en el Panel más `apps.json`. La ciudad de la web usa ese mismo archivo: un precio se cambia una sola vez.

## Entrar para descargar
Cualquiera puede mirar la tienda y las fichas, pero para abrir, descargar o ver la demo de una app hay que entrar con la cuenta de Google. Así Daniel sabe quién se lleva cada app.

## Visitas
La tienda cuenta las visitas (una por persona cada vez que abre la tienda o una ficha) y las descargas de cada app, hasta 500 por día en cada contador para que nadie los infle sin límite. Daniel las ve en el Panel, junto con la lista de las últimas descargas: quién, qué app y cuándo.

## Los primeros 50
Quien se anota recibe un número (del 1 al 50) y las apps pagas le quedan 3 meses gratis. El contador de la pizarra del inicio baja solo. Daniel ve la lista en el Panel con el WhatsApp de cada uno para escribirles. La activación de los 3 meses todavía es manual, hasta que esté la etapa de cobros.

## Opiniones
Cada persona califica de 1 a 5 estrellas y puede dejar un comentario corto. Una opinión por persona y por app (si vuelve a calificar, se actualiza). No se cargan opiniones inventadas.

## Panel del dueño («Trastienda»)
Solo entra Daniel con su cuenta personal, la que está cargada en la colección `duenos` de Firestore (para sumar a alguien: Consola de Firebase → Firestore → `duenos` → Agregar documento, con el mail como ID). La cuenta de The DOM entra como un cliente más. Permite:
- Pasar el catálogo inicial a la nube (una vez).
- Editar cada app: nombre, bajada, emoji o ícono, color, dirección, precio, días de prueba, orden, góndola, modelo (gratis, paga, gratis+Pro, próximamente), tipo (web o APK), visible, descripción, qué incluye, fotos y video.
- Sumar apps nuevas con «App nueva».
- Ver la lista de los primeros 50.
Las fotos y videos se cargan como ruta (por ejemplo `/img/vital-1.webp`, subida al repo) o enlace, porque el proyecto usa el plan gratis sin Storage.

## Preguntas frecuentes
- **¿Cuesta entrar a la tienda?** No. Las apps gratis son gratis; las pagas tienen 30 días de prueba.
- **¿Funciona en iPhone?** Las apps web sí. Las APK (Arriba, Galería) por ahora solo en Android.
- **¿Cómo se cobra?** Todavía no se cobra desde la tienda: la etapa de cobros (Mercado Pago, bloqueo automático al terminar la prueba) viene después.
- **¿Dónde está el código?** Repo TheDomStudioWeb/DOM-Store; se publica solo al guardar cambios en `main`.

**Dirección de arte usada:** concepto «revista de apps + fichas de dominó + almacén vivo» (opción D elegida el 16/12/2026); estructura: Hoy con app del día y colecciones, luego todas las fichas con filtros; gesto: la lámpara que se prende al entrar con la cuenta y las fichas que caen en cadena. Íconos en línea dorada sobre negro; centros de gestión como fichas con su símbolo.
