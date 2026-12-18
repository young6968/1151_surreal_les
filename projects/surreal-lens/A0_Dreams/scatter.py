import pymupdf as f, json, numpy as np
from pathlib import Path
from PIL import Image
D=Path('../SurrealLens_V4_Gallery_Export')
V=sorted((D/'v9').glob('*/after.jpg'))
out=Path('A0_Dreams')
a=json.load(open('old_scores.json',encoding='utf8'))
doc=f.open();u=72/25.4;p=doc.new_page(width=1189*u,height=841*u)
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
for i in [3,4,7,10,11,14,15,16,20,22,23,24,25,26,30,31,32,33,35,36,37,38,41,42,44,49,52,54,55,56,58,64,65,66,67,68,71,74,77,81,84,88,92,93,95,96,97,102,103,105,109,110,111,112,115,119]:
 r=a['items'][i-1];scores=sorted([(v,k['name']) for v,k in zip(r['p'],a['labels']) if v],reverse=True)
 w=rng.integers(60,119)
 add(D/'TRANSFORMED'/Path(r['f']).name,w,'    '.join(n+' '+str(v) for v,n in scores[:1+int(w>78 and rng.random()<.74)]))
items=items[:4]+[(path,w*.85,h*.85,s,l) for path,w,h,s,l in items[4:]]
size=np.array([[max(w+6,66),h+19+len(lines)*7] for _,w,h,s,lines in items])
xy=rng.normal([595,420],[245,153],size.shape)
xy[:4]=[[368,280],[811,520],[275,590],[780,174]]
xy[:4]=[[352,241],[786,586],[236,551],[836,217]]
for i in range(4,len(items)):
 candidates=rng.uniform([23,20]+size[i]/2,[1166,821]-size[i]/2,(3500,2))
 delta=abs(candidates[:,None]-xy[:i])-(size[i]+size[:i])/2
 valid=candidates[(delta.max(axis=2)>=0).all(axis=1)]
 if not len(valid):
  print('count',i);items=items[:i];break
 target=rng.normal([594,420],[246,157])
 xy[i]=valid[(((valid-target)/[1.4,1])**2).sum(axis=1).argmin()]
def label(x,y,s,h):
 p.insert_text(((x-font.text_length(s,fontsize=h)/2)*u,y*u),s,fontsize=h*u,fontname='jh',color=(.11,.12,.12))
for (x,y),(path,w,h,s,lines),(_,height) in zip(xy,items,size):
 top=y-height/2+2
 p.insert_image(f.Rect((x-w/2)*u,top*u,(x+w/2)*u,(top+h)*u),filename=str(path))
 label(x,top+h+10,s,7.2)
 for j,l in enumerate(lines):label(x,top+h+19+j*7,l,5.2)
doc.subset_fonts();doc.save(out/'Dreams_A0_v2.pdf',garbage=4,deflate=True)
doc=f.open(out/'Dreams_A0_v2.pdf')
for scale,name in [(1,'proof2'),(3,'preview2')]:
 doc[0].get_pixmap(matrix=f.Matrix(scale/u,scale/u)).save(out/(name+'.png'))

