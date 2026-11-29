# Pixel chains for the locked slot. The slot (5:7) is drawn on a 30x45 grid so its diagonal is an exact
# 2:3 pixel-art slope; links sit at whole-pixel steps of (6,-9) along it, so every link is the identical
# pixel pattern. Face-on rings alternate with edge-on links that pass through the ring holes.
# "\" is the exact mirror of "/". Outputs icons/chain-slash.png, chain-back.png, chain-slash-hot.png, lock-bg.png
# and prints the link/drip positions (fractions of the slot) used by fx-zero.js.
from PIL import Image
import math,json
GW,GH=30,45
HI=(255,124,112,255);RED=(232,38,46,255);SH=(150,16,26,255);OUT=(18,8,16,255);T=(0,0,0,0)
HHI=(255,255,255,255);HRED=(255,240,214,255);HSH=(255,190,120,255)
L=math.hypot(GW,GH);ux,uy=GW/L,-GH/L;nx,ny=-uy,ux        # along "/" (up-right); normal points down-right
cx,cy=GW/2,GH/2;STEP=(4,-6)
def stadium(u,v,a,b):d=max(abs(u)-(a-b),0);return math.hypot(d,v)
def chain(hot=False):
    face=set();edge=set();shade={}
    SS=4
    def cover(test,x,y):
        n=0
        for i in range(SS):
            for j in range(SS):
                px_=x+(i+.5)/SS;py_=y+(j+.5)/SS;n+=test(px_,py_)
        return n/(SS*SS)
    links=[]
    for k in range(-6,7):
        lx,ly=cx+k*STEP[0],cy+k*STEP[1];links.append((k,lx,ly))
    for k,lx,ly in links:
        isface=k%2==0
        for y in range(GH):
            for x in range(GW):
                def t(px_,py_):
                    dx,dy=px_-lx,py_-ly;u=dx*ux+dy*uy;v=dx*nx+dy*ny
                    if isface: d=stadium(u,v,5.6,3.5);return 1 if 1.45<d<=3.5 else 0
                    else: d=stadium(u,v,5.0,1.5);return 1 if d<=1.5 else 0
                if cover(t,x,y)>=.5:
                    dx,dy=x+.5-lx,y+.5-ly;v=dx*nx+dy*ny
                    (face if isface else edge).add((x,y));shade[(x,y,isface)]=v
    im=Image.new('RGBA',(GW,GH),T);px=im.load()
    pal=(HHI,HRED,HSH) if hot else (HI,RED,SH)
    def col(p,isf):
        v=shade[(p[0],p[1],isf)];lim=2.4 if isf else .9
        return pal[0] if v<-lim+.6 else (pal[2] if v>lim-.6 else pal[1])
    for p in edge: px[p]=col(p,False)
    # face rings on top, with a dark 1px rim where they cross an edge link
    for p in face:
        px[p]=col(p,True)
    body=face|edge
    for (x,y) in edge:
        if (x,y) in face: continue
        if any((x+dx,y+dy) in face for dx,dy in((1,0),(-1,0),(0,1),(0,-1))): px[x,y]=OUT
    for y in range(GH):
        for x in range(GW):
            if (x,y) in body: continue
            if any((x+dx,y+dy) in body for dx,dy in((1,0),(-1,0),(0,1),(0,-1))): px[x,y]=OUT
    return im,links,face
slash,links,face=chain();slash.save('icons/chain-slash.png')
chain(True)[0].save('icons/chain-slash-hot.png')
back=slash.transpose(Image.FLIP_LEFT_RIGHT);back.save('icons/chain-back.png')
bg=Image.new('RGBA',(GW,GH))
for y in range(GH):
    for x in range(GW):
        c=(74,12,22,255) if ((x+y)//4)%2==0 else (60,9,18,255)
        if x in(0,GW-1) or y in(0,GH-1): c=(255,77,77,255)
        bg.putpixel((x,y),c)
bg.save('icons/lock-bg.png')
# zero landing spots: the 3 face rings around the centre (k=-2,0,2); drip spots: bottom pixel of each visible face ring, both chains
zeros=[[round((cx+k*STEP[0])/GW,4),round((cy+k*STEP[1])/GH,4)] for k in(-2,0,2)]
drips=[]
for k,lx,ly in links:
    if k%2 or not(2<lx<GW-2 and 2<ly<GH-4): continue
    ring=[(x,y) for (x,y) in face if abs(x+.5-lx)<6 and abs(y+.5-ly)<7]
    if not ring: continue
    bx,by=max(ring,key=lambda p:(p[1],-abs(p[0]+.5-lx)))
    drips.append([bx,by+1]);drips.append([GW-1-bx,by+1])
print(json.dumps({'zeros':zeros,'drips':sorted(set(map(tuple,drips)))}))
prev=bg.copy();prev.alpha_composite(back);prev.alpha_composite(slash)
prev.resize((GW*8,GH*8),Image.NEAREST).save('/home/claude/work/chains-prev.png')
# short blood stubs under the rings (both chains), shown on the locked slot after the drip animation
DR=[(6,40,3),(7,16,2),(14,28,3),(22,16,2),(23,40,3)]
dimg=Image.new('RGBA',(GW,GH),T);dp=dimg.load();body=set()
for x,y,n in DR:
    for j in range(n):
        if y+j<GH: body.add((x,y+j))
    if y+n<GH: body.add((x,y+n));body.add((x+1,y+n)) if n>2 else None
for p in body: dp[p]=RED
for y in range(GH):
    for x in range(GW):
        if (x,y) in body: continue
        if any((x+dx,y+dy) in body for dx,dy in((1,0),(-1,0),(0,1))): dp[x,y]=OUT
dimg.save('icons/chain-drips.png')
prev=bg.copy();prev.alpha_composite(back);prev.alpha_composite(slash);prev.alpha_composite(dimg)
prev.resize((GW*8,GH*8),Image.NEAREST).save('/home/claude/work/chains-prev.png')
