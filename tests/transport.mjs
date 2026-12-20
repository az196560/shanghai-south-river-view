import assert from 'node:assert/strict'
import {catalog,findStop,nearest,anchor,present,transportMap} from '../transit.js'
import {rail,stations,bridges,tunnels} from '../transportData.js'
import {shells,bores,spans} from '../crossings.js'

for(const key of ['name','id'])assert.equal(new Set(catalog.map(o=>o[key])).size,catalog.length)
assert.equal(findStop('上海南站').name,'上海南站')
assert.equal(stations.length,51)
assert.equal(stations.filter(s=>s.lines.length).length,44)
assert.equal(stations.filter(s=>s.works).length,14)
assert.equal(stations.filter(s=>s.works&&s.lines.length).length,7)
assert.equal(findStop('华泾路站').works.length,2)
assert(!findStop('南码头路站'))
assert.equal(nearest(178,70,v=>v.work)[0].o.name,'德州路站')
assert.equal(nearest(394,1291,v=>!v.work)[0].o.name,'东方体育中心站')
assert.deepEqual(anchor(findStop('东方体育中心站')),[478,968])
assert.deepEqual(anchor(findStop('东方体育中心站'),false),[394,1291])

// Compare with segments, since a simplified route may have no vertex at a station.
function offset(n,x,z){
 return Math.min(...rail[n].flatMap(path=>path.slice(1).map(([u,v],i)=>{
  const [a,b]=path[i],dx=u-a,dz=v-b
  const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
  return Math.hypot(x-a-t*dx,z-b-t*dz)
 })))
}
for(const s of stations){
 assert(s.lines.length||s.works?.length)
 for(const n of s.lines)assert(offset(n,s.x,s.z)<205,s.name)
 for(const [n,x,z,source]of s.works||[]){
  assert(source&&[19,23].includes(n))
  assert(offset(n,x,z)<20,s.name)
 }
}

assert.equal(shells.length,bridges.length+tunnels.length)
assert.deepEqual(shells.filter(s=>s.work).map(s=>s.id),['jiming','longshui'])
for(const s of shells){
 assert.equal(findStop(s.id).work,s.work)
 assert(s.faces.length)
 for(const [,p]of s.faces)assert(p.length>=3&&p.every(v=>v.length===3&&v.every(Number.isFinite)))
}
assert(spans.some(s=>s.work&&s.base>0)&&spans.some(s=>!s.work&&s.base===0))
for(const s of spans)assert(s.top>s.base&&s.r>0&&s.p.flat().every(Number.isFinite))
for(const {rings}of bores)for(const ring of rings){
 assert.equal(ring.length,10)
 assert(ring.every(p=>p.every(Number.isFinite)&&p[1]<0))
}
const [main,north,south]=bores.filter(s=>s.id==='longshui')
const center=ring=>ring[0].map((x,i)=>(x+ring[5][i])/2)
for(const fork of [north,south]){
 const join=center(main.rings.at(-1)),start=center(fork.rings[0])
 assert(Math.hypot(...start.map((x,i)=>x-join[i]))<.001)
 assert(!fork.start&&fork.end)
}
assert(center(north.rings.at(-1))[2]<center(south.rings.at(-1))[2])

globalThis.document={createElementNS:()=>({setAttribute(){}})}
for(const plan of [false,true]){
 let svg
 const labels=new Map()
 transportMap({append:el=>svg=el.innerHTML},(cls,text,...rest)=>{
  labels.set(rest.at(-1).name,text)
  return true
 },(x,z)=>[x,z],{mpp:1},plan,findStop('德州路站'),true)
 assert(!/NaN|undefined|Infinity/.test(svg))
 assert.equal(svg.includes('stroke-dasharray="7 5"'),plan)
 for(const o of catalog)assert.equal(labels.has(o.name),present(o,plan),o.name)
 assert.equal(labels.get('后滩站').includes('19建'),plan)
 assert(labels.get('后滩站').includes('7'))
 assert.equal(labels.has('龙水南路隧道'),plan)
 assert.equal(labels.has('济明路跨川杨河桥'),plan)
}
console.log('Transport OK',stations.length,'stations,',bridges.length,'bridges,',tunnels.length,'tunnels,',spans.length,'sightline segments')
