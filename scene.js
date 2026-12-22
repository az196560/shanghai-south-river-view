import {mediaLots,garden as mediaGreen,oldLink,mediaRoad} from './mediaPort.js'
import {shells} from './crossings.js'
import {streetBlocks,greens,paths} from './banks.js?v=20261222a'
import {landmark} from './landmarks.js'
import {parks,trails,reserves,lanes} from './sanlin.js'
import {parcels,streets} from './west.js?v=20261217f'
import * as T from './three.js'
import {globe,DEG,mix,clamp,vec,rect,eye,unit,lookup,towers,lots,blocks,annex,future} from './model.js?v=20261222a'
let seed=872
function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
function paint(sx,sy,draw){
 const c=document.createElement('canvas');c.width=sx;c.height=sy;draw(c.getContext('2d'),sx,sy);return c
}
function texture(c){let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t}
function path(ctx,p,fill,line,width=1,closed=true){
 ctx.beginPath();for(let [x,z]of p)ctx.lineTo(x,z);if(closed)ctx.closePath()
 if(fill){ctx.fillStyle=fill;ctx.fill()}
 if(line){ctx.lineWidth=width;ctx.strokeStyle=line;ctx.stroke()}
}
function flat(ctx,x,z,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,z,r,0,Math.PI*2);ctx.fill()}
const trees=[]
function tree(x,z,size=4.8){
 let h=size*(.78+rnd()*.52),r=h*(.29+.18*rnd())
 trees.push([x,z,h,r,Math.floor(rnd()*5)])
}
function garden(p,x,z,w,d,n){
 let cv=document.createElement('canvas').getContext('2d');path(cv,p)
 for(let j=0;j<n;j++){
  let a=x+rnd()*w,b=z+rnd()*d
  if(cv.isPointInPath(a,b)&&!towers.some(t=>Math.hypot(a-t.c[0],b-t.c[1])<t.w*.42+1))tree(a,b,3+rnd()*4)
 }
}
function woods(map){
 // Keep tree trunks out of water, buildings, roadways and the park trails.
 const mask=document.createElement('canvas')
 mask.width=3100;mask.height=1920
 const c=mask.getContext('2d',{willReadFrequently:true})
 c.translate(1610,-2000)
 for(const p of map.water)path(c,p,'black','black',5)
 for(const [w,p] of map.roads)path(c,p,null,'black',w+4,false)
 for(const p of trails)path(c,p,null,'black',7,false)
 for(const p of lanes)path(c,p,null,'black',11,false)
 for(const o of map.near)if(o.c[1]>1900&&Math.abs(o.c[0])<1700)path(c,o.p,'black','black',5)
 const data=c.getImageData(0,0,3100,1920).data
 const clear=(x,z)=>!data[(Math.floor(x+1610)+Math.floor(z-2000)*3100)*4+3]
 for(const [,p] of parks){
  const xs=p.map(v=>v[0]),zs=p.map(v=>v[1]),x=Math.min(...xs),z=Math.min(...zs)
  path(c,p)
  for(let i=0;i<250;i++){
   let a=x+rnd()*(Math.max(...xs)-x),b=z+rnd()*(Math.max(...zs)-z)
   if(!c.isPointInPath(a+1610,b-2000))continue
   for(let j=0;j<5;j++){
    let u=a+rnd()*26-13,v=b+rnd()*26-13
    if(clear(u,v)&&c.isPointInPath(u+1610,v-2000))tree(u,v,4+rnd()*5.8)
   }
  }
 }
 for(const t of towers)if(t.project?.south)for(let s of [-1,1]){
  let [x,z]=t.point(s<0?.08:.92,4)
  if(clear(x,z))tree(x,z,3+rnd()*2)
 }

 // A three-metre occupancy mask keeps the new planting out of streets and buildings.
 const raster=document.createElement('canvas');raster.width=2600;raster.height=3334
 const g=raster.getContext('2d',{willReadFrequently:true})
 g.scale(1/3,1/3);g.translate(4200,4250)
 for(const p of [...map.water,map.river])path(g,p,'black','black',3)
 for(const [w,p] of map.roads)path(g,p,null,'black',w+3,false)
 for(const p of paths)path(g,p,null,'black',6,false)
 for(const o of [...map.near,...future])path(g,o.p,'black','black',4)
 const pixels=g.getImageData(0,0,2600,3334).data
 for(const p of map.parks){
  const xs=p.map(v=>v[0]),zs=p.map(v=>v[1]),x=Math.min(...xs),z=Math.min(...zs)
  const dx=Math.max(...xs)-x,dz=Math.max(...zs)-z
  if(x>2900||z>2000&&x>-1580&&z<3800||z< -4100||x< -3950||x>1100&&z>0)continue
  path(g,p)
  for(let i=0;i<Math.min(1550,Math.floor(dx*dz/605));i++){
   let a=x+rnd()*dx,b=z+rnd()*dz,u=(a+4200)/3,v=(b+4250)/3
   if(!pixels[(Math.floor(u)+Math.floor(v)*2600)*4+3]&&g.isPointInPath(u,v))tree(a,b,4+rnd()*6)
  }
 }
 raster.width=raster.height=0
 for(let ph of [1,2])garden(lots[ph],-132,ph===1?-206:0,303,220,560)
 for(let p of map.parks){
  let xs=p.map(a=>a[0]),zs=p.map(a=>a[1]),x=Math.min(...xs),z=Math.min(...zs),w=Math.max(...xs)-x,d=Math.max(...zs)-z
  if(!greens.includes(p)&&Math.hypot(x+w/2,z+d/2)<1400)garden(p,x,z,w,d,Math.min(1050,Math.round(w*d/137)))
 }
 for(let [w,p] of map.roads)if(w>7){
  for(let k=1;k<p.length;k++){
   let a=p[k-1],b=p[k],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(Math.hypot(...a)>750||d<7)continue
   for(let j=3;j<d;j+=9){
    let [x,z]=mix(a,b,j/d);for(let s of [-1,1])tree(x+s*(w/2+2.5)*(b[1]-a[1])/d,z-s*(w/2+2.5)*(b[0]-a[0])/d,5)
   }
  }
 }
}
function ground(map,s,sz,plan=false,scale=1,cx=0,cz=0){
 return paint(sz,sz,(c)=>{
  let k=sz/s;c.translate(sz/2,sz/2);c.scale(k,k)
  c.fillStyle='#d9dfd4';c.fillRect(-s/2,-s/2,s,s);c.lineJoin='round';c.lineCap='round';c.translate(-cx,-cz)
  for(const [zone,p] of streetBlocks)path(c,p,['#e4dfd6','#e6e3d9','#e8e4da','#e2e3da','#e0e3de'][zone],'#f5f3ed',2)
  for(let p of map.parks)path(c,p,'#9fbd90')
  for(const p of paths){
   path(c,p,null,'#d5c5a6',6,false);path(c,p,null,'#f9f0d9',3.4,false)
  }
  path(c,rect(-329,1578,99,58,15),'#6ea67f','#f9eed4',2)
  path(c,rect(-329,1578,1,58,15),'#fff7e2')
  c.beginPath();c.arc(-329,1578,9,0,2*Math.PI);c.strokeStyle='#f9eed4';c.lineWidth=1;c.stroke()
  if(cz+s/2>2020){
   for(const [,p] of parks)path(c,p,'#a4c994','#c5dcb0',4)
   for(const p of trails){
    path(c,p,null,'#e2dcba',6,false);path(c,p,null,'#fbf1d1',3,false)
   }
   for(const [name,p] of reserves)path(c,p,name.startsWith('0')?'#eadfc8':'#dbdacb','#fff5df',3)
   for(const [x,z,rx,rz] of [[-662,2436,76,43],[-477,2324,47,34],[255,2915,70,118],[187,3411,40,55],[344,2395,105,105]]){
    c.beginPath();c.ellipse(x,z,rx,rz,-.2,0,2*Math.PI);c.strokeStyle='#f4ebcb';c.lineWidth=4;c.stroke()
   }
   for(const [x,z] of [[-667,2437],[-493,2321]]){
    path(c,rect(x,z,65,38,-12),'#70ac84','#faf1d8',1.2)
    path(c,rect(x,z,1,38,-12),'#faf1d8')
    c.beginPath();c.arc(x,z,7,0,Math.PI*2);c.lineWidth=1;c.stroke()
   }
   for(const p of lanes)path(c,p,null,'#f8f3df',8,false)
   for(const p of lanes)path(c,p,null,'#b7c2bb',5,false)
   for(const t of towers)if(t.project?.south)path(c,t.p,'#c1d7ae','#c1d7ae',t.model.villa?6:10)
  }
  for(let [,p] of blocks)path(c,p,'#bdd0a5','#ebe7d0',4)
  for(let [id,p] of parcels)path(c,p,id==='C'?'#acc49f':'#e5e0d5','#f7f1df',5)
  for(let p of streets){path(c,p,null,'#fcf7e8',13,false);path(c,p,null,'#b8bcb9',7,false)}
  for(let p of map.water)path(c,p,'#73acb3','#efebde',7)
  path(c,map.river,'#6199a5','#eae6d6',12)
  const roads=plan?map.roads.map((v,i)=>i===oldLink?[v[0],mediaRoad]:v):map.roads
  if(plan){
   path(c,mediaGreen,'#a0c58f','#eff3d9',2)
   for(const lot of mediaLots)path(c,lot.p,'#eddcc6','#c48c4f',1.4)
  }
  for(let j=0;j<2;j++)for(let [w,p]of roads)path(c,p,null,j?(w<5?'#eae6d3':w<8?'#bdc0bc':'#a2adb0'):'#f3f0de',w+(j?0:3.8),false)
  c.setLineDash([4,4])
  for(let [w,p]of roads)if(w>7)path(c,p,null,'#eae6d6',.48,false)
  c.setLineDash([])
  for(let p of lots.slice(1)){
   path(c,p,'#a2bc92','#f6f0e0',3.6)
   c.save();c.clip();c.lineCap='square'
   for(let j=-220;j<=240;j+=52)path(c,[[-160,j+35],[188,j-43]],null,'#e6dcc4',3,false)
   for(let j=-150;j<=185;j+=47)path(c,[[j-46,-205],[j+46,205]],null,'#f0e7d4',2.3,false)
   for(let j=0;j<260;j++)flat(c,rnd()*330-140,rnd()*460-230,8+rnd()*20,'rgba(79,125,78,.14)')
   c.restore()
  }
  for(let [x,z,w,d]of [[3,-80,33,14],[7,110,30,14],[-34,-42,22,9],[-51,95,17,10]])path(c,rect(x,z,w,d),'#75bcc0','#f5ead5',2)
  for(let o of [...towers.filter(t=>!t.anchor),...annex])path(c,o.p,'#e0daca','#e5dfd2',5)
  // Project footprints to the ground plane in the direction opposite the sun.
  c.save();c.beginPath()
  let objs=[...towers,...annex,...map.context.filter(o=>!plan||!o.displaced),...(plan?future:[])]
  for(let o of objs){
   if(o.anchor)continue
   if(Math.hypot(o.c[0]-cx,o.c[1]-cz)>s*.78)continue
   let p=o.p,h=o.top*(o.future?scale:1),bx=h*.47,bz=-h*.51
   for(let i=0;i<p.length;i++){
    let [x,z]=p[i],[u,v]=p[(i+1)%p.length]
    if((u-x)*bz-(v-z)*bx<=0)continue
    c.moveTo(x,z);c.lineTo(u,v);c.lineTo(u+bx,v+bz);c.lineTo(x+bx,z+bz);c.closePath()
   }
  }
  c.fillStyle='rgba(40,65,83,.24)';c.fill();c.restore()
  for(let [x,z,h,r]of trees)if(Math.abs(x-cx)<s/2&&Math.abs(z-cz)<s/2)flat(c,x+h*.32,z-h*.32,r*1.18,'rgba(42,70,59,.31)')
  if(s<3000&&!cx){
   for(let o of towers)if(!o.anchor)path(c,o.p,'rgba(37,54,56,.3)','rgba(37,54,56,.09)',3.6)
   for(let i=0;i<20000;i++){c.fillStyle=rnd()<.5?'#ffffff14':'#232e1b0d';c.fillRect(rnd()*s-s/2,rnd()*s-s/2,.3+rnd(),1.2)}
  }
 })
}
function glass(city=false){
 return texture(paint(512,512,(g,w,h)=>{
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){
   const x=i*64,y=j*64,l=rnd()
   g.fillStyle=city?'#dce1e1':'#c3cace';g.fillRect(x,y,64,64)
   g.fillStyle=city?['#8fa5b2','#9bb0ba','#afc1cc','#bbcbd0'][Math.floor(l*4)]:['#557486','#6b889a','#809eaa','#7796a7','#5a7789'][Math.floor(l*5)]
   g.fillRect(x+1,y+2,62,city?45:55)
   g.fillStyle='#27404c65';g.fillRect(x+1,y+2,62,9);g.fillRect(x+1,y+2,3,53)
   g.fillStyle='#f3f5ed40';g.fillRect(x+5,y+12,2,45)
   if(l>.61){g.fillStyle='#f1ddd13a';g.fillRect(x+5,y+9,10+rnd()*39,44)}
   if(!city){g.fillStyle='#324853';g.fillRect(x+30,y+2,1.8,55);g.fillRect(x,y+47,64,2);g.fillStyle='#e6e4d7';g.fillRect(x,y+59,64,4)}
  }
 }))
}
class Batch{
 constructor(){this.v=[];this.uv=[];this.col=[];this.i=[]}
 add(x,y,z,u,v,c,l=1){this.v.push(x,y,z);this.uv.push(u,v);this.col.push(c.r*l,c.g*l,c.b*l)}
 wall(a,b,y,h,color,w=1,n=1,shade=1){
  let i=this.v.length/3,c=new T.Color(color)
  this.add(a[0],y,a[1],0,0,c,shade);this.add(b[0],y,b[1],w,0,c,shade);this.add(b[0],h,b[1],w,n,c);this.add(a[0],h,a[1],0,n,c)
  this.i.push(i,i+1,i+2,i,i+2,i+3)
 }
 quad(a,b,c,d,y,z,color){
  const i=this.v.length/3,col=new T.Color(color)
  for(const [p,h] of [[a,y],[b,y],[c,z],[d,z]])this.add(p[0],h,p[1],0,0,col)
  this.i.push(i,i+1,i+2,i,i+2,i+3)
 }
 cap(p,h,color){
  let i=this.v.length/3,c=new T.Color(color),pts=p.map(([x,z])=>new T.Vector2(x,z))
  for(let [x,z]of p)this.add(x,h,z,x/62,z/62,c)
  for(let [a,b,d]of T.ShapeUtils.triangulateShape(pts,[]))this.i.push(i+a,i+d,i+b)
 }
 edge(p,y,h,color){p.forEach((a,i)=>this.wall(a,p[(i+1)%p.length],y,h,color))}
 prism(p,y,h,color){this.edge(p,y,h,color);this.cap(p,h,color)}
 draw(scene,tex=null,mat=null){
  let g=new T.BufferGeometry()
  for(let [a,d,n]of [['position',this.v,3],['color',this.col,3],['uv',this.uv,2]])g.setAttribute(a,new T.Float32BufferAttribute(d,n))
  g.setIndex(this.i);g.computeVertexNormals()
  let mesh=new T.Mesh(g,mat||new T.MeshLambertMaterial({vertexColors:true,map:tex,side:T.DoubleSide}))
  scene.add(mesh);return mesh
 }
}
function water(scene,map){
 const water=new Batch();for(let p of [map.river,...map.water])water.cap(p,.09,'#ffffff')
 const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{aerial:{value:false},vertical:{value:false}},vertexShader:`varying vec3 pt;
 void main(){pt=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 pt; uniform bool aerial; uniform bool vertical;
 float noise(vec2 p){vec2 i=floor(p); vec2 f=fract(p);f=f*f*(3.-2.*f);vec4 u=fract(sin(dot(i, vec2(81.21,37.75))+vec4(0.,81.21,37.75,118.96))*3571.36);return mix(mix(u.x,u.y,f.x),mix(u.z,u.w,f.x),f.y);}
 void main(){vec2 p=pt.xz; vec3 eye=normalize(cameraPosition-pt); float f=pow(1.-abs(eye.y),3.); float n=noise(p*vec2(.13,.87))*.55+noise(p*vec2(.07, .42))*.45; float d=length(cameraPosition-pt);
 vec3 c=mix(vec3(.185,.48,.53),vec3(.51,.718,.786),f)+.061*(noise(p*.017)-.4)+.105*(n-.47);c+=smoothstep(.73,.95,n)*.19;
 if(vertical)c=vec3(.30,.593,.652)+.025*(noise(p*.013)-.5);
 gl_FragColor=vec4(aerial?c:mix(c,vec3(.86,.90,.91),smoothstep(680.,3600.,d)),1.);}`})
 water.draw(scene,null,mat)
 return mat
}

