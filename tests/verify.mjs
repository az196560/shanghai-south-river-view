import assert from 'node:assert/strict'
import fs from 'node:fs'
import {districtData,world,lookup,towers,eye,hits,unit,position,scan,stats,projects} from '../model.js'
const read=f=>JSON.parse(fs.readFileSync('./'+f+'.json'))
const [city,h,db,plans]=['city','heights','projects','plans'].map(read)
districtData(db,city,h)
const map=world(city,h)
const samples={views:0,levels:0,yq:0,referenced:0,photos:0,buildings:0,locations:0}
assert.equal(new Set(towers.map(t=>t.key)).size,towers.length)
const q=(key,k=0,f=5,win=0)=>({key,k,f,eye:1.6,shift:0,win})
for(const [key,expected]of Object.entries({'1-6':'CBBA','1-3-1':'CBBA','1-1-1':'ABBA','1-1-3':'ABBA','1-7':'D1D2D2D1','2-12西':'CD','2-12东':'DC','2-13':'ABBA','2-15':'ABBA'})){
 let t=lookup(key)
 assert.equal(t.types.join(''),expected,key)
 for(let i=0;i<t.types.length;i++){
  let u=unit(q(key,i))
  assert.equal(u.side!==0,position(t,i).includes('边套'),key+' '+i)
 }
}
assert.deepEqual(towers.filter(o=>o.ph===2&&o.h===80).map(t=>+t.id).sort((a,b)=>a-b),[3,5,6,7,13,15])
for(let id of [2,5,8])assert.equal(lookup('1-'+id).h,100)
for(let key of ['1-6','1-1-3','1-3-1','1-1-1']){
 assert.ok(unit(q(key,1)).flip&&!unit(q(key,2)).flip)
 assert.ok(eye(q(key,3)).lateral)
 assert.equal(eye(q(key,3)).yaw+90,eye(q(key,3,5,1)).yaw)
}
assert.equal(lookup('2-12西').h,77.4)
assert.equal(lookup('2-12东').h,71.2)
for(let t of towers){
 if(t.anchor)samples.locations++;else samples.buildings++
 assert.ok(Number.isFinite(t.h)&&t.h>0&&t.min<=t.f,t.key)
 assert.ok(Math.abs(t.level(t.f)+t.pitch-t.top)<.001,t.key)
 assert.ok(t.types.length>0&&t.cuts.length===t.types.length+1)
 for(let k=0;k<t.types.length;k++)for(let f=t.min;f<=t.f;f++){
  const p=q(t.key,k,f),u=unit(p)
  samples.levels++
  if(!t.external)samples.yq++
  if(u.src){
   samples.referenced++
   const src=t.external?u.src:'plans/'+u.src+'.jpg'
   assert.ok(projects.some(a=>a.photos.some(p=>p.src===src&&p.url.startsWith('https://'))),src)
  }
  for(p.win=0;p.win<(u.side||t.external?3:2);p.win++){
   const v=eye(p)
   assert.ok([...v.p,v.y,v.yaw].every(Number.isFinite)&&v.y<t.top&&v.y>0,t.key)
   assert.ok(!hits(v.p,v.dir,t.p).length,t.key+' inside selected building')
   samples.views++
  }
 }
}
for(const a of projects){
 assert.ok(a.keys.length&&a.links.length&&a.year>=2020&&a.year<=2026,a.name)
 assert.ok(a.links.every(([label,url])=>label&&url.startsWith('https://')),a.name)
 for(let img of a.photos){assert.ok(new URL(img.url).protocol==='https:',img.src);samples.photos++}
 for(let [title,file] of a.planFiles||[])assert.ok(new URL(file).protocol==='https:',title)
 const t=lookup(a.keys[0]),p=q(t.key,0,Math.min(12,t.f)),e=eye(p)
 for(let plan of [false,true]){
  let r=scan(map,p,plan),s=stats(r,e.yaw,86)
  assert.equal(r.length,360)
  assert.ok(s.seen>=0&&s.seen<=86)
 }
}
console.log(samples, 'projects',projects.length,'context',map.context.length)

for(const t of towers){
 if(t.anchor)continue
 for(const o of map.near){
  if(o===t||Math.hypot(t.c[0]-o.c[0],t.c[1]-o.c[1])>o.r+1)continue
  assert.equal(hits(t.c,[1,0],o.p).length%2,0,t.key+' overlaps '+(o.id||o.name))
 }
 if(t.id.startsWith('31-02·3')){
  for(const [i,type] of t.types.entries())assert.equal(position(t,i).includes('边套'),type==='C2')
 }
 if(t.project?.name==='前滩尚品'){
  for(const [i,type] of t.types.entries())if(type==='D')assert.equal(position(t,i).includes('边套'),false)
 }
}
const jbd=projects.find(a=>a.name==='嘉佰道·徐汇').keys.map(lookup)
assert.equal(jbd.length,9)
assert.deepEqual(jbd.slice(0,2).map(t=>t.f),[17,16])
