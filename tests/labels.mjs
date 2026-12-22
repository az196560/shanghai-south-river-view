import assert from 'node:assert/strict'
import fs from 'node:fs'
import {districtData,world,lookup,hits,towers} from '../model.js?v=20261222a'
import {mapLabels,buildingText} from '../mapLabels.js?v=20261222a'
import {eastLot} from '../gBlock.js'
import {roadIds} from '../mapData.js'
const [a,b,c]=['projects','city','heights'].map(k=>JSON.parse(fs.readFileSync(k+'.json')))
districtData(a,b,c)
const map=world(b,c),g=a[28],west=g.keys.map(lookup),east=map.context.filter(o=>o.ruining)
assert.deepEqual(west.map(t=>t.id),['2号楼','1号楼'])
assert.equal(east.length,2)
assert(west[0].c[0]<west[1].c[0]&&west[1].c[0]<east[0].c[0]&&east[0].c[0]<east[1].c[0])
for(const o of [...west,...east]){
 assert(o.p.length>=12)
 for(const p of o.p)assert.equal(hits(p,[1,0],o.ruining?eastLot:g.polygon).length%2,1)
 for(const other of map.near)if(o!==other&&Math.hypot(o.c[0]-other.c[0],o.c[1]-other.c[1])<=o.r+other.r)
  for(const p of o.p)assert.equal(hits(p,[1,0],other.p).length%2,0)
 assert(!o.displaced)
}
assert(Object.values(roadIds).flat().every(i=>map.roads[i]?.[1]?.length>=2))
for(const t of towers)assert(buildingText(t)[0]&&buildingText(t)[1].endsWith('m'))
function element(){return {style:{},tags:[],append(el){this.tags.push(el)},prepend(){}}}
global.document={createElement:element,createDocumentFragment:element}
function draw(x,z,mpp,mobile=false,yaw=0,labels=true){
 const target=element()
 mapLabels(target,{map,w:mobile?390:1380,h:mobile?789:780,shift:mobile?[0,75]:[366,0]},{mpp,pos:[x,1000,z],yaw,overview:false},{key:'s28-0'},{mobile,plan:true,scale:1,labels,heights:false})
 return target.tags[0].tags
}
for(const [mobile,k] of [[false,.62],[true,.85],[true,1.148],[true,1.16]]){
 const tags=draw(g.x,g.z,k,mobile)
 for(const n of ['香港置地启元','瑞宁路20弄','龙华中路','大木桥路'])assert(tags.some(t=>t.textContent===n),n)
 for(const o of [...west,...east])assert(tags.some(t=>t.building===o),o.name)
}
assert(draw(g.x,g.z,2).every(t=>!t.building||t.building===west[0]))
assert(draw(g.x,g.z,.6,false,30).some(t=>t.className.includes('road')))
assert.equal(draw(g.x,g.z,.6,false,0,false).length,1)
console.log('G03, east lot, street matching and map labels OK')
