"""Original sample images (drawn by code, no third-party art)."""
import random, math
from PIL import Image, ImageDraw, ImageFilter
import numpy as np

def lerp(a,b,t): return tuple(int(a[i]+(b[i]-a[i])*t) for i in range(3))
def vgrad(w,h,stops):
    arr=np.zeros((h,w,3),float)
    for y in range(h):
        t=y/(h-1)
        for i in range(len(stops)-1):
            t0,c0=stops[i]; t1,c1=stops[i+1]
            if t0<=t<=t1:
                arr[y,:]=lerp(c0,c1,(t-t0)/(t1-t0)); break
    return Image.fromarray(arr.astype('uint8'))

def mesa(path, W=900,H=600, seed=3):
    rnd=random.Random(seed); S=2
    im=vgrad(W*S,H*S,[(0,(20,16,60)),(0.35,(120,40,120)),(0.6,(250,110,70)),(0.75,(255,190,100)),(1,(255,220,150))])
    d=ImageDraw.Draw(im)
    for _ in range(120):
        x,y=rnd.randrange(W*S),rnd.randrange(int(H*S*.4)); r=rnd.choice([1,1,2,3])
        d.ellipse([x-r,y-r,x+r,y+r],fill=(255,255,235))
    sx,sy,sr=int(W*S*.68),int(H*S*.60),int(H*S*.13)
    glow=Image.new("RGB",im.size,(0,0,0)); gd=ImageDraw.Draw(glow)
    gd.ellipse([sx-sr*2,sy-sr*2,sx+sr*2,sy+sr*2],fill=(120,60,20))
    glow=glow.filter(ImageFilter.GaussianBlur(sr)); im=Image.blend(im,Image.fromarray(np.clip(np.asarray(im).astype(int)+np.asarray(glow).astype(int),0,255).astype('uint8')),1)
    d=ImageDraw.Draw(im)
    d.ellipse([sx-sr,sy-sr,sx+sr,sy+sr],fill=(255,240,190))
    layers=[((90,40,90),.62,.10),((70,28,70),.70,.14),((40,18,50),.80,.12)]
    for col,base,amp in layers:
        pts=[(0,H*S)]
        x=0
        while x<=W*S:
            w=rnd.randrange(120,320)*S//2
            hh=H*S*(base-rnd.random()*amp)
            pts+= [(x,hh),(x+w*.85,hh),(x+w,H*S*base+20)]
            x+=w
        pts.append((W*S,H*S)); d.polygon(pts,fill=col)
    # saguaro
    def cactus(cx,gy,h,col=(14,10,24)):
        w=h*.09
        d.rounded_rectangle([cx-w,gy-h,cx+w,gy],radius=w,fill=col)
        d.rounded_rectangle([cx-w*4,gy-h*.55,cx-w*2.2,gy-h*.3],radius=w,fill=col); d.rectangle([cx-w*4,gy-h*.35,cx,gy-h*.3+w],fill=col)
        d.rounded_rectangle([cx+w*2.2,gy-h*.7,cx+w*4,gy-h*.42],radius=w,fill=col); d.rectangle([cx,gy-h*.48,cx+w*4,gy-h*.42+w],fill=col)
    cactus(int(W*S*.2),int(H*S*.97),int(H*S*.5)); cactus(int(W*S*.88),int(H*S*.99),int(H*S*.36))
    d.rectangle([0,int(H*S*.95),W*S,H*S],fill=(14,10,24))
    im.resize((W,H),Image.LANCZOS).save(path)

