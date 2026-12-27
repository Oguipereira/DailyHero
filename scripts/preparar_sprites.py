"""
Prepara os sprites dos jogos a partir dos PNGs originais (fundo transparente).

Uso:  python scripts/preparar_sprites.py <pasta_dos_pngs>
Precisa do Python 3 com Pillow (pip install pillow).

O que faz com cada <nome>.png da pasta:
1. recorta o espaço vazio e centraliza num quadrado com uma margem pequena;
2. redimensiona para 384x384 (nítido até nas peças grandes do quebra-cabeça);
3. reduz para no máximo 96 cores (o arquivo fica bem mais leve e o desenho não muda);
4. salva em assets/sprites/<nome>.png.
Para os objetos que aparecem no jogo "Ache as diferenças", também gera <nome>-cor.png,
o mesmo desenho com outra cor (a diferença "sutil").

Depois de rodar: registre o nome em src/jogos/sprites.ts, src/jogos/imagens.ts e src/jogos/dados.ts,
rode `npm test` e confira na Vitrine (/vitrine).
"""
import colorsys
import os
import sys

from PIL import Image

TAM = 384
MARGEM = 0.06
CORES = 96
SAIDA = os.path.join(os.path.dirname(__file__), '..', 'assets', 'sprites')

# Quanto girar a cor (0 a 1 = volta inteira) de cada objeto do jogo das diferenças.
# "cinza" tira a cor em vez de girar.
VARIANTES = {
    'bola': 0.5,
    'flor': 0.6,
    'gato': 'cinza',
    'carrinho': 0.6,
    'maca': 0.27,
    'sol': -0.1,
    'livro': 0.4,
    'peixe': 0.5,
    'sapato': 0.4,
    'copo': 0.3,
    'arvore': -0.2,
    'mochila': 0.25,
}


def padronizar(img: Image.Image) -> Image.Image:
    img = img.convert('RGBA')
    caixa = img.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox()
    if caixa:
        img = img.crop(caixa)
    lado = int(max(img.size) / (1 - 2 * MARGEM))
    quadro = Image.new('RGBA', (lado, lado), (0, 0, 0, 0))
    quadro.paste(img, ((lado - img.width) // 2, (lado - img.height) // 2), img)
    metodo = Image.NEAREST if max(img.size) <= 64 else Image.LANCZOS
    return quadro.resize((TAM, TAM), metodo)


def cor_principal(img: Image.Image) -> float:
    """Matiz (0 a 1) que mais aparece entre os pixels coloridos."""
    caixas = [0.0] * 36
    for r, g, b, a in getattr(img, 'get_flattened_data', img.getdata)():
        if a < 128:
            continue
        h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
        if s >= 0.25 and v > 0.2:
            caixas[int(h * 36) % 36] += s
    return (caixas.index(max(caixas)) + 0.5) / 36


def mudar_cor(img: Image.Image, giro) -> Image.Image:
    """Muda só a cor principal do objeto (ex.: as folhas da árvore, não o tronco)."""
    px = img.load()
    out = img.copy()
    po = out.load()
    alvo = cor_principal(img)
    for y in range(img.height):
        for x in range(img.width):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
            if s < 0.25:  # contorno, branco e cinza ficam como estão
                continue
            distancia = min(abs(h - alvo), 1 - abs(h - alvo))
            if distancia > 0.09:  # só a cor principal muda
                continue
            if giro == 'cinza':
                s *= 0.12
            else:
                h = (h + giro) % 1
            r2, g2, b2 = colorsys.hsv_to_rgb(h, s, v)
            po[x, y] = (round(r2 * 255), round(g2 * 255), round(b2 * 255), a)
    return out


def salvar(img: Image.Image, caminho: str):
    alfa = img.getchannel('A')
    q = img.quantize(colors=CORES, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
    q = q.convert('RGBA')
    q.putalpha(alfa.point(lambda a: 0 if a < 16 else 255 if a > 239 else a))
    q.save(caminho, optimize=True)


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(1)
    pasta = sys.argv[1]
    os.makedirs(SAIDA, exist_ok=True)
    nomes = sorted(f[:-4] for f in os.listdir(pasta) if f.lower().endswith('.png'))
    for nome in nomes:
        img = padronizar(Image.open(os.path.join(pasta, nome + '.png')))
        salvar(img, os.path.join(SAIDA, f'{nome}.png'))
        if nome in VARIANTES:
            salvar(mudar_cor(img, VARIANTES[nome]), os.path.join(SAIDA, f'{nome}-cor.png'))
        print('ok', nome)


if __name__ == '__main__':
    main()
