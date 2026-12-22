import assert from 'node:assert/strict'
import fs from 'node:fs'
import {districtData,world,media,scan,lookup,hits,future} from '../model.js?v=20261222a'
import {buildingText} from '../mapLabels.js?v=20261222a'
import {mediaLots,garden,oldLink,mediaRoad} from '../mediaPort.js'
const [db,city,h]=['projects','city','heights'].map(n=>JSON.parse(fs.readFileSync(n+'.json')))
districtData(db,city,h)
const map=world(city,h)
const contains=(p,x)=>hits(x,[1,0],p).length%2===1
const area=p=>Math.abs(p.reduce((sum,[x,y],i)=>sum+x*p[(i+1)%p.length][1]-y*p[(i+1)%p.length][0],0))/2
const towers=media.filter(o=>!o.wing)
assert.deepEqual(towers.map(t=>[t.id,t.top]),[['R-1',80],['R-3',120]])
assert(towers[0].c[0]>towers[1].c[0]&&towers[0].c[1]<towers[1].c[1])
assert.deepEqual(city.roads[oldLink][1].at(-1),mediaRoad[0])
for(const l of mediaLots)assert(Math.abs(area(l.p)/l.area-1)<.01)
for(const o of media){
 assert(future.includes(o)&&!map.near.includes(o))
 const p=mediaLots.find(l=>o.lot===l.id).p
 for(const v of o.p)assert(contains(p,v)&&!contains(garden,v),o.name)
 assert(o.wing?o.top===12:buildingText(o)[1]==='限高'+o.top+'m')
 for(const b of map.near)if(!b.displaced&&!b.anchor&&Math.hypot(o.c[0]-b.c[0],o.c[1]-b.c[1])<=o.r+b.r)
  assert(!contains(o.p,b.c)&&!contains(b.p,o.c)&&!o.p.some(v=>contains(b.p,v)),b.name||String(b.id))
}
assert(map.context.find(o=>o.id===865171579).displaced)
const t=lookup('s21-0'),q={key:t.key,k:0,f:t.f,eye:1.6,shift:0,win:0}
const base=scan(map,q,false),plan=scan(map,q,true),low=scan(map,q,true,.25)
assert(!base.some(r=>r.blocker?.media||r.first?.media))
for(const o of towers){
 assert(plan.some((r,i)=>r.blocker===o&&!r.visible&&base[i].visible))
 assert(!low.some(r=>r.first===o))
}
assert.equal(buildingText(towers[1],.75)[1],'推演90m')
console.log('WS5 188S-R · lots, limits, scaled labels, both towers and window rays OK')
