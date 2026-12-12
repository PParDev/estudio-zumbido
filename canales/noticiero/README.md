# AL GRANO · Noticiero animado local

Piloto 001: 80 segundos, vertical 1080 × 1920, 30 fps. Una noticia principal de México y dos breves. Sin voz. Nombre de trabajo: no se ha comprobado su disponibilidad como marca.

## Abrir y renderizar

- Doble clic en PREVIEW.cmd: editor local de Remotion. Selecciona AlGranoPiloto y reproduce la composición.
- Doble clic en BUILD.cmd: comprueba tipos, valida el contenido y genera ambos MP4 en renders.
- VERIFY.cmd: comprueba los MP4 finales y genera qa/verificacion.json.
- BUILD.cmd --smoke: genera 13 imágenes de revisión en qa.
- BUILD.cmd --preview: genera un montaje completo de menor resolución en qa.

No necesitas instalar paquetes globales. Node, npm, Chromium Headless y FFmpeg están en .tools. Las dependencias están fijadas en package-lock.json. Las herramientas y cachés que configura este proyecto se guardan dentro de esta carpeta. Esto es una carpeta portable, no una máquina virtual: Windows o el navegador pueden conservar sus propios registros.

## Entregables

- renders/al-grano-2026-11-30-sin-voz.mp4: música y efectos originales, sin narración.
- renders/al-grano-2026-11-30-mudo.mp4: imagen idéntica, sin pista de audio.
- episodios/piloto/guion-elevenlabs.txt: solo texto narrable.
- episodios/piloto/direccion-voz.md: intención y pautas de sincronización.
- episodios/piloto/subtitulos.srt: subtítulos propuestos, también integrados en imagen.
- episodios/piloto/fuentes.md: URLs, fecha de corte y límites de verificación.
- audio/musica.wav y audio/efectos.wav: pistas separadas para mezclar con ElevenLabs.
- qa/verificacion.json: resultado de las comprobaciones sobre los archivos exportados.

## Editar

src/Noticiero.tsx contiene la composición; src/escenas.tsx, las escenas; src/Mascota.tsx, el personaje; src/movimiento.ts, las curvas de movimiento. La animación depende del fotograma y es reproducible al avanzar o retroceder.

episodios/piloto/noticias.json contiene las noticias y los tiempos de los subtítulos de este piloto. prepare-content.mjs reproduce el contenido editorial ORIGINAL del piloto y sus textos; ejecutarlo sobrescribe esos archivos. Para otra edición, duplica el proyecto o crea una carpeta de episodio y ajusta composición, fuentes, fechas, escenas y tiempos. El generador no investiga ni verifica noticias nuevas automáticamente.

Las pistas se crean con audio.mjs. Para regenerarlas, ejecuta desde PowerShell:
. .\local-env.ps1
& .\.tools\node\node.exe audio.mjs

Después de incorporar la locución, alinea los subtítulos y retoca los cortes. No es una edición con voz terminada.

## Criterio editorial

Fecha de edición: 30/11/2026. Corte: 15:23 UTC−7 / 22:23 UTC. Una noticia de actualidad y dos piezas de contexto; la COP31 está rotulada como balance del 23/11.

El sismo se informa con tono sobrio. No se inventan daños, víctimas ni alertas. El pulso del pin solo destaca una localización. El humor se dirige al trámite de negociación y a la presión comercial; los remates se marcan COMENTARIO. Ninguna escena pretende ser una grabación del suceso.

Hay selección, redacción, verificación y animación originales. Esto no garantiza viralidad, monetización ni una decisión de revisión de YouTube. Revisa la vigencia de los hechos antes de publicar.

## Entorno y licencias

Proyecto mantenido localmente. No se configura ningún remoto Git ni integración de publicación. El editor sirve archivos en localhost; detenerlo con Ctrl+C.

Consulta LICENSES y CREDITOS.md para las herramientas incluidas. Remotion se distribuye bajo su licencia propia, conservada íntegra. Los términos de terceros siguen aplicando.

Para guardar, copia esta carpeta. Para retirarla, cierra el editor y cualquier render y elimina la carpeta noticiero-animado desde el Explorador. Los proyectos vecinos no forman parte de esta carpeta. 