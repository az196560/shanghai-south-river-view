import {mediaBuildings,garden,mediaLots} from './mediaPort.js'
import {spans} from './crossings.js'
import {gContext} from './gBlock.js'
import {cityLayers,refineSites,greens} from './banks.js?v=20261222a'
import {addYunjin} from './yunjin.js'
import {sanlin,southContext,channels,parks,southScenario} from './sanlin.js'
import {refine} from './houtan.js'
import {mapped,scheme,geo} from './west.js?v=20261217f'
export const DEG=Math.PI/180,clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),bearing=a=>(a%360+360)%360,mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)
const offset=(p,x,z)=>p.map(([a,b])=>[a+x,b+z]), metric=(ph,p)=>p.map(([x,z])=>ph===1?[(x-732)/3.054,(z-775)/3.054]:[(x-517)/3.47,(z-265)/3.47])
export const lots=[null,metric(1,[[313,276],[908,141],[940,170],[1096,584],[1090,630],[1054,655],[448,792],[406,786],[377,752]]),metric(2,[[166,469],[184,414],[215,392],[913,235],[957,237],[1004,277],[1150,684],[1144,731],[1102,767],[310,945],[270,944],[231,911]])],towers=[]
function add(ph,id,f,h,outline,doors,types,front){
 const p=metric(ph,outline),[a,b]=front?metric(ph,front):p
 const w=Math.hypot(b[0]-a[0],b[1]-a[1]),u=b.map((x,i)=>(x-a[i])/w),v=[-u[1],u[0]]
 const d=Math.max(...p.map(q=>-(q[0]-a[0])*v[0]-(q[1]-a[1])*v[1]))
 const point=(t,s=0)=>a.map((x,i)=>x+w*u[i]*t+v[i]*s)
 const base=ph===1?1.15:3.35,min=ph===2&&['13','15'].includes(id)?3:f===4||ph===2&&['11','12西','12东'].includes(id)?1:2
 const podium=min===3?6.5:min===2?4.5:0,pitch=(h-podium)/(f-min+1),level=n=>base+podium+(n-min)*pitch
 towers.push({ph,id,key:ph+'-'+id,f,h,top:h+base,p,doors,types,w,u,v,d,point,base,min,pitch,level,c:point(.5,-d*.42),yaw:bearing(Math.atan2(v[0],-v[1])/DEG)})
}
const g=[[443,676],[498,712],[496,716],[516,729],[549,676],[523,660],[520,665],[510,659],[512,655],[465,626],[454,644],[468,653],[464,660],[456,655]]
for(let [id,x,y,ds] of [['2',0,0,[1,2]],['5',-49,-167,[19,20]],['8',-79,-351,[21,22]]])add(1,id,29,100,offset(g,x,y),ds,['G1','F'],offset([[443,676],[517,724]],x,y))
add(1,'4-1',28,100,[[634,465],[712,514],[738,472],[660,423]],[17,16],['E','E'])
add(1,'7',31,100,[[562,319],[724,283],[713,241],[693,245],[690,238],[656,245],[659,254],[637,259],[640,277],[636,278],[632,258],[611,263],[609,255],[573,263],[576,270],[554,277]],[25,25,26,26],['D1','D2','D2','D1'])
const a=[[762,271],[895,242],[881,192],[854,198],[857,210],[844,212],[841,202],[810,209],[813,221],[780,227],[782,238],[758,243]],s=[[690,685],[804,659],[789,610],[766,615],[769,627],[756,630],[754,619],[724,626],[726,638],[715,640],[712,629],[682,635]],small=['C','B','B','A'],s2=['A','B','B','A']
add(1,'6',32,100,a,[27,27,28,28],small)
add(1,'3-1',32,100,offset(a,68,194),[11,11,10,10],small)
add(1,'1-3',26,86,s,[5,5,6,6],s2)
add(1,'1-1',25,83,offset(s,225,-56),[7,7,8,8],s2)
add(2,'6',23,80,[[219,484],[314,551],[344,507],[312,486],[315,479],[304,472],[297,483],[290,480],[298,468],[249,437]],[7,8],['H','J'])
add(2,'5',21,80,[[253,721],[376,798],[407,750],[283,673]],[23,22],['K','K'])
add(2,'7',23,80,[[414,575],[506,633],[537,585],[445,528]],[9,0],['L','X'])
add(2,'3',23,80,[[474,837],[499,832],[501,846],[591,820],[578,765],[541,772],[538,766],[462,785]],[0,26],['X','J'],[[478,851],[591,820]])
add(2,'8',22,76.8,[[646,752],[754,728],[744,684],[636,708]],[21,20],['F','F'])
add(2,'9',18,64,[[819,713],[928,689],[918,645],[809,669]],[19,18],['F','F'])
add(2,'10',22,76.8,[[984,676],[1081,654],[1071,610],[974,632]],[17,16],['F','E'])
add(2,'11',24,77.4,[[918,511],[1016,489],[1007,450],[974,457],[970,437],[944,442],[948,462],[909,471]],[15,15],['C','C'])
let wing=[[638,574],[736,552],[727,512],[692,520],[685,500],[665,504],[669,525],[630,534]]
add(2,'12西',24,77.4,wing,[11,11],['C','D'])
add(2,'12东',22,71.2,offset(wing,98,-22),[12,12],['D','C'])
add(2,'13',25,80,[[500,428],[672,389],[662,345],[490,384]],[6,6,5,5],['A','B','B','A'])
add(2,'15',25,80,[[775,365],[947,326],[938,282],[765,322]],[2,2,1,1],['A','B','B','A'])
add(2,'2',4,16.55,[[669,845],[919,790],[909,749],[659,805]],Array(6).fill(0),Array(6).fill('S'))
add(2,'1',4,16.55,[[944,784],[1111,746],[1101,706],[934,744]],Array(4).fill(0),Array(4).fill('S'))
// Standard-floor insets give unequal facade shares. Absolute window positions are estimates.
for (const t of towers) {
 let tag=t.types.join(' ')
 t.cuts=({'A B B A':t.ph===1?[0,.18,.50,.82,1]:[0,.25,.5,.75,1],'C B B A':[0,.29,.57,.85,1],'D1 D2 D2 D1':[0,.25,.5,.75,1],'F E':[0,.56,1],'H J':[0,.55,1]})[tag]||Array.from({length:t.types.length+1},(_,k)=>k/t.types.length)
}
const observations=new Map()
export const lookup=key=>observations.get(key)||towers.find(t=>t.key===key),names=['','一期','二期'],phases=['','瑞耀名庭','润耀华庭 · 湾屿']
export function position(t,k){
 if(t.model?.points)return t.model.points[k]
 if(t.model?.pair)return '叠拼视点'
 if(t.project?.yunjin&&t.model.flat)return k?'东边套':'西边套'
 if(t.model?.villa&&t.types.length===1)return '院墅视点'
 if(t.external&&t.id.startsWith('31-02·3'))return t.types[k]==='C2'?(t.id.endsWith('西')?'西边套':'东边套'):'中间套 '+(t.id.endsWith('西')?k:6)
 if(t.external&&t.project.name==='前滩尚品'&&t.id.startsWith('9-'))return t.types[k]==='D'?'中间套 '+(t.id==='9-1'?1:k+2):t.id==='9-1'?'西边套':'东边套'
 if(t.external)return t.anchor?'项目观察点':t.sampling?(t.types.length===6?['西端','西 2','西 3','东 3','东 2','东端'][k]:t.types.length===2?['西侧','东侧'][k]:['左侧','中央','右侧'][k]):t.types.length===1?'整层':t.types.length===2?['西侧','东侧'][k]:k===0?'西边套':k===t.types.length-1?'东边套':t.types.length===4?(k===1?'西中套':'东中套'):'中间套 '+k
 if(t.ph===2&&t.id.startsWith('12'))return ['西边套','西中套','东中套','东边套'][k+(t.id==='12东'?2:0)]
 return (t.types.length===2?['西户','东户']:t.f===4?(t.types.length===4?['西一','西二','东二','东一']:['西一','西二','西三','东三','东二','东一']):['西边套','西中套','东中套','东边套'])[k]
}
export function slot(t,k){return (t.doors[k]?t.doors[k]+' 号 · ':'')+position(t,k)}
export const refs={1:{G1:[226,'hx10',.16,.57],G2:[286,'hx12',.16,.58],F:[245,'hx11',.78,.34],D1:[185,'hx15',.53,.17],D2:[185,'hx16',.47,.84],A:[125,'hx19',.77,.22],B:[125,'hx18',.23,.855],C:[125,'hx110',.76,.16],E:[235,'hx17',.2,.85]},2:{A:[149,'hx21',.55,.13],B:[149,'hx22',.51,.13],C:[155,'hx23',.42,.13],D:[155,null,.52,.21],F:[199,'hx24',.61,.13],H:[299,'hx20',.18,.79],J:[258,'hx25',.8,.55],K:[368,null,.5,.2],L:[235,null,.5,.2],E:[150,null,.5,.2],S:[0,null,.5,.2],X:[0,null,.5,.2]}}
export function unit(q){
 let t=lookup(q.key),k=q.k,n=t.doors.length,type=t.types[k],flip=k>=n/2
 if(t.external){
  let a=t.project
  if(a.yunjin){
   if(t.model.pair)type=(q.f<3?t.model.pair[0]+'号下叠':t.model.pair[1]+'号上叠')
   if(t.model.flat){
    const id=parseInt(t.id)
    if(q.f===1&&(id!==1||k))type='底复'
    if(q.f===t.f&&(id===1||(!k&&id!==5)))type='顶复'
    flip=k===1&&type==='300'
   }
  }
  if(type==='T1中'&&q.f%2)type='T1中奇'
  let area=t.model.pair?290:a.planAreas?.[type]||0,src=a.pics?.[type]
  if(a.zt&&type==='A+')flip=!flip
  let living=.51,bed=.23
  if(a.stacks){
   if(type==='C2'){living=.55;bed=.16}
   if(type==='C3'){
    living=.47;bed=.81
    if(t.id.startsWith('31-02·3'))flip=t.id.endsWith('东')||k%2===0
   }
   if(a.name==='前滩尚品'&&type==='D'&&t.id.startsWith('9-'))flip=t.id==='9-2'&&k%2===0
   if(type==='C'){living=.57;bed=.16}
   if(type==='D'){living=.23;bed=.82}
   if(type==='A'){living=.35;bed=.19}
   if(type==='B'){living=.45;bed=.86}
  }
  if(a.poly){living=type.includes('中')?.66:.36;bed=type.includes('中')?.28:.23}
  if(a.zt){living=type==='B'?.25:.54;bed=.80}
  return {t,k,n,type:t.sampling?'':type,area,src,flip,side:0,topDuplex:false,living:flip?1-living:living,bed:flip?1-bed:bed}
 }
 if(q.layout&&type==='G1'&&['G1','G2'].includes(q.layout))type=q.layout
 if(type==='G1'&&q.f>=15&&!q.layout)type='G2'
 let [area,src,living,bed]=refs[t.ph][type]
 if(t.ph===1&&['F','A','B'].includes(type)||t.ph===2&&type==='J')flip=!flip
 if(q.flip)flip=!flip
 if(flip){living=1-living;bed=1-bed}
 let g=type==='G1'||type==='G2'||t.ph===1&&type==='A',side=k===0?-1:k===n-1?1:0
 if(t.ph===2&&type==='D')side=0
 const topDuplex=t.f>15&&q.f>=t.f-1&&((t.ph===1&&['G1','G2','F'].includes(type))||t.ph===2&&['J','H','K'].includes(type))
 if(t.key==='1-8'&&k===0&&q.f>=28&&!q.layout){area=510.63;type='复式';src=null}
 return {t,k,n,type,area,src,flip,g,side,living,bed,topDuplex}
}

