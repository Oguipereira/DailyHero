# Folha de quadros do herói 3D para a casa isométrica: 4 linhas (dir, baixo, esq, cima) x 15 quadros.
import asyncio, base64, io, json, sys
from PIL import Image
from playwright.async_api import async_playwright
SAIDA = sys.argv[1]
DIRS = ['dir', 'baixo', 'esq', 'cima']
def img(d): return Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGBA')
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 240, 'height': 240})
        await pg.goto('http://127.0.0.1:8091/www/render_heroi.html'); await pg.wait_for_function('window.pronto', timeout=60000)
        n = await pg.evaluate('window.quadros'); anc = await pg.evaluate('window.ancora()')
        q = [[img(await pg.evaluate(f'window.render("{d}", {i})')) for i in range(n)] for d in DIRS]
        await b.close()
    bb = None
    for linha in q:
        for im in linha:
            x = im.getbbox()
            bb = x if bb is None else (min(bb[0], x[0]), min(bb[1], x[1]), max(bb[2], x[2]), max(bb[3], x[3]))
    bb = (bb[0] - 2, bb[1] - 2, bb[2] + 2, bb[3] + 2)
    w, h = bb[2] - bb[0], bb[3] - bb[1]
    folha = Image.new('RGBA', (w * n, h * 4), (0, 0, 0, 0))
    for li, linha in enumerate(q):
        for i, im in enumerate(linha): folha.alpha_composite(im.crop(bb), (i * w, li * h))
    folha.save(f'{SAIDA}/heroi_folha.png')
    folha.save(f'{SAIDA}/heroi_folha.webp', quality=92, method=6)
    meta = {'quadro': [w, h], 'colunas': n, 'linhas': DIRS, 'ancora': [anc[0] - bb[0], anc[1] - bb[1]], 'ppu': 80,
            'parado': 0, 'andar': [1, 9], 'comemorar': [9, 15]}
    json.dump(meta, open(f'{SAIDA}/heroi.json', 'w'), indent=1)
    print(meta)
asyncio.run(main())
