# Makes the book covers on the home page: each city's old map, aged, plus the compass and the leather spine.
# Run it in a folder that holds the source pictures. Each came from tile.loc.gov as
#   https://tile.loc.gov/image-services/iiif/<service>/pct:<region>/,1400/0/default.jpg
#   raw-no    service:gmd:gmd401:g4014:g4014n:ct000243          43.6,5.2,40,79
#   raw-chi   service:gmd:gmd410:g4104:g4104c:ct003485          11,26,79,71
#   raw-ny    service:gmd:gmd380:g3804:g3804n:ct002003          3,15,50,75   (size 1900,)
#   raw-balt  service:gmd:gmd384:g3844:g3844b:wd000016          35,5,52,90
#   raw-stl   service:gmd:gmd416:g4164:g4164s:la002007          30,4,45,86
#   raw-mem   service:gmd:gmd396:g3964:g3964m:la002025          38,4,42,92
#   raw-nat   service:gmd:gmd398m:g3984m:g3984nm:g3984nm_g044971886:04497_1886-0001   5,20,46,58
#   rose2     service:gmd:gmdatlases:98:68:72:06:98687206:ca000016   59.5,31,24.5,34   (size 900,)
#   blank     the same page                                     8,10,39,80
#   raw-bind  service:gmd:gmdatlases:98:68:72:06:98687206:ca000001   5,4,92,93
# The wide maps on the city pages, each at size 2000, :
#   wide-chi 11,33,79,32   wide-ny 1,7,60,88   wide-balt 6,26,80,64   wide-stl 3,16,94,66   wide-mem 3,20,94,66   wide-nat 4,34,56,27
# New Orleans has a finished cover of its own (cutout.py), so its cover from here isn't used.
# For a new city, add its map to C and a book in site/index.html, and credit it in site/attributions.html.
import pathlib
from PIL import Image,ImageChops,ImageDraw,ImageFilter,ImageEnhance
import numpy as np
O=str(pathlib.Path(__file__).parent.parent/'site/img/atlas')+'/'
W,H=800,1200
paper=Image.open('blank.jpg').convert('RGB').resize((W,H)); p=np.asarray(paper).astype(float)
p=p/np.percentile(p,75,axis=(0,1))*np.array([243,226,186]); 
yy,xx=np.mgrid[0:H,0:W]; d=np.maximum(abs(xx/W-.5),abs(yy/H-.5)*1.02)*2
n=np.asarray(Image.fromarray((np.random.default_rng(4).random((14,10))*255).astype('uint8')).resize((W,H),Image.BICUBIC)).astype(float)/255
e=np.clip((d-.72+(n-.5)*.35)/.5,0,1)[...,None]
burn=1-e*(1-np.array([.60,.36,.33]))
# city: file, left share of the crop to skip, zoom
C={'new-orleans':('no',.1),'chicago':('chi',.28),'new-york':('ny',0),'baltimore':('balt',.05),'st-louis':('stl',.2),'memphis':('mem',.35),'natchez':('nat',0)}
for name,(f,x) in C.items():
    m=Image.open(f'raw-{f}.jpg').convert('RGB')
    if f=='ny': m=m.rotate(90,expand=True); m=m.crop((60,560,820,1700))
    if f=='chi': m=m.crop((0,60,1057,1300))
    w=min(m.width,int(m.height*W/H)); h=int(w*H/W); l=int((m.width-w)*(x/.5 if x<.5 else 1)) if x else 0
    m=m.crop((l,(m.height-h)//2,l+w,(m.height-h)//2+h)).resize((W,H),Image.LANCZOS)
    a=np.asarray(ImageEnhance.Contrast(ImageEnhance.Color(m).enhance(.8)).enhance(1.05)).astype(float)
    a=a/np.percentile(a,92,axis=(0,1)).clip(150)
    out=(np.clip(a,0,1.02)*p*burn).clip(0,255).astype('uint8')
    Image.fromarray(out).save(O+f'cover-{name}.webp',quality=70,method=6)
r=Image.open('rose2.jpg').convert('RGB'); cx,cy,R=451,459,398
k=4; mask=Image.new('L',(900*k,927*k),0); ImageDraw.Draw(mask).ellipse([(cx-R)*k,(cy-R)*k,(cx+R)*k,(cy+R)*k],fill=255); mask=mask.resize((900,927),Image.LANCZOS)
r.putalpha(mask); r=r.crop((cx-R-2,cy-R-2,cx+R+2,cy+R+2)).resize((520,520),Image.LANCZOS); r.save(O+'compass.webp',quality=82,method=6)
b=Image.open('raw-bind.jpg').convert('RGB'); b.crop((60,150,160,1250)).resize((110,1210)).save(O+'leather.webp',quality=70,method=6)
# The atlas has a modern toy compass set into the middle. Cover it with the paper beside it and our red X.
c=Image.open('rose2.jpg').convert('RGB'); k=4; S2=150; x0,y0=451-S2//2,459-S2//2
patch=Image.open('blank.jpg').convert('RGB').crop((250,500,400,650)).resize((S2,S2)).resize((S2*k,S2*k))
m=Image.new('L',(S2*k,S2*k),0); ImageDraw.Draw(m).ellipse([0,0,S2*k-1,S2*k-1],fill=255); d=ImageDraw.Draw(patch)
d.ellipse([6,6,S2*k-7,S2*k-7],outline=(60,38,26),width=14)
a,z=int(S2*k*.3),int(S2*k*.7)
for l in ([(a,a),(z,z)],[(z,a),(a,z)]): d.line(l,fill=(190,24,30),width=62)
c.paste(patch.resize((S2,S2),Image.LANCZOS),(x0,y0),m.resize((S2,S2),Image.LANCZOS)); c.putalpha(mask)
c.crop((cx-R-2,cy-R-2,cx+R+2,cy+R+2)).resize((520,520),Image.LANCZOS).save(O+'compass.webp',quality=84,method=6)

# The wide maps for the city pages, the New Orleans sheet at the same size so its pins still fit, and the stained paper behind its title.
def stained(w,h,edge,reach):
    q=np.asarray(Image.open('blank.jpg').convert('RGB').rotate(90,expand=True).resize((w,h))).astype(float)
    q=q/np.percentile(q,75,axis=(0,1))*np.array([243,226,186])
    yy,xx=np.mgrid[0:h,0:w]; near=np.minimum(np.minimum(xx,w-xx),np.minimum(yy,h-yy))/reach
    n=np.asarray(Image.fromarray((np.random.default_rng(7).random((9,18))*255).astype('uint8')).resize((w,h),Image.BICUBIC)).astype(float)/255
    e=np.clip(1-near+(n-.5)*.8,0,1)[...,None]*edge
    return q*(1-e*(1-np.array([.60,.36,.33])))
def aged(src,out,w,h,edge,reach,color=.8):
    m=Image.open(src).convert('RGB')
    if out!='sheet-aged':
        k=min(m.width/w,m.height/h); cw,ch=int(w*k),int(h*k); l=(m.width-cw)//2; u=(m.height-ch)//2; m=m.crop((l,u,l+cw,u+ch))
    a=np.asarray(ImageEnhance.Color(m.resize((w,h),Image.LANCZOS)).enhance(color)).astype(float)
    a=a/np.percentile(a,92,axis=(0,1)).clip(150)
    Image.fromarray((np.clip(a,0,1.02)*stained(w,h,edge,reach)).clip(0,255).astype('uint8')).save(O+out+'.webp',quality=66,method=6)
for name,f in {'chicago':'chi','new-york':'ny','baltimore':'balt','st-louis':'stl','memphis':'mem','natchez':'nat'}.items(): aged(f'wide-{f}.jpg','map-'+name,1800,810,.95,190)
aged(O+'sheet.webp','sheet-aged',2004,972,.8,110,.9)
Image.fromarray(stained(1600,520,.8,120).clip(0,255).astype('uint8')).save(O+'parchment.webp',quality=60,method=6)