// Intersect a horizontal ray with the boundary of a footprint. Return sorted distances.
export function hits(o,dir,p){
 let out=[],a=p.at(-1);
 for(let b of p){
  const sx=b[0]-a[0],sz=b[1]-a[1],det=dir[0]*sz-dir[1]*sx
  if(Math.abs(det)>1e-9){
   const ax=a[0]-o[0],az=a[1]-o[1],t=(ax*sz-az*sx)/det,u=(ax*dir[1]-az*dir[0])/det
   if(t>0&&u>=0&&u<1)out.push(t)
  }a=b
 }return out.sort((a,b)=>a-b)
}
export const vec=yaw=>[Math.sin(yaw*DEG),-Math.cos(yaw*DEG)]
export function eye(q){
 let {t,k,n,g,side,living,bed,type}=unit(q)
 if(t.external)return districtEye(t,q)
 let lateral=side&&(q.win===2||(q.win===0&&g)),yaw=t.yaw-(lateral?side*90:0)
 let pos=clamp((q.win===1?bed:living)+q.shift/100,.05,.95),frac=t.cuts[k]+pos*(t.cuts[k+1]-t.cuts[k])
 let anchor=lateral?t.point(side<0?0:1,-t.d*clamp((g&&q.win===0?(type==="A"?.595:.77):g?(type==="A"?.245:.39):.48)+q.shift/100,.15,.86)):t.point(frac)
 let dir=vec(yaw),from=[anchor[0]-dir[0]*t.w*2,anchor[1]-dir[1]*t.w*2],dist=hits(from,dir,t.p).at(-1)??t.w*2
 const p=[from[0]+(dist+1.05)*dir[0],from[1]+(dist+1.05)*dir[1]]
 return {p,y:t.level(q.f)+q.eye,yaw:bearing(yaw),frac,dir,lateral}
}
export function rect(x,z,w,d,deg=-12.5){
 let c=Math.cos(deg*DEG),s=Math.sin(deg*DEG)
 return [[-w/2,d/2],[w/2,d/2],[w/2,-d/2],[-w/2,-d/2]].map(([u,v])=>[x+u*c-v*s,z+u*s+v*c])
}
// Outline traced from the public Shanghai detailed planning viewer at Yaolong / Dezhou.
const zone=p=>p.map(([x,z])=>[(x-461)/.96-136,(z-353)/.96+32])
export const blocks=[
 ['09-2',zone([[239,85],[382,21],[393,31],[405,125],[251,160]])],
 ['06-1',zone([[258,209],[412,175],[435,328],[428,349],[298,379],[282,370]])],
 ['03-1',zone([[289,418],[301,403],[420,377],[440,388],[457,519],[445,539],[409,540],[372,533],[337,519],[309,496],[293,462]])],
 ['05-4',zone([[778,315],[895,289],[910,351],[779,381],[762,333],[780,328]])],
 ['13-1',[[-209,-461],[-128,-491],[-92,-428],[-176,-380]]],
 ['08-2',zone([[686,130],[697,117],[884,76],[938,227],[748,272],[732,263]])]
]
export const future=[]
function block(id,x,z,w,d,h){future.push({name:id+' 街坊示意',id,p:rect(x,z,w,d),top:h,c:[x,z],future:true})}
for(const [id,x,z,n] of [['09-2',-333,-214,1],['06-1',-311,-93,3],['03-1',-280,116,2]]){
 for(let i=0;i<n;i++){
  let xx=x+i*8+(id==='03-1'&&i===1?7:0),zz=z+i*56
  block(id,xx,zz,44,38,24)
  block(id,xx+78,zz-18,42,33,48)
 }
}
block('03-1',-193,199,39,26,24)
block('08-2',195,-156,42,16,96);block('08-2',283,-169,47,18,90);block('08-2',224,-92,54,17,80);block('08-2',317,-119,41,17,88)
block('05-4',217,29,39,15,80);block('05-4',288,13,42,17,72)
block('13-1',-152,-441,45,40,168)
export const west=scheme.map(([group,name,x,y,w,d,top,angle])=>{
 let c=geo(x,y)
 return {group,name,id:name,c,p:rect(...c,w,d,angle),top,future:true}
})
export const media=mediaBuildings(rect)
future.push(...west,...southScenario(rect),...media)
export const globe={c:[-1082,750],top:60,r:30,future:true,name:'西岸星穹示意'}
export const annex=[{name:'一期配套',p:rect(-55,-115,23,14,32),top:8},{name:'二期配套',p:rect(-31,67,25,10),top:9},{name:'二期配套',p:rect(77,38,29,9),top:9}]
export const marks=[['西岸梦中心',-1003,30,407],['西岸美术馆',-1182,32,-286],['西岸双塔',-1560,255,213],['上海 SK 大厦',-183,281,-612],['前滩中心',527,285,1515],['东方体育中心',285,59,832],['油罐艺术中心',-1154,24,36],['前滩太古里',525,40,1234],['黄 浦 江',-699,3,10],['后滩',-330,50,-840],['徐汇滨江',-1520,120,-325],['川杨河',-21,4,386],['西岸星穹 · 示意',-1082,65,750]]
marks.push(...[west[0],west[1],west.find(o=>o.group==="E")].map(o=>[o.name,o.c[0],o.top,o.c[1]]))
// Project entries outside the two published Yunqi plans. A point alone is never rendered as a tower.
export const projects=[]
export function towardWater(p,river){
 let best=Infinity,yaw=0,a=river.at(-1)
 for(let b of river){
  let x=b[0]-a[0],z=b[1]-a[1],u=clamp(((p[0]-a[0])*x+(p[1]-a[1])*z)/(x*x+z*z||1),0,1)
  let dx=a[0]+x*u-p[0],dz=a[1]+z*u-p[1],d=Math.hypot(dx,dz)
  if(d<best){best=d;yaw=bearing(Math.atan2(dx,-dz)/DEG)}
  a=b
 }
 return {yaw,dist:best}
}
function districtEye(t,q){
 const base=t.anchor&&q.manual?q.manual:t.c
 const toWater=t.anchor&&q.manual?towardWater(base,t.river).yaw:t.waterYaw
 const u=unit(q),custom=t.project.poly||t.project.zt||(t.project.stacks&&!t.sampling)
 const yaw=custom?(q.win===2?toWater:q.win===1?t.yaw:t.project.poly?bearing(t.yaw+180):(t.project.zt&&u.type==='B'||t.project.stacks&&u.type==='A'&&u.area===155)?bearing(t.yaw+(q.k?-90:90)):t.yaw):q.win===0?toWater:q.win===1?t.yaw:bearing(t.yaw+180)
 const dir=vec(yaw)
 // Fractions follow the long axis of a wing. A non-residential corner
 // can occupy part of it, so a run of homes need not span the full facade.
 const frac=t.model?.fractions?clamp(t.model.fractions[q.k]+(q.shift||0)/(100*t.types.length),.01,.99):(q.k+clamp((custom&&q.win<2?(q.win===0?u.living:u.bed):.5)+(q.shift||0)/100,.06,.94))/t.types.length
 let p=base
 if(!t.anchor){
  const pos=t.point(frac,-t.d*.5),sx=pos[0]-dir[0]*t.r*3,sz=pos[1]-dir[1]*t.r*3
  let from=[sx,sz],ds=hits(from,dir,t.p)
  if(!ds.length){from=t.c.map((a,j)=>a-dir[j]*t.r*3);ds=hits(from,dir,t.p)}
  const d=(ds.at(-1)??t.r*3)+1.05
  p=from.map((a,j)=>a+dir[j]*d)
 }
 return {p,y:t.level(q.f)+q.eye,yaw,frac,dir,lateral:false}
}
export function districtData(rows,city,h){
 sanlin(rows,rect)
 addYunjin(rows,rect)
 refineSites(rows,rect)
 let buildings=new Map(city.buildings.map(b=>[b[0],b]))
 projects.length=0;projects.push(...rows)
 for(let i=0;i<rows.length;i++){
  let a=rows[i];a.index=i
  if(a.yq){a.ph=a.yq;a.keys=towers.filter(t=>t.ph===a.ph).map(t=>t.key);continue}
  for(const z of a.annex||[])annex.push({p:z.p,top:z.h,name:z.name})
  let ph=a.ph=i+3
  names[ph]=a.name;phases[ph]=a.name;a.keys=[]
  for(let b of a.models){
   let orig=buildings.get(b.osm),p=orig?orig[3]:b.p
   let anchor=!p,c=b.c||[a.x,a.z]
   let r=anchor?2:Math.max(...p.map(([x,z])=>Math.hypot(x-c[0],z-c[1])))
   let angle=b.angle||0,u=[Math.cos(angle*DEG),Math.sin(angle*DEG)],v=[-u[1],u[0]]
   function extents(vec){let ds=p.map(pt=>(pt[0]-c[0])*vec[0]+(pt[1]-c[1])*vec[1]);return [Math.min(...ds),Math.max(...ds)]}
   let [l,right]=anchor?[-1,1]:extents(u),[back,fore]=anchor?[-1,1]:extents(v),w=right-l,d=fore-back
   let point=(f,s=0)=>c.map((val,j)=>val+(l+f*w)*u[j]+(fore+s)*v[j])
   let sampling=!b.types?.length,types=sampling?Array(anchor?1:b.samples||3).fill(''):b.types
   let key='s'+i+'-'+a.keys.length,id=b.id||('图斑 '+(a.keys.length+1))
   let height=b.h||b.f*(b.pitch||a.pitch||3.15)||(orig&&(orig[1]||h.heights[b.osm]))||0
   let f=b.f||Math.max(1,Math.round(height/3.15)),pitch=height/f
   let cuts=Array.from({length:types.length+1},(_,j)=>j/types.length)
   let t={key,id,p:p||[],ph,base:0,level:n=>(n-1)*pitch,pitch,types,cuts,doors:types.map(()=>0),min:b.min||1,f,h:height,top:height,source:b.source||'',c,r,w,d,point,u,v,yaw:bearing(180+angle),waterYaw:towardWater(c,city.river).yaw,external:true,project:a,anchor,sampling,river:city.river,osm:b.osm,model:b}
   a.keys.push(key);towers.push(t)
  }
 }
}
export function world(city,h){
 let replaced=new Set([...towers.map(o=>o.osm).filter(Boolean),...projects.flatMap(p=>p.replaceIds||[])])
 let context=city.buildings.filter(o=>!replaced.has(o[0])).map(([id,ht,source,p,name])=>({id,top:ht||h.heights[id],source,p,name}))
 for(let o of context)if(mapped.has(o.id)){
  const [group,name,estimate]=mapped.get(o.id)
  Object.assign(o,{group,name,top:estimate})
  if(group==='F'||group==='G')o.mapName=name.split(' · ')[1]?.replace('（推）','·推').replace('（待核）','?')
 }
 refine(context,rect)
 southContext(context,rect)
 cityLayers(context,rect)
 gContext(context)
 context=context.filter(o=>Number.isFinite(o.top)&&o.top>0)
 context.push({name:'前滩中心',top:280,form:"office",ref:5,p:rect(527,1515,56,55,-12),source:4})
 for(let o of [...context,...annex,...towers,...future]){
  if(o.anchor)continue
  let [u,v]=o.p.reduce((a,p)=>[a[0]+p[0],a[1]+p[1]],[0,0])
  o.c??=[u/o.p.length,v/o.p.length];o.r=Math.max(...o.p.map(p=>Math.hypot(p[0]-o.c[0],p[1]-o.c[1])))
  if(o.ph)o.name=names[o.ph]+' '+o.id+(o.external?'':'#')
 }
 const port=[garden,...mediaLots.map(l=>l.p)]
 for(let o of context)o.displaced=(Math.abs(o.c[0]+1400)<156&&Math.abs(o.c[1]-920)<115&&port.some(p=>hits(o.c,[1,0],p).length%2))||future.some(b=>Math.hypot(o.c[0]-b.c[0],o.c[1]-b.c[1])<o.r+b.r&&b.p.some(p=>hits(p,[1,0],o.p).length%2)||hits(o.c,[1,0],b.p).length%2)
 return {...city,water:city.water.concat(channels),parks:city.parks.concat(greens,parks.map(p=>p[1])),context,near:[...towers.filter(t=>!t.anchor),...annex,...context],cache:new Map()}
}
// For each azimuth compare the ray to the far edge of each water segment to all roof tops closer to the observer.
export function scan(map,q,plan,scale=1){
 const v=eye(q),cacheKey=q.key+':'+(q.manual||'')
 let nearby=map.cache.get(cacheKey)
 if(!nearby){
  if(map.cache.size>30)map.cache.clear()
  // Keep every possible blocker before the far waterline, relative to the selected project.
  nearby=map.near.concat(spans).filter(o=>(o.c[0]-v.p[0])**2+(o.c[1]-v.p[1])**2<(2770+o.r)**2)
  map.cache.set(cacheKey,nearby)
 }
 const all=plan?nearby.filter(o=>!o.displaced).concat(future):nearby,obs=all.map(o=>({o,dx:o.c[0]-v.p[0],dz:o.c[1]-v.p[1]}))
 let result=[]
 for(let ang=0;ang<360;ang++){
  let dir=vec(ang+.5),water=hits(v.p,dir,map.river),end=0
  for(let i=1;i<water.length;i+=2)if(water[i-1]<2600)end=Math.max(end,Math.min(water[i],2600))
  let first=null,firstD=Infinity,bar=-Infinity,blocker=null
  const gaps=[]
  for(const {o,dx,dz} of obs){
   if(dx*dir[0]+dz*dir[1]<-o.r||Math.abs(dx*dir[1]-dz*dir[0])>o.r)continue
   if(o.work&&!plan)continue
   const intersections=hits(v.p,dir,o.p)
   const d=intersections[0];if(!d)continue
   if(o.base>0&&o.work!==undefined){
    // A suspended deck blocks only the band between its soffit and surface.
    const far=intersections.at(-1)
    const lo=o.base-v.y,hi=o.top-v.y
    if(d<end)gaps.push([Math.min(lo/d,lo/far),Math.max(hi/d,hi/far),o])
    if(d<firstD&&lo<=0&&hi>=0){first=o;firstD=d}
    continue
   }
   let top=o.top*(o.future?scale:1)
   if(d<firstD&&top>=v.y){firstD=d;first=o}
   if(d<end&&(top-v.y)/d>bar){bar=(top-v.y)/d;blocker=o}
  }
  let visible=!!end&&bar<(-v.y-.12)/end
  if(visible&&gaps.length){
   gaps.sort((a,b)=>a[0]-b[0])
   visible=false
   for(let j=1;j<water.length;j+=2){
    let low=Math.max(bar,(-v.y-.12)/water[j-1]),high=(-v.y-.12)/Math.min(end,water[j])
    for(const [lo,hi,o]of gaps){
     if(lo>low)break
     if(hi>low){low=hi;blocker=o}
    }
    if(low<high){visible=true;break}
   }
  }
  result.push({end,visible,first,firstD,blocker})
 }
 return result
}
export function stats(data,yaw,width=90){
 let seen=0,blocked=0,w=Math.round(width),first=data[Math.floor(bearing(yaw))],map={}
 for(let i=0;i<w;i++){
  let r=data[Math.floor(bearing(yaw-w/2+i))]
  if(r.visible)seen++;else if(r.end){blocked++;let n=r.blocker?.name||'周边建筑';map[n]=(map[n]||0)+1}
 }
 return {seen,blocked,first,main:Object.keys(map).sort((a,b)=>map[b]-map[a])[0]}
}

