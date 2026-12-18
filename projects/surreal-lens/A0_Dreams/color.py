import pymupdf as f, json, numpy as np
from pathlib import Path
from PIL import Image
D=Path('../SurrealLens_V4_Gallery_Export')
V=sorted((D/'v9').glob('*/after.jpg'))
out=Path('A0_Dreams')
a=json.load(open('old_scores.json',encoding='utf8'))
doc=f.open();u=72/25.4;p=doc.new_page(width=1189*u,height=841*u)
paper=(1,.989,.959)
p.draw_rect(p.rect,color=None,fill=paper)
font=f.Font(fontfile='C:/Windows/Fonts/msjh.ttc')
p.insert_font(fontname='jh',fontbuffer=font.buffer)
rng=np.random.default_rng(53)
items=[]
def add(path,w,score,*lines):
 W,H=Image.open(path).size
 items.append((path,w,w*H/W,score,lines))
add(V[27],127,'借天 57    放聲 51','地板裂成斜面，雲霧湧進窗格。','同行的人縮成一個小點，獨自面對整座城。')
add(V[28],123,'放聲 57    繞遊 54','人群散去，滿地尖角朝著不同方向。','只剩一個人，在尖角之間找路。')
add(V[29],113,'自展 57    篩光 56','一起讀書的人消失了，桌邊長出陌生的植物。','光落在空位上，讓人想起曾坐在對面的人。')
add(V[30],155,'借天 57    篩光 31','敞開的大廳在夢裡合攏，成了一艘巨船。','水托住了整座建築，也把岸上的人隔開了。')
for i,w,s in [(31,93,'借天 57    繞遊 49'),(33,74,'展人 85'),(14,72,'穿堂 57    留人 51'),(22,80,'展人 58'),(23,89,'留人 73'),(17,69,'展人 57')]:add(V[i],w,s)
for i in [3,4,7,10,11,14,15,16,20,22,23,24,25,26,30,31,32,33,35,36,37,38,41,42,44,49,52,54,55,56,58,64,65,66,67,68,71,74,77,81,84,88,92,93,95,96,97,102,103,105,109,110,111,112,115,119,2,5,8,9,17,27,40,43,45,46,47,48,50,51,53,61,62,63,69,70,72,76,82,86,87,89,90,91,94,99,100,101,104,114,120]:
 extra={17:(5,'自展 57  留人 45'),27:(20,'放聲 60  借天 42'),46:(0,'自展 59  穿堂 45'),47:(7,'留人 58  散架 55'),48:(3,'自展 56  展人 39'),51:(12,'放聲 75  展人 71'),63:(19,'散架 57'),76:(32,'自展 100  留人 81'),94:(18,'借天 86'),99:(24,'展人 57  繞遊 55')}
 if i in extra:
  j,s=extra[i];add(V[j],rng.integers(82,116),s);continue
 i=dict(zip([2,5,10,43,45,50,58,62,64,77,86,87,89,90,91,93,100,114,120],[1,6,13,18,19,21,28,34,39,60,73,75,83,85,98,106,107,108,117])).get(i,i)
 r=a['items'][i-1];scores=sorted([(v,k['name']) for v,k in zip(r['p'],a['labels']) if v],reverse=True)
 w=rng.integers(60,119)
 add(D/'TRANSFORMED'/Path(r['f']).name,w,'    '.join(n+' '+str(v) for v,n in scores[:1+int(w>78 and rng.random()<.92)]))
items=[(path,w*k,h*k,s.replace('    ','  '),l) for j,(path,w,h,s,l) in enumerate(items) for k in [1.02 if j<4 else .83]]
boxes=[];caps=[];placed=[]
for i,(path,w,h,s,lines) in enumerate(items):
 cw=max([font.text_length(s,fontsize=11.6)]+[font.text_length(l,fontsize=5.1) for l in lines])+5
 ch=15+len(lines)*7
 if i<4:x,y=np.array([[399,276],[758,537],[303,522],[817,292]])[i]
 else:
  q=rng.uniform([54+w/2,53+h/2],[1135-w/2,788-h/2-ch],(6500,2))
  b=np.array(boxes);c=np.array(caps)
  def area(q,w,h,b):
   return np.maximum(0,np.minimum((b[:,2:]+[w,h])/2-abs(q[:,None]-b[:,:2]),np.minimum([w,h],b[:,2:]))).prod(2)
  ov=area(q,w,h,b)
  qt=q+[0,(h+ch)/2]
  co=area(qt,cw,ch,c)
  cost=((q-[594,420])/[480,300])**2
  score=cost.sum(1)+np.maximum(ov/np.minimum(w*h,b[:,2]*b[:,3])-.23,0).sum(1)*16+co.sum(1)*5+area(q,w,h,c).sum(1)*.0012+area(qt,cw,ch,b).sum(1)*.00085
  score+=rng.random(len(q))*.13
  j=score.argmin();x,y=q[j]
  if co[j].sum():print('collision',i)
 boxes.append([x,y,w,h]);caps.append([x,y+(h+ch)/2,cw,ch])
 r=f.Rect((x-w/2)*u,(y-h/2)*u,(x+w/2)*u,(y+h/2)*u)
 p.draw_rect(r,color=(1,1,1),width=6)
 p.insert_image(r,filename=str(path))
def label(x,y,s,h):
 p.insert_text(((x-font.text_length(s,fontsize=h)/2)*u,y*u),s,fontsize=h*u,fontname='jh',color=(.06,.06,.06))
for (x,y,w,h),(_,_,_,s,lines) in zip(caps,items):
 top=y-h/2
 p.draw_rect(f.Rect((x-w/2)*u,top*u,(x+w/2)*u,(top+h)*u),fill=paper,color=None)
 label(x,top+12.3,s,11.6)
 for j,l in enumerate(lines):label(x,top+20+j*7,l,5.1)
doc.subset_fonts();doc.save(out/'Dreams_A0_v5.pdf',garbage=4,deflate=True)
doc=f.open(out/'Dreams_A0_v5.pdf')
for scale,name in [(1,'proof5'),(3,'preview5')]:
 doc[0].get_pixmap(matrix=f.Matrix(scale/u,scale/u)).save(out/(name+'.png'))
