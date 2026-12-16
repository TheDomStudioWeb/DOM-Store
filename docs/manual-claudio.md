# DOM Store — manual interno para Claudio

## Qué es
DOM Store es la tienda de apps de The DOM Studio Web, en https://domstore.web.app. Ahí la gente encuentra las apps que hace Daniel, gratis y pagas, las abre o las descarga, las califica y se anota entre los primeros 50. Se instala en el teléfono como una app (PWA).

## Para quién
Para cualquier persona que llega desde las redes o el video de lanzamiento: familias, gente que busca herramientas útiles y dueños de negocios de Mendoza.

## Cómo está organizada
La tienda tiene estética de almacén de barrio: toldo rayado dorado y negro, cartel «Almacén de apps» y un letrero «ABIERTO» colgando.
- **Góndolas** (inicio): las apps están en estantes por tema, con una etiqueta colgante de precio.
  - *Para tu casa*: Vital, Tablón, Arriba.
  - *Herramientas*: DOMino Galería, Cinta Digital, DOMino Vector.
  - *Llegan pronto*: DOMino Bienestar, Profesional, Veterinaria e Inmobiliaria (se ven pero todavía no se bajan).
- **Etiquetas**: GRATIS; GRATIS·PRO (gratis con funciones pagas, como Tablón); 30 DÍAS (paga, con 30 días de prueba sin cargo); PRONTO.
- **Ficha de cada app**: precio, aviso de prueba, botón «Abrir e instalar» (web) o «Descargar para Android» (APK), Compartir, capturas, video, descripción, qué incluye y opiniones.
- **Buscar**: busca por nombre o por lo que hace, sin importar tildes.
- **Mi bolsa**: las apps que la persona abrió o bajó desde ese teléfono.
- **Cuenta**: entrar con Google, anotarse entre los primeros 50 (nombre y WhatsApp) y, para Daniel, el Panel.

## Los primeros 50
Quien se anota recibe un número (del 1 al 50) y las apps pagas le quedan 3 meses gratis. El contador de la pizarra del inicio baja solo. Daniel ve la lista en el Panel con el WhatsApp de cada uno para escribirles. La activación de los 3 meses todavía es manual, hasta que esté la etapa de cobros.

## Opiniones
Cada persona califica de 1 a 5 estrellas y puede dejar un comentario corto. Una opinión por persona y por app (si vuelve a calificar, se actualiza). No se cargan opiniones inventadas.

## Panel del dueño («Trastienda»)
Solo entra Daniel (cuentas thedomstudioweb@gmail.com y solocorel5@gmail.com). Permite:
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

**Dirección de arte usada:** concepto «almacén de barrio» (toldo, cartel, góndolas de madera y etiquetas colgantes) en noir y dorado; estructura de góndolas por tema; gesto: el toldo que se despliega al abrir y el letrero ABIERTO que se hamaca.
