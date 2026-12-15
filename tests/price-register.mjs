import assert from 'node:assert/strict'
import fs from 'node:fs'
import {gestures,panDelta} from '../gestures.js'
const json=f=>JSON.parse(fs.readFileSync(f+'.json'))
const {doors,retired}=json('registry'), db=json('prices'), projects=json('projects')
const batches=Object.values(db).flat().filter(b=>!b.review)
let n=0,exact=0
assert.equal(doors.length,84)
assert.equal(new Set(doors.map(g=>g.op)).size,31)
assert.equal(doors.reduce((n,g)=>n+g.c,0),2446)
for(const g of doors){
 const bs=(db[g.i]||[]).filter(b=>b.op===g.op)
 const rows=bs.flatMap(b=>b.rows).filter(r=>r[1]===g.d)
 if(g.rooms){
  assert.equal(g.rooms.length,g.c)
  assert.equal(new Set(g.rooms.map(r=>r[1])).size,g.c)
  n+=g.c
 }
 for(const r of rows){
  if(g.rooms)assert(g.rooms.some(([f,no])=>f===r[0]&&no===r[2]))
  assert(r[4]>=g.l&&r[4]<=g.h)
  assert(Math.abs(r[4]*r[3]-r[5]*1e4)<1.6,r[2])
 }
 if(rows.length&&bs.some(b=>b.exact||b.single)){
  assert.equal(rows.length,g.c)
  assert.equal(+rows.reduce((s,r)=>s+r[3],0).toFixed(2),g.s)
  assert.equal(Math.min(...rows.map(r=>r[4])),g.l)
  assert.equal(Math.max(...rows.map(r=>r[4])),g.h)
  exact+=g.c
 }
}
assert.equal(n,398);assert.equal(exact,125)
assert.equal(retired.flatMap(b=>b.rows).length,184)
for(const [i,count,avg] of [[36,59,185053],[37,62,139000]]){
 const r=db[i].flatMap(b=>b.rows)
 assert.equal(r.length,count)
 assert.equal(Math.round(r.reduce((s,x)=>s+x[5]*1e4,0)/r.reduce((s,x)=>s+x[3],0)),avg)
}
const sz=projects[37]
assert.equal(sz.models.length,12)
for(const b of db[37])for(const r of b.rows){
 const t=sz.models[+b.tower.split('-').pop()]
 assert.equal(t.id,r[1]+'号')
 assert(r[0]>=t.min&&r[0]<=t.f)
 assert(Math.abs(r[4]*r[3]-r[5]*1e4)<1.6)
}
assert(!/id="(area|westMap)"/.test(fs.readFileSync('index.html','utf8')))
assert(panDelta(10,0,0,-40,500,55,900)[0]<0)
assert(panDelta(0,10,0,-40,500,55,900)[1]<0)
assert(panDelta(10,0,90,-40,500,55,900)[1]<0)
let moves=[],el={setPointerCapture(){}},air=true
gestures(el,{air:()=>air,start(){},...Object.fromEntries(['pan','turn','tap','scale'].map(k=>[k,()=>moves.push(k)]))})
function event(type,x,id=1,button=0){el['onpointer'+type]({x,y:1,pointerId:id,button})}
function drag(btn){event('down',0,1,btn);event('move',10);event('up',10)}
drag(0);drag(2);air=false;drag(0);air=true
event('down',20);event('up',20)
event('down',20);event('down',40,2);event('move',50,2);event('up',50,2);event('up',20)
assert.deepEqual(moves,['pan','turn','turn','tap','scale','turn'])
console.log({exact,roster:n,active:batches.flatMap(b=>b.rows).length})
