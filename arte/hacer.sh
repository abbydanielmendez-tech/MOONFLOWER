#!/bin/sh
# hacer.sh <cola 1|2|3>: calcula todas las piezas, repartidas en tres colas. PY = python con bpy instalado.
PY=${PY:-python}
f() { "$PY" "$@" 2>&1 | grep -E "FALLA|Error| en [0-9]+s"; }
case "$1" in
1) f taller.py l-M l-O l-O-luna l-N l-F l-L l-O-flor l-W l-E l-R; f mundo.py sakura-a prado colinas montes; f taller.py mesa lampara canasta; f personajes.py; f coleccion.py v-pinguino v-gatito-crema v-gatito-arena v-lirios ;;
2) f moonlight.py; f mundo.py tela agua luna sakura-b nube-1 nube-2 sol destello petalo hoja mata margarita flor-malva girasol cala lirio lirio-blanco tulipan orilla nenufar; f taller.py frasco a-medias cuaderno ovillo; f coleccion.py c-lirios c-flores c-denario-1 c-denario-2 c-rosario c-maria-jose v-perrito-chocolate v-perrito-carbon v-paloma v-flores ;;
3) f mundo.py pino arbol hongo-rojo hongo-lila tocon piedras arbusto helecho; f taller.py taller; f coleccion.py carreta portal b-reno b-santa b-nieve b-gato-rojo b-arbolito b-gato-verde b-osito b-bolita v-denario-1 v-denario-2 v-rosario v-maria-jose ;;
esac
