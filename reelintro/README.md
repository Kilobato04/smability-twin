# Reel intro · «De la física y la química… a tu mano»

Apertura de 78 s para el keynote, en una sola toma:
sintonía de TV → logo → limbo azul profundo: la onda «enciende» el combo CHAAK + SMAA en su trípode → SMAA despierta →
la carcasa se vuelve translúcida y las piezas se arman una por una mientras la cámara gira → láser (física) → espiral de gas a
los barriles (química) → tarjeta → vista explotada y «clic» de cierre → cifras del producto → API → la toma se abre con lluvia
y lecturas → los datos suben a AIreGPT → cierre.

- Página: `/reelintro/` (three.js r128; usa `../models/smaa.glb`, `../models/chaak.glb`, `../models/montaje.glb` y `../images/logo_smability.png`).
- Por defecto (desde v21): versión Mapbox — al abrirse la toma (53–62 s) aparece Mapbox con el combo en la azotea de la oficina
  (casa de 2 pisos, 6 m; 19.414878, −99.167249). Altura y rumbo en `CONFIG.site` (`roofH`, `bearing`). Si Mapbox no carga, sigue en limbo.
- Versión limbo (sin mapa ni edificios): `/reelintro/?map=0`.
- Parámetros: `?lang=es|en` · `?format=h|v` (16:9 o 9:16) · `?t=20` · `?autoplay=1` · `?render=1` (sin controles, para exportar).
- Teclas: espacio (pausa), L (idioma), M (música), T (pista), V (voz), F (pantalla completa), ← → (±2 s). Los controles se esconden solos mientras corre el reel.
- Subtítulos: botón ES/EN en la página; para video, `subtitulos_es.srt` y `subtitulos_en.srt`.
- Datos simulados, sin ciudad ni hora en el texto.
- Música: dos pistas editadas a 78 s sobre el ritmo y con el mismo volumen (−16 LUFS); botón NEON/SYNTH (o tecla T) para cambiar (por defecto SYNTH),
  `?track=neon|synth` para elegirla desde el enlace, botón ♪ (o M) para silenciar, `?mute=1` para apagarla.
  - `audio/neon-drive.mp3` — «Neon Drive», Artur Aravidi (Pixabay). 100 BPM: intro suave, entra el ritmo con la onda (≈8 s),
    pausa ambiental dentro de SMAA (≈26–47 s), vuelve al cerrar la vista explosionada (≈48.6 s), final natural con el logo.
  - `audio/synthwave.mp3` — «Synthwave», AtlasAudio (Pixabay). 95 BPM: arranca filtrada, como sintonía, y se abre a los 8 s;
    pausa ambiental (≈29–48 s), vuelve en ≈48.6 s y cierra con un golpe final cuando aparece el logo (≈73.9 s).
- Voz en off (ElevenLabs · «Roberto», español): `audio/neon-drive_voz.mp3` y `audio/synthwave_voz.mp3` traen la voz ya mezclada,
  con la música 10 dB abajo mientras habla. Botón VOZ (tecla V) para quitarla o ponerla; `?voz=0` arranca sin voz.
  La voz entra con cada subtítulo en español y la frase final («De la física y la química… a tu mano») en 74.6 s.
- Exportar a MP4 (con música): `python3 tools/reelintro_render.py http://localhost:8000/reelintro/index.html h es 30 salida.mp4 reelintro/audio/neon-drive_voz.mp3`

## Versiones
- v1 (26 nov): primera versión completa, sin música.
- v2 (26 nov): frases de entrada nuevas; textos sin ciudad ni hora; CHAAK y lluvia con rebote; controles que se esconden; versión Mapbox.
- v3–v4 (26 nov): Mapbox en azotea; transición sólido → translúcido suave y escalonada; lluvia sin «basurita».
- v5 (27 nov): sin ciudad al inicio (limbo azul profundo y combo en trípode); interior a ~40 cm con foco y etiquetas por pieza;
  espiral de gas hacia los barriles; la ciudad aparece al final (revelación lenta de 8 s) con la lluvia; Mapbox en la azotea de la
  oficina; duración 64 s.
- v6 (27 nov): logo con la onda cortada al borde del cuadro, SMABILITY al pie y ©; por defecto en limbo (sin ciudad simulada);
  Mapbox solo con `?map=1`; armado pieza por pieza con lista de componentes y giro de cámara; vista explotada; cifras
  «12 variables · 2 equipos · 1 min» y lecturas PM2.5 38 µg/m³ · ozono 21 ppb · lluvia 4.2 mm/h; duración 75 s.
- v7 (27 nov): panel solar y su batería en la lista de componentes (se resaltan antes del interior); CHAAK con su cabezal de estado
  sólido y 3 variables críticas (viento, lluvia, radiación solar); lluvia desde el acercamiento al combo, más tenue dentro de SMAA,
  y se retira por completo al alejarse hacia el cierre.
- v8 (27 nov): logo igual al oficial (cuadro con la onda y «smability» en Arial Bold a la derecha, con ©); la lluvia se retira
  entre 50 y 53 s y las tomas siguientes (API, ciudad, AIreGPT, cierre) van sin lluvia.
- v9 (27 nov): nueva conversación de AIreGPT con el estilo de airegpt.ai (Telegram): pregunta del usuario, tarjeta «Aire ahora · casa»
  (IAS regular 62, PM2.5 38 µg/m³, ozono 21 ppb, clima), notificación «Regresa la lluvia · trabajo» y alerta de lluvia; el teléfono
  dura ~11 s; duración 78 s.
