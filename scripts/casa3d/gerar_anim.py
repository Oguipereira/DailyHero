# Renderiza as animações 3D e salva WebP animado (com fundo transparente) + PNG parado para "reduzir movimento".
import asyncio, base64, io, json, os, sys
from PIL import Image
from playwright.async_api import async_playwright
SAIDA = sys.argv[1]; CENAS = sys.argv[2].split(',')
TAM = {'oi': (400, 440), 'festa': (400, 460), 'boas': (520, 400), 'estrelas': (160, 160)}
PARADO = {'oi': 6, 'festa': 14, 'boas': 0}
os.makedirs(SAIDA, exist_ok=True)
def img(d): return Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGBA')
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        for c in CENAS:
            l, a = TAM[c]
            pg = await b.new_page(viewport={'width': l, 'height': a})
            erros=[]; pg.on('pageerror', lambda e: erros.append(str(e)))
            await pg.goto(f'http://127.0.0.1:8091/www/render_anim.html?cena={c}&l={l}&a={a}'); await pg.wait_for_function('window.pronto', timeout=120000)
            n = await pg.evaluate('window.quadros')
            q = [img(await pg.evaluate(f'window.render({i})')) for i in range(n)]
            if erros: print(c, erros); continue
            if c == 'estrelas':
                for nome, im in zip(['estrela_feita', 'estrela_vazia', 'estrela_grande'], q):
                    im.crop(im.getbbox()).save(f'{SAIDA}/{nome}.png')
                print(c, 'ok'); continue
            bb = None
            for im in q:
                x = im.getbbox(); bb = x if bb is None else (min(bb[0], x[0]), min(bb[1], x[1]), max(bb[2], x[2]), max(bb[3], x[3]))
            bb = (max(0, bb[0]-4), max(0, bb[1]-4), min(l, bb[2]+4), min(a, bb[3]+4))
            q = [im.crop(bb) for im in q]
            q[0].save(f'{SAIDA}/{c}.webp', save_all=True, append_images=q[1:], duration=round(1000/24), loop=0, quality=78, method=6, lossless=False)
            q[PARADO[c]].save(f'{SAIDA}/{c}_parado.png')
            folha = Image.new('RGBA', (q[0].width * 6, q[0].height), (30, 27, 75, 255))
            for j in range(6): folha.alpha_composite(q[j * len(q) // 6 // 1], (j * q[0].width, 0))
            folha.convert('RGB').save(f'{SAIDA}/{c}_previa.png')
            print(c, n, 'quadros', q[0].size, 'webp KB', os.path.getsize(f'{SAIDA}/{c}.webp') // 1024)
            await pg.close()
        await b.close()
asyncio.run(main())