// Floor ribbons and recessed roof crowns follow the stepped G-block plans.
function gTower(o,glass,trim){
 const {p,top,c}=o,east=!!o.ruining,f=east?20:21,roof=top-3.3
 const inset=k=>p.map(a=>mix(a,c,k))
 const face=inset(.032)
 face.forEach((a,i)=>{
  const b=face[(i+1)%face.length],width=Math.hypot(a[0]-b[0],a[1]-b[1])
  glass.wall(a,b,0,roof,east?'#bdc8cc':'#95b0c2',Math.max(1,Math.round(width/2.35))/8,f/8,.73)
  if(width>6)for(let j=0;j<=width/3.8;j++)trim.prism(rect(...mix(a,b,j*3.8/width),.2,.24,-34.4),0,roof,'#748084')
 })
 for(let i=1;i<=f;i++){
  const y=roof*i/f
  trim.edge(p,y-.33,y,east?'#d3d0c8':'#e8d6bf')
  for(let j=0;j<p.length;j++){
   const n=(j+1)%p.length
   trim.quad(p[j],p[n],face[n],face[j],y,y,'#c7bfaf')
  }
 }
 trim.cap(p,roof,'#b9c4c1')
 trim.prism(inset(.25),roof,top-.28,'#879ba2')
 trim.prism(inset(.23),top-.28,top,'#d6d4c8')
}
function architecture(scene,map){
 let body=new Batch(),trim=new Batch(),city=new Batch(),tops=new Batch(),planned=new Batch(),pTop=new Batch()
 for(let o of map.context.filter(o=>!o.displaced)){
  let {p,top:h}=o,c=h>97?'#abc3d0':['#f0eee4','#f7f7ee','#d0dce3','#e2e9ec','#efe7de'][Math.floor(rnd()*5)]
  if(o.ruining){gTower(o,city,tops);continue}
  if(landmark(o,tops,city,mix))continue
  if(o.form==='office'){
   c='#96b9c9'
   for(let y=4;y<h-1;y+=8)tops.edge(p,y-.25,y,'#b8ced1')
   tops.edge(p,h-1.65,h,'#eae0ca')
  }
  if(o.sanlin){
   city.edge(p,0,h,'#7396a2',1,h/32)
   for(let y=3.8;y<h-.4;y+=4.2)tops.edge(p,y-.24,y,'#dfbc90')
   tops.prism(p,h-.6,h,'#ccb792')
   tops.prism(p.map(v=>mix(v,o.c,.16)),h,h+.02,'#98b399')
  }else if(h<6)tops.prism(p,0,h,'#d7d8ce')
  else{
   p.forEach((a,i)=>{let b=p[(i+1)%p.length],w=Math.hypot(...a.map((v,j)=>v-b[j]));city.wall(a,b,0,h,c,Math.max(1,Math.round(w/(h>90?2:3)))/8,Math.round(h/(h>100?4:3.3))/8,.61)})
   tops.cap(p,h,h>130?'#cad6d8':'#e2e4df')
   if(h>90){for(let a of p)tops.wall(a,mix(a,o.c,.04),0,h,'#d9e2e2')}
  }
 }
 for(let t of towers){
  if(t.anchor)continue
  let {p,base,top,u,v,c,point,d,w,level,f,min}=t,bottom=level(min)
  let expand=(p,l)=>p.map(x=>mix(x,c,-l))
  trim.prism(expand(p,.04),0,base+.24,'#cec7b5')
  if(t.model?.g03){gTower(t,body,trim);continue}
  if(t.model?.villa&&!t.model.flatRoof){
   const eave=top-Math.min(2.6,d*.23)
   for(let i=0;i<4;i++){
    let a=p[i],b=p[(i+1)%4]
    body.wall(a,b,0,eave,'#f6e2c7',Math.max(2,Math.round(Math.hypot(a[0]-b[0],a[1]-b[1])/2.5))/8,f/8,.75)
    const ridge=[[.23,.5],[.77,.5],[.77,.5],[.23,.5]].map(([r,s])=>point(r,-s*d))
    let j=trim.v.length/3
    for(const [v,y] of [[a,eave],[b,eave],[ridge[(i+1)%4],top],[ridge[i],top]])trim.add(v[0],y,v[1],0,0,new T.Color(['#736858','#5b5e5e','#626267','#545658'][i]))
    trim.i.push(j,j+1,j+2,j,j+2,j+3)
   }
   trim.edge(expand(p,.02),eave-.26,eave,'#fff1d4')
   for(let k=1;k<f;k++)trim.edge(p,level(k)-.14,level(k)+.11,'#e3c59f')
   continue
  }
  if(min===2)trim.prism(expand(p,-.15),base,bottom,'#4d6168')
  for(let i=0;i<p.length;i++){
   let a=p[i],b=p[(i+1)%p.length],len=Math.hypot(b[0]-a[0],b[1]-a[1]),num=Math.max(1,Math.round(len/3.35))
   body.wall(a,b,bottom,top,t.ph===1?'#e5f0f6':'#f8efe5',Math.round(len/1.85)/8,(f-min+1)/8,.6)
   if(len>3){
    for(let j=0;j<=num;j++){
     let r=mix(a,b,j/num),s=j===0||j===num?.57:j%3===0?.45:.17
     trim.prism(rect(...r,s,s,t.yaw-180),base,top,j%3===0?'#dfd8c9':'#d0ba98')
    }
   }
  }
  for(let j=min;j<=f;j++){
   let h=level(j)
   trim.edge(expand(p,.018),h-.12,h+.115,j%5===0?'#ede4cd':'#dbd5ca')
   for(let k=0;k<t.doors.length;k++){
    if(t.external)continue
    let a=t.cuts[k],b=t.cuts[k+1],l=a+(b-a)*.125,r=b-(b-a)*.125
    let deck=[point(l,.72),point(r,.72),point(r,-.25),point(l,-.25)]
    if(t.ph===1&&t.types[k]==='A'){
     let x=k===0?0:1,e=(k===0?-1:1)/w
     deck=[point(x+.72*e,-d*.34),point(x+.72*e,-d*.78),point(x-.22*e,-d*.78),point(x-.22*e,-d*.34)]
    }
    trim.prism(deck,h,h+.13,'#e8e1cf')
    trim.wall(deck[0],deck[1],h+.13,h+.89,'#698390')
    trim.wall(deck[0],deck[1],h+.89,h+.98,'#eee7d6')
   }
  }
  trim.cap(p,top-.30,'#dfded7')
  trim.edge(expand(p,.033),top-.9,top,'#f3ece0')
  trim.edge(expand(p,.018),top-1.36,top-.87,'#b6a27e')
  trim.prism(expand(p,-.115),top-.29,top-.21,'#93a0a2')
  trim.prism([point(.31,-d*.3),point(.69,-d*.3),point(.69,-d*.59),point(.31,-d*.59)],top-.21,top-.05,'#e5e0d5')
  trim.prism([point(.34,-d*.33),point(.66,-d*.33),point(.66,-d*.56),point(.34,-d*.56)],top-.05,top,'#b0b7b5')
 }
 for(let o of annex){body.edge(o.p,0,o.top,'#babdc4');trim.prism(o.p,o.top-.5,o.top,'#e5e0d5')}
 for(let {p,top:h}of future){
  p.forEach((a,i)=>{let b=p[(i+1)%p.length];planned.wall(a,b,0,h,'#ffc797',1,h/32,.8)})
  pTop.prism(p,h-.55,h,'#f7cb90')
  for(let i=4;i<h;i+=4)pTop.edge(p.map(a=>mix(a,p[(p.indexOf(a)+2)%4],-.002)),i-.21,i,'#f6d3a0')
 }
 let glass1=glass(),glass2=glass(true)
 city.draw(scene,glass2);tops.draw(scene);body.draw(scene,glass1);trim.draw(scene)
 let plannedGroup=new T.Group();scene.add(plannedGroup);planned.draw(plannedGroup,glass2);pTop.draw(plannedGroup)
 return plannedGroup
}
function vegetation(scene){
 const trunk=new T.InstancedMesh(new T.CylinderGeometry(.13,.23,1,5),new T.MeshLambertMaterial({color:'#7c6e5c'}),trees.length)
 const geo=new T.IcosahedronGeometry(1,0),limb=new T.InstancedMesh(geo,new T.MeshLambertMaterial({flatShading:true}),trees.length),b=new T.Object3D()
 trees.forEach(([x,z,h,r,i],k)=>{
  b.position.set(x,h*.31,z);b.scale.set(1,h*.6,1);b.rotation.set(0,0,0);b.updateMatrix();trunk.setMatrixAt(k,b.matrix)
  b.position.set(x,h*.76,z);b.rotation.set(.2,rnd()*6,.1);b.scale.set(r*1.2,h*.46,r);b.updateMatrix()
  limb.setMatrixAt(k,b.matrix);limb.setColorAt(k,new T.Color(['#78965f','#a4b871','#618965','#709367','#92aa64'][i]))
 })
 scene.add(trunk,limb)
}
export function marker(eyeP,t,q){
 let {p,dir}=eyeP,delta=[-dir[1],dir[0]],wide=t.anchor?1.35:Math.min(5,(eyeP.lateral?t.d*.42:t.w*(t.cuts[q.k+1]-t.cuts[q.k]))*.32)
 let pos=(s,y)=>[p[0]+s*delta[0],y,p[1]+s*delta[1]]
 return [pos(-wide,t.level(q.f)+.22),pos(wide,t.level(q.f)+.22),pos(wide,t.level(q.f)+t.pitch-.1),pos(-wide,t.level(q.f)+t.pitch-.1)]
}
// Keep individual roofs readable even when the ground textures are downsampled.
function mapEdges(parent,buildings,color,opacity){
 const coords=[]
 for(const o of buildings){
  if(o.anchor||o.form==='hill')continue
  let prev=o.p.at(-1)
  for(const p of o.p){
   coords.push(prev[0],o.top+.15,prev[1],p[0],o.top+.15,p[1]);prev=p
  }
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(coords,3))
 const edges=new T.LineSegments(geometry,new T.LineBasicMaterial({color,transparent:true,opacity,depthWrite:false}))
 parent.add(edges)
 return edges
}
export class Scene{
 constructor(el,map){
  this.map=map;this.perspective=new T.PerspectiveCamera(44,1,1,8000);this.vertical=new T.OrthographicCamera(-1,1,1,-1,1,2000);this.el=el
  woods(map);this.ground=ground(map,1850,2048)
  let gl=el.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true})
  if(!gl){this.ctx=el.getContext('2d');return}
  let scene=this.scene=new T.Scene()
  this.ren=new T.WebGLRenderer({canvas:el,context:gl,alpha:true,antialias:true,preserveDrawingBuffer:true});this.ren.setClearColor(0,0)
  scene.fog=new T.FogExp2(0xdce9ef,.00056)
  scene.add(new T.HemisphereLight(0xf3faff,0xdde7f6,1.86))
  let sun=new T.DirectionalLight(0xfff0d6,2.17);sun.position.set(-.47,1,.51);scene.add(sun)
  for(let [s,c] of [[12600,ground(map,12600,3072)],[1850,this.ground]]){
   let m=new T.Mesh(new T.PlaneGeometry(s,s),new T.MeshBasicMaterial({map:texture(c)}))
   m.rotation.x=-Math.PI/2;m.position.y=s>2000?-.28:0
   scene.add(m);this.nearPlane=m
  }
  this.westBase=texture(ground(map,2048,2048,false,1,-1240,-2350))
  this.westPlane=new T.Mesh(new T.PlaneGeometry(2048,2048),new T.MeshBasicMaterial({map:this.westBase}))
  this.westPlane.rotation.x=-Math.PI/2;this.westPlane.position.set(-1240,0,-2350)
  scene.add(this.westPlane)
  this.mediaPlane=new T.Mesh(new T.PlaneGeometry(416,416),new T.MeshBasicMaterial())
  this.mediaPlane.rotation.x=-Math.PI/2;this.mediaPlane.position.set(-1400,0,926)
  scene.add(this.mediaPlane)
  this.southPlane=new T.Mesh(new T.PlaneGeometry(3200,3200),new T.MeshBasicMaterial({map:texture(ground(map,3200,2048,false,1,-60,3020))}))
  this.southPlane.rotation.x=-Math.PI/2;this.southPlane.position.set(-60,0,3020);scene.add(this.southPlane)
  // Identical quadrilaterals feed the GPU and the depth-buffer fallback.
  for(const work of [false,true]){
   const batch=new Batch()
   for(const part of shells)if(part.work===work)for(const [hex,pts]of part.faces){
    const i=batch.v.length/3,color=new T.Color(hex)
    for(const [x,y,z]of pts)batch.add(x,y,z,0,0,color)
    batch.i.push(i,i+1,i+2,i,i+2,i+3)
   }
   const mesh=batch.draw(scene)
   if(work)this.newCrossings=mesh
  }
  this.water=water(scene,map);this.plans=architecture(scene,map);vegetation(scene)
  let existing=new Batch()
  for(let o of map.context.filter(o=>o.displaced))existing.prism(o.p,0,o.top,'#c6c9c5')
  this.previous=existing.draw(scene)
  this.sphere=new T.Mesh(new T.SphereGeometry(globe.r,44,28),new T.MeshLambertMaterial({color:'#efb679'}))
  this.sphere.position.set(globe.c[0],globe.r,globe.c[1]);scene.add(this.sphere)
  this.focus=new T.Group();scene.add(this.focus)
 }
 resize(w,h){
  this.w=w;this.h=h
  if(this.ren){this.ren.setPixelRatio(Math.min(window.devicePixelRatio,1.7,Math.sqrt(3800000/(w*h))));this.ren.setSize(w,h,false)}
  else {this.el.width=w;this.el.height=h}
 }
 markBlock(p){
  const a=new Batch()
  a.prism(p,.5,.83,'#0c8876')
  this.outline=a.draw(this.scene,null,new T.MeshBasicMaterial({color:0x008b78,opacity:.27,transparent:true,depthWrite:false,side:T.DoubleSide}))
 }
 setFocus(q){
  if(!this.focus)return
  let g=this.focus
  for(let m of g.children){m.geometry.dispose();m.material.dispose()}g.clear()
  let e=eye(q),t=lookup(q.key),p=t.p.map(a=>mix(a,t.c,-.029))
  if(!t.anchor){
  let cover=new Batch();cover.edge(p,0,t.top);cover.cap(p,t.top)
  cover.draw(g,null,new T.MeshBasicMaterial({color:0xffb856,transparent:true,opacity:.25,depthWrite:false,side:T.DoubleSide}))
  let line=new T.LineLoop(new T.BufferGeometry().setFromPoints(p.map(([x,z])=>new T.Vector3(x,t.top,z))),new T.LineBasicMaterial({color:0xffe48c}));g.add(line)
  }
  let [a,b,c]=marker(e,t,q),flo=new Batch()
  flo.wall([a[0],a[2]],[b[0],b[2]],a[1],c[1],'#ffb84d')
  flo.draw(g,null,new T.MeshBasicMaterial({color:0xffac23,side:T.DoubleSide,depthTest:false,transparent:true,opacity:.98})).renderOrder=12
  let ball=new T.Mesh(new T.SphereGeometry(1.6,12,8),new T.MeshBasicMaterial({color:0xffffe0,depthTest:false,transparent:true}));ball.position.set(e.p[0],e.y,e.p[1]);ball.renderOrder=13;g.add(ball)
 }
 setup(x,y,w,h,view){
  const cam=this.camera=view.ortho?this.vertical:this.perspective
  this.shift=view.shift||[0,0]
  if(view.ortho){
   const [l,b]=this.shift,k=view.mpp/2
   cam.left=-(w+l)*k;cam.right=(w-l)*k;cam.top=(h-b)*k;cam.bottom=-(h+b)*k
   cam.updateProjectionMatrix()
  }else{
   cam.aspect=w/h;cam.fov=view.vf;cam.near=view.aerial?Math.max(.4,view.distance/350):.12;cam.far=view.aerial?16000:7000;cam.updateProjectionMatrix()
   if(view.shift){const [l,b]=view.shift,m=cam.projectionMatrix.elements;m[0]*=(h-b)/h;m[5]*=(h-b)/h;m[8]=-l/w;m[9]=-b/h;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()}
  }
  cam.position.set(...view.pos);cam.rotation.order='YXZ';cam.rotation.set(view.pitch*DEG,-view.yaw*DEG,0,'YXZ');cam.updateMatrixWorld()
  this.viewport={x,y,w,h}
 }
 project(x,y,z){
  let p=new T.Vector3(x,y,z).project(this.camera),v=this.viewport
  return [v.x+(.5+.5*p.x)*v.w,v.y+(.5-.5*p.y)*v.h,p.z>=-1&&p.z<1]
 }
 render(x,y,w,h,view,q,plan,scale){
  this.setup(x,y,w,h,view)
  if(!this.ren){
   soft(this,view,q,plan,scale);return}
  this.scene.fog.density=view.aerial?0:.00056
  this.newCrossings.visible=plan
  this.water.uniforms.aerial.value=view.aerial
  this.water.uniforms.vertical.value=!!view.ortho
  if(view.ortho&&!this.edges)this.edges=[
   mapEdges(this.scene,this.map.context.filter(o=>!o.displaced).concat(annex),0x456269,.43),
   mapEdges(this.scene,towers,0x105c5b,.85),
   mapEdges(this.previous,this.map.context.filter(o=>o.displaced),0x456269,.43),
   mapEdges(this.plans,future,0x924e18,.68)
  ]
  for(const layer of this.edges||[])layer.visible=!!view.ortho
  this.focus.visible=view.aerial&&!view.overview;this.previous.visible=!plan;this.sphere.visible=plan;this.plans.visible=plan;this.plans.scale.y=scale
  if(plan&&this.planKey!==scale){this.mediaPlane.material.map?.dispose();this.mediaPlane.material.map=texture(ground(this.map,416,768,true,scale,-1400,926));this.planTex?.dispose();this.planTex=texture(ground(this.map,1850,2048,true,scale));this.westPlan?.dispose();this.westPlan=texture(ground(this.map,2048,2048,true,scale,-1240,-2350));this.planKey=scale}
  this.mediaPlane.visible=plan
  this.westPlane.material.map=plan?this.westPlan:this.westBase
  this.baseTex??=this.nearPlane.material.map
  this.nearPlane.material.map=plan?this.planTex:this.baseTex
  this.ren.setScissorTest(true);this.ren.setViewport(x,this.h-y-h,w,h);this.ren.setScissor(x,this.h-y-h,w,h);this.ren.render(this.scene,this.camera)
 }
}