// A temporary facade sample reuses the real surrounding mesh, never adds it
// to the list of homes or duplicates it in ray tests.
export function sampleBuilding(o,river,zone,source){
 const key='context-'+o.seq
 if(observations.has(key))return observations.get(key)
 const {p,c,r,top}=o,[x,z]=c
 const xs=p.map(v=>v[0]),zs=p.map(v=>v[1])
 const w=Math.max(...xs)-Math.min(...xs),d=Math.max(...zs)-Math.min(...zs)
 const f=Math.max(1,Math.round(top/3.8)),pitch=top/f
 const {yaw:waterYaw,dist:distance}=towardWater(c,river)
 const ph='sample'+o.seq
 const project={name:o.name||'沿江建筑 '+(o.id||o.seq),sampled:true,zone,ph,keys:[key],x,z,distance,radius:Math.max(87,r*1.3),grade:source,photos:[],links:[],index:-1}
 const model={layoutNote:source+' · 按约 3.8 米均分高度，参考层和立面点仅供试算。'}
 const point=(frac,s=0)=>[Math.min(...xs)+frac*w,Math.max(...zs)+s]
 const t={key,id:'立面',c,r,p,top,h:top,f,pitch,ph,min:1,base:0,point,model,project,waterYaw,river,w,d,level:n=>(n-1)*pitch,sampling:true,external:true,types:['','',''],cuts:[0,1/3,2/3,1],doors:[0,0,0],yaw:180,origin:o}
 names[ph]=project.name
 observations.set(key,t)
 return t
}
