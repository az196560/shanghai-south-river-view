import assert from 'node:assert/strict'
import fs from 'node:fs'
import {districtData,world,lookup} from '../model.js'
const [projects,city,h,db]=['projects','city','heights','prices'].map(x=>JSON.parse(fs.readFileSync('./'+x+'.json')))
districtData(projects,city,h)
let map=world(city,h)
assert.equal(new Set(projects.map(a=>a.zone)).size,6)
assert.equal(projects.length,37)
let seen=new Set(),priced=0,pictures=0,matched=0
for(let [i,batches] of Object.entries(db))for(let b of batches){
 let a=projects[i]
 if(b.tower)assert(a.keys.includes(b.tower),b.tower)
 for(let [f,n,no,area,price,total,pic,k] of b.rows){
  let id=[i,b.building,n,no].join('/')
  assert(!seen.has(id),id);seen.add(id)
  assert(f>0&&area>0&&no)
  if(price){assert(Math.abs(price*area-total*10000)<200,id);priced++}
  if(pic!=null){assert(a.photos[pic].url.startsWith('https://'));pictures++}
  if(k!=null){
   let t=lookup(b.tower)
   assert(k<t.types.length&&f<=t.f&&f>=t.min,id)
   if(!t.external)assert.equal(t.doors[k],n,id)
   matched++
  }
 }
}
let refined=map.context.filter(b=>b.houtan)
assert(refined.every(b=>!b.displaced&&b.top>0))
assert.equal(refined.filter(b=>b.name.startsWith('璟')).length,14)
console.log({rows:seen.size,priced,pictures,matched,refined:refined.length})
