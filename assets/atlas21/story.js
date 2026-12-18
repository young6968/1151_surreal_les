const atlasStyle=document.createElement('style');
atlasStyle.textContent='.atlas21-open #filewarn{display:none}@media(max-width:820px){.atlas21-open #fsBtn{top:6px;bottom:auto}}';
document.head.append(atlasStyle);
(()=>{
const host=document.querySelector('#atlas21'), root=host.attachShadow({mode:'open'});
const base=new URL('.',document.currentScript.src);
const boxes={all:[0,0,1189,841],floor:[181,13,164,138],card:[182.8,390.8,54.4,30.4],key:[513,414,163,131],green:[169,93,441,187],pair:[1007,286,180,339],blue:[175,384,286,142]};
const scenes=[
 ['all','',[],1200,'aboveGround'],
 ['all','397 筆空間紀錄<br>× 9 個母題<br>× 2 種判讀方式',[],4200],
 ['floor','',[],2800],
 ['card','key',[],3200],
 ['card','空間潛力',[['black','空間潛力濃度'],['ring','空間潛力 80'],['solid','空間潛力 100']],5000],
 ['green','',[],3500],
 ['card','實際經驗',[['fill','借天　7 組'],['stay','留人　6 組'],['outline','繞遊　2 組'],['light','篩光　1 組']],7000],
 ['card','借天',[],4100,'potential'],
 ['card','借天',[],4500,'mean'],
 ['card','借天',[],4000,'convert'],
 ['card','借天',[],3400,'compare'],
 ['all','',[],5500,'aboveGround']
];
root.innerHTML=`<style>
:host{background:white!important;color:#101512;font:400 16px/1.5 "Microsoft JhengHei",sans-serif}
*{box-sizing:border-box}
#lens,#plane,#plane img,aside{position:absolute}
#lens{overflow:hidden}
#plane{transform-origin:0 0;width:1189px;height:841px}
#plane img{display:block}
aside{display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:1.5vh;font-size:clamp(14px,1.17vw,26px)}
aside img{width:100%;max-height:100%;object-fit:contain}
h2{font-size:clamp(25px,2.5vw,62px);margin:0;letter-spacing:.04em;font-weight:600}
p{margin:0 0 2vh;font-size:1.1em;line-height:1.8}
small{font-size:.85em;color:#57615c}
.legend{display:flex;flex-direction:column;gap:inherit;width:max-content;max-width:100%}.row{display:flex;align-items:center;gap:1em}
i{display:grid;place-items:center;width:2em;height:2em;font:bold 1em monospace;flex:none;font-style:normal}
.ring,.solid{border-radius:50%;border:2px solid #31c600}.solid{background:#78ff2e}
.light,.outline{color:#0042f8}.light,.outline{border:2px solid}.fill,.stay{color:white;background:#0042f8}
.line,.dash{border-top:2px solid #31c600;height:0;width:3em}.dash{border-top-style:dashed}
.dot:before{content:'';width:.7em;height:.7em;border-radius:50%;border:1px solid #88988b}
.slash:before{content:'';width:1.7em;border-top:1px solid;transform:rotate(-45deg)}
.curve{width:3em;height:1.1em;border-bottom:2px solid #0042f8;border-radius:0 0 50% 50%}
:host{cursor:pointer;user-select:none;touch-action:manipulation}@media(max-aspect-ratio:1/1){aside{align-items:center;gap:.65vh;font-size:clamp(12px,1.8vh,20px)}p{text-align:center;margin:0}h2{font-size:3vh}}
@media(max-height:530px){aside{font-size:12px;gap:3px}h2{font-size:20px}p{margin:0}}
#lens[data-focus]::after{content:'';position:absolute;top:23%;height:25%;left:43%;width:23%;box-shadow:0 0 0 200vmax #ffffffcf;pointer-events:none}
#lens[data-focus=potential]::after{width:13.2%}
#lens[data-focus=mean]::after,#lens[data-focus=convert]::after{left:56.4%;width:10%}
.calc{display:grid;gap:1.3vh;font-variant-numeric:tabular-nums;width:100%}
.eq{font:500 clamp(17px,1.6vw,36px)/1.5 Consolas,monospace;display:flex;align-items:center;gap:.45em;white-space:nowrap}
.calc small{font-size:.94em}
.scores{display:grid;grid-template-columns:repeat(7,1fr);color:#0042f8;font:bold 1.4em/1.6 Consolas,monospace;text-align:center;border-block:1px solid #d7dde6}
@media(max-aspect-ratio:1/1){.calc{justify-items:center;gap:.8vh}.scores{width:min(92%,340px)}}
@media(max-height:550px){.calc{gap:3px}.eq{font-size:15px}}
</style><div id="lens"><div id="plane"></div></div><aside></aside>`;
const q=s=>root.querySelector(s),plane=q('#plane'),lens=q('#lens'),aside=q('aside');
let n=0,active=false,playing=true,loaded=false,timer=null,deadline,remaining=scenes[0][3];
const signs={black:'60',ring:'80',solid:'100',fill:'71',stay:'70',outline:'40',light:'80'};
function preload(){
 if(loaded)return;loaded=true;
 for(const [k,[x,y,w,h]] of Object.entries(boxes)){
 const img=new Image();img.src=new URL(k+'.png',base);img.alt='';img.style.cssText='left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px';img.id=k;plane.append(img);
 }
}
function render(animate=true){
 const [k,title,rows]=scenes[n],gk=(n===3||n===4)?'all':k,W=host.clientWidth,H=host.clientHeight,portrait=W<=H,above=scenes[n][4]==='aboveGround',full=above||k==='floor'||k==='green',pair=k==='pair';
 let [x,y,w,h]=above?[9,10,1171,630]:boxes[gk],lw=W*(full?.94:portrait?.89:pair?.42:.56),lh=H*(full?.966:portrait?.44:.78);
 const s=Math.min(lw/w,lh/h),a=w*s,b=h*s;
 const left=(full||portrait?W*.5:pair?W*.31:W*.34)-a/2,top=(full?H*.5:portrait?H*.265:H*.462)-b/2;
 const motion=animate?'1.05s cubic-bezier(.65,0,.22,1)':'0s';
 lens.style.cssText='transition:all '+motion+';left:'+left+'px;top:'+top+'px;width:'+a+'px;height:'+b+'px';
 plane.style.transition='transform '+motion;
 plane.style.transform='scale('+s+') translate('+(-x)+'px,'+(-y)+'px)';
 for(const img of plane.children)img.style.visibility=img.id==='all'||img.id===k?'visible':'hidden';
 aside.style.cssText=portrait?'left:5%;top:49%;width:90%;height:39%':'left:'+(pair?57:66)+'%;top:7%;width:29%;height:78%';
 let html=title==='key'?'<img alt="" src="'+new URL('key.png',base)+'">':title?'<h2>'+title+'</h2>':'';
 if(n===1)html+='<small>空間潛力（建築圖面）<br>實際經驗（照片紀錄）</small>';
 if(n===4)html+='<p>建築提供了什麼可能？<br><small>全館建築圖面 ／ 已評分 1,345 格</small></p>';
 if(n===6)html+='<p>我在現場感受、觀察到了什麼？<br><small>2E22 照片紀錄｜框內數字為實際經驗濃度<br>實心框 ≥ 3 組　空心框 1–2 組</small></p>';
 const step=full?null:scenes[n][4];
 if(step){
  lens.dataset.focus=step;
  const scores=[4,4,2,4,3,3,5],sum=scores.reduce((a,b)=>a+b,0),mean=sum/scores.length;
  const green='<i class="ring">80</i>',blue='<i class="fill">'+Math.round(mean*20)+'</i>';
  const calc={
   potential:'<b>空間潛力 · 建築圖面</b><small>日光可達多組座席，評為 4 級</small><small>滿分 5 級換算為 100 分，每級 20 分</small><div class="eq">4 × 20 = '+green+'</div>',
   mean:'<b>實際經驗 · 7 組照片紀錄</b><small>每組評分 0–5 級</small><div class="scores">'+scores.map(x=>'<span>'+x+'</span>').join('')+'</div><div class="eq">'+scores.join('+')+' = '+sum+'</div><div class="eq">'+sum+' ÷ 7 ≈ '+mean.toFixed(2)+'</div>',
   convert:'<b>實際經驗 · 換算為百分制</b><small>7 組合計 25 分，每級 20 分</small><div class="eq">(25 ÷ 7) × 20</div><div class="eq">≈ '+(mean*20).toFixed(2)+'</div><div class="row">'+blue+'<span>四捨五入至整數</span></div>',
   compare:'<div class="row">'+green+'<span>空間潛力　4 × 20</span></div><div class="row">'+blue+'<span>實際經驗　(25 ÷ 7) × 20</span></div>'
  };
  html+='<div class="calc">'+calc[step]+'</div>';
 }else delete lens.dataset.focus;
 aside.innerHTML=html+(rows.length?'<div class="legend">'+rows.map(([c,t])=>'<div class="row">'+(c?'<i class="'+c+'">'+(signs[c]||'')+'</i>':'')+'<span>'+t+'</span></div>').join('')+'</div>':'');
 if(step&&motion!=='0s')aside.animate([{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:340});
 else if(motion!=='0s')aside.animate([{opacity:0},{opacity:0,offset:.62},{opacity:1}],{duration:1550});
}
function sync(){
 const run=playing&&active&&!document.hidden;
 host.setAttribute('aria-label',playing?'暫停':'繼續播放');
 for(const el of [lens,plane,aside]){
  for(const a of el.getAnimations()){
   if(!run && a.playState==='running')a.pause();
   else if(run && a.playState==='paused')a.play();
  }
 }
 if(!run && timer!==null){
  clearTimeout(timer);timer=null;remaining=Math.max(0,deadline-performance.now());
 }else if(run && timer===null){
  deadline=performance.now()+remaining;
  timer=setTimeout(()=>{
   timer=null;
   // The closing overview also serves as the next opening.
   n=n+1>=scenes.length?1:n+1;
   remaining=scenes[n][3];render();sync();
  },remaining);
 }
}
host.tabIndex=0;
host.setAttribute('role','button');
host.motion=d=>{
 if(!d){playing=!playing;sync();return}
 clearTimeout(timer);timer=null;
 n=(n+d+scenes.length)%scenes.length;


 remaining=scenes[n][3];
 aside.getAnimations().forEach(anim=>anim.cancel());
 for(const el of [lens,plane])el.getAnimations().forEach(anim=>anim.cancel());
 render(playing);sync();
};
host.addEventListener('keydown',e=>{
 if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();if(!e.repeat)host.motion(0)}
});
document.addEventListener('visibilitychange',sync);
new IntersectionObserver(entries=>{
 const e=entries[entries.length-1];
 if(active===(e.intersectionRatio>=.55))return;
 active=e.intersectionRatio>=.55;
 document.body.classList.toggle('atlas21-open',active);
 if(active){
  if(!loaded)preload();
  if(playing){
   clearTimeout(timer);timer=null;n=0;remaining=scenes[0][3];
   aside.getAnimations().forEach(a=>a.cancel());
   render(false);
   void plane.offsetWidth;
   lens.getAnimations().forEach(anim=>anim.cancel());
   lens.animate([{transform:'scale(.78)',opacity:.25},{transform:'scale(1)',opacity:1}],{duration:950,easing:'ease-out'});
   aside.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:650});
  }
 }
 sync();
},{threshold:[0,.55]}).observe(host);
new IntersectionObserver(([e],observer)=>{
 if(e.isIntersecting){preload();observer.disconnect()}
},{rootMargin:'150% 0px'}).observe(host);
new ResizeObserver(()=>{if(loaded&&active)render(false)}).observe(host);
})();
