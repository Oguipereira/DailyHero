# Gera as imagens da casa isométrica e o casa.json (projeção, grade, camadas recortadas, áreas de toque).
import asyncio, base64, io, json, os, sys
from PIL import Image
from playwright.async_api import async_playwright
SAIDA = sys.argv[1]
os.makedirs(SAIDA, exist_ok=True)
def img(d): return Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGBA')
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 860})
        erros=[]; pg.on('pageerror', lambda e: erros.append(str(e)))
        await pg.goto('http://127.0.0.1:8091/www/render_casa.html'); await pg.wait_for_function('window.pronto', timeout=120000)
        info = await pg.evaluate('window.info()')
        fundo = img(await pg.evaluate('window.renderFundo()'))
        camadas = [img(await pg.evaluate(f'window.renderCamada({i})')) for i in range(len(info['camadas']))]
        objetos = {o['id']: img(await pg.evaluate(f'window.renderObjeto("{o["id"]}")')) for o in info['objetos']}
        await b.close()
    if erros: print(erros); sys.exit(1)
    # recorte geral: tudo que aparece
    caixa = fundo.getbbox()
    for c in camadas: 
        bb = c.getbbox()
        if bb: caixa = (min(caixa[0], bb[0]), min(caixa[1], bb[1]), max(caixa[2], bb[2]), max(caixa[3], bb[3]))
    m = 6
    cx0, cy0, cx1, cy1 = max(0, caixa[0]-m), max(0, caixa[1]-m), min(info['L'], caixa[2]+m), min(info['A'], caixa[3]+m)
    fundo.crop((cx0, cy0, cx1, cy1)).save(f'{SAIDA}/casa_fundo.webp', quality=92, method=6)
    fundo.crop((cx0, cy0, cx1, cy1)).save(f'{SAIDA}/casa_fundo.png')
    info['tamanho'] = [cx1 - cx0, cy1 - cy0]
    o = info['projecao']['origem']; info['projecao']['origem'] = [o[0] - cx0, o[1] - cy0]
    lista = []
    for c, im in zip(info['camadas'], camadas):
        bb = im.getbbox()
        im.crop(bb).save(f'{SAIDA}/camada_{c["id"]}.webp', quality=92, method=6)
        lista.append({**c, 'img': [bb[0] - cx0, bb[1] - cy0, bb[2] - bb[0], bb[3] - bb[1]]})
    info['camadas'] = lista
    PASSO = 6
    for ob in info['objetos']:
        im = objetos[ob['id']]
        bb = im.getbbox()
        ob['toque'] = [bb[0] - cx0, bb[1] - cy0, bb[2] - bb[0], bb[3] - bb[1]]
        # máscara de toque (1 célula = 6 px), engordada 1 célula para o dedo
        a = im.crop(bb).split()[3]
        cw, ch = (a.width + PASSO - 1) // PASSO, (a.height + PASSO - 1) // PASSO
        px = a.load()
        cel = [[any(px[min(a.width-1, cx*PASSO+dx), min(a.height-1, cy*PASSO+dy)] > 40 for dx in range(0, PASSO, 2) for dy in range(0, PASSO, 2)) for cx in range(cw)] for cy in range(ch)]
        gorda = [[any(cel[yy][xx] for yy in range(max(0, cy-1), min(ch, cy+2)) for xx in range(max(0, cx-1), min(cw, cx+2))) for cx in range(cw)] for cy in range(ch)]
        ob['mascara'] = [''.join('1' if v else '0' for v in l) for l in gorda]
    info['passoMascara'] = PASSO
    # ordem de desenho das camadas: A antes de B quando A fica atrás de B num eixo e não na frente no outro
    cam = info['camadas']
    sobre = {o['id']: o['sobre'] for o in info['objetos']}
    def atras(a, b):
        if sobre.get(b['id']) == a['id']: return True
        if sobre.get(a['id']) == b['id']: return False
        A, B = a['caixa'], b['caixa']
        ab = A[2] <= B[0] or A[3] <= B[1]
        ba = B[2] <= A[0] or B[3] <= A[1]
        return ab and not ba
    restantes = list(range(len(cam))); ordem = []
    while restantes:
        livres = [i for i in restantes if not any(atras(cam[j], cam[i]) for j in restantes if j != i)]
        if not livres: livres = [min(restantes, key=lambda i: sum(cam[i]['caixa']))]
        livres.sort(key=lambda i: sum(cam[i]['caixa']))
        ordem.append(livres[0]); restantes.remove(livres[0])
    for pos, i in enumerate(ordem): cam[i]['ordem'] = pos
    del info['L'], info['A']
    json.dump(info, open(f'{SAIDA}/casa.json', 'w'), ensure_ascii=False, indent=1)
    print('tamanho', info['tamanho'], 'camadas', len(lista), 'no fundo', info['noFundo'])
    tot = sum(os.path.getsize(f'{SAIDA}/{f}') for f in os.listdir(SAIDA) if f.endswith('.webp'))
    print('webp total KB', tot // 1024, 'fundo KB', os.path.getsize(f'{SAIDA}/casa_fundo.webp') // 1024)
asyncio.run(main())