- v10 (27 nov): música de fondo («Neon Drive», editada al ritmo del reel), botón ♪ y exportación con audio.
- v11 (27 nov): dos pistas (Neon Drive y Synthwave) con botón para cambiar entre ellas.
- v12 (27 nov): la música es el reloj del reel (si la pantalla se traba, el audio sigue y la imagen lo alcanza); con `?map=1` el mapa
  precarga todo el tramo final y no se mueve ni se redibuja antes de 52.5 s; la cámara final con mapa mira siempre un poco hacia
  abajo (Mapbox no pasa de ~85°), así el combo queda anclado a la azotea.
- v13 (27 nov): voz en off en español (13 frases) mezclada con cada pista; botón VOZ.
- v13b (27 nov): nueva toma de «…y Smaa despierta…».
- v14 (27 nov): el cierre se queda en pantalla al terminar (sin fundido a negro) con un QR al bot de AIreGPT en Telegram (t.me/airegptcdmx_bot).
- v15 (28 nov): ruido en SMAA (momento «acústica» en el interior con el micrófono y medidor dB(A), 4.ª cifra «63 dB(A) ruido» y chip en
  AIreGPT); cierre con toma de producto: el combo completo sin trípode girando despacio junto a AIreGPT y luego junto al QR, con datos
  que viajan de SMAA al teléfono; responsivo: en el celular elige solo el formato vertical y cambia al girar, controles más grandes
  en dos renglones y audio que arranca con el primer toque (iOS/Android). Versión visible en la barra: «v15».
  
- v16 (29 nov): con AIreGPT, la onda blanca del inicio sale de SMAA y conecta el combo con el chat; un pulso de luz viaja por la onda
  antes de cada mensaje y llega con un anillo al teléfono. Al cerrar (72.4–74.2 s) el combo y el teléfono se desvanecen, la onda se
  suelta y se vuelve la «S» del logo; aparece el cuadro y «smability©». El cierre con el QR vuelve a quedar limpio y centrado, sin estación.
- v17 (29 nov): la onda del cierre usa las mismas partículas de la onda del inicio (≈11 s) y sale de la carcasa de SMAA (no del panel);
  con `?map=1` la ciudad de noche se queda de fondo (desenfocada) detrás del combo y el chat; lluvia más natural: sin «columna» de gotas
  sobre CHAAK y el panel, gotas con brillo, velocidad y viento variables, salpicaduras pequeñas y cortas, y gotas que escurren del borde
  del cabezal de CHAAK y del filo del panel.
- v18 (29 nov): voz 14 («…y un micrófono escucha la ciudad.», 40.0 s) mezclada en las dos pistas; con `?map=1` la ciudad se queda quieta
  con el mismo encuadre de Reforma con que termina la revelación; onda del cierre más suave y discreta; foco de las piezas de SMAA
  sin saltos (las demás piezas se atenúan de forma continua) y sin parpadeo (orden de dibujo fijo); el combo se mantiene sólido
  hasta el cierre.
- v19 (29 nov): «…y SMAA despierta… …para respirar el aire.» cambia a «…y SMAA, a su lado, respira el aire… …minuto a minuto.»
  (voz y subtítulos); sin anillos de «encendido» en CHAAK y SMAA (siempre están en línea): CHAAK late suave y SMAA «inhala».
- v20 (29 nov): música por defecto Synthwave (`?track=neon` para Neon Drive); el cierre vuelve a la sintonía de TV de los 90:
  la onda del combo se apaga, entra la estática y la senoide se fija y forma la «S» del logo (72.6–74.5 s); con `?map=1` la ciudad
  del cierre hace un paneo lento a la izquierda (~6°).
- v21 (30 nov): la versión Mapbox es la de por defecto; `?map=0` para el limbo.
- v22 (30 nov): al terminar avisa a la página que lo contiene (la presentación pasa sola a la portada).
- v23 (2 dic): modo de espera con ?espera=1 (barras de color en bucle con reloj, tono de 1 kHz y estática generados con Web Audio; espacio → cuenta «AL AIRE EN 00:10» → 2.6 s de cambio de canal con CH 03 y destellos → arranca el reel). La presentación lo abre así.
- v24 (2 dic): la estática y la onda de entrada llenan toda la pantalla (también las franjas fuera del 16:9); tono de prueba más suave (espera 0.006, cuenta 0.025).
- v25 (2 dic): cambio de canal de 10 s con destellos de la presentación (modelos, SMAA, CHAAK, SMAWA, AIreGPT, combo, red universitaria) y «SINTONIZANDO…»; la estática de las franjas laterales usa el mismo grano, barra y líneas que el centro.
- v26 (2 dic): la estática y la onda del cierre también llenan toda la pantalla; las franjas se dibujan a la misma resolución que el cuadro (mismo grano y suavizado, sin «cuadro» visible); la tarjeta final usa el mismo fondo en las franjas.

## v27 · cambio de canal con láminas completas
- Los 10 s después de la cuenta ya no muestran elementos sueltos: son 6 «canales» (CH 11, 08, 06, 05, 04, 02), cada uno con una lámina completa del deck (portada, por qué, soluciones, combo, modelos, logos) vista con mala señal: rueda hacia arriba, se corre de lado, colores separados y estática encima. El ruido baja en cada salto.
- Cada salto: «clac» del selector + 0.35 s de nieve. Al final CH 03 en nieve y entra el reel con su estática y la onda.
- Imágenes en ../cerremoselciclo/img/canal/.
