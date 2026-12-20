// Centre lines in the same local metre grid as city.json. Vertical profiles are
// schematic. Keep the surface meshes shared by WebGL and the software renderer.
import {bridges,tunnels} from './transportData.js'
const lerp=(a,b,k)=>a.map((x,i)=>x+(b[i]-x)*k)
const unit=(x,y)=>{const d=Math.hypot(x,y);return [x/d,y/d]}
function path(points){
 const d=[0]
 for(let i=1;i<points.length;i++)d.push(d.at(-1)+Math.hypot(...points[i].map((x,j)=>x-points[i-1][j])))
 const length=d.at(-1)
 function at(s){
  let i=d.findIndex(v=>v>s)
  if(i<0)i=d.length-1
  i=Math.max(1,i)
  return lerp(points[i-1],points[i],(s-d[i-1])/(d[i]-d[i-1]))
 }
 function pos(s,w,h){
  const [x,z]=at(s),a=at(s-3),b=at(s+3),[u,v]=unit(b[0]-a[0],b[1]-a[1])
  return [x-v*w,h,z+u*w]
 }
 return {d,length,pos,at}
}
export const centerline=path
export const shells=[],spans=[]
let part
function face(color,...vertices){part.faces.push([color,vertices])}
function join(a,b,color,ends=true){
 for(let i=0;i<a.length;i++){const j=(i+1)%a.length;face(color,a[i],a[j],b[j],b[i])}
 if(ends){face(color,...a);face(color,...b)}
}
function beam(a,b,w,color){
 const [x,y,z]=b.map((v,i)=>v-a[i]),r=Math.hypot(x,z),l=Math.hypot(r,y)
 if(!l)return
 const [u,v]=r?[x/r,z/r]:[1,0]
 const ring=p=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[p[0]+w/2*(v*i+u*j*y/l),p[1]-r/l*j*w/2,p[2]+w/2*(-u*i+v*j*y/l)])
 join(ring(a),ring(b),color)
}
function slab(pos,s,t,w,a,b,thick,paint,offset=0){
 const ring=(k,h)=>[pos(k,offset-w/2,h),pos(k,offset+w/2,h),pos(k,offset+w/2,h-thick),pos(k,offset-w/2,h-thick)]
 join(ring(s,a),ring(t,b),paint)
}
function shadow(name,p,base,top){
 const c=[0,2].map(j=>p.reduce((sum,pt)=>sum+pt[j],0)/p.length)
 p=p.map(([x,,z])=>[x,z])
 spans.push({name,p,c,r:Math.max(...p.map(([x,z])=>Math.hypot(x-c[0],z-c[1]))),base,top,work:part.work})
}
for(const [id,name,pts,w,H,kind]of bridges){
 const {pos,at,length:L}=path(pts),R=w/2
 const spec={lupu:[550,[[448,-2680]]],xupu:[590,[[-690,4160]]],nanpu:[423,[[2790,-4495]]]}[id]
 const [span,centres]=spec||[0,[]]
 let mid=L/2
 if(spec){
  let best=Infinity
  for(let m=0;m<L;m+=2){
   const [x,z]=at(m),r=Math.hypot(x-centres[0][0],z-centres[0][1])
   if(r<best){best=r;mid=m}
  }
 }
 const main=span/2,walk=kind==='walk',steel='#b5c6c8',edge='#dbe6e4',pier='#a4aeae',depth=spec?3.5:H>6?1.45:.7
 const high=s=>kind==='viaduct'?H:spec?Math.max(10,H-.043*Math.max(0,Math.abs(mid-s)-main)):1+(H-1)*Math.min(1,s/(L*.35),(L-s)/(L*.35))
 part={id,work:id==='jiming',faces:[]};shells.push(part)
 const count=Math.ceil(L/(spec?42:H<6?12:24))
 function support(s,y){
  const radius=spec?2.25:walk?.6:1.1
  for(const offset of [-R*.57,R*.57]){
   const ring=h=>[pos(s-radius,offset-radius,h),pos(s+radius,offset-radius,h),pos(s+radius,offset+radius,h),pos(s-radius,offset+radius,h)]
   join(ring(0),ring(y),pier)
   shadow(name,ring(0),0,y)
  }
  slab(pos,s-radius*1.4,s+radius*1.4,w*.83,y,y,radius,steel)
 }
 for(let j=0;j<count;j++){
  const s=j*L/count,t=(j+1)*L/count,a=high(s),b=high(t)
  slab(pos,s,t,w,a,b,depth,walk?'#b99472':'#727e87')
  shadow(name,[pos(s,-R,a),pos(t,-R,b),pos(t,R,b),pos(s,R,a)],Math.min(a,b)-depth,Math.max(a,b))
  if(j&&j%2===0&&a>depth+2&&Math.abs(mid-s)>(spec?main+16:Math.min(67,L*.23)))support(s,a-depth)
  for(const side of [-1,1]){
   slab(pos,s,t,walk?.45:1.1,a+.85,b+.85,1.45,part.work?'#db9546':edge,side*(R-.4))
   if(!walk)for(let f=1;f<=(spec?3:1);f++)face('#e6e4d2',pos(s,side*f*R/(spec?4:2),a+.07),pos(s,side*f*R/(spec?4:2)+.19,a+.07),pos((s+t)/2,side*f*R/(spec?4:2)+.19,(a+b)/2+.07),pos((s+t)/2,side*f*R/(spec?4:2),(a+b)/2+.07))
   if(kind==='double'&&a>7&&b>7)beam(pos(s,side*R*.85,a-.8),pos(t,side*6,b-5.6),1.3,steel)
  }
  if(!walk)slab(pos,s,t,.65,a+.48,b+.48,.6,'#dfd7b8')
  if(kind==='double'&&a>6&&b>6)slab(pos,s,t,13,a-5.5,b-5.5,1,'#c2b5a1')
 }
 if(!spec)continue
 for(const side of [-1,1]){
  const s=mid+main*side
  support(s,H-depth)
  if(kind==='arch')continue
  const top=id==='xupu'?217:150,peak=id==='xupu'?3:12
  for(let f of [-1,1]){
   beam(pos(s,f*(R+4),0),pos(s,f*(R+2),H+5),6,steel)
   beam(pos(s,f*(R+2),H+5),pos(s,f*peak,top),5.5,edge)
   for(let dir of [-1,1])for(let j=1;j<=16;j++){
    const end=s+dir*(24+(main-33)*j/16)
    if(end<0||end>L)continue
    beam(pos(s,f*(peak+(R+2-peak)*(16-j)/29),top-3-(16-j)*(top-H)/29),pos(end,f*(R-.5),high(end)+1),.54,'#eef2f1')
   }
  }
  for(let k of [.45,.93])beam(pos(s,-(peak+(R+2-peak)*(1-k)),H+(top-H)*k),pos(s,peak+(R+2-peak)*(1-k),H+(top-H)*k),5.2,steel)
 }
 if(kind==='arch'){
  const arch=(v,k)=>pos(mid+main*v,k*(13+8*v*v),5+100*(1-v*v))
  for(let j=0;j<64;j++){
   const v=j/32-1
   for(const k of [-1,1]){
    beam(arch(v,k),arch(v+1/32,k),5.5,steel)
    if(j%2===0)beam(arch(v,k),pos(mid+main*v,k*(R-.5),H),Math.abs(v)>.75?2.4:.62,edge)
   }
   if(j%4===0&&Math.abs(v)<.7)beam(arch(v,-1),arch(v,1),2.4,steel)
  }
 }
}
// Chain OSM way fragments before building portals. Branch junctions are underground.
const routes={
 dapu:[[0],[1],[2]],xizang:[[0,1,2,3],[4,5,6,7],[8]],longyao:[[1,0],[2,3],[4],[5]],
 shangzhong:[[0,1],[3,2],[4],[5]],longshui:[[0],[1],[2]]
}
export const bores=[]
for(const [id,name,x,z,paths]of tunnels){
 part={id,work:id==='longshui',faces:[]};shells.push(part)
 for(const [j,route]of routes[id].entries()){
  const points=route.flatMap((v,i)=>paths[v].slice(i?1:0))
  const {pos,length:L}=path(points)
  const start=part.work?j===0:j<2||id==='dapu'||id==='shangzhong'||id==='longyao'&&j===2
  const end=part.work?j>0:j<2||id==='xizang'||id==='shangzhong'||id==='longyao'&&j===3
  const width=part.work?10:8,depth=part.work?31:34
  const profile=s=>-5-Math.min(start?s*.044:part.work?10:14,end?(L-s)*.044:part.work?10:14,depth)
  const sections=Array.from({length:Math.ceil(L/20)+1},(_,k)=>k)
  const rings=sections.map(k=>{
   const s=L*k/(sections.length-1)
   return Array.from({length:10},(_,i)=>pos(s,width*.54*Math.cos(i*Math.PI/5),profile(s)+4*Math.sin(i*Math.PI/5)))
  })
  bores.push({id,rings,start,end})
  for(const sign of [-1,1]){
   if(sign===-1?!start:!end)continue
   const portal=(d,w,h)=>pos(sign===-1?d:L-d,w,h)
   slab(portal,-44,1,width,.35,.37,.15,'#525e64')
   slab(portal,-10,1,width,.42,.48,.15,'#27363c')
   for(const k of [-1,1])slab(portal,-44,1,.8,.9,3.2,3,part.work?'#d3934a':'#b0babc',k*width/2)
   slab(portal,0,2,width+1,3.25,3.25,.78,'#c0c8c7')
   face('#172a33',portal(0,-width/2,0),portal(0,width/2,0),portal(0,width/2,2.5),portal(0,-width/2,2.5))
  }
 }
}
