# hoja.py: junta pruebas en una sola imagen para revisarlas de un vistazo.  python hoja.py salida.jpg ancho nombre[:tercio] ...
import sys
from PIL import Image
out, W = sys.argv[1], int(sys.argv[2])
x = y = alto = 0
filas = []
for a in sys.argv[3:]:
    n, _, k = a.partition(':')
    im = Image.open(f'salida/{n}.prueba.jpg')
    if k:
        w = im.width // 3
        im = im.crop((w * int(k), 0, w * int(k) + w, im.height))
    if im.width > W:
        im = im.resize((W, im.height * W // im.width))
    if x + im.width > W:
        x, y, alto = 0, y + alto, 0
    filas.append((im, x, y))
    x += im.width
    alto = max(alto, im.height)
s = Image.new('RGB', (W, y + alto), 'white')
for im, a, b in filas:
    s.paste(im, (a, b))
s.save(out, quality=86)
print(s.size)
