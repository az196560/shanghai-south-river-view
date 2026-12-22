import {mediaPlace,oldLink,mediaRoad} from './mediaPort.js'
import {transportMap} from './transit.js?v=20261220a'
import {roadIds,estates,addressLabels} from './mapData.js'
import {places} from './banks.js?v=20261222a'
import {towers,projects,lookup,media,future} from './model.js?v=20261222a'

// Road names follow the same centre lines as the map. Work in metres until
// the final projection so zoom, rotation and the side panel move all layers together.
let source,segments,residences
function prepare(map){
 if(source===map)return
 source=map;segments=[]
 for(const [name,ids] of Object.entries(roadIds))for(const i of ids){
  const [width,base]=map.roads[i]
  for(const path of i===oldLink?[base,mediaRoad]:[base]){
  let length=0
  const points=path.map(([x,z],n)=>{
   if(n)length+=Math.hypot(path[n-1][0]-x,path[n-1][1]-z)
   return [x,z,length]
  })
  const [x,z]=points[0]
  segments.push({name,width,points,length,x,z,planned:i===oldLink?path===mediaRoad:null})
  }
 }
 residences=estates.filter(([n,x,z])=>!projects.some(a=>a.name===n||Math.hypot(a.x-x,a.z-z)<65))
}
function at(line,s){
 const p=line.points
 let i=1
 while(i<p.length-1&&p[i][2]<s)i++
 const [x,z,a]=p[i-1],[u,v,b]=p[i],k=(s-a)/(b-a||1)
 return [x+(u-x)*k,z+(v-z)*k]
}
export function buildingText(o,scale=1){
 let name='',h=o.h??o.top,approx=true
 if(o.key){
  name=o.external?(addressLabels[o.osm]||o.id):o.id+'#'
  if(o.model?.match){
   name=o.id.split(' · ')[0]
   if(o.project.index===20)name=o.id.split(' · ')[1]
   if(o.project.index===4||o.project.index===24)name=o.id.replace('号楼','#').replace(' · ','·')
   if(o.model.match==='待核')name=o.model.short+'待核'
   name=name.replace('（推）','·推').replace('?','')
  }
  approx=!!o.external&&!o.model.approved
  if(o.model?.pair)name=o.model.pair.join('/')+'号'
  if(o.model?.villa&&o.project?.yunjin)name=name.replace('联排','')
  if(o.project?.yunjin)name=name.replace('洋房','')
  if(o.model?.plot&&o.id.startsWith(o.model.plot+'·'))name=o.id.slice(o.model.plot.length+1)
 }else if(o.ruining)name=o.ruining+'号楼·推'
 else if(o.media)return ['字节 '+o.lot,(scale===1?'限高':'推演')+Number((o.top*scale).toFixed(1))+'m']
 else if(o.future){name='规划';h*=scale}
 else{
  name=o.mapName||addressLabels[o.id]||o.name?.match(/(?:[A-Za-z]?\d+号楼|\d+栋|\d+幢|[A-Z]\d+|[A-Z]座)$/)?.[0]||''
 }
 return [name,(approx?'约':'')+Number(h.toFixed(1))+'m']
}
export function mapLabels(target,scene,view,q,{mobile,plan,scale,labels,heights,focusBlock,focusPlace,traffic,lines,travel}){
 const {map,shift:[l,b],w,h}=scene,{mpp:k,pos:[cx,,cz],yaw}=view
 prepare(map)
 const x0=(w+l)/2,y0=(h-b)/2,R=Math.hypot(w-l,h-b)*k/2+80
 const r=yaw*Math.PI/180,c=Math.cos(r),s=Math.sin(r)
 const screen=(x,z)=>[x0+((x-cx)*c+(z-cz)*s)/k,y0+((z-cz)*c-(x-cx)*s)/k]
 const near=(x,z,extra=0)=>Math.abs(x-cx)<R+extra&&Math.abs(z-cz)<R+extra
 const used=[],fragment=document.createDocumentFragment()
 const active=view.overview?null:lookup(q.key)
 const pad=mobile?6:12,top=mobile?55:10,end=h-b-(mobile?30:40)
 const blocked=(x,y,u,v)=>x-u<l+pad||x+u>w-pad||y-v<top||y+v>end||
  traffic&&travel&&x+u>w-(mobile?238:310)&&y-v<(mobile?106:126)||
  x+u>w-(mobile?148:192)&&y-v<(mobile?54:82)||x+u>w-(mobile?56:76)&&y+v>h-b-(mobile?260:320)||mobile&&x-u<105&&y-v<88||
  used.some(([a,b,i,j])=>Math.abs(x-a)<u+i+4&&Math.abs(y-b)<v+j+3)
 function stamp(cls,text,x,y,width,height,angle=0,sub='',o=null){
  const u=(Math.abs(Math.cos(angle))*width+Math.abs(Math.sin(angle))*height)/2
  const v=(Math.abs(Math.sin(angle))*width+Math.abs(Math.cos(angle))*height)/2
  if(blocked(x,y,u,v))return false
  used.push([x,y,u,v])
  const el=document.createElement('div')
  el.className='mapTag '+cls;el.textContent=text
  if(o)el.building=o
  el.style.left=Math.round(x)+'px';el.style.top=Math.round(y)+'px'
  if(angle)el.style.transform='translate(-50%,-50%) rotate('+angle+'rad)'
  if(sub){const small=document.createElement('span');small.textContent=sub;el.append(small)}
  fragment.append(el);return true
 }
 const detail=k<=(mobile?1.18:1.38)||heights
 function building(o,priority=false){
  const [x,y]=screen(...o.c)
  if(x<l||x>w||y<0||y>h-b)return
  const [n,m]=buildingText(o,scale),tag=n||m
  const width=Math.max([...tag].reduce((sum,ch)=>sum+(ch.charCodeAt(0)>255?12:7),10),m.length*7+8)
  const cls='building'+(priority?' selected':o.future?' future':o.key||o.ruining?' home':'')
  if(stamp(cls,tag,x,y,width,n?34:18,0,n?m:'',o))return
  if(n&&(o.key||o.ruining||priority)){
   for(const dy of [-6,6,-11,11])if(stamp(cls,tag,x,y+dy,width,34,0,m,o))return
   // A short leader avoids covering the neighbouring roof in dense villa rows.
   for(const [a,d] of [[0,-39],[0,39],[width+5,0],[-width-5,0],[22,-41],[-22,41],[22,41],[-22,-41]]){
    if(!stamp(cls,tag,x+a,y+d,width,34,0,m,o))continue
    const line=document.createElement('i')
    line.className='roofLeader';line.style.cssText='left:'+x+'px;top:'+y+'px;width:'+Math.hypot(a,d)+'px;transform:rotate('+Math.atan2(d,a)+'rad)'
    fragment.prepend(line);return
   }
  }
 }
 if(active&&!active.anchor)building(active.origin||active,true)
 if(plan&&(labels||heights)&&k<=2.15)for(const o of media)if(!o.wing&&near(...o.c))building(o)
 if(traffic)transportMap(fragment,stamp,screen,view,plan,travel,lines)
 if(!labels&&!heights){target.append(fragment);return}
 if(focusBlock&&view.overview)stamp('estate selected',focusBlock.code,...screen(focusBlock.x,focusBlock.z),86,24)
 if(focusPlace&&focusPlace!==mediaPlace&&view.overview)stamp('point',focusPlace[2],...screen(focusPlace[3],focusPlace[4]),focusPlace[2].length*14+14,24)
 const group=projects.map(a=>[a.name,a.x,a.z,a])
 group.push(['瑞宁路20弄',-661,-2763,null])
 const sorted=rows=>rows.sort((a,b)=>Math.hypot(a[1]-cx,a[2]-cz)-Math.hypot(b[1]-cx,b[2]-cz))
 const visible=sorted(group.filter(([,x,z])=>near(x,z)))
 const marked=new Set()
 // Place the two adjacent G-block names in their courtyards, away from
 // the roof centres. At small scales keep a minimum clearance in pixels.
 if(labels&&detail)for(const [n,x,z,a] of visible){
  if(a&&a.index!==28)continue
  const [u,v]=screen(x,z),d=Math.max(65,30/k)
  if(stamp('estate',n,u+Math.sin(r+.60)*d,v+Math.cos(r+.60)*d,n.length*14+16,24))marked.add(n)
 }
 if(labels&&detail)for(const row of visible){
  const [n,x,z,a]=row
  if(marked.has(n)||!a||a!==active?.project&&a.keys.length<5)continue
  const [u,v]=screen(x,z)
  const roofs=a.keys.map(lookup).map(o=>screen(...o.c))
  const offsets=[Math.min(...roofs.map(p=>p[1]))-v-38,Math.max(...roofs.map(p=>p[1]))-v+38]
  if(a.index===28)offsets.reverse()
  for(const dy of offsets){
   if(Math.abs(dy)>Math.max(156,Math.min(w-l,h-b)*.42))continue
   if([0,28,-28].some(dx=>stamp('estate',n,u+dx,v+dy,n.length*(mobile?13:14)+16,23))){marked.add(n);break}
  }
 }
 if(detail){
  const homes=towers.filter(o=>!o.anchor&&o!==active&&near(...o.c))
  for(const o of map.context)if(o.ruining&&o!==active?.origin)homes.push(o)
  const score=o=>(o.ph===active?.ph?-250:0)+Math.hypot(o.c[0]-cx,o.c[1]-cz)
  for(const o of homes.sort((a,b)=>score(a)-score(b)))building(o)
 }
 function estate(n,x,z,project,kind='estate'){
  const [u,v]=screen(x,z)
  const offsets=detail?[-46,46,-76,76,0,-106,106,-137,137]:[0,-29,29,-59,59]
  if(kind==='neighborhood')return stamp(kind,n,u,v,n.length*12+10,18)
  for(const dy of offsets)if(stamp(kind,n,u,v+dy,n.length*(mobile?13:14)+16,23))return true
 }
 if(labels){
  for(const row of visible)if(!marked.has(row[0]))estate(...row)
  const best=new Map()
  for(const line of segments){
   if(line.planned!=null&&line.planned!==plan)continue
   const {length,width,name}=line
   if(width<(k>3?10:k>1.35?7:4)||!near(line.x,line.z,length))continue
   const size=name.length*(width>=10?14:12)+8,half=size*k*.5
   if(length<half*1.75)continue
   const count=Math.max(1,Math.ceil(length/(Math.max(size,92)*k)))
   for(let j=0;j<count;j++){
    const d=(j+.5)*length/count
    const [x,y]=screen(...at(line,d))
    if(x<l||x>w||y<top||y>end)continue
    const [u,v]=screen(...at(line,Math.max(0,d-half))),[a,b]=screen(...at(line,Math.min(length,d+half)))
    let angle=Math.atan2(b-v,a-u)
    if(angle>Math.PI/2)angle-=Math.PI
    if(angle< -Math.PI/2)angle+=Math.PI
    const dev=Math.abs((x-u)*Math.sin(angle)-(y-v)*Math.cos(angle))
    if(dev>4)continue
    const score=Math.hypot(x-x0,y-y0)+dev*28-width*8
    if(!best.has(name))best.set(name,[])
    best.get(name).push({x,y,size,angle,score,width})
   }
  }
  let count=0
  for(const [n,choices] of [...best].sort((a,b)=>b[1][0].width-a[1][0].width)){
   for(const v of choices.sort((a,b)=>a.score-b.score)){
    if(stamp('road'+(v.width>=10?' arterial':''),n,v.x,v.y,v.size,15,v.angle)){count++;break}
   }
   if(count>=(mobile?9:24))break
  }
  for(const [n,x,z] of sorted(residences.filter(([,x,z])=>near(x,z))))estate(n,x,z,null,'neighborhood')
  if(!heights)for(const p of places){
   if(p===mediaPlace&&(!plan||k<=2.15))continue
   if(!near(p[3],p[4])||p===focusPlace||p[2]==='西岸星穹'&&!plan)continue
   const [x,y]=screen(p[3],p[4])
   stamp('point'+(p[1]==='公园'?' park':''),p[2],x,y,p[2].length*13+12,21)
  }
 }
 if(detail){
  for(const o of plan?future:[])if(!o.media&&near(...o.c))building(o)
  for(const o of map.context){
   if(o===active?.origin||o.ruining||o.form==='hill'||plan&&o.displaced||!near(...o.c)||o.top<4)continue
   if(heights||k<.65||addressLabels[o.id]||o.top>=55)building(o)
  }
 }
 target.append(fragment)
}
