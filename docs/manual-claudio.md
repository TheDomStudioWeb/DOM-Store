# DOM Store — manual interno para Claudio

## Qué es
DOM Store es la tienda de apps de The DOM Studio Web, en https://domstore.web.app. Ahí la gente encuentra las apps que hace Daniel, gratis y pagas, las abre o las descarga, las califica y se anota entre los primeros 50. Se instala en el teléfono como una app (PWA).

## Para quién
Para cualquier persona que llega desde las redes o el video de lanzamiento: familias, gente que busca herramientas útiles y dueños de negocios de Mendoza.

## Cómo está organizada
La portada es la fachada de un almacén de barrio dibujada: toldo rayado, vidriera con las cajitas de las apps en los estantes, letras doradas pintadas en el vidrio y un cartel de ABIERTO que se hamaca detrás de la puerta. Al entrar es de noche y está a oscuras; cuando la persona entra con su cuenta de Google (la llave de luz de porcelana), las lamparitas titilan y se prende la tienda.

Debajo están las góndolas de madera, con cada app como una cajita y una etiqueta de papel colgando:
- **Apps** (para vos y tu familia): Vital, Tablón, DOMino Galería (gratis), Cinta Digital, Arriba, y próximamente DOMino Planos 3D y DOM Calendario.
- **Herramientas** (útiles para el día a día): DOMino Ganancias, DOMino Ganancias por Servicio, DOMino Vector, DOMino Escáner (fotos, archivos y DNI frente y dorso en un solo PDF, en thedomstudioweb.github.io/escaner), DOMino Ruta, Ensayo de Voces y Bicisendas Mendoza.
- **Centros de gestión** (a medida de tu negocio): DOMino Profesional, DOMino Veterinaria, DOMino Bienestar, DOMino Inmobiliaria, Hub Comercial (demo neutra: usuario «Andrea Gerencia», clave «demo»), DOMino Redes, Simulador de Inversión (para empresas de crédito y financiación) y, próximamente, Claudio. No se descargan: tienen «Ver la demo» (cuando hay) y «Consultar por WhatsApp». Precios y formas de pago de cada uno se definen más adelante.
- **Etiquetas**: GRATIS; GRATIS·PRO (gratis con funciones pagas, como Tablón); 30 DÍAS (paga, con 30 días de prueba sin cargo); A MEDIDA (centros de gestión); PRONTO.
- **Ensayo de Voces, cómo funciona hoy**: solo Android y en teléfonos potentes; separa dentro del teléfono en unos minutos por canción (voz femenina y masculina puede pasar la media hora), en segundo plano; la primera vez baja el motor, conviene Wi-Fi.
- **Ficha de cada app**: precio, aviso de prueba, botón «Abrir e instalar» (web) o «Descargar para Android» (APK), Compartir, capturas, video, descripción, qué incluye y opiniones.
- **Buscar**: busca por nombre o por lo que hace, sin importar tildes.
- **Mi bolsa**: las apps que la persona abrió o bajó desde ese teléfono.
- **Cuenta**: entrar con Google, anotarse entre los primeros 50 (nombre y WhatsApp) y, para Daniel, el Panel.

## Entrar para descargar
Cualquiera puede mirar la tienda y las fichas, pero para abrir, descargar o ver la demo de una app hay que entrar con la cuenta de Google. Así Daniel sabe quién se lleva cada app.

## Visitas
La tienda cuenta las visitas (una por persona cada vez que abre la tienda o una ficha) y las descargas de cada app. Daniel las ve en el Panel, junto con la lista de las últimas descargas: quién, qué app y cuándo.

## Los primeros 50
Quien se anota recibe un número (del 1 al 50) y las apps pagas le quedan 3 meses gratis. El contador de la pizarra del inicio baja solo. Daniel ve la lista en el Panel con el WhatsApp de cada uno para escribirles. La activación de los 3 meses todavía es manual, hasta que esté la etapa de cobros.

## Opiniones
Cada persona califica de 1 a 5 estrellas y puede dejar un comentario corto. Una opinión por persona y por app (si vuelve a calificar, se actualiza). No se cargan opiniones inventadas.

## Panel del dueño («Trastienda»)
Solo entra Daniel con su cuenta solocorel5@gmail.com (la misma de Firebase y GitHub); la cuenta de The DOM entra como un cliente más. Permite:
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

**Dirección de arte usada:** concepto «almacén de barrio de noche», dibujado con trazo a mano (texturas de revoque y madera, letras doradas pintadas en el vidrio, etiquetas de papel); estructura: fachada + góndolas por tema; gesto: se prenden las luces al entrar con la cuenta. Íconos de herramientas en línea dorada sobre negro; los centros de gestión, como fichas de dominó con su símbolo.
