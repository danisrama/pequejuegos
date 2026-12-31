# Encuentra y descubre

Se activa desde los cuatro juegos del menú. El nivel persiste por actividad mientras la página está abierta. La aplicación sigue funcionando con efectos si faltan archivos de voz. El fondo no emite avisos en estas actividades. No se envían datos de juego.

## Contenido y audio

- rounds.js genera opciones y organiza las palabras, con la Ñ en la posición 14 empezando por cero. No normalizar la Ñ a N.
- discovery.csv lista las locuciones y las ilustraciones. Los bancos MP3 son de voz sintética provisional y se incluyen con la aplicación. La duración del inventario es la del segmento, antes de ajustar velocidad. Cada banco es mono. Se mantienen como máximo cinco bancos decodificados en la caché del juego.
- Para cambiar una frase por una toma de Cubase, exportar un MP3 mono sin silencio inicial largo, por ejemplo public/discover/ene-palabra.mp3. Cambiar la entrada p13 de voice-bank.js a ["ene-palabra",0,1.52] con la duración real y actualizar el CSV. Incluir la ruta en OPTIONAL y renovar la caché. Los identificadores l y p corresponden a nombre y pareja, n a número, f a figura, c a color, s a figura y color. El cero tiene su frase en zero.
- scenes.js incluye la manzana para contar y arte propio adicional. Los efectos de contacto y algunos secundarios usan la síntesis local de audio.js. En varias escenas el segundo toque repite el movimiento en sentido inverso. No todas las acciones secundarias tienen animación o grabación específica.
- Revisar en particular la dicción de ñu, el cambio de timbre entre formas y letras y el nivel relativo entre voz y efecto en los altavoces del dispositivo.

## Comprobaciones

Desde la raíz, ejecutar node tests/rounds.cjs y node tests/discovery.cjs. Son pruebas sin dependencias, con DOM y reloj simulados en la segunda. Para probar con WebKit, disponer de Playwright y su navegador, servir public con python3 -m http.server 8765 -d public y ejecutar node tests/browser.cjs desde otra terminal. Genera capturas locales. Usar un perfil limpio.

Antes de publicar, probar en iPad real el primer toque de sonido, una ronda con la PWA en modo avión después de la instalación, la rotación durante el conteo, la multitáctil, el cambio desde caché v27, la suspensión y el retorno al menú. Probar también el modo de movimiento reducido y el silencio. Confirmar que no se oyen audios de rondas anteriores.
