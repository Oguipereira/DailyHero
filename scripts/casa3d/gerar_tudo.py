"""
Gera de novo todas as imagens 3D do app a partir dos modelos em www/ (three.js):
  - casa isométrica: fundo, camadas dos móveis, grade e projeção -> src/casa/casaIso.ts e assets/casa/iso/
  - herói 3D: folha de quadros (4 direções, andar, comemorar)    -> assets/casa/iso/heroi_folha.webp
  - animações: oi (início da criança), festa (fim da lição) e estrelas dos dias seguidos -> assets/3d/

Precisa de: Python 3 com Pillow e Playwright (chromium), Node (npm install aqui nesta pasta).
Uso: cd scripts/casa3d && npm install && python gerar_tudo.py
Depois: npm test e npx tsc --noEmit na raiz do app.
"""
import os, shutil, subprocess, sys, time
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
APP = os.path.abspath(os.path.join(AQUI, '..', '..'))
os.chdir(AQUI)
srv = subprocess.Popen([sys.executable, 'srv3d.py', AQUI])
time.sleep(1.5)
try:
    for cmd in (['gerar_casa.py', 'saida_casa'], ['gerar_heroi.py', 'saida_casa'], ['gerar_ts.py', APP], ['gerar_anim.py', 'saida_anim', 'oi,festa,estrelas']):
        print('>>', ' '.join(cmd)); subprocess.run([sys.executable, *cmd], check=True)
    dest = os.path.join(APP, 'assets', '3d'); os.makedirs(dest, exist_ok=True)
    for n in ('oi', 'festa'):
        shutil.copy(f'saida_anim/{n}.webp', dest)
        Image.open(f'saida_anim/{n}_parado.png').save(f'{dest}/{n}_parado.webp', quality=88, method=6)
    for n in ('estrela_feita', 'estrela_vazia', 'estrela_grande'):
        Image.open(f'saida_anim/{n}.png').save(f'{dest}/{n}.webp', quality=90, method=6)
    print('Pronto. Se o tamanho das animações mudou, atualize `tam` em src/components/Anim3D.tsx.')
finally:
    srv.terminate()
