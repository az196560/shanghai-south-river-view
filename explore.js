import {areas,places,streetBlocks,evidence,heightNote} from './banks.js?v=20261222a'
import {sampleBuilding,hits} from './model.js?v=20261222a'
export {areas,places,streetBlocks,evidence,heightNote}
export const kinds=['住宅','商业','公园','文体','街坊']
export const zoneIndex=name=>areas.findIndex(a=>a[0]===name)
export const bounds=streetBlocks.map(([region,p],i)=>{
 const xs=p.map(v=>v[0]),zs=p.map(v=>v[1])
 const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...zs),b=Math.max(...zs)
 return {region,p,i,l,r,t,b,x:(r+l)/2,z:(t+b)/2,span:Math.max(r-l,b-t),objects:[]}
})
export function blockAt(x,z){
 return bounds.find(b=>x>=b.l&&x<=b.r&&z>=b.t&&z<=b.b&&hits([x,z],[1,0],b.p).length%2)
}
export function nearby(x,z,region){
 let best=Infinity,out
 for(const v of places)if(v[0]===region){
  const d=(x-v[3])**2+(z-v[4])**2
  if(d<best){out=v;best=d}
 }
 return out
}
export function prepare(map){
 for(const b of bounds){
  b.objects=[]
  b.name=nearby(b.x,b.z,b.region)[2]+'附近'
  b.code=['徐北','徐南','前滩','后滩','世博'][b.region]+' '+String(b.i+1).padStart(3,'0')
 }
 map.context.forEach((o,i)=>o.seq=i)
 for(const o of map.near){
  const b=blockAt(...o.c)
  if(b&&o.form!=='hill')b.objects.push(o)
 }
 for(const b of bounds)b.objects.sort((a,c)=>c.top-a.top)
}
export function temporary(o,map){
 const b=blockAt(...o.c)
 return sampleBuilding(o,map.river,b?areas[b.region][0]:'滨江周边',heightNote(o))
}
export function districtRefs(i){
 return [[0,1],[0,1,2,3,19,20,21,22],[4,5,6,7,8,9,10,18],[11,12,13],[11,12,14,15,16,17]][i]||[]
}
export function outline(scene,p){
 if(scene.outline){scene.scene.remove(scene.outline);scene.outline.geometry.dispose();scene.outline.material.dispose();scene.outline=null}
 if(p&&scene.scene)scene.markBlock(p)
}
