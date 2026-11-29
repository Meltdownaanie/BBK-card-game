from PIL import Image
import sys
P=19;H=14
R=(232,38,46,255);HI=(255,112,98,255);SH=(150,16,26,255);O=(18,8,16,255);T=(0,0,0,0)
N=5
big=Image.new('RGBA',(P*N,H),T);px=big.load()
def ring(ox,only_left=False):
    w,h,y0=15,12,1
    for lx in range(w):
        if only_left and lx>3: continue
        for ly in range(h):
            if (lx in(0,w-1) and ly in(0,1,h-2,h-1)) or (lx in(1,w-2) and ly in(0,h-1)): continue
            if 4<=lx<=w-5 and 4<=ly<=h-5: continue
            outer=lx in(0,w-1) or ly in(0,h-1) or (lx in(1,w-2) and ly in(1,h-2))
            innerb=3<=lx<=w-4 and 3<=ly<=h-4
            if outer or innerb: c=O
            elif ly==1 or ly==2 and lx in(2,w-3): c=HI
            elif ly>=h-3: c=SH
            else: c=R
            x=ox+lx
            if 0<=x<P*N: px[x,y0+ly]=c
def bar(ox):
    x0,x1=ox+11,ox+P+3; y0,y1=4,9
    for x in range(x0,x1+1):
        for y in range(y0,y1+1):
            end=x in(x0,x1)
            if end and y in(y0,y1): continue
            if y in(y0,y1) or end: c=O
            elif y==y0+1: c=HI
            elif y==y1-1: c=SH
            else: c=R
            if 0<=x<P*N: px[x,y]=c
for k in range(N): ring(k*P)
for k in range(N): bar(k*P)
for k in range(N): ring(k*P,only_left=True)
tile=big.crop((2*P,0,3*P,H));tile.save('icons/chain-tile.png')
prev=Image.new('RGBA',(P*7,H),(120,20,32,255))
for i in range(7):prev.alpha_composite(tile,(i*P,0))
prev.resize((P*7*6,H*6),Image.NEAREST).save('/home/claude/work/chain-prev.png')
