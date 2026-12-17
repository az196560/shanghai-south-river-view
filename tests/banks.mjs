import fs from 'node:fs'
import assert from 'node:assert/strict'
import {districtData,world,lookup,unit,scan,towers,eye,hits} from '../model.js?v=20261217b'
import {prepare,bounds,areas,places,temporary} from '../explore.js'
const [projects,city,h]=['projects','city','heights'].map(k=>JSON.parse(fs.readFileSync(k+'.json')))
districtData(projects,city,h)
const map=world(city,h)
prepare(map)
assert.deepEqual(areas.map((a,i)=>bounds.filter(b=>b.region===i).length),[46,112,49,36,68])
const remote=map.context.filter(o=>o.remote)
assert.equal(remote.length,929)
for(const b of [...bounds,...remote]){
 assert(b.p.length>=3&&b.p.flat().every(Number.isFinite))
 assert(b.remote?b.top>0:b.span>0)
}
for(let i=0;i<areas.length;i++){
 for(const kind of ['公园','商业','文体'])assert(places.some(v=>v[0]===i&&v[1]===kind))
 assert(bounds.some(b=>b.region===i&&b.objects.length))
}
const a=projects[40]
assert(a.yunjin)
assert.equal(a.keys.length,26)
assert.equal(new Set(a.models.map(m=>m.eng)).size,13)
assert.equal(a.models.filter(m=>m.flat).length,4)
assert.equal(a.models.filter(m=>m.villa&&!m.pair).length,20)
assert.deepEqual([24,25].flatMap(i=>[1,3].map(f=>unit({key:'s40-'+i,k:0,f}).type)),['15号下叠','16号上叠','18号下叠','17号上叠'])
assert.equal(unit({key:'s40-1',k:1,f:4}).area,350)
const office=map.near.find(o=>o.name?.startsWith('21-03 办公'))
for(const key of projects[11].keys){
 assert(lookup(key).c[0]>office.c[0])
 assert.equal(lookup(key).top,146.05)
}
const group=map.context.filter(o=>o.name?.startsWith('滨江城开中心 · T'))
assert.deepEqual(group.map(o=>o.top),[199.5,160,99,99])
const n=towers.length
for(const o of group){
 const t=temporary(o,map)
 assert.equal(lookup(t.key).origin,o)
 const q={key:t.key,k:1,eye:1.6,win:0,f:t.f}
 const v=eye(q)
 assert([...v.p,v.y,v.yaw].every(Number.isFinite))
 assert.equal(hits(v.p,v.dir,o.p).length,0)
 for(const plan of [false,true])assert.equal(scan(map,q,plan).length,360)
}
assert.equal(towers.length,n)
console.log({blocks:bounds.length,places:places.length,remote:remote.length,context:map.context.length,towers:n})
