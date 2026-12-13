"""Generate UV channels and a repeatable height/normal atlas for the miniature."""
import numpy as np, cv2, random as r
from PIL import Image,ImageDraw
r.seed(327)
rn,ri,ch=r.random,r.randint,r.choice
W,H=8192,4096
img=Image.new('L',(W,H),155);d=ImageDraw.Draw(img)
lights=Image.new('L',(W,H));L=ImageDraw.Draw(lights)
def rect(x,y,w,h,c):d.rectangle((x,y,x+w-1,y+h-1),min(255,max(0,int(c))))
def band(y,h,base):
 x=-ri(10,110)
 while x<W:
  w=ch([ri(16,54),ri(20,300),ri(90,440)])
  c=base+ch([-58,-21,-15,-8,0,8,11,14,18])
  rect(x,y,w,h,c)
  xx=x
  while xx<x+w:
   ww=min(x+w-xx,ch([ri(2,8),ri(16,62),ri(12,150)]))
   dark=rn()<.21
   val=c+ri(-16,14)-dark*ri(21,62)
   rect(xx,y,ww,h,val)
   if rn()<.75:rect(xx,y,1,h,val-ri(45,99))
   if rn()<.22:
    for s in range(xx,xx+ww,ri(3,8)):rect(s,y,1,h,val-ri(16,80))
   if rn()<.65:
    for _ in range(ri(1,6)):
     sy=ri(0,h-1)
     rect(xx,y+sy,ww,min(h-sy,ri(1,10)),val+ri(-39,26))
   if ww>6 and rn()<.42:
    for j in range(ri(1,4)):
     k=y+ri(0,h-1)
     for a in range(xx+2,xx+ww-1,ri(3,8)):
      if rn()<.5:L.rectangle([a,k,a+ch([0,0,1]),k],ri(70,255))
   xx+=ww
  if rn()<.24 and h>4:rect(x,y+ri(1,h-2),w,1,ri(60,133))
  x+=w
 rect(0,y,W,1,base*.42)
 if h>8:rect(0,y+1,W,1,base+27)
for s in [-1,1]:
 y=H//2; i=0
 while 0<=y<H:
  h=([20,13,35,18,53,44,19,84,38,51,29,100,47,19,70,26,80,30,30,89,20,90,44,60][i] if i<24 else ri(23,66))
  base=ch([136,152,156,160,169,180,185])
  if i in (0,1,3,6,9,10,12,15,18,20):base=ch([104,111,118,124])
  if i in (2,4,7,11,14,19):base=185
  band(y-h if s==-1 else y,h,base)
  y+=s*h;i+=1
for i in range(7200):
 x,y=ri(0,W),ri(0,H)
 w,h=ri(1,85),ri(1,4)
 if rn()<.6:rect(x,y,w,h,ri(60,200))
 if rn()<.14:
  for a in range(x,x+w,ri(2,5)):L.point((a,y),ri(118,255))
img.save('hull.png',optimize=True);lights.save('lights.png',optimize=True)
N=2048
m=np.zeros((N,N),np.uint8)+20
a=np.zeros_like(m)+80
def box(x,y,w,h,z,g):
 if w<1 or h<1:return
 m[y:y+h,x:x+w]=min(255,z);a[y:y+h,x:x+w]=min(255,g)
def panel(x,y,w,h,z,lvl):
 if w<3 or h<3:return
 shade=ri(115,206)
 box(x,y,w,h,z,shade)
 if lvl and w*h>160 and rn()<.88:
  if w>h:
   q=ri(w//4,w*3//4)
   panel(x+1,y+1,q-2,h-2,z+ri(12,45),lvl-1);panel(x+q,y+1,w-q-1,h-2,z+ri(12,42),lvl-1)
  else:
   q=ri(h//4,h*3//4)
   panel(x+1,y+1,w-2,q-2,z+ri(9,43),lvl-1);panel(x+1,y+q,w-2,h-q-1,z+ri(6,45),lvl-1)
 elif rn()<.6:
  if rn()<.35:
   for i in range(x+2,x+w-2,ri(3,5)):box(i,y+2,1,h-4,z+ri(5,45),ri(91,211))
  else:
   for _ in range(ri(2,8)):
    u,v=ri(1,w-1),ri(1,h-1)
    box(x+u,y+v,ri(1,max(1,w-u-1)),ri(1,max(1,h-v-1)),z+ri(8,40),ri(72,208))
y=0
while y<N:
 h=min(ri(19,116),N-y);x=0
 while x<N:
  w=min(ri(18,122),N-x)
  panel(x+1,y+1,w-1,h-1,ri(33,98),ri(2,6))
  x+=w
 y+=h
z=m.astype('f')/255
o=np.zeros_like(z)
for blur in (3,7,15,33):o+=np.maximum(0,cv2.blur(z,(blur,blur))-z)
z=cv2.GaussianBlur(z,(3,3),.54)
dx=(np.roll(z,1,axis=1)-np.roll(z,-1,axis=1))*2
dy=(np.roll(z,-1,axis=0)-np.roll(z,1,axis=0))*2
den=np.sqrt(1+dx*dx+dy*dy)
im=np.stack([128+126*dx/den,128+126*dy/den,(a*.84+36)*np.exp(-2.2*o)],axis=-1)
Image.fromarray(np.uint8(np.clip(im,0,255))).save('detail.png')
Image.fromarray(m).save('height.png')
