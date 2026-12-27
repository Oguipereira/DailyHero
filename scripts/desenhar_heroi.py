# Herói 16x20 em pixel art: partes do corpo em cores; o contorno 'k' é gerado em volta.
import json, sys
from PIL import Image, ImageDraw
W, H = 16, 20
PAL = {'k':'#2A2550','s':'#F2C29A','S':'#DDA67E','h':'#4A2C1F','H':'#6E4733','p':'#4B4FE0','P':'#3337B8',
       'y':'#FFD83D','c':'#FFB21E','C':'#E08A00','n':'#2C3E8C','N':'#1F2C66','r':'#FF7A59','R':'#D9573A','w':'#FFFFFF','m':'#FF9EC4'}
SEM_CAPA = False   # True: desenha sem a capa (é assim que sai o adulto da tarefa "Se comunicar")
def novo(): return [['.']*W for _ in range(H)]
def r(g,x,y,w,h,c):
    if SEM_CAPA and c in 'cC': return
    for yy in range(y,y+h):
        for xx in range(x,x+w):
            if 0<=xx<W and 0<=yy<H: g[yy][xx]=c
def p(g,x,y,c):
    if SEM_CAPA and c in 'cC': return
    if 0<=x<W and 0<=y<H: g[y][x]=c
def contorno(g):
    out=[l[:] for l in g]
    for y in range(H):
        for x in range(W):
            if g[y][x]=='.':
                for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)):
                    xx,yy=x+dx,y+dy
                    if 0<=xx<W and 0<=yy<H and g[yy][xx] not in '.k':
                        out[y][x]='k'; break
    return out

def pernas(g, passo, lado=False):
    # passo: 0 parado, 1 esquerda à frente, 2 direita à frente
    if not lado:
        ye = 16 if passo != 1 else 15   # pé esquerdo levantado no passo 1
        yd = 16 if passo != 2 else 15
        r(g,5,15,6,1,'n')
        r(g,5,16,2,ye-16+2,'n'); r(g,9,16,2,yd-16+2,'n')
        r(g,5,ye+2,2,1,'r'); r(g,9,yd+2,2,1,'r')
        p(g,5,ye+2,'R'); p(g,10,yd+2,'R')
    else:
        r(g,6,15,4,1,'n')
        if passo == 0:
            r(g,6,16,3,2,'n'); r(g,6,18,4,1,'r'); p(g,6,18,'R')
        elif passo == 1:
            r(g,5,16,2,2,'N'); r(g,9,16,2,2,'n'); r(g,4,18,3,1,'R'); r(g,9,18,3,1,'r')
        else:
            r(g,5,16,2,2,'n'); r(g,9,16,2,2,'N'); r(g,4,18,3,1,'r'); r(g,9,18,3,1,'R')

def frente(passo):
    g=novo()
    r(g,3,9,10,7,'c'); r(g,3,15,10,1,'C')            # capa atrás
    r(g,4,2,8,8,'s')                                   # cabeça
    r(g,4,1,8,3,'h'); r(g,5,0,6,1,'h'); p(g,6,1,'H'); p(g,7,1,'H')
    p(g,4,4,'h'); p(g,11,4,'h'); p(g,4,5,'h'); p(g,11,5,'h'); r(g,5,4,2,1,'h'); p(g,9,4,'h')  # franja
    p(g,6,6,'k'); p(g,9,6,'k'); p(g,6,5,'w') if False else None
    p(g,5,7,'m'); p(g,10,7,'m'); r(g,7,8,2,1,'R')       # bochechas e boca
    r(g,4,9,8,1,'S')                                    # sombra do queixo
    r(g,5,10,6,5,'p'); r(g,5,14,6,1,'P')               # camiseta
    r(g,7,11,2,2,'y')                                   # estrela
    ae = 0 if passo != 2 else 1; ad = 0 if passo != 1 else 1   # braço balança
    r(g,4,10,1,4,'p'); p(g,4,14-ae,'s'); r(g,11,10,1,4,'p'); p(g,11,14-ad,'s')
    pernas(g,passo)
    return contorno(g)

def costas(passo):
    g=novo()
    r(g,4,2,8,8,'h'); r(g,5,1,6,1,'h'); r(g,6,0,4,1,'h'); p(g,6,2,'H'); p(g,9,3,'H')   # cabeça de trás
    r(g,4,9,8,1,'s')                                    # nuca
    ae = 0 if passo != 1 else 1; ad = 0 if passo != 2 else 1
    r(g,4,10,1,4,'p'); p(g,4,14-ae,'s'); r(g,11,10,1,4,'p'); p(g,11,14-ad,'s')
    r(g,5,10,6,5,'c'); r(g,5,14,6,1,'C'); r(g,5,10,6,1,'C')   # capa cobre as costas
    pernas(g,passo)
    return contorno(g)

def lado(passo):  # olhando para a direita
    g=novo()
    r(g,3,10,4,6,'c'); r(g,2,13,2,3,'c'); r(g,2,15,5,1,'C')    # capa esvoaçando atrás
    r(g,5,2,7,8,'s')                                    # cabeça
    r(g,5,1,7,2,'h'); r(g,6,0,5,1,'h'); r(g,5,3,2,4,'h'); r(g,7,3,4,1,'h'); p(g,8,1,'H')   # cabelo
    p(g,9,6,'k'); p(g,10,7,'m'); p(g,10,8,'R')           # olho, bochecha, boca
    r(g,5,9,6,1,'S')
    r(g,6,10,4,5,'p'); r(g,6,14,4,1,'P'); p(g,9,11,'y')
    bx = {0:0,1:1,2:-1}[passo]                           # braço da frente balança
    r(g,7+bx,10,1,4,'P'); p(g,7+bx,14,'s')
    pernas(g,passo,lado=True)
    return contorno(g)

def acao():  # braços para cima (comemoração)
    g=frente(0)
    g=[[c if c!='k' else '.' for c in l] for l in g]
    r(g,4,10,1,4,'p'); r(g,11,10,1,4,'p')
    for (x,y) in ((4,10),(4,11),(4,12),(4,13),(4,14),(11,10),(11,11),(11,12),(11,13),(11,14)): p(g,x,y,'c' if 9<=y<=15 else '.')
    r(g,3,6,1,4,'p'); p(g,3,5,'s'); r(g,12,6,1,4,'p'); p(g,12,5,'s')
    r(g,7,8,2,1,'R'); p(g,7,8,'R')
    return contorno(g)

FR = {'frente':[frente(i) for i in range(3)], 'costas':[costas(i) for i in range(3)], 'lado':[lado(i) for i in range(3)], 'acao':[acao()]}
SEM_CAPA = True
FR['adultoFrente'] = [frente(0)]
FR['adultoLado'] = [lado(0)]
SEM_CAPA = False
# prévia
E=12; ims=[]
S=Image.new('RGB',(sum(len(v) for v in FR.values())*(W*E+12), H*E+20),'#E8F6FD'); d=ImageDraw.Draw(S); i=0
for nome,fs in FR.items():
    for q in fs:
        ox=i*(W*E+12)+6
        for y in range(H):
            for x in range(W):
                if q[y][x]!='.': d.rectangle([ox+x*E,10+y*E,ox+x*E+E-1,10+y*E+E-1], fill=PAL[q[y][x]])
        i+=1
S.save(sys.argv[1])
json.dump({k:[[''.join(l) for l in q] for q in v] for k,v in FR.items()}, open(sys.argv[2],'w'), ensure_ascii=False)
