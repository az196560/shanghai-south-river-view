// View-plane displacement at the orbit target, projected onto the horizontal map.
export function panDelta(dx,dy,yaw,pitch,distance,vf,height){
 const rad=Math.PI/180, meters=2*distance*Math.tan(vf*rad/2)/Math.max(1,height)
 const lateral=-dx*meters, along=dy*meters/Math.max(.24,-Math.sin(pitch*rad))
 const c=Math.cos(yaw*rad),s=Math.sin(yaw*rad)
 return [lateral*c+along*s,lateral*s-along*c]
}
export function gestures(el,{air,pan,turn,scale,tap,start}){
 const pointers=new Map()
 let moving=false,rotate=false
 const pair=()=>{let [a,b]=pointers.values();return [Math.hypot(a.x-b.x,a.y-b.y),Math.atan2(b.y-a.y,b.x-a.x),(a.y+b.y)/2,(a.x+b.x)/2]}
 el.onpointerdown=e=>{
  if(pointers.size>=2)return
  start();el.setPointerCapture(e.pointerId)
  if(!pointers.size){moving=false;rotate=e.button===2||e.shiftKey||e.ctrlKey}
  else moving=true
  pointers.set(e.pointerId,e)
 }
 el.onpointermove=e=>{
  let a=pointers.get(e.pointerId);if(!a)return
  let dx=e.x-a.x,dy=e.y-a.y
  if(!moving&&Math.hypot(dx,dy)<4)return
  let prev=pointers.size===2?pair():null
  moving=true;pointers.set(e.pointerId,e)
  if(prev){
   const [d,t,y,x]=pair()
   if(d>10&&prev[0]>10){
    scale(d/prev[0],x,y)
    if(air())turn(Math.atan2(Math.sin(t-prev[1]),Math.cos(t-prev[1]))*180/Math.PI/.27,y-prev[2])
   }
  }else if(air()&&!rotate&&!e.shiftKey)pan(dx,dy)
  else turn(dx,dy)
 }
 el.onpointerup=e=>{
  if(!pointers.has(e.pointerId))return
  if(!moving&&!rotate&&pointers.size===1)tap(e.x,e.y)
  pointers.delete(e.pointerId)
 }
 el.onpointercancel=el.onlostpointercapture=e=>pointers.delete(e.pointerId)
 el.oncontextmenu=e=>e.preventDefault()
}
