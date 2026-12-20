import {transportMap} from './transit.js?v=20261220a'

// Clip each ground segment in camera space before perspective division. A route
// may pass behind the observer more than once, giving several disconnected runs.
export function clipDepth(path,depth,near,far){
 const runs=[]
 let a=path[0],da=depth(...a),run
 for(let j=1;j<path.length;j++){
  const b=path[j],db=depth(...b)
  if(Math.max(da,db)>near&&Math.min(da,db)<far){
   const cut=(p,d)=>{
    if(d>=near&&d<=far)return p
    const t=((d<near?near:far)-da)/(db-da)
    return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
   }
   if(!run){run=[cut(a,da)];runs.push(run)}
   run.push(cut(b,db))
  }
  if(db<=near||db>=far)run=null
  a=b;da=db
 }
 return runs
}

export function aerialTransit(target,scene,view,plan,focus,used,mobile){
 const {camera,w,h,shift:[left,bottom]}=scene
 const m=camera.matrixWorldInverse.elements
 const depth=(x,z)=>-(m[2]*x+m[10]*z+m[14])
 const screen=(x,z)=>scene.project(x,0,z)
 const near=camera.near*1.01,far=camera.far*.999
 const projectPath=p=>clipDepth(p,depth,near,far)
 const cx=(w+left)/2,cy=(h-bottom)/2
 const priority=v=>{
  const [x,y]=screen(v.x,v.z)
  return Math.hypot(x-cx,y-cy)
 }
 let count=0
 const fragment=document.createDocumentFragment()
 function stamp(cls,text,x,y,width,height,angle,sub,o){
  if(count>=(mobile?6:13))return false
  const r=width/2+6
  if(x-r<left+5||x+r>w-5||y<(mobile?66:28)||y>h-bottom-42)return false
  if(x+r>w-(mobile?145:340)&&y<(mobile?116:focus?138:88))return false
  if(mobile&&focus&&x-r<220&&y<112)return false
  if(x+r>w-62&&y>h-bottom-268)return false
  if(used.some(([u,v,a,b])=>Math.abs(x-u)<a+r-50&&Math.abs(y-v)<b))return false
  const el=document.createElement('div')
  el.className='mapTag '+cls;el.textContent=text;el.building=o
  el.style.left=Math.round(x)+'px';el.style.top=Math.round(y)+'px'
  fragment.append(el)
  used.push([x,y,r+55,36])
  count++
  return true
 }
 transportMap(fragment,stamp,screen,view,plan,focus,true,{projectPath,priority})
 target.prepend(fragment)
}
