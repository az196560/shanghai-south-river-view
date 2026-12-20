import assert from 'node:assert/strict'
import fs from 'node:fs'
import {districtData,world,lookup,eye,position,towers} from '../model.js?v=20261217f'
import {buildingText} from '../mapLabels.js?v=20261217f'
const [projects,city,h]=['projects','city','heights'].map(k=>JSON.parse(fs.readFileSync(k+'.json')))
districtData(projects,city,h)
const map=world(city,h)
const groups=projects.filter(a=>a.numbered)
const all=groups.flatMap(a=>a.keys.map(lookup))
const old=all.filter(t=>t.model.oldPlot)
assert.equal(groups.length,11)
assert.equal(old.length,95)
assert.equal(new Set(all.map(t=>t.osm)).size,all.length)
assert(!towers.some(t=>t.id.startsWith('图斑')))
assert(!map.context.some(t=>t.name?.includes('图斑')))
for(const t of all){
 const b=t.model
 if(b.oldPlot)assert.equal(t.key,'s'+t.project.index+'-'+(b.oldPlot-1))
 assert(b.match&&b.layoutNote.startsWith(b.match))
 assert(!b.approved)
 assert(buildingText(t)[1].startsWith('约'))
 if(b.points)assert.equal(b.points.length,t.types.length)
 for(let k=0;k<t.types.length;k++)assert(position(t,k))
}
const y=projects[23].keys.map(lookup).filter(t=>t.model.match!=='待核')
assert.deepEqual(y.map(t=>parseInt(t.id)).sort((a,b)=>a-b),Array.from({length:38},(_,i)=>i+1))
assert.equal(y.filter(t=>t.f===8).length,4)
const view=(key,k)=>eye({key,k,f:3,win:1,eye:1.6,shift:0}).p
for(const key of projects[24].keys){
 assert(view(key,0)[0]<view(key,1)[0])
}
assert.equal(position(lookup('s24-0'),0),'6号侧')
assert.equal(position(lookup('s24-3'),1),'8号侧')
assert.equal(position(lookup('s4-3'),0),'7号02')
assert.equal(position(lookup('s4-3'),5),'5号01')
assert(view('s4-3',0)[1]<view('s4-3',5)[1])
assert.deepEqual(lookup('s6-5').types,['79','76','76','76','76','79'])
assert.equal(lookup('s23-22').id,'19号楼 · 联排')
console.log('Original numbering by evidence',Object.groupBy?Object.fromEntries(Object.entries(Object.groupBy(old,t=>t.model.match)).map(([k,v])=>[k,v.length])):old.length,'added',all.length-old.length)
