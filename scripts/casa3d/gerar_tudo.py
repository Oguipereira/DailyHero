"""
Gera de novo todas as imagens 3D do app a partir dos modelos em www/ (three.js):
  - casa isométrica: fundo, camadas dos móveis, grade e projeção -> src/casa/casaIso.ts e assets/casa/iso/
O herói não é mais 3D: ele é desenhado em vetor no app (src/heroi/HeroiVetor.tsx).

Precisa de: Python 3 com Pillow e Playwright (chromium), Node (npm install aqui nesta pasta).
Uso: cd scripts/casa3d && npm install && python gerar_tudo.py
Depois: npm test e npx tsc --noEmit na raiz do app.
"""
import os, subprocess, sys, time

AQUI = os.path.dirname(os.path.abspath(__file__))
APP = os.path.abspath(os.path.join(AQUI, '..', '..'))
os.chdir(AQUI)
srv = subprocess.Popen([sys.executable, 'srv3d.py', AQUI])
time.sleep(1.5)
try:
    for cmd in (['gerar_casa.py', 'saida_casa'], ['gerar_ts.py', APP]):
        print('>>', ' '.join(cmd)); subprocess.run([sys.executable, *cmd], check=True)
    print('Pronto. Agora rode npm test e npx tsc --noEmit na raiz do app.')
finally:
    srv.terminate()
