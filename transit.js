import {stations,bridges,tunnels,rail} from './transportData.js'
import {centerline,bores} from './crossings.js'
const tones={1:'#c43149',3:'#c79d21',4:'#6a438e',6:'#ca437f',7:'#e36f17',8:'#118ec3',9:'#419abe',10:'#9476b1',11:'#8c353b',12:'#148464',13:'#d777a3',15:'#a28359',19:'#bc5e11',23:'#bc5e11',市域:'#456997'}
const refs={
 ji:['德州路站及跨河桥施工公告','https://m.thepaper.cn/newsDetail_forward_32521874'],
 jiming:['东育路新建工程与衔接道路','https://www.jfdaily.com/wx/detail.do?id=1099807'],
 art:['申通建设集团 · 西工作井封顶','https://www.jfdaily.com/sgh/detail?id=4012590'],
 park:['世博文化公园 · 土建预留工程','https://admin.jcgcw.com/index/news/detail?id=71874'],
 sport:['市政府 · 东方体育中心站围护施工','https://www.shanghai.gov.cn/nw15343/20260120/ea5299cdb63b4abfb21ef35ebca2d2fe.html'],
 san:['三林南站开工信息','https://sh.bendibao.com/traffic/202579/299125.shtm'],
 ling:['19 号线施工进度汇总 · 非官方','https://www.sina.cn/news/detail/5271946174666437.html'],
 hua:['华泾镇政府工作报告','https://www.xuhui.gov.cn/xxgk/portal/article/detail?id=8a4c0c069a97abda019d427ad1e11a42'],
 sport23:['上海体育场站围护施工','https://www.jfdaily.com/sgh/detail?id=835015'],
 long:['徐汇区规资局 · 龙漕路及龙启路站','https://www.xuhui.gov.cn/zfjg_qzfbm_ghhzrzyj_bmdt/20261030/577303.html'],
 garden:['徐汇区 · 上海植物园站开工','https://www.xuhui.gov.cn/xwzx_zwxx/20240130/531353.html'],
 south:['23 号线工程进度汇总 · 非官方','https://ditiepi.com/thread-5745-1-1.html'],
 design:['市政府 · 23 号线初步设计及站名','https://www.shanghai.gov.cn/gwk/search/content/2d9b25a3bed24964a3739c117926ed58'],
 longshui:['市交通委 · 龙水南路隧道走向及北线','https://jtw.sh.gov.cn/xydt/20240415/57a060eb9ca44cd08bbffc4c625587cf.html'],
 southTube:['市交通委 · 浦东南线盾构','https://jtw.sh.gov.cn/xydt/20230703/2427d6b9192a4c1f912fc5137a38c1c5.html'],
 lupu:['上海市土木工程学会 · 卢浦大桥','https://www.cnssce.org/52/201102/1159.html'],
 xupu:['徐浦大桥 · 工程资料','https://www.china-qiao.com/ql02/shql005.htm'],
 nanpu:['南浦大桥 · 工程回顾','https://m.thepaper.cn/newsDetail_forward_15681180'],
 longhua:['上海市政总院 · 龙华港桥','https://smedi.scg.com.cn/scg_szzy_ylgccb/2021-06-04/Detail_165138.htm']
}
const num=n=>n==='市域'?'机场联络线':n+' 号线'
const workNote={park:'已实施车站土建预留工程，尚未开通换乘。',art:'已核对西工作井主体施工，站点位置按工程线位估算。',ling:'已见市政配套施工记录，主体进度待核。',hua:'两线纳入同一站统计。施工围挡和站位分别标注。',ji:'19 号线站址位于济明路、德州路交叉口以南，与跨川杨河桥同走廊。',south:'按一期批复工程名标注，施工依据含非官方工程进度记录。'}
export const catalog=[
 ...stations.map((s,i)=>({...s,id:'metro'+i,kind:'地铁',name:s.name==='上海南站'?s.name:s.name+'站',works:s.works||[]})),
 ...bridges.map(([id,name,points,width,h,shape,note])=>{
  const p=centerline(points),[x,z]=({lupu:[449,-2679],xupu:[-690,4160],nanpu:[2790,-4495],jiming:[258,285],gaojia:[532,245]})[id]||p.at(p.length/2)
  return {id,name,kind:'桥梁',work:id==='jiming',x,z,paths:[points],h,shape,note:note||'桥名按所在道路和位置标注。桥跨、桥墩与引道按地图轮廓估算。'}
 }),
 ...tunnels.map(([id,name,x,z,paths,note])=>({id,name,kind:'隧道',work:id==='longshui',x,z,paths,note}))
]
export const anchor=(o,plan=true)=>plan&&o.works?.length?o.works[0].slice(1,3):[o.x,o.z]
export const present=(o,plan)=>plan||(!o.work&&o.lines?.length!==0)
export const findStop=id=>catalog.find(o=>o.id===id||o.name===id)
const work=o=>o.work||o.works?.length
const dots=o=>o.lines?[...(o.lines.length?[{x:o.x,z:o.z,nums:o.lines}]:[]),...o.works.map(([n,x,z])=>({x,z,nums:[n],work:true}))]:[o]
export function nearest(x,z,filter=()=>true){
 return catalog.map(o=>{
  const d=dots(o).filter(filter).map(v=>Math.hypot(x-v.x,z-v.z))
  return {o,d:Math.min(...d)}
 }).filter(r=>isFinite(r.d)).sort((a,b)=>a.d-b.d)
}
const dist=d=>d>=1000?(d/1000).toFixed(2)+' km':Math.round(d)+' m'
const label=o=>o.lines?[...o.lines.map(num),...o.works.map(([n])=>num(n)+'在建')].join(' · '):o.work?'在建':'已通行'
const chips=o=>o.lines?[...o.lines.map(n=>'<i style="--tone:'+tones[n]+'">'+(n==='市域'?num(n):n)+'</i>'),...o.works.map(([n])=>'<i class="buildingLine">'+n+' 在建</i>')].join(''):'<i class="'+(o.work?'buildingLine':'openRoad')+'">'+label(o)+'</i>'
export function transportMap(target,stamp,screen,view,plan,focus,showRail,air=null){
 const k=view.mpp,svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('class',air?'network aerialNetwork':'network')
 const coords=p=>p.map(a=>screen(...a).slice(0,2).map(v=>Math.round(v*10)/10).join(',')).join(' ')
 const parts=[]
 function draw(p,color,w,dash=''){
  for(const run of air?air.projectPath(p):[p])parts.push('<polyline points="'+coords(run)+'" stroke="'+color+'" stroke-width="'+w+'" '+(dash?'stroke-dasharray="'+dash+'"':'')+'/>')
 }
 if(showRail)for(const [n,paths]of Object.entries(rail)){
  const planned=n==='19'||n==='23'
  if(!plan&&planned)continue
  for(const p of paths){
   const selected=focus?.lines?.includes(n==='市域'?n:+n)||focus?.works?.some(a=>a[0]===+n)
   draw(p,'#ffffffba',selected?6:3.8)
   draw(p,tones[n],selected?3.6:2.1,planned?'7 5':'')
  }
 }
 const sorted=[...catalog].sort((a,b)=>Number(b===focus)-Number(a===focus)||Number(!!work(b))-Number(!!work(a)))
 const labels=[]
 for(const o of sorted){
  if(o.work&&!plan)continue
  if(o.paths){
   const tube=o.kind==='隧道'
   if(air&&!tube)continue
   if(tube||o===focus||o.work)for(const path of o.paths){
    const color=o.work?'#ad5109':'#405575'
    draw(path,'#fffefaac',o===focus?7:4)
    draw(path,color,o===focus?4:2.1,tube?'9 5':o.work?'5 3':'')
   }
   if(o!==focus&&!o.work&&!tube&&k>(o.shape==='arch'||o.shape==='stay'?9:o.id.startsWith('yl')||o.name.includes('前滩南')?1.6:3))continue
   labels.push({o,v:o,text:o.name+(o.work?' · 在建':''),cls:tube?'tube':'bridge'})
  }else{
   const list=dots(o).filter(v=>plan||!v.work)
   if(!list.length)continue
   for(const v of list){
    const [x,y,visible]=screen(v.x,v.z)
    const color=v.work?'#bc5e11':'#224b9a'
    if(v!==list[0])draw([[list[0].x,list[0].z],[v.x,v.z]],'#627078',1.5,'2 3')
    if(visible===false)continue
    parts.push('<circle cx="'+x+'" cy="'+y+'" r="'+(o===focus?6:4.3)+'" fill="'+(v.work?'#ffdfb0':'white')+'" stroke="'+color+'" stroke-width="2.6"/>')
   }
   const v=list.find(v=>v.work)??list[0]
   const title=o.name
   const code=list.flatMap(t=>t.nums.map(n=>(n==='市域'?'机场':n)+(t.work?'建':''))).join('/')
   labels.push({o,v,text:title+' '+code,cls:'metro'})
  }
 }
 svg.innerHTML=parts.join('');target.append(svg)
 if(air)labels.sort((a,b)=>Number(b.o===focus)-Number(a.o===focus)||air.priority(a.v)-air.priority(b.v))
 for(const {o,v,text,cls}of labels){
  const [x,y,visible]=screen(v.x,v.z)
  if(visible===false)continue
  const w=[...text].reduce((a,c)=>a+(c.charCodeAt(0)>255?12:7),17)
  const kind='transport '+cls+(v.work?' buildingLine':'')+(o===focus?' focused':'')
  for(const [dx,dy] of [[0,-21],[0,21],[w/2+10,0],[-w/2-10,0]])if(stamp(kind,text,x+dx,y+dy,w,22,0,'',o))break
 }
}
function diagram(o){
 if(o.kind!=='隧道')return ''
 const curves=bores.filter(b=>b.id===o.id)
 const tracks=o.id==='longshui'?[[...curves[0].rings,...curves[1].rings],[...curves[0].rings,...curves[2].rings]]:[curves[0].rings]
 const n=Math.max(...tracks.map(a=>a.length))-1
 return '<div class="tubeProfile"><svg viewBox="0 0 500 108" aria-label="隧道纵向示意"><rect width="500" height="108" fill="#f2eee4"/><path fill="#a6d9df" d="M0 0H500V15H310L286 36H179L153 15H0Z"/><text x="230" y="18" text-anchor="middle" font-size="12" fill="#27515e">黄浦江</text>'+tracks.map((track,i)=>'<polyline points="'+track.map((ring,j)=>(10+j*480/n)+','+(9-ring[0][1]*2.25)).join(' ')+'" fill="none" stroke="'+(i?'#c26b20':'#47627e')+'" stroke-width="6" stroke-linejoin="round"/>').join('')+'</svg><small>纵断面示意 · 河岸、深度与坡度均非测量值'+(tracks.length===2?' · 蓝为北线，橙为南线':'')+'</small></div>'
}
export function transportPanel({dialog,move,center,from,selected}){
 const by=id=>document.getElementById(id)
 const rows=nearest(...center)
 const status=o=>[o.name,o.id==='jiming'?'东育路桥 济明路川杨河桥':o.id==='longshui'?'龙水南路越江隧道':'',o.name==='龙瑞路站'?'龙吴路':'',label(o)].join(' ').replaceAll(' ','')
 let tab='全部',query=''
 const summary='运营站 '+stations.filter(s=>s.lines.length).length+' · 在建站 '+stations.filter(s=>s.works).length+'（含换乘） · 桥 '+bridges.length+' · 隧道 '+tunnels.length
 function detail(o){
  const links=[...(o.works||[]).map(a=>a[3]),...o.works?.some(a=>a[0]===23)?['design']:[],o.id,...o.id==='longshui'?['southTube']:o.id==='jiming'?['ji']:[]]
  const notice=o.lines?o.works.map(([n,,,ref])=>num(n)+'在建。'+(workNote[ref]||'施工站位与最终出入口可能有偏差。')).join('')||'运营站点。位置按车站中心估算。':o.note
  const [x,z]=anchor(o)
  const url='https://www.openstreetmap.org/#map=17/'+(31.16697-z/110878).toFixed(5)+'/'+(121.4717+x/95336).toFixed(5)
  dialog(o.name,'<div class="track"><button id="allTransit">‹ 交通目录</button><div class="trafficChips">'+chips(o)+'</div><p>'+notice+'</p>'+diagram(o)+'<div class="trafficGo"><button id="goFlat">俯视定位</button><button id="goAir">三维鸟瞰</button></div><p>开启「叠加规划」可见在建项目。地铁站距按站位直线估计，桥隧距离取图上标注点。结构高度、引道和洞口位置仅供模拟。</p><div class="refs">'+[...new Set(links)].filter(k=>refs[k]).map(k=>'<a href="'+refs[k][1]+'" target="_blank" rel="noopener">'+refs[k][0]+'</a>').join(' ')+'<a href="'+url+'" target="_blank" rel="noopener">街区底图</a></div></div>')
  by('allTransit').onclick=list
  by('goFlat').onclick=()=>move(o,true)
  by('goAir').onclick=()=>move(o,false)
 }
 function list(){
  dialog('地铁与桥隧','<div class="track"><small>'+summary+'</small><p>距'+from+'的直线距离，非步行距离。换乘站合并展示。在建含已施工的站体预留、工作井及配套工程，不计仅有规划的站点。</p><input type="search" id="trafficSearch" placeholder="搜站名、线路或桥隧" aria-label="搜索交通设施"><div id="trafficTabs">'+['全部','地铁','桥梁','隧道','在建'].map(n=>'<button>'+n+'</button>').join('')+'</div><div id="trafficRows"></div></div>')
  const render=()=>{
   const key=query.replace(/\s/g,'')
   const line=key.match(/^(\d+)(?:号线?)?$/)
   const match=o=>line?o.lines?.includes(+line[1])||o.works?.some(([n])=>n===+line[1]):status(o).includes(key)
   const matches=rows.filter(({o})=>(tab==='全部'||tab===o.kind||tab==='在建'&&work(o))&&match(o))
   by('trafficRows').innerHTML=matches.map(({o,d})=>'<div><button data-show="'+o.id+'"><b>'+o.name+'</b><span class="trafficChips">'+chips(o)+'</span></button><button data-go="'+o.id+'" aria-label="定位'+o.name+'">'+dist(d)+' ↗</button></div>').join('')||'<p>没有匹配的站点或桥隧</p>'
   for(const b of by('trafficTabs').children)b.setAttribute('aria-pressed',b.textContent===tab)
  }
  by('trafficSearch').value=query
  by('trafficSearch').oninput=e=>{query=e.target.value;render()}
  by('trafficTabs').onclick=e=>{if(e.target.tagName==='BUTTON'){tab=e.target.textContent;render()}}
  by('trafficRows').onclick=e=>{
   const b=e.target.closest('button')
   if(!b)return
   if(b.dataset.go)move(findStop(b.dataset.go),true)
   else detail(findStop(b.dataset.show))
  }
  render()
 }
 selected?detail(selected):list()
}
