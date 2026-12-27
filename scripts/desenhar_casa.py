# Casa vista de cima, 24x28 tiles de 16 px. Gera a imagem (ampliada 4x, nítida) e a grade de caminhada.
import json, sys
from PIL import Image, ImageDraw
T = 16; CW, CH = 24, 28
K = '#2A2550'
img = Image.new('RGB', (CW*T, CH*T), '#1E1B4B'); d = ImageDraw.Draw(img)
grade = [['#']*CW for _ in range(CH)]     # '#' parede · 'o' móvel · '.' anda

def tile_rect(x0,y0,x1,y1): return [x0*T, y0*T, (x1+1)*T-1, (y1+1)*T-1]
def piso(x0,y0,x1,y1,tipo):
    for y in range(y0,y1+1):
        for x in range(x0,x1+1): grade[y][x]='.'
    X0,Y0,X1,Y1 = tile_rect(x0,y0,x1,y1)
    if tipo=='madeira':
        d.rectangle([X0,Y0,X1,Y1], fill='#E8C391')
        for yy in range(Y0, Y1+1, 6): d.line([X0,yy,X1,yy], fill='#D4AB75')
        for i,yy in enumerate(range(Y0, Y1+1, 6)):
            for xx in range(X0+(i%2)*18, X1, 36): d.line([xx,yy,xx,min(yy+5,Y1)], fill='#D4AB75')
    elif tipo=='madeira2':
        d.rectangle([X0,Y0,X1,Y1], fill='#F0D3A4')
        for yy in range(Y0, Y1+1, 6): d.line([X0,yy,X1,yy], fill='#DDB983')
        for i,yy in enumerate(range(Y0, Y1+1, 6)):
            for xx in range(X0+(i%2)*20, X1, 40): d.line([xx,yy,xx,min(yy+5,Y1)], fill='#DDB983')
    elif tipo=='azulejo':
        d.rectangle([X0,Y0,X1,Y1], fill='#D6F1FB')
        for yy in range(Y0, Y1+1, 8): d.line([X0,yy,X1,yy], fill='#B5DEEF')
        for xx in range(X0, X1+1, 8): d.line([xx,Y0,xx,Y1], fill='#B5DEEF')
    elif tipo=='xadrez':
        for yy in range(Y0, Y1+1, 8):
            for xx in range(X0, X1+1, 8):
                d.rectangle([xx,yy,min(xx+7,X1),min(yy+7,Y1)], fill='#FFF1CF' if ((xx-X0)//8 + (yy-Y0)//8)%2==0 else '#FFE0A0')

def face_parede(x0,x1,y,cor,linha):
    X0,Y0,X1,Y1 = tile_rect(x0,y,x1,y)
    d.rectangle([X0,Y0,X1,Y1], fill=cor)
    d.line([X0,Y1,X1,Y1], fill=K)                       # rodapé
    d.rectangle([X0,Y1-3,X1,Y1-1], fill=linha)

def obst(x0,y0,x1,y1):
    for y in range(y0,y1+1):
        for x in range(x0,x1+1): grade[y][x]='o'

def caixa(X0,Y0,X1,Y1,cor,sombra=None,raio=2):
    d.rounded_rectangle([X0,Y0,X1,Y1], radius=raio, fill=cor, outline=K)
    if sombra: d.line([X0+1,Y1-1,X1-1,Y1-1], fill=sombra); d.line([X1-1,Y0+1,X1-1,Y1-1], fill=sombra)

# ---------------- pisos
piso(1,2,11,12,'madeira')      # quarto
piso(13,2,22,12,'azulejo')     # banheiro
piso(1,15,11,26,'madeira2')    # sala
piso(13,15,22,26,'xadrez')     # cozinha
# portas (vãos)
piso(5,13,6,14,'madeira'); piso(17,13,18,14,'azulejo'); piso(12,7,12,8,'madeira'); piso(12,20,12,21,'madeira2')
# faces das paredes de cima (profundidade)
face_parede(1,11,1,'#CDBDF6','#B39DEB'); face_parede(13,22,1,'#E3F4FB','#BFE3F2')
face_parede(1,4,14,'#F6D9B0','#E7C08A'); face_parede(7,11,14,'#F6D9B0','#E7C08A'); face_parede(13,16,14,'#FFE9B8','#F0CF86'); face_parede(19,22,14,'#FFE9B8','#F0CF86')
# janelas nas paredes de cima
for (x0,x1) in ((5,6),(9,10)) if False else ((5,6),):
    X0,Y0,X1,Y1 = tile_rect(x0,1,x1,1); d.rectangle([X0+3,Y0+2,X1-3,Y1-5], fill='#9ED8F2', outline=K); d.line([(X0+X1)//2,Y0+2,(X0+X1)//2,Y1-5], fill=K)
X0,Y0,X1,Y1 = tile_rect(15,1,16,1); d.rectangle([X0+6,Y0+2,X1-6,Y1-6], fill='#9ED8F2', outline=K)
X0,Y0,X1,Y1 = tile_rect(8,14,9,14); d.rectangle([X0+3,Y0+2,X1-3,Y1-5], fill='#9ED8F2', outline=K); d.line([(X0+X1)//2,Y0+2,(X0+X1)//2,Y1-5], fill=K)
# porta de entrada (embaixo da sala)
X0,Y0,X1,Y1 = tile_rect(4,27,5,27); d.rectangle([X0,Y0,X1,Y0+7], fill='#C98A4B', outline=K)

# ---------------- QUARTO
caixa(*tile_rect(1,2,3,6)[:2], tile_rect(1,2,3,6)[2], tile_rect(1,2,3,6)[3], '#7B5CF0')            # cama: cabeceira roxa
X0,Y0,X1,Y1 = tile_rect(1,2,3,6); d.rectangle([X0+3,Y0+4,X1-3,Y0+14], fill='#FFFFFF', outline=K)   # travesseiro
d.rectangle([X0+2,Y0+20,X1-2,Y1-3], fill='#A78BFA', outline=K); d.line([X0+2,Y0+30,X1-2,Y0+30], fill='#C4B0FC')  # coberta
obst(1,2,3,6)
X0,Y0,X1,Y1 = tile_rect(8,2,11,3); caixa(X0,Y0,X1,Y1-4,'#B4784A','#8A5530'); d.line([(X0+X1)//2,Y0+2,(X0+X1)//2,Y1-7], fill=K)  # armário
d.rectangle([(X0+X1)//2-4,Y0+12,(X0+X1)//2-2,Y0+16], fill='#FFD83D'); d.rectangle([(X0+X1)//2+2,Y0+12,(X0+X1)//2+4,Y0+16], fill='#FFD83D')
obst(8,2,11,3)
X0,Y0,X1,Y1 = tile_rect(4,8,8,11); d.ellipse([X0,Y0,X1,Y1], fill='#F6C9DD', outline='#E79AC0'); d.ellipse([X0+10,Y0+8,X1-10,Y1-8], outline='#E79AC0')  # tapete
X0,Y0,X1,Y1 = tile_rect(10,10,11,12); caixa(X0+2,Y0,X1-1,Y1-2,'#C98A4B','#8A5530')   # estante de brinquedos
for i,c in enumerate(('#FF7A59','#2DBE93','#5CC8F2')): d.rectangle([X0+6+i*7,Y0+6,X0+10+i*7,Y0+12], fill=c, outline=K)
obst(10,10,11,12)

# ---------------- BANHEIRO
X0,Y0,X1,Y1 = tile_rect(13,2,15,3); caixa(X0,Y0,X1,Y1-2,'#EDEDF7','#C9C9DE'); d.ellipse([X0+10,Y0+5,X1-10,Y1-9], fill='#9ED8F2', outline=K)   # pia
obst(13,2,15,3)
X0,Y0,X1,Y1 = tile_rect(20,2,21,3); d.rounded_rectangle([X0+6,Y0,X1-6,Y0+9], radius=2, fill='#FFFFFF', outline=K); d.ellipse([X0+4,Y0+8,X1-4,Y1-2], fill='#FFFFFF', outline=K); d.ellipse([X0+9,Y0+13,X1-9,Y1-7], fill='#BFE3F2')  # vaso
obst(20,2,21,3)
X0,Y0,X1,Y1 = tile_rect(20,8,22,12); d.rectangle([X0,Y0,X1,Y1], fill='#BFE3F2', outline=K)   # box do chuveiro
for yy in range(Y0+4,Y1,8):
    for xx in range(X0+4,X1,8): d.point((xx,yy), fill='#8FC3DA')
d.ellipse([(X0+X1)//2-3,(Y0+Y1)//2-3,(X0+X1)//2+3,(Y0+Y1)//2+3], outline=K)   # ralo
d.line([X0,Y0,X0,Y1], fill='#7FB9D3', width=2)
obst(20,8,22,12)
X0,Y0,X1,Y1 = tile_rect(16,6,17,7); d.rounded_rectangle([X0+2,Y0+4,X1-2,Y1-4], radius=4, fill='#2DBE93')   # tapete de banho

# ---------------- SALA
X0,Y0,X1,Y1 = tile_rect(2,24,6,25); caixa(X0,Y0,X1,Y1-1,'#4B4FE0','#3337B8',raio=4); d.rectangle([X0+3,Y0+3,X1-3,Y0+10], fill='#3D45C8', outline=K)  # sofá
d.line([X0+(X1-X0)//2,Y0+12,X0+(X1-X0)//2,Y1-4], fill='#3337B8')
obst(2,24,6,25)
X0,Y0,X1,Y1 = tile_rect(2,16,8,20); d.rounded_rectangle([X0,Y0,X1,Y1], radius=6, fill='#B9A6F5'); d.rounded_rectangle([X0+6,Y0+6,X1-6,Y1-6], radius=4, fill='#D6C9FB')  # tapete de brincar
X0,Y0,X1,Y1 = tile_rect(9,15,11,15); caixa(X0,Y0,X1,Y1+6,'#C98A4B','#8A5530')     # estante de livros
for i,c in enumerate(('#FF7A59','#4B4FE0','#2DBE93','#FFD83D','#F6C9DD','#5CC8F2')): d.rectangle([X0+4+i*7,Y0+4,X0+8+i*7,Y0+16], fill=c, outline=K)
obst(9,15,11,15)
X0,Y0,X1,Y1 = tile_rect(10,25,11,26); d.ellipse([X0+6,Y0+12,X1-6,Y1-2], fill='#B4784A', outline=K); d.ellipse([X0+2,Y0,X1-2,Y0+20], fill='#2DBE93', outline=K); d.ellipse([X0+8,Y0+4,X1-12,Y0+12], fill='#5FE0B7')  # planta
obst(10,25,11,26)
X0,Y0,X1,Y1 = tile_rect(4,26,5,26); d.rectangle([X0+2,Y0+4,X1-2,Y1-1], fill='#C98A4B')    # capacho

# ---------------- COZINHA
X0,Y0,X1,Y1 = tile_rect(13,15,19,16); caixa(X0,Y0,X1,Y1-2,'#E3E3F2','#C9C9DE')        # bancada
d.rounded_rectangle([X0+8,Y0+5,X0+34,Y1-8], radius=3, fill='#9ED8F2', outline=K)        # pia
for (cx,cy) in ((X1-40,Y0+9),(X1-22,Y0+9),(X1-40,Y0+21),(X1-22,Y0+21)): d.ellipse([cx-5,cy-5,cx+5,cy+5], outline=K, fill='#56567A')   # fogão
obst(13,15,19,16)
X0,Y0,X1,Y1 = tile_rect(21,15,22,16); caixa(X0+1,Y0,X1-1,Y1-1,'#FFFFFF','#C9C9DE'); d.line([X0+4,Y0+12,X1-4,Y0+12], fill=K); d.rectangle([X1-6,Y0+16,X1-5,Y0+24], fill=K)  # geladeira
obst(21,15,22,16)
X0,Y0,X1,Y1 = tile_rect(16,20,19,22); caixa(X0,Y0,X1,Y1,'#C98A4B','#8A5530',raio=4)     # mesa
for (x,y) in ((15,21),(20,21)):
    a,b,c2,e = tile_rect(x,y,x,y); d.rounded_rectangle([a+3,b+2,c2-3,e-2], radius=3, fill='#B4784A', outline=K)
obst(15,20,20,22)
X0,Y0,X1,Y1 = tile_rect(21,25,22,26); d.rounded_rectangle([X0+2,Y0+4,X1-2,Y1-2], radius=5, fill='#FF9A7A')   # caminha do cachorro

# objetos que ficam em tiles de chão viram obstáculo (o herói não pisa em cima)
for (x,y) in ((4,17),(6,18),(7,26),(2,23) if False else (7,26)): obst(x,y,x,y)

img.resize((CW*T*4, CH*T*4), Image.NEAREST).save(sys.argv[1], optimize=True)
img.resize((CW*T*2, CH*T*2), Image.NEAREST).save(sys.argv[3])
json.dump([''.join(l) for l in grade], open(sys.argv[2],'w'))
print('\n'.join(''.join(l) for l in grade))
