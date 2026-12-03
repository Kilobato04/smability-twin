# Cerremos el ciclo · presentación 3 dic 2026

Página: `/cerremoselciclo/` (mismo sitio de Netlify que el gemelo y los reels).

- Abre con `/reelintro/` y cierra con `/reel/` (embebidos; clic en ▶ dentro del reel para reproducir; las flechas siguen funcionando).
- Modo **30 / 45 min** en la barra (o `?modo=30`): en 30 min se saltan «Por qué», «Gemelo digital en vivo» y «Socios estratégicos».
- Teclas: ← → (o espacio) navegar · M índice · F pantalla completa · **R respaldo** de las ventanas en vivo · Inicio/Fin.
- Reloj de la sesión en la barra: arranca con la primera tecla o clic; clic sobre el reloj para reiniciar.
- Ventanas en vivo: gemelo digital, `map.airegpt.ai` y plataforma SMAWA. Cada una tiene botón «Abrir ↗».
  Respaldo opcional: si se suben capturas como `img/fb_mapa.jpg`, `img/fb_smawa.jpg` y `img/fb_gemelo.jpg`, la tecla R las muestra.
- AIreGPT: conversación de demostración + QR y botón al bot (t.me/airegptcdmx_bot).
- Mapas (Mapbox Standard, noche): campus IBERO en 3D con 3 SMAA, 1 CHAAK y 5 SMAWA (3 norte, 2 sur; ubicaciones aproximadas)
  y Ciudad de Guatemala con 15 nodos EPIC (ubicación preliminar, más hacia el norte), 5 en operación y la U. Rafael Landívar.
  Si Mapbox no carga, se muestra un esquema con los mismos nodos. Las coordenadas están en `NODES` dentro de `index.html`.
- Logos en blanco en `img/` (EPIC, IBERO, Landívar vienen de capturas; se pueden cambiar por los oficiales con el mismo nombre).

## Cambios 30 nov (cierre del día)
- Letra mínima más grande para pantalla compartida (webinar).
- Al terminar el reel intro (v22), la presentación pasa sola a la portada después de 3.5 s.
- ¿Preguntas?: QR del bot y de los WhatsApp de Horacio y Octavio.
- Indicador del ciclo junto al logo (aire → clima → agua → tierra); se cierra en SMAAgro.
- Mapas de Ibero y Guatemala: abren solos un nodo destacado y giran despacio; se detienen al tocar el mapa.
- Lámina de modelos: mapa en vivo embebido desde https://rainappcdmx.netlify.app/ (se dibuja a 820 px mínimo para que cargue en modo escritorio); tecla R = captura del 30/11.
- Video del teléfono (lámina de modelos): se reproduce una vez al entrar; botón para pausar/continuar/repetir y barra para recorrerlo.

## Lámina «Combo SMAA + CHAAK en 3D» (después de SMAWA, en 30 y 45 min)
- `combo3d.js`: carga three.js r128 y los modelos de `../models/` (smaa, chaak, montaje) una lámina antes.
- Materiales tomados de las fotos del equipo real: carcasas gris mate con textura, cabezal blanco brillante, mástil y trípode galvanizados, soporte inoxidable, panel negro.
- Sin logos ni nombres en las carcasas (en el equipo real son muy discretos).
- Arrastrar gira, rueda acerca, doble clic o «Vista inicial» regresa; gira solo hasta que lo tocas.
- 7 callouts que siguen al equipo y se ocultan cuando la pieza queda detrás; clic en uno acerca la cámara.
- Si WebGL falla, se muestra `img/combo_render.jpg`.
- Lámina 1: el reel intro abre en modo de espera (barras de color). Clic = activa el sonido (tono bajo); espacio = cuenta de 10 s, cambio de canal y arranca el reel.

## v29 · Datos en vivo de SMAA en la lámina 09 (combo)
- El callout de SMAA ahora es la tarjeta principal: EN VIVO · SMAA_017 · San Miguel Chapultepec, PM2.5 grande con su categoría del índice AIRE Y SALUD (indicativo), PM10, temperatura, humedad y ruido.
- La batería en vivo va en la fila de datos de la tarjeta de SMAA, con ícono (verde; rojo bajo 20 %). El callout de Batería queda fijo en 72 Wh.
- Estados: verde «EN VIVO» (dato de menos de 10 min), ámbar «ÚLTIMO DATO HACE X», gris «REGISTRO RECIENTE» si la API no responde (usa el último dato guardado en el navegador).
- Refresca cada 60 s mientras la lámina está activa. Llama a /api/smaa/latest, que Netlify reenvía a AWS (regla en netlify.toml).

## v31 · CHAAK en vivo + nuevo cambio de canal
- Lámina 09: el callout del cabezal de CHAAK ahora es una tarjeta en vivo (mediana, azul): WS_900 · San Miguel Chapultepec.
  Sin lluvia, el dato grande es la temperatura; si llueve, cambia a lluvia en mm/h («Lloviendo», «Granizo»…) con acumulado.
  Fila: viento (km/h, se asume que la API da m/s) con flecha y rumbo o «en calma», humedad, presión, radiación solar y batería.
  Mismos tres estados que SMAA. Llama a /api/chaak/latest (regla en netlify.toml).
- img/canal/c1–c6.jpg: capturas de láminas completas para la escena de cambio de canal del reelintro.
