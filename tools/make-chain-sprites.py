# Slot chains = the LOCK icon (icons/fx-lock.png) itself, split into its two arms, cleaned to flat red,
# stretched with nearest-neighbour from 64x64 to the 5:7 slot (64x90) so each arm runs corner to corner,
# then given a 1px dark outline so it reads on the red slot. Output 64x90:
# icons/chain-slash.png ("/" arm incl. centre link), icons/chain-back.png ("\" arm), icons/chain-slash-hot.png, icons/lock-bg.png
from PIL import Image
import math
GW,GH=64,90
RED=(255,60,60,255);OUT=(18,8,16,255);HOT=(255,244,222,255);T=(0,0,0,0)
icon=Image.open('icons/fx-lock.png').convert('RGBA');ip=icon.load()
def arm(which):
    a=Image.new('RGBA',(64,64),T);ap=a.load()
    for y in range(64):
        for x in range(64):
            if ip[x,y][3]<=128: continue
            dA=abs((x-31.5)-(y-31.5));dB=abs((x-31.5)+(y-31.5));r=math.hypot(x-31.5,y-31.5)
            isB=r<11.5 or dB<dA
            if isB==(which=='slash'): ap[x,y]=RED
    return a.resize((GW,GH),Image.NEAREST)
def finish(src,hot=False):
    px=src.load();body={(x,y) for y in range(GH) for x in range(GW) if px[x,y][3]>0}
    for (x,y) in body: px[x,y]=HOT if hot else RED
    for y in range(GH):
        for x in range(GW):
            if (x,y) in body: continue
            if any((x+dx,y+dy) in body for dx,dy in((1,0),(-1,0),(0,1),(0,-1))): px[x,y]=OUT
    return src
slash=finish(arm('slash'));slash.save('icons/chain-slash.png')
finish(arm('slash'),True).save('icons/chain-slash-hot.png')
back=finish(arm('back'));back.save('icons/chain-back.png')
bg=Image.new('RGBA',(GW,GH))
for y in range(GH):
    for x in range(GW):
        c=(74,12,22,255) if ((x+y)//8)%2==0 else (60,9,18,255)
        if x in(0,1,GW-2,GW-1) or y in(0,1,GH-2,GH-1): c=(255,77,77,255)
        bg.putpixel((x,y),c)
bg.save('icons/lock-bg.png')
prev=bg.copy();prev.alpha_composite(back);prev.alpha_composite(slash)
prev.resize((GW*4,GH*4),Image.NEAREST).save('/home/claude/work/chains-prev.png')