// Software projection for devices without WebGL 2. Depth is evaluated per pixel.
const rgb=(r,g,b)=>0xff000000|Math.min(255,r)|(Math.min(255,g)<<8)|(Math.min(255,b)<<16)
function blend(a,b,f){let l=1-f;return rgb((a&255)*l+(b&255)*f,((a>>8)&255)*l+((b>>8)&255)*f,((a>>16)&255)*l+((b>>16)&255)*f)}
function tone(a,v){return rgb((a&255)*v,((a>>8)&255)*v,((a>>16)&255)*v)}
function pixels(c){return new Uint32Array(c.getContext('2d').getImageData(0,0,c.width,c.height).data.buffer)}
function soft(s,view,q,plan,scale){
 let {x:X,y:Y,w:W,h:H}=s.viewport
 const {pos:[ex,ey,ez],yaw,pitch,vf}=view,[l,b]=view.shift||[0,0],sy=Math.sin(yaw*DEG),cy=Math.cos(yaw*DEG),sp=Math.sin(pitch*DEG),cp=Math.cos(pitch*DEG)
 const W0=W,H0=H, density=view.aerial?0:.00000032
 W=Math.max(2,Math.round(W));H=Math.max(2,Math.round(H))
 const mx=(W+l)*.5,my=(H-b)*.5,f=my/Math.tan(vf*DEG/2),fog=rgb(213,229,237),ctx=s.ctx
 const img=ctx.createImageData(W,H),buf=new Uint32Array(img.data.buffer),zbuf=new Float32Array(W*H)
 s.far??=pixels(ground(s.map,12600,2048));s.plain??=pixels(s.ground)
 if(plan&&s.scale!==scale){s.mediaGround=pixels(ground(s.map,416,768,true,scale,-1400,926));s.futureGround=pixels(ground(s.map,1850,2048,true,scale));s.westFuture=pixels(ground(s.map,2048,2048,true,scale,-1240,-2350));s.scale=scale}
 s.westBase??=pixels(ground(s.map,2048,2048,false,1,-1240,-2350))
 if(ez>1000||view.overview)s.south??=pixels(ground(s.map,3200,2048,false,1,-60,3020))
 const westGround=plan?s.westFuture:s.westBase
 const local=plan?s.futureGround:s.plain,far=s.far
 let hash=7111
 for(let y=0;y<H;y++){
  let ry=(my-y-.5)/f,down=sp+ry*cp,off=y*W
  if(down>=-.002){
   let sky=blend(rgb(219,233,239),rgb(102,172,216),clamp(down*1.6,0,1)**.66)
   buf.fill(sky,off,off+W);continue
  }
  let t=view.ortho?view.distance:-ey/down,fw=t*(cp-ry*sp),dx=cy*t/f,dz=sy*t/f,wx=ex+fw*sy-mx*dx,wz=ez-fw*cy-mx*dz,haze=1-Math.exp(-density*1.18*t*t)
  if(t>=(view.aerial?7000:4200)){buf.fill(fog,off,off+W);continue}
  for(let i=0;i<W;i++,wx+=dx,wz+=dz){
   let c=plan&&wx>=-1608&&wx<-1192&&wz>=718&&wz<1134?s.mediaGround[((wz-718)*768/416|0)*768+((wx+1608)*768/416|0)]:s.south&&wx>-1659&&wx<1539&&wz>1421&&wz<4619?s.south[(((wz-1420)*.64)|0)*2048+(((wx+1660)*.64)|0)]:wx>-2264&&wx<-216&&wz>-3374&&wz<-1326?westGround[((3374+wz)|0)*2048+((2264+wx)|0)]:(Math.abs(wx)<924&&Math.abs(wz)<924)?local[((1024+wz*1.107027)|0)*2048+((1024+wx*1.107027)|0)]:Math.abs(wx)>6298||Math.abs(wz)>6298?fog:far[((1024+wz*.16253968)|0)*2048+((1024+wx*.16253968)|0)]
   if(!view.ortho&&(c&255)===97&&(c>>8&255)===153){
    hash=(hash*16807)%2147483647
    let v=(hash/2147483647-.5)*16+Math.sin(wx*.13+wz*.44)*3+Math.cos(wz*.054-wx*.037)*3-down*24
    c=rgb(72+v,151+v,165+v)
   }
   buf[off+i]=blend(c||fog,fog,haze)
  }
 }
 function cam(pos,h,u=0){
  let x=pos[0]-ex,z=pos[1]-ez,r=x*sy-z*cy,a=h-ey
  return [x*cy+z*sy,a*cp-r*sp,r*cp+a*sp,u,h]
 }
 function project(a){
  let k=1/a[2],ratio=view.ortho?1/view.mpp:k*f
  return [mx+a[0]*ratio,my-a[1]*ratio,k,a[3]*k,a[4]*k]
 }
 const all=s.map.context.concat(towers,annex,plan?future:[])
 // A clipped planar face. Interpolate reciprocal depth, facade width and elevation on each span.
 function face(p,col,wall=null){
  let tmp=[],prev=p.at(-1)
  for(let u of p){
   if((u[2]<.14)!==(prev[2]<.14))tmp.push(project(mix(prev,u,(.14-prev[2])/(u[2]-prev[2]))))
   if(u[2]>=.14)tmp.push(project(u))
   prev=u
  }
  if(tmp.length<3)return
  let y1=H,y2=0,x1=W,x2=0
  for(let v of tmp){y1=Math.min(y1,v[1]);y2=Math.max(y2,v[1]);x1=Math.min(x1,v[0]);x2=Math.max(x2,v[0])}
  if(x2<0||x1>=W||y2<0||y1>=H)return
  const stops=[],n=tmp.length
  let a=tmp[n-1]
  for(let u of tmp){
   if(Math.abs(u[1]-a[1])>.0001){
    const lo=a[1]<u[1]?a:u,hi=a[1]<u[1]?u:a,inv=1/(hi[1]-lo[1])
    stops.push([lo,hi[1],(hi[0]-lo[0])*inv,(hi[2]-lo[2])*inv,(hi[3]-lo[3])*inv,(hi[4]-lo[4])*inv])
   }a=u
  }
  const inter=[]
  for(let y=Math.max(0,Math.ceil(y1-.5)),end=Math.min(H,Math.ceil(y2-.5));y<end;y++){
   inter.length=0
   for(let e of stops){
    let p=e[0],d=y+.5-p[1]
    if(d<0||y+.5>=e[1])continue
    inter.push([p[0]+d*e[2],p[2]+d*e[3],p[3]+d*e[4],p[4]+d*e[5]])
   }
   if(inter.length>2)inter.sort((a,b)=>a[0]-b[0])
   for(let j=0;j+1<inter.length;j+=2){
    let A=inter[j],B=inter[j+1];if(A[0]>B[0]){let tmp=B;B=A;A=tmp}
    let left=Math.max(0,Math.ceil(A[0]-.5)),right=Math.min(W,Math.ceil(B[0]-.5))
    if(right<=left)continue
    let inv=1/(B[0]-A[0]),di=(B[1]-A[1])*inv,du=(B[2]-A[2])*inv,dv=(B[3]-A[3])*inv,delta=left+.5-A[0]
    let iz=A[1]+di*delta,iu=A[2]+du*delta,iv=A[3]+dv*delta
    for(let x=left,idx=left+y*W;x<right;x++,idx++,iz+=di,iu+=du,iv+=dv){
     if(iz<zbuf[idx])continue
     zbuf[idx]=iz
     let color=col
     if(wall){
      let u=iu/iz,v=iv/iz,g=(v-wall.base)/wall.pitch,s=u/wall.bay,z=g-Math.floor(g),t=s-Math.floor(s)
      if(wall.detailed&&iz*f>2.12){
       if(v<wall.base)color=wall.low
       else if(v>wall.h-.77||u<.31||u>wall.len-.31)color=wall.stone
       else if(t<.057||t>.955)color=wall.fin
       else if(z<.09)color=wall.stone
       else if(z>.88||z<.16||Math.abs(t-.5)<.023)color=wall.shade
       else if(z<.34)color=wall.rail
       else color=wall.c[(Math.floor(g)*31+Math.floor(s*2)*19)&7]
      }else if(wall.detailed){
       if(z<.19||t<.09)color=wall.light
       else if(z>.81)color=wall.soft
      }else if(v>3&&z>.62&&z<.92&&t>.16)color=wall.shade
     }
     buf[idx]=color
    }
   }
  }
 }
 for(let o of all){
  if(o.anchor||plan&&o.displaced)continue
  let h=o.top*(o.future?scale:1),p=o.p
  let dx=o.c[0]-ex,dz=o.c[1]-ez,dy=h/2-ey,depth=cp*(sy*dx-cy*dz)+sp*dy
  let rad=o.r+h*.5
  if(view.ortho){
   if(Math.abs(dx*cy+dz*sy)>Math.max(mx,W-mx)*view.mpp+o.r||Math.abs(dx*sy-dz*cy)>Math.max(my,H-my)*view.mpp+o.r)continue
  }else if(depth+rad<.12||depth>(view.aerial?7000:3600)||Math.abs(dx*cy+dz*sy)*f>Math.max(mx,W-mx)*(depth+rad)+rad*f)continue
  let haze=clamp(1-Math.exp(-density*depth*depth),0,.985)
  let chosen=view.aerial&&!view.overview&&o.key===q.key,det=o.ph||o.future,base=o.ph?o.level(o.min):0
  if(!view.ortho)for(let i=0;i<p.length;i++){
   let a=p[i],b=p[(i+1)%p.length],x=b[0]-a[0],z=b[1]-a[1],len=Math.hypot(x,z)
   if(len<.01||(ex-a[0])*(-z)+(ez-a[1])*x<=0)continue
   let sun=.79+.25*Math.max(0,(x*.71+z*.7)/len)+.045*(z/len),shine=c=>blend(tone(c,sun),fog,haze)
   let fill=chosen?rgb(208,163,103):o.future?rgb(231,193,148):o.sanlin?rgb(102,151,158):o.ph?rgb(122,158,180):h>125?rgb(126,165,184):rgb(212,220,218)
   let col=shine(fill)
   let wall=(h*f/depth>15||det||depth<=0)?{base,h,len,detailed:det,bay:len/Math.max(1,Math.round(len/(o.ph?3:3.8))),pitch:o.pitch||h/Math.max(1,Math.round(h/3.9)),shade:shine(tone(fill,det?.6:.8))}:null
   if(det){
    wall.stone=shine(o.future?rgb(254,222,175):rgb(251,242,218));wall.light=blend(col,wall.stone,.54);wall.soft=blend(col,wall.shade,.55);wall.fin=shine(o.future?rgb(208,171,128):rgb(232,211,174));wall.low=shine(rgb(96,112,119));wall.rail=shine(tone(fill,.81));wall.c=[.93,1,.87,1.08,.91,.99,1.07,.96].map(v=>shine(tone(fill,v)))
   }
   face([cam(a,0),cam(b,0,len),cam(b,h,len),cam(a,h)],col,wall)
  }
  if(h<ey){
   let roof=chosen?rgb(244,193,108):o.future?rgb(247,211,164):o.model?.villa?rgb(101,94,86):o.sanlin?rgb(185,173,145):rgb(237,235,224)
   face(p.map(a=>cam(a,o.ph?h-.30:h)),blend(roof,fog,haze))
   if(o.ph){
    face(p.map(a=>cam(mix(a,o.c,.10),h-.21)),blend(chosen?rgb(204,151,75):rgb(166,181,186),fog,haze))
    face(p.map(a=>cam(mix(a,o.c,.44),h)),blend(roof,fog,haze))
   }
  }
 }
 if(plan){
  let a=cam(globe.c,globe.r)
  let [cx,cz,iz]=project(a),r=globe.r*(view.ortho?1/view.mpp:f*iz)
  if(iz>0)for(let y=Math.max(0,Math.floor(cz-r));y<Math.min(H,cz+r);y++){
   for(let x=Math.max(0,Math.floor(cx-r));x<Math.min(W,cx+r);x++){
    let u=(x-cx)/r,v=(y-cz)/r
    if(u*u+v*v>1||iz<zbuf[y*W+x])continue
    buf[y*W+x]=blend(tone(rgb(248,189,113),.82-.14*v+.22*Math.sqrt(1-u*u-v*v)),fog,view.aerial?0:clamp(.00035/iz,0,1))
   }
  }
 }
 for(const part of shells){
  if(part.work&&!plan)continue
  part.colors??=part.faces.map(([hex])=>rgb(parseInt(hex.slice(1,3),16),parseInt(hex.slice(3,5),16),parseInt(hex.slice(5),16)))
  for(const [j,[,pts]]of part.faces.entries()){
   const poly=pts.map(([x,h,z])=>cam([x,z],h))
   if(poly.every(p=>p[2]<.14))continue
   face(poly,view.aerial?part.colors[j]:blend(part.colors[j],fog,clamp(poly[0][2]*.00035,0,1)))
  }
 }
 ctx.putImageData(img,Math.round(X),Math.round(Y))
 ctx.save();ctx.beginPath();ctx.rect(X,Y,W,H);ctx.clip()
 if(view.ortho){
  ctx.save()
  ctx.translate(X+mx,Y+my);ctx.scale(1/view.mpp,1/view.mpp)
  ctx.rotate(-yaw*DEG);ctx.translate(-ex,-ez)
  const radius=Math.hypot(Math.max(mx,W-mx),Math.max(my,H-my))*view.mpp
  for(const o of all){
   if(o.anchor||plan&&o.displaced||Math.abs(o.c[0]-ex)>radius+o.r||Math.abs(o.c[1]-ez)>radius+o.r)continue
   if(o.form==='hill')path(ctx,o.p,'#a0b96e','#8fa75b',view.mpp)
   else path(ctx,o.p,null,o.future?'#b77936':o.ph?'#246860':'#45626975',view.mpp)
  }
  ctx.restore()
 }
 for(let [x,z,h,r,i]of trees){
  let a=cam([x,z],h*.75);if(a[2]<1||a[2]>1850)continue
  let [u,v,iz]=project(a),rad=r*(view.ortho?1/view.mpp:iz*f)
  if(u<0||v<0||u>=W||v>=H||rad<.86||iz<zbuf[(v|0)*W+(u|0)])continue
  const c=['#769357','#8fa761','#5c835b','#698c64','#8fa96b'][i]
  ctx.globalAlpha=view.aerial?1:clamp(1-(a[2]-320)*.00047,.26,1)
  flat(ctx,u+X,v+Y,rad*1.06,'#446c56');flat(ctx,u+X-.07*rad,v+Y-.29*rad,rad*.96,c)
 }
 if(view.aerial&&!view.overview){
  let e=eye(q),win=marker(e,lookup(q.key),q).map(p=>s.project(...p)),[u,v,ok]=s.project(e.p[0],e.y,e.p[1]);ctx.globalAlpha=1
  if(ok){path(ctx,win,'#ffa32b','#fbe2a9',1.5);flat(ctx,u,v,4.5,'#ffb038');flat(ctx,u,v,2.6,'white')}
 }
 ctx.restore()
}
