import pymupdf as f
from pathlib import Path
from PIL import Image
D=Path('../SurrealLens_V4_Gallery_Export')
V=sorted((D/'v9').glob('*/after.jpg'))
out=Path('A0_Dreams')
doc=f.open();u=72/25.4;p=doc.new_page(width=1189*u,height=841*u)
ink=(.14,.16,.16);grey=(.28,.36,.36)
for k,n in [('song','mingliu.ttc'),('mono','cour.ttf'),('it','timesi.ttf'),('roman','times.ttf')]:
 p.insert_font(fontname=k,fontfile='C:/Windows/Fonts/'+n)
def t(x,y,s,h,k='song',c=ink):
 p.insert_text((x*u,y*u),s,fontsize=h*u,fontname=k,color=c)
def line(x,y,z):
 p.draw_line((x*u,y*u),(z*u,y*u),width=.85,color=grey)
t(39,34,'S U R R E A L   L E N S     /     T A I C H U N G',5.4,'mono',grey)
t(38,93,'綠美圖的十場夢',34)
t(306,92,'Ten Dreams',24,'it')
t(585,63,'散步的人、看展的人和讀者，走進同一座綠美圖。',8.6)
t(585,82,'在夢裡，天氣穿過屋頂，書架也有了自己的去處。',8.6)
t(1065,34,'FIELD NOTES   /   01',6.4,'mono')
t(1065,81,'母題濃度',7.2);t(1105,81,'0 — 100',7.5,'roman')
line(41,113,1148)
data=[
(42,41,172,183,'霧裡的入口','借天 70    穿堂 65','孩子跑過白柱，前面只剩一片霧。','走了好遠，還說不準哪一步算進了館。'),
(27,270,137,155,'窗下的城市','借天 57    放聲 51','地板碎成斜面，雲和城市湧進窗格。','同行的人縮成一個小點，獨自面對整座城。'),
(28,488,176,161,'散場以後','放聲 57    繞遊 54','人群散去，滿地尖角還朝著不同方向。','留下的人像在找一個能靠近誰的位置。'),
(29,730,146,173,'空席','自展 57    篩光 56','一起讀書的人消失了，桌邊長出陌生的植物。','光落在空位上，讓人想起曾經坐在對面的人。'),
(4,956,201,192,'樓上的天光','自展 70    篩光 60','一把椅子留在樓下，樓梯向天光升去。','坐在這裡，目光就能替人走完那段路。'),
(65,60,488,155,'兩個人的高度','借天 85    留人 55','兩把椅子並排停在雲端。','還沒有人坐下，彼此的距離已經定了。'),
(109,263,523,193,'書架之間','散架 75    借天 65','兩座書架讓出一條路，盡頭是天空。','找書的人走到這裡，也許會忘記書名。'),
(30,480,503,210,'浮在水上的大廳','借天 57    篩光 31','敞開的大廳在夢裡合攏，成了一艘巨船。','水托住了整座建築，也把岸上的人隔開了。'),
(31,738,475,168,'候車室裡的雲','借天 57    繞遊 49','雲漫過長椅，等候的人還站在原地。','像是下一班車會從腳下的天空駛來。'),
(33,952,484,148,'牆後的路','展人 85    借天 50','牆縫裡露出一截樓梯，幾個人影忽隱忽現。','他們看不見我，我卻像在看一場演出。')]
for j,(i,x,y,w,title,score,a,b) in enumerate(data):
 v=i in [27,28,29,30,31,33]
 path=V[i] if v else next((D/'TRANSFORMED').glob('SL%04d*'%i))
 W,H=Image.open(path).size;h=w*H/W
 p.insert_image(f.Rect(x*u,y*u,(x+w)*u,(y+h)*u),filename=str(path))
 Y=y+h+16
 print(i,Y+40)
 t(x,Y,'%02d'%(j+1),8,'it',grey);t(x+16,Y,title,9.6)
 t(x,Y+13,'濃度  '+score,6.1,'song',grey)
 t(x,Y+28,a,7);t(x,Y+39,b,7)
line(41,793,1148)
t(41,815,'綠美圖   /   夢境圖錄',6.5)
t(482,815,'Dream-work readings    /    02, 03, 04, 08',7.2,'it',grey)
t(1018,815,'SURREAL LENS   V4 + V9',5.8,'mono')
doc.subset_fonts();doc.save(out/'Ten_Dreams_A0.pdf',garbage=4,deflate=True)
doc=f.open(out/'Ten_Dreams_A0.pdf')
for s,name in [(1,'check'),(3,'preview')]:
 doc[0].get_pixmap(matrix=f.Matrix(s/u,s/u)).save(out/(name+'.png'))

