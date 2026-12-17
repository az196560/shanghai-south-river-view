// Profiles fit inside the existing local footprints. A "ring" is a horizontal
// section [relative radius, relative elevation]. Curved silhouettes keep
// their outer envelope in the 360-degree analytical model.
export function landmark(o,roof,facade,mix){
 const {form,p,top:h,c}=o
 if(!form||form==='office')return false
 const inset=k=>p.map(v=>mix(c,v,k))
 const wall=(q,b,t,col='#83a1ac')=>q.forEach((a,i)=>{
  const n=q[(i+1)%q.length]
  facade.wall(a,n,b,t,col,Math.hypot(n[0]-a[0],n[1]-a[1])/19,Math.max(1,(t-b)/4)/8,.74)
 })
 const profile=(rings,shape=inset)=>{
  let prev
  for(const [k,y,color] of rings){
   const q=shape(k)
   if(prev)for(let i=0;i<q.length;i++){
    const j=(i+1)%q.length
    roof.quad(prev.q[i],prev.q[j],q[j],q[i],prev.y,y*h,color)
   }
   prev={q,y:y*h}
  }
  roof.cap(prev.q,prev.y,rings.at(-1)[2])
 }
 if(form==='hill'){
  const color=h>36?'#a3bc72':h>22?'#8eae67':'#80a562'
  roof.prism(p,0,h,color)
  roof.edge(inset(.959),h,h+.07,'#e0d3a0')
 }else if(form==='saucer'){
  profile([[.56,0],[.67,.25,'#69828a'],[.96,.51,'#adbfc7'],[1,.61,'#dce2e2'],[.998,.65,'#577487'],[.99,.7,'#e2eaed'],[.92,.82,'#c0cdd1'],[.73,.935,'#e3e8e8'],[.42,1,'#cddbdd']])
  roof.cap(inset(.365),h+.1,'#acbec7')
 }else if(form==='crown'){
  roof.prism(inset(.94),0,h*.21,'#9c563f')
  for(const i of [0,1,2,3])roof.prism(p.map(v=>mix(mix(c,p[i],.32),v,.115)),h*.21,h*.65,'#a03021')
  for(let j=0;j<8;j++){
   const y=h*(.55+.055*j),q=inset(.51+.07*j)
   roof.prism(q,y,y+h*.055,j%2?'#ae3020':'#c6412a')
   roof.edge(q,y,y+.75,'#702d26')
  }
  roof.cap(inset(.68),h+.12,'#882d21')
  roof.cap(inset(.38),h+.14,'#db6043')
 }else if(form==='dome'){
  profile([[1,0],[1,.48,'#b6a393'],[.98,.56,'#f0eadd'],[.85,.76,'#dbd1c0'],[.65,.9,'#cfc7b6'],[.38,.97,'#dbd6c8'],[.15,1,'#f1eede']])
 }else if(form==='tank'){
  roof.prism(p,0,h,'#eae5d9');roof.edge(p,h-.8,h,'#bcc7bd');roof.cap(inset(.55),h+.1,'#bbc6bd')
 }else if(form==='opera'){
  wall(inset(.95),0,h*.81)
  roof.prism(p,h*.81,h*.86,'#f1f1e9')
  for(let i=0;i<58;i++){
   const a=i*Math.PI/29,b=(i+1)*Math.PI/29
   function radial(th,r){return [c[0]+Math.cos(th)*r,c[1]+Math.sin(th)*r]}
   const k=h*(.86+.14*i/57)
   roof.prism([radial(a,17),radial(b,17),radial(b,74),radial(a,74)],h*.86,k,i%2?'#e7e8e2':'#f2f4ef')
  }
 }else if(form==='glass'||form==='stadium'||form==='arena'){
  const glass=form==='glass'
  wall(inset(.94),0,h*.70,glass?'#89b9b1':'#779ba8')
  profile([[.94,.68],[1,.74,'#f5f0e5'],[.95,.82,glass?'#b2d7ce':'#ebeeea'],[.74,.94,glass?'#8bbcb2':'#e1e8e6'],[.45,1,glass?'#b6d7cd':'#cad9de']])
  for(const a of p){
   const b=mix(a,c,.08)
   roof.wall(b,[b[0]+1,b[1]],0,h*.74,'#ecece3')
  }
 }else if(form==='axis'){
  wall(p,0,h*.73);roof.prism(p,h*.73,h*.79,'#e3ddcb')
  const north=[...p].sort((a,b)=>a[1]-b[1]),mid=mix(north[0],north[1],.5)
  for(let i=0;i<6;i++){
   const [x,z]=mix(mid,c,.17+i*.32)
   const ring=k=>Array.from({length:24},(_,j)=>[x+29*k*Math.cos(j*Math.PI/12),z+29*k*Math.sin(j*Math.PI/12)])
   profile([[.33,.79],[.55,.91,'#95bdc4'],[1,1,'#e3e9ea']],ring)
   roof.cap(ring(.83),h+.05,'#7eacba')
  }
 }else{
  const shop=form==='retail',school=form==='campus',color=shop?'#ceaa7d':school?'#b48772':'#d9d7cc'
  wall(p,0,h-.6,shop?'#97afac':school?'#c49885':'#94aab0')
  if(form!=='hall')for(let y=4;y<h-1;y+=4.5)roof.edge(p,y-.33,y,color)
  roof.prism(p,h-.8,h,color)
  if(shop)roof.cap(inset(.72),h+.08,'#9bb192')
  if(form==='hall'||form==='gallery'||form==='vault'){
   roof.cap(inset(.94),h+.1,'#ecefe9')
   for(let i=0;i<6;i++){
    const u=i/6+.03,v=u+.05
    if(p.length===4)roof.prism([mix(p[0],p[1],u),mix(p[0],p[1],v),mix(p[3],p[2],v),mix(p[3],p[2],u)],h+.1,h+.5,'#b4c6c8')
   }
  }
 }
 return true
}
