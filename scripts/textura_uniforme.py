"""Texturas do uniforme do Lúcio (geradas, determinísticas).

uniforme.png: tronco com UV planar (metade esquerda = frente, direita = costas), em metros:
  u = 0.5*(x/W + 0.5) (+0.5 nas costas), v = (z - Z0)/H. Zíper, costuras, bolsos, cinto e faixa refletiva.
tecido.png: trama leve, repetida nos braços e pernas.
Cores = COLORS de build_lucio.py (macacao, refletivo...) convertidas de linear para sRGB.
"""
import os
import random
from PIL import Image, ImageDraw, ImageFilter
def srgb(c): return tuple(int(255*((x*12.92) if x<=0.0031308 else 1.055*x**(1/2.4)-0.055)) for x in c[:3])
AZ=srgb((0.10,0.30,0.68)); AZE=srgb((0.075,0.23,0.55)); REF=srgb((0.86,0.90,0.30)); CINZ=srgb((0.35,0.36,0.38)); CIN=srgb((0.05,0.08,0.18))
N=1024; W=0.56; Z0,H=0.28,0.70
def P(x,z,back=False): return ((0.5*(x/W+0.5)+(0.5 if back else 0))*N, (1-(z-Z0)/H)*N)
def rect(d,x0,z0,x1,z1,back=False,**k):
    a=P(x0,z1,back);b=P(x1,z0,back);d.rectangle([a,b],**k)
def costura(d,pts,back=False,c=AZE):
    for (x0,z0),(x1,z1) in zip(pts,pts[1:]):
        n=int(max(abs(x1-x0),abs(z1-z0))/0.012)
        for i in range(0,n,2):
            t0,t1=i/n,(i+1)/n
            d.line([P(x0+(x1-x0)*t0,z0+(z1-z0)*t0,back),P(x0+(x1-x0)*t1,z0+(z1-z0)*t1,back)],fill=c,width=3)
def tecido(size,cor):
    rnd=random.Random(7); im=Image.new("RGB",(size,size),cor); px=im.load()
    for y in range(size):
        for x in range(size):
            v=rnd.randint(-6,6)+(4 if (x+y)%4<2 else -4)
            px[x,y]=tuple(max(0,min(255,c+v)) for c in cor)
    return im.filter(ImageFilter.GaussianBlur(0.6))
def gerar(dest):
    os.makedirs(dest, exist_ok=True)
    t=tecido(512,AZ); t.save(os.path.join(dest,"tecido.png"))
    im=Image.new("RGB",(N,N)); [im.paste(t,(x,y)) for x in (0,512) for y in (0,512)]
    d=ImageDraw.Draw(im)
    for back in (False,True):
        rect(d,-0.4,0.645,0.4,0.685,back,fill=REF)                      # faixa refletiva
        rect(d,-0.4,0.455,0.4,0.495,back,fill=CIN)                      # cinto
        costura(d,[(-0.4,0.86),(0.4,0.86)],back)
    if True:
        rect(d,-0.006,0.50,0.006,0.88,False,fill=CINZ)                  # zíper
        costura(d,[(-0.025,0.50),(-0.025,0.88)]);costura(d,[(0.025,0.50),(0.025,0.88)])
        rect(d,-0.03,0.46,0.03,0.49,False,fill=CINZ)                    # fivela
        for sx in (-1,1):                                                # bolsos com lapela
            x0,x1=sorted((sx*0.05,sx*0.16)); rect(d,x0,0.71,x1,0.80,False,outline=AZE,width=4)
            rect(d,x0,0.78,x1,0.80,False,fill=AZE)
            costura(d,[(x0+0.008,0.715),(x0+0.008,0.775),(x1-0.008,0.775),(x1-0.008,0.715),(x0+0.008,0.715)])
        costura(d,[(-0.4,0.30),(0.4,0.30)])
    costura(d,[(-0.4,0.80),(0.4,0.80)],True)                            # pala das costas
    im.filter(ImageFilter.GaussianBlur(0.8)).save(os.path.join(dest, "uniforme.png"))