def alien(path,W=600,H=800):
    S=2; im=vgrad(W*S,H*S,[(0,(10,10,40)),(1,(40,10,70))]); d=ImageDraw.Draw(im)
    rnd=random.Random(9)
    for _ in range(150):
        x,y=rnd.randrange(W*S),rnd.randrange(H*S); r=rnd.choice([1,1,2,3]); d.ellipse([x-r,y-r,x+r,y+r],fill=(255,255,240))
    cx=W*S//2
    # head
    face=Image.new("L",im.size,0); fd=ImageDraw.Draw(face)
    fd.ellipse([cx-230*S//1,int(H*S*.12),cx+230*S//1,int(H*S*.62)],fill=255)
    fd.polygon([(cx-150*S,int(H*S*.5)),(cx+150*S,int(H*S*.5)),(cx+60*S,int(H*S*.78)),(cx-60*S,int(H*S*.78))],fill=255)
    face=face.filter(ImageFilter.GaussianBlur(6))
    green=vgrad(W*S,H*S,[(0,(150,255,170)),(0.5,(70,200,110)),(1,(20,110,70))])
    im.paste(green,(0,0),face); d=ImageDraw.Draw(im)
    for sgn in (-1,1):
        ex=cx+sgn*125*S; ey=int(H*S*.38)
        e=Image.new("L",im.size,0); ed=ImageDraw.Draw(e)
        ed.ellipse([ex-85*S,ey-130*S//2*1,ex+85*S,ey+75*S],fill=255)
        e=e.rotate(sgn*-22,center=(ex,ey)).filter(ImageFilter.GaussianBlur(2))
        im.paste((5,5,15),(0,0),e); d=ImageDraw.Draw(im)
        d.ellipse([ex-30*S+sgn*10*S,ey-50*S,ex-5*S+sgn*10*S,ey-25*S],fill=(255,255,255))
    d.ellipse([cx-18*S,int(H*S*.55),cx-8*S,int(H*S*.57)],fill=(10,70,50)); d.ellipse([cx+8*S,int(H*S*.55),cx+18*S,int(H*S*.57)],fill=(10,70,50))
    d.arc([cx-45*S,int(H*S*.60),cx+45*S,int(H*S*.68)],20,160,fill=(10,70,50),width=5*S)
    # cowboy hat
    hy=int(H*S*.17)
    d.ellipse([cx-300*S,hy-20*S,cx+300*S,hy+60*S],fill=(120,70,30))
    d.rounded_rectangle([cx-130*S,hy-150*S,cx+130*S,hy+20*S],radius=50*S,fill=(150,90,40))
    d.rectangle([cx-130*S,hy-30*S,cx+130*S,hy+10*S],fill=(40,20,10))
    d.ellipse([cx-300*S,hy-5*S,cx+300*S,hy+60*S],outline=(90,50,20),width=4*S)
    im.resize((W,H),Image.LANCZOS).save(path)

def cosmic(path,W=800,H=800):
    S=2; im=vgrad(W*S,H*S,[(0,(5,5,30)),(0.5,(60,20,110)),(1,(220,60,140))]); d=ImageDraw.Draw(im)
    rnd=random.Random(5)
    for _ in range(200):
        x,y=rnd.randrange(W*S),rnd.randrange(int(H*S*.7)); r=rnd.choice([1,2,2,3]); d.ellipse([x-r,y-r,x+r,y+r],fill=(255,255,240))
    # planet with ring
    px,py,pr=int(W*S*.35),int(H*S*.38),int(W*S*.17)
    d.ellipse([px-pr,py-pr,px+pr,py+pr],fill=(255,170,60))
    for i in range(6):
        y=py-pr+int(pr*(0.25+i*.3)); d.arc([px-pr,y-10*S,px+pr,y+10*S],0,180,fill=(230,110,40),width=4*S)
    d.ellipse([px-pr*1.7,py-pr*.3,px+pr*1.7,py+pr*.3],outline=(255,230,160),width=6*S)
    d.ellipse([px-pr,py-pr,px+pr,py+pr],outline=(255,170,60),width=1)
    # horizon waves
    for k,col in enumerate([(70,20,90),(40,12,60),(15,8,30)]):
        base=H*S*(.72+k*.07); pts=[(0,H*S)]
        for x in range(0,W*S+1,20): pts.append((x,base+math.sin(x/(180+k*60)+k)*30*S))
        pts.append((W*S,H*S)); d.polygon(pts,fill=col)
    im.resize((W,H),Image.LANCZOS).save(path)

mesa("sample_mesa.png"); alien("sample_alien.png"); cosmic("sample_planet.png")
