# Draws the sign faces. Output: signs.rgb, 12 textures of 1024x320 RGB.
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W,H=1024,320
F="C:/Windows/Fonts/arialbd.ttf"
def font(t,size,maxw):
    while True:
        f=ImageFont.truetype(F,size)
        if f.getlength(t)<=maxw: return f
        size-=2
def station(a,b,col):
    im=Image.new("RGB",(W,H),(17,12,38)); d=ImageDraw.Draw(im)
    d.rectangle((0,0,W,26),fill=col)
    d.rectangle((0,H-10,W,H),fill=col)
    d.ellipse((44,104,164,224),fill=(255,255,255)); d.ellipse((62,122,146,206),fill=col)
    f=ImageFont.truetype(F,62); t="H"
    d.text((104,164),t,font=f,fill=(255,255,255),anchor="mm")
    f=font(a,126,W-240); d.text((200,136),a,font=f,fill=(255,255,255),anchor="lm")
    f=font(b,62,W-240); d.text((203,240),b,font=f,fill=(196,181,253),anchor="lm")
    return im
def neon(t,col):
    im=Image.new("RGB",(W,H),(10,7,22)); g=Image.new("RGB",(W,H),0); d=ImageDraw.Draw(g)
    d.rounded_rectangle((22,22,W-22,H-22),44,outline=col,width=12)
    f=font(t,170,W-130); d.text((W/2,H/2+4),t,font=f,fill=col,anchor="mm")
    bl=g.filter(ImageFilter.GaussianBlur(20)); core=g.filter(ImageFilter.GaussianBlur(1))
    from PIL import ImageChops
    im=ImageChops.add(im,bl); im=ImageChops.add(im,core)
    d=ImageDraw.Draw(im); lt=tuple(int(c+(255-c)*.62) for c in col)
    d.text((W/2,H/2+4),t,font=f,fill=lt,anchor="mm")
    return im
P=(168,85,247);C=(34,190,238);R=(228,0,43)
T=[station("Flashing ROMs","on my old HTC",P),station("Guest services","and sales leadership",P),
   station("Per Scholas","cybersecurity training",P),station("Security+","CompTIA certified",P),
   station("Hornblower","IT technician since 2026",C),station("CySA+ or Azure","next stop",R),
   neon("SMART GLASSES",(34,211,238)),neon("ARCADE",(255,60,172)),neon("AI CHAT",(74,222,128)),
   neon("HOMELAB",(251,146,60)),neon("SLEEP AUDIO",(150,110,255))]
d0=Image.new("RGB",(W,H),(8,6,10)); d=ImageDraw.Draw(d0)
d.text((W/2,H/2),"HECZ LINE",font=font("HECZ LINE",190,W-60),fill=(255,176,60),anchor="mm"); T.append(d0)
open("signs.rgb","wb").write(b"".join(t.tobytes() for t in T))
s=Image.new("RGB",(W*3//2,H*4//2))
for i,t in enumerate(T): s.paste(t.resize((W//2,H//2)),((i%3)*W//2,(i//3)*H//2))
s.save("signs.png"); print(len(T))
