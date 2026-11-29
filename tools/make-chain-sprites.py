# Low-res pixel chains for a 5:7 slot, corner to corner. Output 30x42 PNGs, drawn upscaled with image-rendering:pixelated.
from PIL import Image
import math
GW,GH=30,42
R=(232,38,46,255);HI=(255,112,98,255);SH=(150,16,26,255);O=(18,8,16,255);T=(0,0,0,0)
HOT=(255,246,224,255);HOTS=(255,190,120,255)
def chain(slash,hot=False):
    im=Image.new('RGBA',(GW,GH),T);px=im.load()
    # line from bottom-left to top-right for "/", top-left to bottom-right for "\"
    x0,y0,x1,y1=(0.5,GH-0.5,GW-0.5,0.5) if slash else (0.5,0.5,GW-0.5,GH-0.5)
    L=math.hypot(x1-x0,y1-y0);ux,uy=(x1-x0)/L,(y1-y0)/L;nx,ny=-uy,ux
    P=9.0;n=int(L//P);off=(L-n*P)/2
    body=set();shade={}
    for y in range(GH):
        for x in range(GW):
            cx,cy=x+.5-x0,y+.5-y0;u=cx*ux+cy*uy;v=cx*nx+cy*ny
            k=round((u-off-P/2)/P);uc=off+P/2+k*P;du=u-uc
            a,b=P*0.40,3.1
            e=(du/a)**2+(v/b)**2
            ring=e<=1.0 and not ((du/(a-1.3))**2+(v/(b-1.3))**2<=1.0 if a>1.3 else False)
            # edge-on connector between rings
            bar=abs(v)<=0.6 and abs(abs(du)-P/2)<=1.9
            if (ring or bar) and -0.5<u<L+0.5:
                body.add((x,y));shade[(x,y)]=v
    for (x,y) in body:
        v=shade[(x,y)];c=(HOT if v<0.2 else HOTS) if hot else (HI if v<-1.2 else (SH if v>1.2 else R))
        px[x,y]=c
    for y in range(GH):
        for x in range(GW):
            if (x,y) in body:continue
            if any((x+dx,y+dy) in body for dx,dy in((1,0),(-1,0),(0,1),(0,-1))): px[x,y]=O
    return im
out={}
for name,sl in(('chain-slash',True),('chain-back',False)):
    out[name]=chain(sl);out[name].save(f'icons/{name}.png')
chain(True,True).save('icons/chain-slash-hot.png')
# preview on red striped slot
bg=Image.new('RGBA',(GW,GH))
for y in range(GH):
    for x in range(GW): bg.putpixel((x,y),(140,22,36,255) if ((x+y)//4)%2==0 else (119,18,32,255))
bg.alpha_composite(out['chain-slash']);bg.alpha_composite(out['chain-back'])
bg.resize((GW*8,GH*8),Image.NEAREST).save('/home/claude/work/chains-prev.png')
# red striped slot background on the same pixel grid, with a 1px bright rim
bgp=Image.new('RGBA',(GW,GH))
for y in range(GH):
    for x in range(GW):
        c=(140,22,36,255) if ((x+y)//4)%2==0 else (119,18,32,255)
        if x in(0,GW-1) or y in(0,GH-1): c=(255,77,77,255)
        bgp.putpixel((x,y),c)
bgp.save('icons/lock-bg.png')
