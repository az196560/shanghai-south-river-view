import assert from 'node:assert/strict'
import {Scene} from '../scene.js'
import {OrthographicCamera,PerspectiveCamera,Vector3} from '../three.js'
import {panDelta} from '../gestures.js'
const scene=Object.assign(Object.create(Scene.prototype),{vertical:new OrthographicCamera(-1,1,1,-1,1,2000),perspective:new PerspectiveCamera()})
const close=(a,b)=>assert(Math.abs(a-b)<1e-7,a+' != '+b)
let count=0
for(const [w,h,l,b] of [[1380,780,366,0],[390,789,0,312],[390,789,0,70],[1200,840,0,0]]){
 for(const yaw of [0,52,90,180,340])for(const distance of [115,1120,3650]){
  const vf=50,mpp=2*distance*Math.tan(vf*Math.PI/360)/(h-b)
  const view={pos:[-600,1000,180],shift:[l,b],ortho:true,pitch:-90,yaw,mpp,distance,vf,aerial:true}
  scene.setup(0,0,w,h,view)
  const [x,y]=scene.project(-600,0,180)
  close(x,(w+l)/2);close(y,(h-b)/2)
  const [u,v,ok]=scene.project(-510,320,140)
  const [u0,v0]=scene.project(-510,0,140)
  assert(ok);close(u,u0);close(v,v0)
  close(Math.hypot(u-x,v-y)*mpp,Math.hypot(90,40))
  const point=new Vector3(2*u/w-1,1-2*v/h,.5).unproject(scene.camera)
  close(point.x,-510);close(point.z,140)
  const delta=panDelta(22,-34,yaw,-90,distance,vf,h-b)
  scene.setup(0,0,w,h,{...view,pos:[-600+delta[0],1000,180+delta[1]]})
  const [a,b1]=scene.project(-510,0,140)
  close(a,u+22);close(b1,v-34)
  const [dx,dz]=panDelta(u-x,v-y,yaw,-90,-distance/3,vf,h-b)
  scene.setup(0,0,w,h,{...view,mpp:mpp*2/3,pos:[-600+dx,1000,180+dz]})
  const [j,k]=scene.project(-510,0,140)
  close(j,u);close(k,v)
  scene.setup(0,0,w,h,{...view,ortho:false,pitch:-45})
  assert(scene.camera.isPerspectiveCamera)
  count++
 }
}
console.log(count,'orthographic projection, picking, panning, pointer zoom and camera switch checks passed')
