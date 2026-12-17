import assert from 'node:assert/strict'
import fs from 'node:fs'
import {districtData,world,lookup,future,hits} from '../model.js'
import {parks,channels} from '../sanlin.js'

const [rows,city,h]=['projects','city','heights'].map(id=>JSON.parse(fs.readFileSync(id+'.json')))
districtData(rows,city,h)
const map=world(city,h)
const sites=rows.filter(a=>a.south)
assert.deepEqual(sites.map(a=>a.keys.length),[74,23,126,20,15,26,23,4])
assert.equal(sites.filter(a=>a.south==='东区').length,3)
assert.equal(sites[0].models.filter(m=>m.villa).length,64)
assert.equal(sites[5].models.filter(m=>m.plot==='07-05').length,12)
assert.equal(sites[3].models.find(m=>m.id==='22-04·21').h,79.6)
for(const a of sites){
 assert.ok(a.planFiles.length>0,a.name)
 assert.equal(new Set(a.models.map(m=>m.id)).size,a.keys.length,a.name)
}
const homes=sites.flatMap(a=>a.keys.map(lookup))
assert.equal(new Set(homes).size,311)
assert.ok(homes.every(t=>!t.anchor&&t.f>=t.min&&t.p.length>=4&&t.h>0))
assert.ok(map.near.every(o=>Number.isFinite(o.top)&&o.top>0))
const extras=map.context.filter(o=>o.sanlin)
assert.equal(extras.filter(o=>o.sanlin==='business').length,30)
assert.equal(extras.filter(o=>o.sanlin==='park').length,3)
assert.equal(parks.filter(([n])=>n.endsWith('之谷')).length,5)
assert.ok(channels.every(p=>map.water.includes(p)))
for(const o of [...homes,...extras]){
 assert.ok(map.near.includes(o))
 for(const p of channels)assert.equal(hits(o.c,[1,0],p).length%2,0,o.name)
}
const plans=future.filter(o=>o.sanlin)
assert.equal(plans.length,9)
assert.ok(plans.every(o=>o.future&&!map.near.includes(o)))
console.log('前滩南 311 个住宅楼段、33 个商办及公园配套体块、9 个规划推演体块检查通过')
